import { describe, expect, it, vi } from "vitest";
import { createContactWorker } from "../../worker/contact.mjs";

const origin = "https://subzerodev.com";
const valid = { topic: "consulting", name: "Visitor", email: "visitor@example.com", message: "Hello", url: "https://example.com/?project=a&stage=b", token: "challenge" };

function fixture(challenge = { success: true, hostname: "subzerodev.com", action: "contact" }) {
  const verify = vi.fn(async () => Response.json(challenge));
  const send = vi.fn(async () => {});
  const limit = vi.fn(async () => ({ success: true }));
  const env = {
    CONTACT_ORIGINS: [origin, "https://www.subzerodev.com"],
    CONTACT_FROM: "contact@notify.subzerodev.com",
    CONTACT_TO: "inbox@example.com",
    TURNSTILE_SECRET_KEY: "test-secret",
    TURNSTILE_SITE_KEY: "public-site-key",
    CONTACT_LIMIT: { limit },
    EMAIL: { send },
  };
  const worker = createContactWorker(verify);
  const call = (data: unknown = valid, headers?: Record<string, string>) => worker.fetch(new Request(`${origin}/api/contact`, {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json", ...headers },
    body: JSON.stringify(data),
  }), env);
  return { call, send, verify, limit, worker, env };
}

describe("contact Worker", () => {
  it("exposes the public widget key and release revision on configured hosts", async () => {
    const { worker, env } = fixture();
    const revision = "a".repeat(40);
    for (const host of env.CONTACT_ORIGINS) {
      const request = new Request(`${host}/api/contact`);
      const reply = await worker.fetch(request, { ...env, CONTACT_REVISION: revision });
      expect(reply.status).toBe(200);
      expect(reply.headers.get("Cache-Control")).toBe("no-store");
      expect(await reply.json()).toEqual({ code: "ready", siteKey: "public-site-key", revision });
      expect((await worker.fetch(request, { ...env, TURNSTILE_SECRET_KEY: "" })).status).toBe(503);
    }
    expect((await worker.fetch(new Request("https://example.com/api/contact"), env)).status).toBe(404);
  });

  it("returns field-specific errors without attempting delivery", async () => {
    const { call, verify, send } = fixture();
    const reply = await call({ ...valid, name: " ", email: "wrong", message: "" });
    expect(reply.status).toBe(400);
    expect(await reply.json()).toEqual({
      code: "invalid_fields",
      fields: { name: "Enter your name.", email: "Enter a valid email address.", message: "Enter your message." },
    });
    expect(verify).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it.each([["consulting", "Consulting"], ["job", "Job Opportunity"], ["personal", "Personal"]])("delivers %s to the fixed inbox", async (topic, label) => {
    const { call, send } = fixture();
    expect((await call({ ...valid, topic })).status).toBe(202);
    expect(send).toHaveBeenCalledExactlyOnceWith({
      to: "inbox@example.com",
      from: { email: "contact@notify.subzerodev.com", name: "SubZeroDev Contact" },
      replyTo: valid.email,
      subject: `[${label}] Visitor`,
      text: `Hello\n\n—\nVisitor · ${valid.email}\nLink: ${valid.url}\nSent via SubZeroDev.com`,
      html: expect.stringContaining('href="https://example.com/?project=a&amp;stage=b"'),
    });
  });

  it("preserves message line breaks, escapes visitor text, and omits the empty link row", async () => {
    const { call, send } = fixture();
    const message = 'Hello <team> & welcome.\r\n"Second line"';
    const reply = await call({ ...valid, name: "Avery\r\nMorgan & Co.", message, url: "" });
    expect(reply.status).toBe(202);
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({
      subject: "[Consulting] Avery Morgan & Co.",
      text: 'Hello <team> & welcome.\n"Second line"\n\n—\nAvery Morgan & Co. · visitor@example.com\nSent via SubZeroDev.com',
      html: expect.stringContaining("Hello &lt;team&gt; &amp; welcome.<br>&quot;Second line&quot;"),
    }));
    expect(send).not.toHaveBeenCalledWith(expect.objectContaining({
      html: expect.stringContaining("<strong>Link</strong>"),
    }));
  });

  it.each([
    { topic: "other" }, { message: " " }, { url: "javascript:alert(1)" },
    { email: "visitor@example.com\r\nBcc: other@example.com" }, { to: "other@example.com" }, { message: "x".repeat(33000) },
  ])("rejects malformed or oversized submissions before verification", async (patch) => {
    const { call, verify, send } = fixture();
    expect((await call({ ...valid, ...patch })).status).toBe(400);
    expect(verify).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects an incorrect origin and rate-limited requests before verification", async () => {
    const { call, verify, limit } = fixture();
    expect((await call(valid, { Origin: "https://other.example.com" })).status).toBe(403);
    limit.mockResolvedValue({ success: false });
    expect((await call()).status).toBe(429);
    expect(verify).not.toHaveBeenCalled();
  });

  it.each([
    { success: false, hostname: "subzerodev.com", action: "contact" },
    { success: true, hostname: "other.example.com", action: "contact" },
    { success: true, hostname: "subzerodev.com", action: "other" },
  ])("requires a successful challenge for this host and action", async (challenge) => {
    const { call, send } = fixture(challenge);
    expect((await call()).status).toBe(403);
    expect(send).not.toHaveBeenCalled();
  });

  it("fails transparently when email sending fails", async () => {
    const { call, send } = fixture();
    send.mockRejectedValue(new Error("Delivery failed"));
    const reply = await call();
    expect(reply.status).toBe(503);
    expect(await reply.json()).toEqual({ code: "unavailable" });
  });
});
