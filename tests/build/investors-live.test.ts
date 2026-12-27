// S31 and S38.3 — the live read, in a browser over `/investors/` as published.
//
// Two ways of answering the page's one request. For the cases a browser tool can answer whole, the
// request is routed to a reply made here. For size and time, which need pieces that arrive over time, a
// local server sends them, and serves the built page and script with that one address replaced.
// Neither says anything about what `Data` serves (V19); `npm run check-live-deck` does.

// The functions given to `page.evaluate` run in the browser, which this program's types do not describe.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const document: any;
declare const window: any;
declare const location: any;
type Element = any;

import { createHash } from "node:crypto";
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";

import { chromium } from "playwright";
import type { Browser, BrowserContext, Page, Route } from "playwright";
import { pageHeadingClass } from "subzerodev-platform-ui-masthead";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { renderPitchDeck } from "../../src/composition";
import { pitchDeckMaxBytes, pitchDeckUrl } from "../../src/content";
import type { PitchDeck } from "../../src/content";
import { primitives } from "../../src/presentation";
import { assertDeckContent, assertDeckRequestOnly } from "../../src/verification";
import type { RequestRecord } from "../../src/verification";
import { fetchedBaseline } from "../helpers/fetched-baseline";
import { baselineJson, corsHeaders, fulfillJson } from "./deck-route";
import { observeDeck } from "./deck-observer";
import { appScript, distDir } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const baseline = fetchedBaseline();
const sha = (bytes: string | Buffer): string => createHash("sha256").update(bytes).digest("hex");

let server: StaticServer;
let browser: Browser;
const url = (path: string): string => `${server.url}${path}`;
beforeAll(async () => {
  server = await startStaticServer(distDir);
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
  await server.close();
});

// The app runs the live read once it has taken the page over, and the stage's controls are the sign.
async function open(page: Page, path = "/investors/"): Promise<void> {
  await page.goto(url(path), { waitUntil: "load" });
  await page.locator('.deck [data-part="controls"]').waitFor();
}
// The app's own script is on every page (`V21`); `V17` is about what the deck page asks for beyond it.
const beyondTheApp = (requests: readonly RequestRecord[]): RequestRecord[] => requests.filter((r) => r.url !== url(`/${appScript()}`));

const changed = (edit: (deck: any) => void): string => {
  const deck = JSON.parse(baselineJson());
  edit(deck);
  return JSON.stringify(deck, null, 2) + "\n";
};

async function withPage<T>(body: (page: Page, context: BrowserContext, requests: RequestRecord[]) => Promise<T>): Promise<T> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  try {
    const page = await context.newPage();
    const requests: RequestRecord[] = [];
    page.on("request", (r) =>
      requests.push({ url: r.url(), resourceType: r.resourceType(), initiatedByTester: r.isNavigationRequest() && r.url() === url("/investors/") }),
    );
    return await body(page, context, requests);
  } finally {
    await context.close();
  }
}

const regionHtml = (page: Page): Promise<string> =>
  page.evaluate(() => [...document.querySelectorAll(".deck > nav, .deck > section")].map((e: Element) => e.outerHTML).join(""));
const closing = (page: Page): Promise<string> => page.evaluate(() => document.querySelector(".deck > p").textContent);
const settle = (page: Page): Promise<void> => page.waitForLoadState("networkidle");

describe("S31.1 — a live document equal to the baseline", () => {
  it("makes exactly one request and leaves the deck region's markup as it was", async () => {
    await withPage(async (page, context, requests) => {
      await context.route(pitchDeckUrl, fulfillJson(baselineJson()));
      await open(page);
      const before = await regionHtml(page);
      await settle(page);
      await page.waitForTimeout(300);
      expect(await regionHtml(page)).toBe(before);
      expect(await page.locator(".deck").getAttribute("data-state")).toBe("baseline");
      expect(assertDeckRequestOnly(beyondTheApp(requests), pitchDeckUrl).ok).toBe(true);
      expect(requests.filter((r) => r.url === pitchDeckUrl)).toHaveLength(1);
    });
  });
});

