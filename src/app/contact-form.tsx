import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { pageHeadingClass } from "subzerodev-platform-ui-masthead";
import { contactLimits, contactTopics, validateContactFields } from "../../worker/contact-fields.mjs";
import type { ContactConfig } from "./site-data";
import { loadTurnstile } from "./turnstile";

type PreviewEmail = { from: { email: string; name: string }; to: string; replyTo: string; subject: string; text: string };
type FieldErrors = Partial<Record<keyof typeof contactLimits, string>>;
const successMessage = "Thanks for getting in touch. Your message was sent.";

const errors: Record<string, string> = {
  rate_limited: "Too many attempts. Wait a minute and try again.",
  challenge_failed: "The spam check needs to be completed again.",
};

export function ContactForm({ config, children }: { config: ContactConfig; children?: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<ContactConfig["mode"]>("demo");
  const [siteKey, setSiteKey] = useState("");
  const [token, setToken] = useState("");
  const [challengeShown, setChallengeShown] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [previewEmail, setPreviewEmail] = useState<PreviewEmail>();
  const widget = useRef<HTMLDivElement>(null);
  const reset = useRef<() => void>(() => {});
  const sending = useRef(false);
  useEffect(() => {
    if (config.mode === "local" && ["localhost", "127.0.0.1"].includes(location.hostname)) setMode("local");
    if (config.mode !== "cloudflare" || !config.origins.includes(location.origin)) {
      setReady(true);
      return;
    }
    setMode("cloudflare");
    const controller = new AbortController();
    void fetch("/api/contact", { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(5000)]) })
      .then(async (reply) => {
        if (!reply.ok) throw new Error("Contact service unavailable");
        const data = await reply.json();
        if (data.code !== "ready" || typeof data.siteKey !== "string" || !data.siteKey) throw new Error("Contact service unavailable");
        setSiteKey(data.siteKey);
      }).catch(() => {
        if (!controller.signal.aborted) setStatus("Contact is temporarily unavailable. Please try again later.");
      });
    return () => controller.abort();
  }, [config]);

  useEffect(() => {
    if (!siteKey) return;
    let active = true;
    let remove: (() => void) | undefined;
    // Turnstile keeps a challenge on the page after it is solved, so its callbacks can't say whether it is visible.
    const size = new ResizeObserver(([entry]) => setChallengeShown(entry!.contentRect.height > 0));
    if (widget.current) size.observe(widget.current);
    void loadTurnstile().then((widgetApi) => {
      if (!active || !widget.current) return;
      const id = widgetApi.render(widget.current, {
        sitekey: siteKey,
        action: "contact",
        appearance: "interaction-only",
        callback: setToken,
        "expired-callback": () => setToken(""),
        "error-callback": () => { setToken(""); setStatus("The spam check could not load. Reload the page to try again."); },
      });
      reset.current = () => widgetApi.reset(id);
      remove = () => widgetApi.remove(id);
      setReady(true);
    }).catch(() => {
      if (active) setStatus("The spam check could not load. Reload the page to try again.");
    });
    return () => { active = false; size.disconnect(); remove?.(); reset.current = () => {}; };
  }, [siteKey]);

  function showFieldErrors(form: HTMLFormElement, issues: FieldErrors) {
    setFieldErrors(issues);
    const first = Object.keys(contactLimits).find((field) => Object.hasOwn(issues, field));
    if (first) requestAnimationFrame(() => form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
    setStatus("");
  }

  function fieldAttributes(name: keyof FieldErrors) {
    return {
      disabled: pending,
      ...(fieldErrors[name] && { "aria-invalid": true, "aria-describedby": `contact-${name}-error` }),
    };
  }

  function fieldError(name: keyof FieldErrors) {
    return <span id={`contact-${name}-error`} data-contact-error={name}>{fieldErrors[name]}</span>;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const { clean: payload, errors: issues } = validateContactFields(fields);
    if (Object.keys(issues).length) { showFieldErrors(form, issues); return; }
    setFieldErrors({});
    if (mode === "demo") {
      setStatus("Preview submission received. No email was sent.");
      return;
    }
    if (mode === "cloudflare" && !token) return;
    sending.current = true;
    setPending(true);
    setStatus("Sending.");
    setPreviewEmail(undefined);
    try {
      const reply = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, token: mode === "local" ? "local-contact-preview" : token }),
        signal: AbortSignal.timeout(15000),
      });
      const result = await reply.json();
      if (reply.status === 202 && result.code === "accepted") {
        if (mode === "local") setPreviewEmail(result.previewEmail);
        setStatus(mode === "local" && result.delivery !== "cloudflare"
          ? "Captured in the preview inbox. No email was sent."
          : successMessage);
        form.reset();
      } else if (result.code === "invalid_fields" && result.fields && typeof result.fields === "object") {
        const issues: FieldErrors = {};
        for (const field of Object.keys(contactLimits) as (keyof FieldErrors)[]) {
          if (typeof result.fields[field] === "string") issues[field] = result.fields[field];
        }
        showFieldErrors(form, issues);
      } else {
        setStatus(errors[result.code] ?? "The message could not be confirmed. Your details are still here.");
      }
    } catch {
      setStatus("The message could not be confirmed. Your details are still here.");
    } finally {
      sending.current = false;
      setPending(false);
      if (mode === "cloudflare") { setToken(""); reset.current(); }
    }
  }

  return (
    <div id="contact" className="stack" data-contact-page>
      <h1 className={pageHeadingClass}>Get in Touch</h1>
      <p data-contact-intro>Have a project in mind, a role to discuss, or just something to say? Drop me a line.</p>
      {children}
      <form data-contact-form method="post" noValidate onSubmit={submit} onInput={(event) => {
        const field = (event.target as HTMLInputElement).name as keyof FieldErrors;
        if (!Object.hasOwn(fieldErrors, field)) return;
        const issues: FieldErrors = validateContactFields(Object.fromEntries(new FormData(event.currentTarget))).errors;
        const next = { ...fieldErrors };
        if (issues[field]) next[field] = issues[field];
        else delete next[field];
        setFieldErrors(next);
      }}>
        <fieldset {...fieldAttributes("topic")}>
          <legend>What Are You Reaching Out About?</legend>
          <div data-contact-options>
            {Object.entries(contactTopics).map(([id, label]) => (
              <label key={id}><input type="radio" name="topic" value={id} defaultChecked={id === "consulting"} required /> {label}</label>
            ))}
          </div>
          {fieldError("topic")}
        </fieldset>
        <div data-contact-details>
          <div>
            <label htmlFor="contact-name">Name</label>
            <input id="contact-name" name="name" autoComplete="name" maxLength={contactLimits.name} required {...fieldAttributes("name")} />
            {fieldError("name")}
          </div>
          <div>
            <label htmlFor="contact-email">Email</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={contactLimits.email} required {...fieldAttributes("email")} />
            {fieldError("email")}
          </div>
        </div>
        <div>
          <label htmlFor="contact-message">Message</label>
          <textarea id="contact-message" name="message" rows={4} maxLength={contactLimits.message} required {...fieldAttributes("message")} />
          {fieldError("message")}
        </div>
        <div>
          <label htmlFor="contact-url">Link <span data-contact-optional>(optional)</span></label>
          <input id="contact-url" name="url" type="url" inputMode="url" maxLength={contactLimits.url} placeholder="https://" {...fieldAttributes("url")} />
          {fieldError("url")}
        </div>
        <div data-contact-actions>
          {mode === "cloudflare" && <div ref={widget} data-contact-verification data-challenge-shown={challengeShown || undefined} />}
          <button type="submit" disabled={!ready || pending || (mode === "cloudflare" && !token)}>Send</button>
          {mode === "demo" && ready && <p>Preview only. Submitting here won't send email.</p>}
        </div>
        <p id="contact-status" role="status">{status}</p>
      </form>
      {previewEmail && <details open data-contact-preview-email>
        <summary>Preview inbox</summary>
        <p>To {previewEmail.to}</p>
        <p>From {previewEmail.from.name} &lt;{previewEmail.from.email}&gt;</p>
        <p>Reply to {previewEmail.replyTo}</p>
        <p>Subject {previewEmail.subject}</p>
        <pre>{previewEmail.text}</pre>
      </details>}
    </div>
  );
}
