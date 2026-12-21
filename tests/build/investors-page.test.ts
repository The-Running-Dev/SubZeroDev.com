// S30.3 to S30.7 — /investors/ read in a browser over the real output of `npm run build`.
//
// The page is loaded twice over: with scripting turned off, which is what `V3` means by "never
// executed" and what a crawler sees, and with it on, for the checks that need a keyboard or a theme.
// The baseline is the one the build used, read through the validator; the fixture deck is for the
// default suite only (C22).

// The functions given to `page.evaluate` run in the browser, which this program's types do not describe.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const document: any;
declare const Node: any;
declare const getComputedStyle: any;
declare const CSSTransition: any;
declare const localStorage: any;
declare const axe: any;
type Element = any;
type HTMLElement = any;

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import { chromium } from "playwright";
import type { Browser, BrowserContext, Page } from "playwright";
import { auditMasthead } from "subzerodev-platform-ui-masthead/audit";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { assertDeckContent } from "../../src/verification";
import { fetchedBaseline } from "../helpers/fetched-baseline";
import { observeDeck } from "./deck-observer";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const distDir = resolve(import.meta.dirname, "../../site/dist");
const baseline = fetchedBaseline();
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core"), "utf8");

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

async function withPage<T>(
  options: { javaScriptEnabled?: boolean; width?: number; height?: number; reducedMotion?: "reduce" },
  body: (page: Page, context: BrowserContext) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({
    javaScriptEnabled: options.javaScriptEnabled ?? true,
    viewport: { width: options.width ?? 1280, height: options.height ?? 900 },
    ...(options.reducedMotion === undefined ? {} : { reducedMotion: options.reducedMotion }),
  });
  try {
    const page = await context.newPage();
    return await body(page, context);
  } finally {
    await context.close();
  }
}

describe("S30.3 — scripting never executed, the page carries every authored field, in order", () => {
  it("assertDeckContent accepts the page for the baseline, and the title and description are the page's", async () => {
    await withPage({ javaScriptEnabled: false }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      expect(await page.title()).toBe(baseline.deck.title);
      expect(await page.locator('meta[name="description"]').getAttribute("content")).toBe(baseline.deck.description);
      expect(await page.locator('meta[property="og:title"]').getAttribute("content")).toBe(baseline.deck.title);
      const result = assertDeckContent(await observeDeck(page), baseline.deck);
      expect(result.ok ? [] : result.errors).toEqual([]);
    });
  });

  it("makes no request but the navigation", async () => {
    await withPage({}, async (page) => {
      const requests: string[] = [];
      page.on("request", (request) => requests.push(request.url()));
      await page.goto(url("/investors/"), { waitUntil: "networkidle" });
      expect(requests).toEqual([url("/investors/")]);
    });
  });

  // For each kind of field, removing it from the rendered page fails the check.
  const kinds: ReadonlyArray<[string, string]> = [
    ["a section heading", ".deck > section:nth-of-type(2) > h2"],
    ["a lead paragraph", ".deck > section:nth-of-type(1) > p"],
    ["a point", ".deck > section > ul[data-part='points'] > li"],
    ["a step", ".deck [data-part='steps'] > li"],
    ["a step's status word", ".deck [data-part='steps'] [data-status]"],
    ["an item title", ".deck [data-part='items'] > li > :is(h2, h3)"],
    ["an item's status word", ".deck [data-part='items'] > li > [data-status]"],
    ["an item's text", ".deck [data-part='items'] > li > p"],
    ["an item's point", ".deck [data-part='items'] > li > ul[data-part='points'] > li"],
    ["an item's link", ".deck [data-part='items'] > li > ul[data-part='links'] > li"],
    ["a closing paragraph", ".deck > section > [data-part='items'] ~ p"],
    ["a section's link", ".deck > section > ul[data-part='links'] > li"],
    ["a section list entry", ".deck > nav li"],
  ];
  it.each(kinds)("fails when %s is removed", async (_kind, selector) => {
    await withPage({ javaScriptEnabled: false }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const found = await page.locator(selector).count();
      expect(found, `the real deck has none matching ${selector}`).toBeGreaterThan(0);
      await page.evaluate((s) => document.querySelector(s)!.remove(), selector);
      expect(assertDeckContent(await observeDeck(page), baseline.deck).ok).toBe(false);
    });
  });

  it("fails when two sections are swapped", async () => {
    await withPage({ javaScriptEnabled: false }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.evaluate(() => {
        const sections = document.querySelectorAll(".deck > section");
        sections[1]!.before(sections[2]!);
      });
      expect(assertDeckContent(await observeDeck(page), baseline.deck).ok).toBe(false);
    });
  });
});