describe("S31.2 / V18 — a different valid deck is shown", () => {
  it("shows the document served, its digest, and every field in order, with no file of the site changed", async () => {
    const body = changed((deck) => {
      deck.sections[1].heading = "A heading the live deck changed";
      deck.sections[2].lead = ["A lead the live deck changed."];
    });
    await withPage(async (page, context) => {
      await context.route(pitchDeckUrl, fulfillJson(body));
      await open(page);
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "live");
      const result = assertDeckContent(await observeDeck(page), JSON.parse(body) as PitchDeck);
      expect(result.ok ? [] : result.errors).toEqual([]);
      expect(await closing(page)).toContain(sha(body).slice(0, 12));
      expect(await closing(page)).not.toContain("saved copy");
    });
  });

  it("produces the markup `renderPitchDeck` returns, compared as parsed DOM (V18)", async () => {
    const body = changed((deck) => {
      deck.sections[1].heading = `Five characters & < > " ' stay text`;
    });
    const expected = renderPitchDeck(
      JSON.parse(body) as PitchDeck,
      { sha256: sha(body), state: "live" },
      { deck: primitives.deck.className, meta: primitives.meta.className, link: primitives.link.className, heading: pageHeadingClass },
    );
    await withPage(async (page, context) => {
      await context.route(pitchDeckUrl, fulfillJson(body));
      await open(page);
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "live");
      // Both sides as the parser writes them, without what the stage adds: its two own elements, the
      // current slide's mark and the focus target's tab stop.
      const [shown, built] = await page.evaluate((html: string) => {
        const normal = (region: Element): string => {
          const copy = region.cloneNode(true) as Element;
          for (const added of copy.querySelectorAll(':scope > [data-part="controls"], :scope > [data-part="status"]')) added.remove();
          for (const el of copy.querySelectorAll("[data-current]")) el.removeAttribute("data-current");
          for (const el of copy.querySelectorAll("h1[tabindex], h2[tabindex]")) el.removeAttribute("tabindex");
          return copy.innerHTML;
        };
        const template = document.createElement("template");
        template.innerHTML = html;
        return [normal(document.querySelector(".deck")), normal(template.content.firstElementChild)];
      }, expected);
      expect(shown).toBe(built);
    });
  });
});

describe("S31.3 — every failure leaves the baseline and says so, with no second request", () => {
  const cases: ReadonlyArray<[string, (route: Route) => Promise<void>]> = [
    ["a 404", (r) => r.fulfill({ status: 404, headers: corsHeaders, body: "{}" })],
    ["a 500", (r) => r.fulfill({ status: 500, headers: corsHeaders, body: baselineJson() })],
    ["a refused connection", (r) => r.abort("connectionrefused")],
    ["a redirect", (r) => r.fulfill({ status: 302, headers: { ...corsHeaders, location: pitchDeckUrl + "?again" }, body: "" })],
    ["truncated JSON", fulfillJson(baselineJson().slice(0, 4000))],
    ["an empty object", fulfillJson("{}")],
    ["a deck at version 2", fulfillJson(changed((d) => { d.schemaVersion = 2; }))],
    ["a deck with an unapproved link", fulfillJson(changed((d) => { d.sections[0].links = [{ label: "x", href: "https://evil.example/x" }]; }))],
  ];
  it.each(cases)("%s", async (_name, handler) => {
    await withPage(async (page, context, requests) => {
      await context.route(pitchDeckUrl, handler);
      await open(page);
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "saved-copy");
      expect(await closing(page)).toContain(`version ${baseline.sha256.slice(0, 12)} · saved copy`);
      const result = assertDeckContent(await observeDeck(page), baseline.deck);
      expect(result.ok ? [] : result.errors).toEqual([]);
      await settle(page);
      expect(requests.filter((r) => r.url.startsWith(pitchDeckUrl))).toHaveLength(1);
    });
  });

  it("no cross-origin header (a second origin, since the browser tool adds the header itself)", async () => {
    let hits = 0;
    await withLocal(
      (_q, res) => { hits += 1; res.writeHead(200, { "content-type": "application/json" }); res.end(baselineJson()); },
      async (page) => {
        await waitState(page, "saved-copy");
        await page.waitForTimeout(300);
        expect(hits).toBeLessThanOrEqual(1);
      },
      { crossOrigin: true },
    );
  });

  it("no reply within eight seconds", async () => {
    await withPage(async (page, context, requests) => {
      await context.route(pitchDeckUrl, () => new Promise<void>(() => undefined));
      await open(page);
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "saved-copy", undefined, { timeout: 12_000 });
      expect(requests.filter((r) => r.url === pitchDeckUrl)).toHaveLength(1);
    });
  }, 20_000);
});

