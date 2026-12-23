import { contactLimits, contactTopics, emailAddress, validateContactFields } from "./contact-fields.mjs";
const maxBodyBytes = 32 * 1024;

function response(status, code, properties = {}) {
  return Response.json({ code, ...properties }, { status, headers: { "Cache-Control": "no-store" } });
}

async function readJson(request) {
  if (Number(request.headers.get("Content-Length")) > maxBodyBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let text = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(text + decoder.decode());
      bytes += value.byteLength;
      if (bytes > maxBodyBytes) {
        await reader.cancel();
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function ready(env) {
  return env.TURNSTILE_SECRET_KEY && emailAddress.test(env.CONTACT_FROM ?? "") &&
    emailAddress.test(env.CONTACT_TO ?? "") && env.CONTACT_LIMIT && env.EMAIL;
}

export function createContactWorker(verify = fetch) {
  return {
    async fetch(request, env) {
      const target = new URL(request.url);
      if (target.pathname !== "/api/contact" || !env.CONTACT_ORIGINS?.includes(target.origin)) return response(404, "not_found");
      if (request.method === "GET") {
        return env.TURNSTILE_SITE_KEY && ready(env)
          ? response(200, "ready", { siteKey: env.TURNSTILE_SITE_KEY })
          : response(503, "unavailable");
      }
      if (request.method !== "POST") {
        const reply = response(405, "method_not_allowed");
        reply.headers.set("Allow", "GET, POST");
        return reply;
      }
      if (request.headers.get("Origin") !== target.origin) return response(403, "origin_rejected");
      if (request.headers.get("Content-Type")?.split(";")[0]?.trim().toLowerCase() !== "application/json") {
        return response(415, "invalid_content_type");
      }
      if (!ready(env)) return response(503, "unavailable");

      try {
        const key = request.headers.get("CF-Connecting-IP") || "unknown";
        if (!(await env.CONTACT_LIMIT.limit({ key })).success) return response(429, "rate_limited");
        const data = await readJson(request);
        if (!data || typeof data !== "object" || Array.isArray(data) ||
          Object.keys(data).some((key) => key !== "token" && !Object.hasOwn(contactLimits, key))) return response(400, "invalid_fields");
        const { clean: input, errors } = validateContactFields(data);
        if (Object.keys(errors).length) return response(400, "invalid_fields", { fields: errors });
        const token = typeof data.token === "string" && data.token.length <= 2048 ? data.token.trim() : "";
        if (!token) return response(403, "challenge_failed");
        const verification = await verify("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
          method: "POST",
          body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
          signal: AbortSignal.timeout(5000),
        });
        if (!verification.ok) return response(503, "unavailable");
        const challenge = await verification.json();
        if (!challenge.success || challenge.hostname !== target.hostname || challenge.action !== "contact") {
          return response(403, "challenge_failed");
        }

        await env.EMAIL.send({
          from: env.CONTACT_FROM,
          to: env.CONTACT_TO,
          replyTo: input.email,
          subject: `SubZeroDev contact — ${contactTopics[input.topic]}`,
          text: [`Name: ${input.name}`, `Email: ${input.email}`, ...(input.url ? [`Link: ${input.url}`] : []), "", input.message].join("\n"),
        });
        return response(202, "accepted");
      } catch {
        return response(503, "unavailable");
      }
    },
  };
}

export default createContactWorker();
