// The publish-release job's endpoint read-back, after the Compose redeploy
// is triggered (design/30-slices.md § S10.11; contract's V15). Runs only
// under `vitest.publish.config.ts`'s own job — same convention as this
// directory's other gate tests: a plain `vitest run` never reaches the
// network.
//
// V15 reuses `pollForCommit` and `assertUnknownPathResponse` unchanged and
// names no byte-match check for static routes here — the container's bytes were already
// asserted equal to the emitted tree in `image-gate` (S9), and this read-back
// exists to prove the *redeploy* landed, not to re-derive the container's
// own correctness. The additional dynamic application check below compares the exact emitted documents.

import { createHash, randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { routes } from "../../src/app/routes";
import { missRootEntry } from "../../src/artifact";
import type { AbsoluteUrl, CommitId } from "../../src/content";
import { assertUnknownPathResponse, deploymentPollRetry, pollForCommit, readBuildMarker } from "../../src/verification";
import { unknownPathUrl } from "./unknown-path-url";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, "../../site/dist");

const pins = JSON.parse(readFileSync(resolve(here, "../../site/applications.pin.json"), "utf8")) as Record<string, { sha256: string }>;
const digest = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

const commit = process.env.GITHUB_SHA as CommitId;
const siteUrl = process.env.SITE_URL as AbsoluteUrl;

describe("S10.11 — the redeployed endpoint serves the exact commit and answers an unknown path with 404", () => {
  it("pollForCommit and assertUnknownPathResponse both return ok: true", async () => {
    const result = await pollForCommit(siteUrl, commit, deploymentPollRetry);
    expect(result.ok).toBe(true);

    for (const { path } of routes) {
      const response = await fetch(new URL(path, siteUrl));
      expect(response.status, path).toBe(200);
      const html = await response.text();
      expect(readBuildMarker(html), path).toEqual({ ok: true, value: commit });
      const asset = html.match(/src="((?:\.|\.\.(?:\/\.\.)*)\/assets\/app-[\w-]+\.js)"/)?.[1];
      expect(asset, path).toBeDefined();
      if (path === "/") {
        const bundle = await fetch(new URL(asset!, response.url));
        expect(bundle.status).toBe(200);
        expect(bundle.headers.get("content-type")).toMatch(/javascript/);
      }
    }

    // The dynamic application routes are not among the static apex routes.
    // Compare the public HTTP responses with the exact emitted release image.
    for (const slug of Object.keys(pins)) {
      for (const depth of ["", "evidence/", "full/"]) {
        const path = `/applications/${slug}/${depth}`;
        const response = await fetch(new URL(path, siteUrl));
        expect(response.status, path).toBe(200);
        const served = new Uint8Array(await response.arrayBuffer());
        const emitted = readFileSync(resolve(distDir, "applications", slug, depth, "index.html"));
        expect(digest(served), path).toBe(digest(emitted));
        expect(Buffer.from(served).toString("utf8"), path).toContain('content="noindex, nofollow"');
        console.log(`Verified ${path}: HTTP 200, exact release bytes ${digest(served)}`);
      }
    }

    const emittedMissDocument = readFileSync(resolve(distDir, missRootEntry), "utf8");
    const response = await fetch(unknownPathUrl(siteUrl, `${randomUUID()}-does-not-exist`));
    const body = await response.text();

    expect(assertUnknownPathResponse({ status: response.status, body }, emittedMissDocument)).toEqual(
      { ok: true, value: null },
    );
  }, 320_000);
});

const evidenceHosts = new Set([
  "subzerodev.com", "blog.subzerodev.com", "portfolio.subzerodev.com",
  "podcasts.subzerodev.com", "workflows.subzerodev.com", "goose-in-the-bus-lane.subzerodev.com",
  "adventures.subzerodev.com",
]);

it("reads the published applications' first-party evidence addresses without authentication", async () => {
  const links = new Map<string, Set<string>>();
  for (const slug of Object.keys(pins)) {
    const html = readFileSync(resolve(distDir, "applications", slug, "full", "index.html"), "utf8");
    const embedded = html.match(/<script\b[^>]*\bid="application"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    expect(embedded, slug).toBeDefined();
    const document = JSON.stringify(JSON.parse(embedded!));
    for (const match of document.matchAll(/https:\/\/[^\s"\\)]+/g)) {
      const url = new URL(match[0]);
      if (!evidenceHosts.has(url.hostname) || url.username || url.password) continue;
      const fragment = url.hash.slice(1);
      url.hash = "";
      const fragments = links.get(url.href) ?? new Set<string>();
      if (fragment && url.hostname === "workflows.subzerodev.com") fragments.add(fragment);
      links.set(url.href, fragments);
    }
  }

  const queue = [...links];
  const failures: string[] = [];
  let cursor = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (cursor < queue.length) {
      const [address, fragments] = queue[cursor++]!;
      let result = "";
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await fetch(address, { signal: AbortSignal.timeout(15_000) });
          const body = await response.text();
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          for (const fragment of fragments) {
            if (!body.includes(`id="${fragment}"`)) throw new Error(`Missing #${fragment}`);
          }
          if (address.endsWith("/feed.xml") && !/<rss\b/.test(body)) throw new Error("RSS body missing");
          console.log(`Evidence ${response.status}: ${address}${fragments.size ? " anchors: " + [...fragments].join(", ") : ""}`);
          result = "";
          break;
        } catch (error) {
          result = `${address}: ${String(error)}`;
        }
      }
      if (result) failures.push(result);
    }
  }));
  console.log(`Checked ${links.size} unique first-party evidence addresses; ${failures.length} failed`);
  expect(failures).toEqual([]);
}, 540_000);