describe("S30.4 — one h1, no level skipped, and the section list reaches its sections", () => {
  it("has one h1 and skips no heading level", async () => {
    await withPage({ javaScriptEnabled: false }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const levels = await page.evaluate(() => [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1])));
      expect(levels.filter((l) => l === 1)).toHaveLength(1);
      expect(levels[0]).toBe(1);
      let previous = 0;
      for (const level of levels) {
        expect(level - previous).toBeLessThanOrEqual(1);
        previous = level;
      }
    });
  });

  it("following each link in the section list reaches that section", async () => {
    await withPage({ javaScriptEnabled: false }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const ids = await page.evaluate(() => [...document.querySelectorAll(".deck > nav a")].map((a) => a.getAttribute("href")!.slice(1)));
      expect(ids.length).toBe(baseline.deck.sections.length);
      for (const [index, id] of ids.entries()) {
        await page.locator(".deck > nav a").nth(index).click();
        expect(new URL(page.url()).hash).toBe(`#${id}`);
        expect(await page.evaluate(() => document.querySelector(":target")?.id)).toBe(id);
      }
    });
  });
});

describe("S30.5 — nothing scrolls sideways and no text is cut off, in both themes", () => {
  const cases: ReadonlyArray<[string, number, "standard" | "large"]> = [
    ["390px", 390, "standard"],
    ["1640px", 1640, "standard"],
    ["390px with large text", 390, "large"],
  ];
  for (const theme of ["dark", "light"] as const) {
    it.each(cases)(`${theme}, %s`, async (_name, width, size) => {
      await withPage({ width, height: 900 }, async (page) => {
        await page.addInitScript(
          ([t, s]) => {
            localStorage.setItem("szd-theme", t!);
            localStorage.setItem("szd-text-size", s!);
          },
          [theme, size],
        );
        await page.goto(url("/investors/"), { waitUntil: "load" });
        expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(theme);
        const problems = await page.evaluate(() => {
          const width = document.documentElement.clientWidth;
          const found: string[] = [];
          if (document.documentElement.scrollWidth > width) found.push(`the page scrolls sideways (${document.documentElement.scrollWidth} > ${width})`);
          for (const el of document.querySelectorAll("body *")) {
            const box = el.getBoundingClientRect();
            if (box.width === 0 && box.height === 0) continue;
            if (box.right > width + 1 || box.left < -1) found.push(`${el.tagName.toLowerCase()} leaves the viewport: ${Math.round(box.left)}..${Math.round(box.right)}`);
            const style = getComputedStyle(el);
            if ((style.overflowX === "hidden" || style.overflowX === "clip") && el.scrollWidth > el.clientWidth + 1) {
              found.push(`${el.tagName.toLowerCase()} cuts text off (${el.scrollWidth} > ${el.clientWidth})`);
            }
          }
          return found.slice(0, 10);
        });
        expect(problems).toEqual([]);
      });
    });
  }
});

describe("S30.6 — statuses read as words, text meets contrast, Tab reaches everything, nothing moves", () => {
  it("every status is a non-empty word with colour and borders removed, one of the five", async () => {
    await withPage({ javaScriptEnabled: false }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const words = await page.evaluate(() => {
        const style = document.createElement("style");
        style.textContent = "*{color:#000!important;background:#fff!important;border:0!important}";
        document.head.append(style);
        return [...document.querySelectorAll("[data-status]")].map((e) => [e.getAttribute("data-status"), (e as HTMLElement).innerText.trim()]);
      });
      expect(words.length).toBeGreaterThan(0);
      for (const [value, word] of words) {
        expect(word!.toLowerCase().replaceAll(" ", "-")).toBe(value);
      }
    });
  });

  for (const theme of ["dark", "light"] as const) {
    it(`text and links meet the contrast the audit computes, ${theme}`, async () => {
      await withPage({}, async (page) => {
        await page.addInitScript((t) => localStorage.setItem("szd-theme", t), theme);
        await page.goto(url("/investors/"), { waitUntil: "load" });
        await page.addScriptTag({ content: axeSource });
        const violations = await page.evaluate(async () => {
          const result = await axe.run(".deck", { runOnly: ["color-contrast"], resultTypes: ["violations", "incomplete"] });
          return {
            violations: result.violations.flatMap((v: any) => v.nodes.map((n: any) => n.html.slice(0, 80))),
            incomplete: result.incomplete.length,
          };
        });
        expect(violations.violations).toEqual([]);
      });
    });
  }

  it("Tab reaches every link and control in reading order", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.getByRole("button", { name: "Read as a page" }).click();
      await page.getByRole("button", { name: "Present as slides" }).focus();
      const expected = await page.evaluate(() => {
        const all = [...document.querySelectorAll("a[href], button:not([hidden])")];
        const start = all.indexOf(document.activeElement!);
        return all.slice(start + 1).map((e) => e.getAttribute("href") ?? e.getAttribute("data-control") ?? "");
      });
      expect(expected.length).toBeGreaterThan(baseline.deck.sections.length);
      const visited: string[] = [];
      for (let i = 0; i < expected.length; i++) {
        await page.keyboard.press("Tab");
        visited.push(await page.evaluate(() => document.activeElement?.getAttribute("href") ?? document.activeElement?.getAttribute("data-control") ?? ""));
      }
      expect(visited).toEqual(expected);
    });
  });

  it("nothing moves under prefers-reduced-motion: no animation runs, and no deck element transitions a transform", async () => {
    await withPage({ reducedMotion: "reduce" }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.hover(".deck a:visible");
      await page.waitForTimeout(200);
      const moving = await page.evaluate(() => ({
        animations: document.getAnimations().filter((a: any) => a.playState === "running" && !(a instanceof CSSTransition && a.transitionProperty === "color")).length,
        transforms: [...document.querySelectorAll(".deck, .deck *")].filter((e) => /transform|all/.test(getComputedStyle(e).transitionProperty) && parseFloat(getComputedStyle(e).transitionDuration) > 0).length,
      }));
      expect(moving).toEqual({ animations: 0, transforms: 0 });
    });
  });
});

