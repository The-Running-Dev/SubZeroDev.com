// S38.1 — `V21`: what loading each published page requests, in a browser over `site/dist`, and the pure
// assertions beside it.

import { chromium } from "playwright";
import type { Browser, BrowserContext } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { origin } from "../../src/app/origin";
import { pitchDeckUrl, redirectDocuments } from "../../src/content";
import type { AbsoluteUrl } from "../../src/content";
import { assertNoAdditionalRequests, assertOnlyRequests, assertRedirectOnly } from "../../src/verification";
import type { RequestRecord } from "../../src/verification";
import { captureRedirect, captureRequests } from "./browser-capture";
import { serveBaseline } from "./deck-route";
import { appScript, distDir, pages } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

let server: StaticServer;
let browser: Browser;
beforeAll(async () => {
  server = await startStaticServer(distDir);
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
  await server.close();
});

const turnstile = "https://challenges.cloudflare.com";
const turnstileScript = `${turnstile}/turnstile/v0/api.js?render=explicit`;

// Loads `${base}${path}`, lets `prepare` answer what has to be answered, and records every request.
async function load(base: string, path: string, prepare?: (context: BrowserContext) => Promise<void>, inject?: string) {
  const context = await browser.newContext();
  try {
    await serveBaseline(context);
    await prepare?.(context);
    const page = await context.newPage();
    const records: RequestRecord[] = [];
    page.on("request", (r) =>
      records.push({ url: r.url(), resourceType: r.resourceType(), initiatedByTester: r.isNavigationRequest() && r.url() === `${base}${path}` }),
    );
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    if (inject !== undefined) {
      await page.evaluate(`fetch(${JSON.stringify(inject)}).catch(() => {})`);
    }
    await page.waitForTimeout(300);
    return records;
  } finally {
    await context.close();
  }
}

// The release's host, answered from the built tree, with the Worker and Turnstile stubbed.
const releaseHost = async (context: BrowserContext): Promise<void> => {
  await context.route(`${origin}/**`, async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/api/contact") return route.fulfill({ json: { code: "ready", siteKey: "test-key" } });
    return route.fulfill({ response: await route.fetch({ url: `${server.url}${path}` }) });
  });
  await context.route(`${turnstile}/**`, (route) =>
    route.fulfill({ contentType: "text/javascript", body: "window.turnstile = { render: () => 'widget', reset() {}, remove() {} };" }),
  );
};

const expectedOn = (base: string, path: string): string[] => [
  `${base}/${appScript()}`,
  ...(path === "/investors/" ? [pitchDeckUrl] : []),
];

// `/in-the-wild/` may also load its own pictures (`N9`).
const picturesOn = (base: string, path: string): string | undefined =>
  path === "/in-the-wild/" ? `${base}/live-projects` : undefined;

describe("V21 — each published page requests what it may and nothing else", () => {
  it.each(pages.map((p) => p.path))("%s", async (path) => {
    const records = await load(server.url, path);
    const expected = expectedOn(server.url, path);
    expect(assertOnlyRequests(records, expected, picturesOn(server.url, path))).toEqual({ ok: true, value: null });
    for (const url of expected) expect(records.map((r) => r.url)).toContain(url);
  });

  it("/contact/ on the release's host asks the Worker once, then loads Turnstile's script", async () => {
    const records = await load(origin, "/contact/", releaseHost);
    const expected = [`${origin}/${appScript()}`, `${origin}/api/contact`, turnstileScript];
    expect(assertOnlyRequests(records, expected, turnstile)).toEqual({ ok: true, value: null });
    expect(records.filter((r) => !r.initiatedByTester).map((r) => r.url)).toEqual(expected);
  });

  it.each(pages.map((p) => p.path))("one added request fails %s", async (path) => {
    const added = `${server.url}/added`;
    const records = await load(server.url, path, undefined, added);
    const result = assertOnlyRequests(records, expectedOn(server.url, path), picturesOn(server.url, path));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.map((e) => e.observed)).toEqual([added]);
  });

  it("the miss document requests nothing", async () => {
    const records = await captureRequests(`${server.url}/nothing-here`);
    expect(records).toHaveLength(1);
    expect(assertNoAdditionalRequests(records)).toEqual({ ok: true, value: null });
  });

  it.each(redirectDocuments.map((r) => [r.path, r.target] as const))("%s redirects and requests nothing else", async (path, target) => {
    const records = await captureRedirect(server.url + path, target);
    expect(records.filter((r) => r.initiatedByTester)).toHaveLength(1);
    expect(records.filter((r) => !r.initiatedByTester)).toHaveLength(1);
    expect(assertRedirectOnly(records, target)).toEqual({ ok: true, value: null });
  });
});

const record = (url: string, initiatedByTester = false, resourceType = "other"): RequestRecord => ({ url, resourceType, initiatedByTester });
const navigation = record("http://127.0.0.1/", true, "document");

describe("assertOnlyRequests", () => {
  const script = "http://127.0.0.1/assets/app-x.js";

  it("admits each expected URL once, and any number to the open origin", () => {
    const records = [navigation, record(script), record(`${turnstile}/a`), record(`${turnstile}/a`)];
    expect(assertOnlyRequests(records, [script], turnstile)).toEqual({ ok: true, value: null });
  });

  it("rejects a second copy, an unknown URL and a look-alike of the open origin", () => {
    const records = [navigation, record(script), record(script), record(`${turnstile}.evil.example/a`)];
    const result = assertOnlyRequests(records, [script], turnstile);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.map((e) => e.observed)).toEqual([script, `${turnstile}.evil.example/a`]);
  });
});

describe("S8.4 — assertNoAdditionalRequests", () => {
  it("returns ok: true for a capture with only the navigation record", () => {
    expect(assertNoAdditionalRequests([navigation])).toEqual({ ok: true, value: null });
  });

  it("returns one UnexpectedRequest for each additional record, naming its url", () => {
    const result = assertNoAdditionalRequests([navigation, ...["/a", "/b", "/c"].map((p) => record(`http://127.0.0.1${p}`))]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((e) => e.observed)).toEqual(["http://127.0.0.1/a", "http://127.0.0.1/b", "http://127.0.0.1/c"]);
    }
  });
});

describe("S21.9 — assertRedirectOnly", () => {
  const target = "https://portfolio.subzerodev.com/" as AbsoluteUrl;
  const followed = record(target, false, "document");
  const extra = record("http://127.0.0.1/favicon.ico");
  const codes = (records: RequestRecord[]) => {
    const result = assertRedirectOnly(records, target);
    return result.ok ? [] : result.errors.map((e) => e.code).sort();
  };

  it.each([
    ["the navigation and one to the target", [navigation, followed], []],
    ["no navigation to the target", [navigation], ["RedirectNotFollowed"]],
    ["another record as well", [navigation, followed, extra], ["UnexpectedRequest"]],
    ["another record and no navigation", [navigation, extra], ["RedirectNotFollowed", "UnexpectedRequest"]],
    ["a second navigation to the target", [navigation, followed, followed], ["UnexpectedRequest"]],
  ])("%s", (_name, records, expected) => {
    expect(codes(records)).toEqual(expected);
  });
});
