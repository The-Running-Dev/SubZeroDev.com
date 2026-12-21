// Reads the real output of `npm run build` off disk, same as
// emitted-document.test.ts — this file's own vitest config
// (vitest.build.config.ts) is the only one that includes it.
//
// Drives Chromium against `site/dist` served over a local static server
// (90-decisions.md, 2026-08-06) to prove `V2`: a route document triggers
// zero requests beyond the navigation document itself.

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { redirectDocuments } from "../../src/content";
import { assertNoAdditionalRequests, assertRedirectOnly } from "../../src/verification";
import type { RequestRecord } from "../../src/verification";
import { captureRedirect, captureRequests } from "./browser-capture";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, "../../site/dist");

let server: StaticServer;

beforeAll(async () => {
  server = await startStaticServer(distDir);
});

afterAll(async () => {
  await server.close();
});

describe("S8.2 — the emitted apex document triggers no request beyond its own navigation", () => {
  it("produces exactly one RequestRecord, the navigation, initiatedByTester true", async () => {
    const records = await captureRequests(server.url + "/");
    expect(records).toHaveLength(1);
    expect(records[0]!.initiatedByTester).toBe(true);
  });
});

describe("S21.10 — each redirect document triggers exactly one further request, the navigation to its target", () => {
  it.each(redirectDocuments.map((r) => [r.path, r.target] as const))("%s", async (path, target) => {
    const records = await captureRedirect(server.url + path, target);
    expect(records.filter((r) => r.initiatedByTester)).toHaveLength(1);
    expect(records.filter((r) => !r.initiatedByTester)).toHaveLength(1);
    expect(assertRedirectOnly(records, target)).toEqual({ ok: true, value: null });
  });
});

describe("S8.3 — the emitted miss document triggers no request beyond its own navigation", () => {
  it("produces exactly one RequestRecord, the navigation, initiatedByTester true", async () => {
    const records = await captureRequests(server.url + "/404");
    expect(records).toHaveLength(1);
    expect(records[0]!.initiatedByTester).toBe(true);
  });
});

describe("S8.4 — assertNoAdditionalRequests", () => {
  const navigation: RequestRecord = {
    url: "http://127.0.0.1/",
    resourceType: "document",
    initiatedByTester: true,
  };

  it("returns ok: true for a capture with only the navigation record", () => {
    expect(assertNoAdditionalRequests([navigation])).toEqual({ ok: true, value: null });
  });

  it("returns UnexpectedRequest naming the extra record's url for one additional record", () => {
    const extra: RequestRecord = {
      url: "http://127.0.0.1/favicon.ico",
      resourceType: "other",
      initiatedByTester: false,
    };
    const result = assertNoAdditionalRequests([navigation, extra]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({ code: "UnexpectedRequest", observed: extra.url });
    }
  });

  it("returns three errors in one Result for three additional records", () => {
    const extras: RequestRecord[] = ["/a", "/b", "/c"].map((path) => ({
      url: `http://127.0.0.1${path}`,
      resourceType: "other",
      initiatedByTester: false,
    }));
    const result = assertNoAdditionalRequests([navigation, ...extras]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(3);
    }
  });
});

describe("S21.9 — assertRedirectOnly", () => {
  const target = "https://portfolio.subzerodev.com/" as import("../../src/content").AbsoluteUrl;
  const navigation: RequestRecord = {
    url: "http://127.0.0.1/cv/",
    resourceType: "document",
    initiatedByTester: true,
  };
  const followed: RequestRecord = { url: target, resourceType: "document", initiatedByTester: false };
  const extra: RequestRecord = {
    url: "http://127.0.0.1/favicon.ico",
    resourceType: "other",
    initiatedByTester: false,
  };

  it("returns ok: true for the navigation document plus exactly one navigation to target", () => {
    expect(assertRedirectOnly([navigation, followed], target)).toEqual({ ok: true, value: null });
  });

  it("returns RedirectNotFollowed for a capture with no navigation to target", () => {
    const result = assertRedirectOnly([navigation], target);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.map((e) => e.code)).toEqual(["RedirectNotFollowed"]);
  });

  it("returns UnexpectedRequest for any other record", () => {
    const result = assertRedirectOnly([navigation, followed, extra], target);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.map((e) => e.code)).toEqual(["UnexpectedRequest"]);
  });

  it("returns both for a capture with an extra record and no navigation to target", () => {
    const result = assertRedirectOnly([navigation, extra], target);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((e) => e.code).sort()).toEqual(["RedirectNotFollowed", "UnexpectedRequest"]);
    }
  });

  it("does not accept a second navigation to target", () => {
    const result = assertRedirectOnly([navigation, followed, followed], target);
    expect(result.ok).toBe(false);
  });
});