describe("S30.11 — the page opens as slides, and a reader can leave and re-enter them", () => {
  const visible = (page: Page) => page.locator(".deck > section:visible").count();
  const position = (page: Page) => page.locator("[data-position]").innerText();
  const total = baseline.deck.sections.length;

  it("opens with exactly one visible section and the counter at 1 of N", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      expect(await visible(page)).toBe(1);
      expect(await position(page)).toBe(`1 of ${total}`);
    });
  });

  it("ArrowRight, Next and ArrowLeft move the counter", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.keyboard.press("ArrowRight");
      expect(await position(page)).toBe(`2 of ${total}`);
      await page.getByRole("button", { name: "Next" }).click();
      expect(await position(page)).toBe(`3 of ${total}`);
      await page.keyboard.press("ArrowLeft");
      expect(await position(page)).toBe(`2 of ${total}`);
      expect(await visible(page)).toBe(1);
    });
  });

  it("Read as a page shows every section, Present as slides returns to one, Escape leaves", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.getByRole("button", { name: "Read as a page" }).click();
      expect(await visible(page)).toBe(total);
      await page.getByRole("button", { name: "Present as slides" }).click();
      expect(await visible(page)).toBe(1);
      await page.keyboard.press("Escape");
      expect(await visible(page)).toBe(total);
    });
  });

  it("opens the slide a fragment names", async () => {
    await withPage({}, async (page) => {
      const id = baseline.deck.sections[4]!.id;
      await page.goto(url(`/investors/#${id}`), { waitUntil: "load" });
      expect(await position(page)).toBe(`5 of ${total}`);
      expect(await page.locator(`.deck > section#${id}`).isVisible()).toBe(true);
      expect(await visible(page)).toBe(1);
    });
  });
});

describe("S30.7 — the masthead audit passes in both themes, and starts where the apex's does", () => {
  for (const theme of ["dark", "light"] as const) {
    it(`auditMasthead returns ok: true, ${theme}`, async () => {
      await withPage({}, async (page) => {
        await page.addInitScript((t) => localStorage.setItem("szd-theme", t), theme);
        await page.goto(url("/investors/"), { waitUntil: "load" });
        const result = await auditMasthead(page);
        expect(result.ok ? [] : result.errors).toEqual([]);
        if (result.ok) {
          expect(result.value.h1Count).toBe(1);
          expect(result.value.contrastIncomplete).toBe(0);
        }
      });
    });
  }

  it("its masthead starts at the same place as the apex's", async () => {
    await withPage({ width: 1280, height: 900 }, async (page) => {
      const box = async (path: string) => {
        await page.goto(url(path), { waitUntil: "load" });
        return page.evaluate(() => {
          const r = document.querySelector(".mh-masthead")!.getBoundingClientRect();
          return { top: r.top, left: r.left, width: r.width };
        });
      };
      expect(await box("/investors/")).toEqual(await box("/"));
    });
  });
});

describe("S30.10 — an unknown path below /investors/ is a 404", () => {
  it("answers the miss document's status", async () => {
    const response = await fetch(url("/investors/nothing/"));
    expect(response.status).toBe(404);
  });
});