describe("S31.4 — markup in a live deck stays text", () => {
  it("shows an image tag and a closing script tag as text, and nothing runs or loads", async () => {
    const hostile = `<img src=x onerror="window.__ran=1"></script><script>window.__ran=1</script>`;
    const body = changed((deck) => { deck.sections[1].lead = [hostile]; deck.sections[1].heading = hostile; });
    await withPage(async (page, context, requests) => {
      await context.route(pitchDeckUrl, fulfillJson(body));
      await open(page);
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "live");
      await settle(page);
      expect(await page.evaluate(() => window.__ran)).toBeUndefined();
      expect(await page.locator(".deck > section").nth(1).locator("img").count()).toBe(0);
      expect(await page.locator(".deck > section").nth(1).locator("[data-part=lead]").textContent()).toBe(hostile);
      expect(requests.map((r) => r.url).filter((u) => u.includes("x"))).not.toContain(url("/investors/x"));
      expect(assertDeckRequestOnly(beyondTheApp(requests), pitchDeckUrl).ok).toBe(true);
    });
  });
});

describe("S31.5 — a live change keeps the reader's place", () => {
  const withLink = (id: string): string => id;
  it("keeps the slide, the focused link and the stage's own elements when another section changes", async () => {
    const linked = baseline.deck.sections.findIndex((s, i) => i > 0 && (s.links?.length ?? 0) > 0);
    expect(linked, "the real deck has a section with a link").toBeGreaterThan(0);
    const id = baseline.deck.sections[linked]!.id;
    const body = changed((deck) => { deck.sections[linked === 1 ? 2 : 1].heading = "Changed elsewhere"; });
    await withPage(async (page, context) => {
      let release: () => void = () => undefined;
      const gate = new Promise<void>((r) => { release = r; });
      await context.route(pitchDeckUrl, async (route) => { await gate; await fulfillJson(body)(route); });
      await open(page, `/investors/#${id}`);
      const section = page.locator(`.deck > section#${id}`);
      await section.locator("a").first().focus();
      await page.evaluate(() => {
        const deck = document.querySelector(".deck");
        (window as any).__stage = [deck.querySelector('[data-part="controls"]'), deck.querySelector('[data-part="progress"]'), deck.querySelector("[data-position]")];
      });
      const position = await page.locator("[data-position]").textContent();
      release();
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "live");
      expect(await page.locator(".deck > section[data-current]").getAttribute("id")).toBe(id);
      expect(await page.evaluate(() => document.activeElement.getAttribute("href"))).toBe(baseline.deck.sections[linked]!.links![0]!.href);
      expect(await page.locator("[data-position]").textContent()).toBe(position);
      expect(
        await page.evaluate(() => {
          const deck = document.querySelector(".deck");
          const now = [deck.querySelector('[data-part="controls"]'), deck.querySelector('[data-part="progress"]'), deck.querySelector("[data-position]")];
          return now.every((el: Element, i: number) => el === (window as any).__stage[i]);
        }),
      ).toBe(true);
    });
    void withLink;
  });

  it("keeps the control bar where it was in the stage's children after a replacement (S31.5, bar stays last in present mode)", async () => {
    const body = changed((deck) => { deck.sections[1].heading = "Changed elsewhere"; });
    await withPage(async (page, context) => {
      let release: () => void = () => undefined;
      const gate = new Promise<void>((r) => { release = r; });
      await context.route(pitchDeckUrl, async (route) => { await gate; await fulfillJson(body)(route); });
      await open(page);
      const place = (): Promise<{ bar: number; sections: number; mode: string | null }> =>
        page.evaluate(() => {
          const deck = document.querySelector(".deck");
          const kids = [...deck.children];
          return {
            bar: kids.indexOf(deck.querySelector('[data-part="controls"]')),
            sections: kids.filter((k: Element) => k.tagName === "SECTION").length,
            mode: deck.getAttribute("data-mode"),
          };
        });
      const before = await place();
      release();
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "live");
      const after = await place();
      expect(after.mode).toBe(before.mode);
      expect(after.bar).toBe(before.bar);
    });
  });

  it("keeps the position inside the list, and moves focus to that slide's heading, when the section is gone", async () => {
    const id = baseline.deck.sections[3]!.id;
    const body = changed((deck) => { deck.sections.splice(3, 1); });
    await withPage(async (page, context) => {
      let release: () => void = () => undefined;
      const gate = new Promise<void>((r) => { release = r; });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(String(e)));
      await context.route(pitchDeckUrl, async (route) => { await gate; await fulfillJson(body)(route); });
      await open(page, `/investors/#${id}`);
      await page.locator(`.deck > section#${id} h2`).evaluate((h: Element) => { h.setAttribute("tabindex", "-1"); h.focus(); });
      release();
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "live");
      const total = baseline.deck.sections.length - 1;
      const current = await page.locator(".deck > section[data-current]").count();
      expect(current).toBe(1);
      expect(await page.evaluate(() => document.activeElement.tagName)).toMatch(/^H[12]$/);
      expect(await page.locator("[data-position]").textContent()).toBe(`4 of ${total}`);
      expect(errors).toEqual([]);
    });
  });
});

