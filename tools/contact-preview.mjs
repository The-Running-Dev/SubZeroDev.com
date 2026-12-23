import { createServer } from "node:http";
import { Readable } from "node:stream";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { handleRequest } from "../tests/build/static-server.ts";
import { createContactWorker } from "../worker/contact.mjs";
import { connectPreviewEmail } from "./contact-preview-email.mjs";

const dist = resolve(process.env.CONTACT_PREVIEW_DIST ?? fileURLToPath(new URL("../site/generated/app-preview/site/dist", import.meta.url)));
const deliver = process.argv.includes("--deliver");
const port = Number(process.env.CONTACT_PREVIEW_PORT ?? (deliver ? 8084 : 8083));
const host = process.env.CONTACT_PREVIEW_HOST ?? "127.0.0.1";
const allowedHosts = new Set([`localhost:${port}`, `127.0.0.1:${port}`]);
if (deliver && host !== "127.0.0.1") throw new Error("The email-delivery preview must bind to loopback.");
const configured = deliver ? JSON.parse(await readFile(new URL("../private/contact-delivery.json", import.meta.url), "utf8")) : undefined;
const from = configured?.from ?? "contact@notify.subzerodev.com";
const to = configured?.to ?? "verified-cv-inbox@example.invalid";
const delivery = deliver ? await connectPreviewEmail({
  token: process.env.CLOUDFLARE_API_TOKEN,
  account: process.env.CLOUDFLARE_ACCOUNT_ID,
  sendFrom: from,
  to,
}) : undefined;

const server = createServer(async (req, res) => {
  try {
    if (!allowedHosts.has(req.headers.host)) {
      res.writeHead(403).end();
      return;
    }
    const origin = `http://${req.headers.host}`;
    const url = new URL(req.url ?? "/", origin);
    if (url.pathname !== "/api/contact") {
      await handleRequest(dist, req.url ?? "/", res);
      return;
    }
    const worker = createContactWorker(async (_url, init) => Response.json({
      success: init.body.get("response") === "local-contact-preview",
      hostname: url.hostname,
      action: "contact",
    }));
    let previewEmail;
    const method = req.method ?? "GET";
    const request = new Request(url, {
      method,
      headers: req.headers,
      ...(method === "GET" || method === "HEAD" ? {} : { body: Readable.toWeb(req), duplex: "half" }),
    });
    const result = await worker.fetch(request, {
      CONTACT_ORIGINS: [origin],
      CONTACT_FROM: from,
      CONTACT_TO: to,
      TURNSTILE_SECRET_KEY: "local-test-only",
      CONTACT_LIMIT: { limit: async () => ({ success: true }) },
      EMAIL: { send: async (email) => {
        if (!delivery) { previewEmail = email; return; }
        try { await delivery.send(email); }
        catch (error) {
          console.error(error instanceof Error ? error.message : "Cloudflare delivery failed.");
          throw error;
        }
      } },
    });
    const body = await result.json();
    res.writeHead(result.status, Object.fromEntries(result.headers)).end(JSON.stringify({
      ...body, previewEmail, ...(delivery && result.status === 202 ? { delivery: "cloudflare" } : {}),
    }));
  } catch {
    if (!res.headersSent) res.writeHead(503, { "Content-Type": "application/json", "Cache-Control": "no-store" });
    res.end(JSON.stringify({ code: "unavailable" }));
  }
});

server.listen(port, host, () => console.log(`Contact test preview at http://localhost:${port}/contact/ (${deliver ? "Cloudflare email delivery" : "capture only"})`));
