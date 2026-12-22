// The in-CI image gate (design/30-slices.md § S9.3–S9.6). Runs only under
// `vitest.image-gate.config.ts`'s own job, against a container the shared
// container workflow has already built from `site/dist` and
// `site/server/default.conf` and started at `SMOKE_URL` (`SERVED_BASE_URL`
// when run by hand) — same convention as `vitest.build.config.ts` and
// `vitest.link-check.config.ts`: a plain `vitest run` never reaches a
// container or the network.
//
// S9.6 — no cookie, no application-chosen cache-control directive, no
// tracking or rewrite header — is asserted here directly over the response's
// headers (R4 observed rather than argued from `serverConfig()`'s text); it
// has no dedicated contract function.

import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { missRootEntry } from "../../src/artifact";
import type { CommitId } from "../../src/content";
import {
  assertImageIdentity,
  assertServedBytesMatchEmitted,
  assertUnknownPathResponse,
  readBuildMarker,
} from "../../src/verification";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, "../../site/dist");

const commit = process.env.GITHUB_SHA as CommitId;
const imageTag = process.env.GITHUB_SHA as string;
const baseUrl = process.env.SMOKE_URL ?? process.env.SERVED_BASE_URL ?? "http://localhost:8080";

// S21.11 — V11 covers the apex and the two redirect documents, each compared
// against its own emitted document.
describe.each([
  ["the apex", "/", "index.html"],
  ["the investors page", "/investors/", "investors/index.html"],
  ["the CV redirect document", "/cv/", "cv/index.html"],
  ["the portfolio redirect document", "/portfolio/", "portfolio/index.html"],
] as const)("S9.3/S9.4/S21.11 — the running image serves %s byte for byte, tagged with its commit", (_name, path, emittedPath) => {
  it("assertServedBytesMatchEmitted and assertImageIdentity both return ok: true", async () => {
    const emitted = readFileSync(resolve(distDir, emittedPath));
    const response = await fetch(`${baseUrl}${path}`);
    const servedBytes = new Uint8Array(await response.arrayBuffer());
    const servedHtml = new TextDecoder().decode(servedBytes);

    expect(assertServedBytesMatchEmitted(servedBytes, new Uint8Array(emitted))).toEqual({
      ok: true,
      value: null,
    });

    const marker = readBuildMarker(servedHtml);
    expect(marker.ok).toBe(true);
    if (!marker.ok) return;

    expect(assertImageIdentity(imageTag, marker.value, commit)).toEqual({
      ok: true,
      value: null,
    });
  });
});

// S30.10 — a path below /investors/ that nothing was built for is still the emitted miss document with
// a bare 404, not the investors page and not a directory listing.
describe("S30.10 — an unknown path below /investors/ answers the emitted miss document with a bare 404", () => {
  it("assertUnknownPathResponse returns ok: true", async () => {
    const emittedMissDocument = readFileSync(resolve(distDir, missRootEntry), "utf8");
    const response = await fetch(`${baseUrl}/investors/${randomUUID()}-does-not-exist/`);
    const body = await response.text();

    expect(assertUnknownPathResponse({ status: response.status, body }, emittedMissDocument)).toEqual({
      ok: true,
      value: null,
    });
  });
});

describe("S9.5/S9.6 — a unique unknown path answers the emitted miss document with a bare 404", () => {
  it("assertUnknownPathResponse returns ok: true, and the response carries no cookie, cache-control or tracking header", async () => {
    const emittedMissDocument = readFileSync(resolve(distDir, missRootEntry), "utf8");
    const response = await fetch(`${baseUrl}/${randomUUID()}-does-not-exist`);
    const body = await response.text();

    expect(assertUnknownPathResponse({ status: response.status, body }, emittedMissDocument)).toEqual({
      ok: true,
      value: null,
    });

    expect(response.headers.has("set-cookie")).toBe(false);
    expect(response.headers.has("cache-control")).toBe(false);
    for (const name of response.headers.keys()) {
      expect(name.toLowerCase().startsWith("x-")).toBe(false);
    }
  });
});