describe("S38.3 — leaving the page ends the read, and coming back reads once more", () => {
  it("ends the request before the reply arrives, changes nothing, and asks again on return", async () => {
    const body = changed((deck) => { deck.sections[1].heading = "Read on the second visit"; });
    await withPage(async (page, context, requests) => {
      let release: () => void = () => undefined;
      const gate = new Promise<void>((r) => { release = r; });
      let asked = 0;
      await context.route(pitchDeckUrl, async (route) => {
        asked += 1;
        if (asked === 1) await gate;
        await fulfillJson(body)(route).catch(() => undefined);
      });
      const ended: string[] = [];
      const errors: string[] = [];
      page.on("requestfailed", (r) => ended.push(r.url()));
      page.on("pageerror", (e) => errors.push(String(e)));
      await open(page);
      const site = page.getByRole("navigation", { name: "Site navigation" });
      await site.getByRole("link", { name: "Testimonials", exact: true }).click();
      await page.waitForURL(url("/testimonials/"));
      await expect.poll(() => ended).toEqual([pitchDeckUrl]);
      const left = await page.locator("main").innerHTML();
      release();
      await page.waitForTimeout(300);
      expect(await page.locator("main").innerHTML()).toBe(left);
      expect(await page.locator("html").evaluate((root: any) => root.style.overflow)).toBe("");

      await site.getByRole("link", { name: "For Investors", exact: true }).click();
      await page.waitForFunction(() => document.querySelector(".deck")?.getAttribute("data-state") === "live");
      expect(requests.filter((r) => r.url === pitchDeckUrl)).toHaveLength(2);
      expect(errors).toEqual([]);
    });
  });
});

// ---- the cases that need pieces over time: a local server --------------------------------------

type Handler = (req: IncomingMessage, res: ServerResponse) => void;
async function withLocal<T>(
  handler: Handler,
  body: (page: Page, hits: IncomingMessage[]) => Promise<T>,
  options: { crossOrigin?: boolean } = {},
): Promise<T> {
  const hits: IncomingMessage[] = [];
  const html = readFileSync(resolve(distDir, "investors/index.html"), "utf8");
  const script = readFileSync(resolve(distDir, appScript()), "utf8");
  expect(script.split(pitchDeckUrl).length - 1, "the built script names the address exactly once").toBe(1);
  let origin = "";
  const local: Server = createServer((req, res) => {
    if (req.url === "/investors/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(html);
      return;
    }
    if (req.url === `/${appScript()}`) {
      const host = options.crossOrigin === true ? origin.replace("127.0.0.1", "localhost") : origin;
      res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
      res.end(script.replace(pitchDeckUrl, `${host}/deck.json`));
      return;
    }
    if (req.url === "/deck.json") {
      hits.push(req);
      handler(req, res);
      return;
    }
    res.writeHead(404).end();
  });
  await new Promise<void>((r) => local.listen(0, "127.0.0.1", r));
  origin = `http://127.0.0.1:${(local.address() as { port: number }).port}`;
  const context = await browser.newContext();
  try {
    const page = await context.newPage();
    await page.goto(`${origin}/investors/`, { waitUntil: "load" });
    return await body(page, hits);
  } finally {
    await context.close();
    local.closeAllConnections();
    await new Promise<void>((r) => local.close(() => r()));
  }
}
const waitState = (page: Page, state: string, timeout = 5000): Promise<unknown> =>
  page.waitForFunction((s) => document.querySelector(".deck").getAttribute("data-state") === s, state, { timeout });
const padded = (text: string, size: number): Buffer => {
  const out = Buffer.alloc(size, 0x20);
  out.write(text, 0);
  return out;
};

describe("S31.6 — the request's settings and the stored copy", () => {
  it("carries no cookie and no referrer, asks for revalidation, and a repeat load is answered 304 with the same deck", async () => {
    const body = changed((deck) => { deck.sections[1].heading = "Revalidated heading"; });
    const etag = `"${sha(body).slice(0, 16)}"`;
    const seen: Array<Record<string, string | string[] | undefined>> = [];
    await withLocal(
      (req, res) => {
        seen.push({ ...req.headers });
        if (req.headers["if-none-match"] === etag) {
          res.writeHead(304, { etag }).end();
          return;
        }
        res.writeHead(200, { "content-type": "application/json", etag, "cache-control": "max-age=600" });
        res.end(body);
      },
      async (page) => {
        await page.context().addCookies([{ name: "c", value: "1", url: page.url() }]);
        await waitState(page, "live");
        await page.reload({ waitUntil: "load" });
        await waitState(page, "live");
        expect(await page.locator(".deck > section").nth(1).locator("h2").textContent()).toBe("Revalidated heading");
      },
    );
    expect(seen).toHaveLength(2);
    for (const headers of seen) {
      expect(headers.cookie).toBeUndefined();
      expect(headers.referer).toBeUndefined();
    }
    expect(["no-cache", "max-age=0"]).toContain(seen[0]!["cache-control"]);
    expect(seen[1]!["if-none-match"]).toBe(etag);
  });
});

describe("S31.8 / S31.10 — size is counted as it arrives", () => {
  const valid = Buffer.from(baselineJson());
  const live = (size: number): Buffer => padded(changed((d) => { d.sections[1].heading = "Sized"; }), size);
  const exact = live(pitchDeckMaxBytes);

  it.each([
    ["exactly the limit, with a length", (res: ServerResponse) => { res.writeHead(200, { "content-type": "application/json", "content-length": exact.length }); res.end(exact); }],
    ["exactly the limit, with none", (res: ServerResponse) => { res.writeHead(200, { "content-type": "application/json" }); res.write(exact); res.end(); }],
  ])("a valid reply of %s is shown", async (_n, send) => {
    await withLocal((_q, res) => send(res), async (page) => {
      await waitState(page, "live");
      expect(await page.locator(".deck > section").nth(1).locator("h2").textContent()).toBe("Sized");
    });
  });

  // A reply that has already been sent whole leaves nothing for the page to close, so only the others
  // are held to the connection being closed.
  const alreadySent = /compressed/;
  const refused: ReadonlyArray<[string, Handler]> = [
    ["one byte more, with no length", (_q, res) => { res.writeHead(200, { "content-type": "application/json" }); res.write(live(pitchDeckMaxBytes + 1)); }],
    ["one byte more, with a permitted length stated", (_q, res) => { res.writeHead(200, { "content-type": "application/json", "content-length": 1000 }); res.write(live(pitchDeckMaxBytes + 1)); }],
    ["a much longer reply with no length", (_q, res) => { res.writeHead(200, { "content-type": "application/json" }); res.write(Buffer.alloc(pitchDeckMaxBytes * 8, 0x20)); }],
    [
      "one that never ends",
      (_q, res) => {
        res.writeHead(200, { "content-type": "application/json" });
        const timer = setInterval(() => res.write(Buffer.alloc(65536, 0x20)), 5);
        res.on("close", () => clearInterval(timer));
      },
    ],
    [
      "a compressed reply under the limit as sent and over it once expanded",
      (_q, res) => {
        const zipped = gzipSync(Buffer.concat([valid, Buffer.alloc(pitchDeckMaxBytes * 2, 0x20)]));
        expect(zipped.length).toBeLessThan(pitchDeckMaxBytes);
        res.writeHead(200, { "content-type": "application/json", "content-encoding": "gzip", "content-length": zipped.length });
        res.end(zipped);
      },
    ],
  ];
  it.each(refused)("%s is refused, the connection closed, the baseline kept", async (_n, handler) => {
    let closed = false;
    await withLocal(
      (req, res) => { req.socket.on("close", () => { closed = true; }); handler(req, res); },
      async (page, hits) => {
        await waitState(page, "saved-copy");
        const result = assertDeckContent(await observeDeck(page), baseline.deck);
        expect(result.ok ? [] : result.errors).toEqual([]);
        await page.waitForTimeout(300);
        expect(hits).toHaveLength(1);
        if (!alreadySent.test(_n)) expect(closed).toBe(true);
      },
    );
  });
});

describe("S31.9 / S31.10 — time is counted from the request", () => {
  const slow: ReadonlyArray<[string, Handler]> = [
    ["a reply that starts at once and then stops", (_q, res) => { res.writeHead(200, { "content-type": "application/json" }); res.write(" "); }],
    [
      "a reply that keeps sending a byte at a time",
      (_q, res) => {
        res.writeHead(200, { "content-type": "application/json" });
        const timer = setInterval(() => res.write(" "), 200);
        res.on("close", () => clearInterval(timer));
      },
    ],
  ];
  it.each(slow)("%s is ended at eight seconds", async (_n, handler) => {
    const started = Date.now();
    await withLocal(handler, async (page, hits) => {
      await page.waitForFunction(() => document.querySelector(".deck").getAttribute("data-state") === "saved-copy", undefined, { timeout: 12_000 });
      const took = Date.now() - started;
      expect(took).toBeGreaterThan(7_500);
      expect(took).toBeLessThan(11_000);
      expect(hits).toHaveLength(1);
    });
  }, 25_000);
});
