// S32 — the investors page as a deck, read in a browser over the real output of `npm run build`.
//
// Every slide is looked at, not the first one: in full screen at the two desktop sizes and both themes
// the stage must hold each section without scrolling; under the masthead, at other text sizes and on a
// phone a section may scroll but must be reachable to its end; and in every case nothing may sit outside
// the stage, behind the controls or off the side. Set `DECK_SHOTS` to a directory to also write a picture of every slide.

// The functions given to `page.evaluate` run in the browser, which this program's types do not describe.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const document: any;
declare const window: any;
declare const location: any;
declare const history: any;
declare const getComputedStyle: any;
declare const localStorage: any;
declare const CustomEvent: any;
type Element = any;
type HTMLElement = any;

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import { chromium } from "playwright";
import type { Browser, BrowserContext, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { fetchedBaseline } from "../helpers/fetched-baseline";
import { serveBaseline } from "./deck-route";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const distDir = resolve(import.meta.dirname, "../../site/dist");
const baseline = fetchedBaseline();
const sections = baseline.deck.sections;
const shotsDir = process.env.DECK_SHOTS;
const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core"), "utf8");
declare const axe: any;

let server: StaticServer;
let browser: Browser;
const url = (path: string): string => `${server.url}${path}`;

beforeAll(async () => {
  server = await startStaticServer(distDir);
  browser = await chromium.launch();
});
afterAll(async () => {
  if (shotsDir !== undefined) writeReviewPage(shotsDir);
  await browser.close();
  await server.close();
});

// The pictures are review evidence, so they come with a page that names every one of them for a screen
// reader (the section's own label, the size and the theme) and shows them in order, size by size.
function writeReviewPage(dir: string): void {
  const esc = (t: string): string => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
  const labels = new Map(sections.map((section) => [section.id, section.label]));
  let body = "";
  for (const tag of readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    body += `<h2>${esc(tag)}</h2><ol>`;
    for (const file of readdirSync(resolve(dir, tag)).filter((f) => f.endsWith(".png")).sort()) {
      const id = file.replace(/^\d+-/, "").replace(/\.png$/, "");
      const n = Number(file.slice(0, 2));
      const alt = `Slide ${n} of ${sections.length}, ${labels.get(id) ?? id}, ${tag.replace("-", ", ")}`;
      body += `<li><figure><a href="${esc(tag)}/${esc(file)}"><img src="${esc(tag)}/${esc(file)}" alt="${esc(alt)}" width="480" loading="lazy"></a><figcaption>${n}. ${esc(labels.get(id) ?? id)}</figcaption></figure></li>`;
    }
    body += "</ol>";
  }
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>Investor deck, every slide</title><style>body{font:16px/1.4 system-ui;margin:2rem;max-width:80rem}ol{display:flex;flex-wrap:wrap;gap:1rem;padding:0;list-style:none}figure{margin:0}img{border:1px solid #888;height:auto}</style><h1>Investor deck, every slide</h1><p>Each picture is a slide at the size and theme in its heading; select one for the full-size image.</p>${body}</html>`;
  writeFileSync(resolve(dir, "index.html"), html);
}

type Options = { width?: number; height?: number; theme?: "dark" | "light"; text?: "large" | "standard" | "small"; js?: boolean; reducedMotion?: boolean };

async function withPage<T>(options: Options, body: (page: Page, context: BrowserContext) => Promise<T>): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: options.width ?? 1280, height: options.height ?? 720 },
    javaScriptEnabled: options.js ?? true,
    ...(options.reducedMotion === true ? { reducedMotion: "reduce" as const } : {}),
  });
  try {
    if (options.js !== false) {
      // The deck is sized for Verdana's width. A machine without it (the CI runner) would otherwise fall
      // back to a narrower face and pass slides a reader with Verdana sees overflow, so the family name
      // is bound to Verdana where it exists and to DejaVu Sans, which is about as wide, where it does not.
      await context.addInitScript(() => {
        document.addEventListener("DOMContentLoaded", () => {
          const style = document.createElement("style");
          style.textContent = '@font-face{font-family:Verdana;src:local("Verdana"),local("DejaVu Sans")}';
          document.head.appendChild(style);
        });
      });
      await context.addInitScript(
        ([theme, text]) => {
          localStorage.setItem("szd-theme", theme);
          localStorage.setItem("szd-text-size", text);
        },
        [options.theme ?? "dark", options.text ?? "standard"],
      );
    }
    await serveBaseline(context);
    const page = await context.newPage();
    return await body(page, context);
  } finally {
    await context.close();
  }
}

// What a slide must satisfy, measured in the browser: the stage section, the controls and every
// element of the section, against the section's own box.
function measure(page: Page): Promise<{
  id: string;
  visible: number;
  sectionOverflowY: number;
  sectionOverflowX: number;
  pageOverflowY: number;
  pageOverflowX: number;
  fit: boolean;
  barBottom: number;
  barTop: number;
  viewportHeight: number;
  outside: string[];
  crowded: string[];
  smallest: number;
  ratio: number;
}> {
  return page.evaluate(() => {
    const deck = document.querySelector(".deck");
    const all = [...deck.querySelectorAll(":scope > section")];
    const shown = all.filter((s: HTMLElement) => s.getClientRects().length > 0);
    const section = shown[0];
    const box = section.getBoundingClientRect();
    const bar = deck.querySelector('[data-part="controls"]').getBoundingClientRect();
    const outside: string[] = [];
    for (const element of section.querySelectorAll("*")) {
      const style = getComputedStyle(element);
      if (style.display === "none" || style.position === "absolute") continue;
      const r = element.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.left < box.left - 1 || r.right > box.right + 1) outside.push(element.tagName + ":" + (element.textContent ?? "").slice(0, 30));
    }
    // A box whose content is taller than the box, and two neighbours that overlap, are both a slide
    // that "fits" the stage only because the content spilled over its own container.
    const crowded: string[] = [];
    for (const element of section.querySelectorAll("li, [data-part=steps]")) {
      if (element.scrollHeight > element.clientHeight + 1) crowded.push("overflow:" + (element.textContent ?? "").slice(0, 30));
    }
    // Nothing in a card sticks out of its sides.
    for (const card of section.querySelectorAll("[data-part=items] > li")) {
      const c = card.getBoundingClientRect();
      for (const inner of card.querySelectorAll("*")) {
        const r = inner.getBoundingClientRect();
        if (r.width > 0 && (r.right > c.right + 1 || r.left < c.left - 1)) crowded.push("sideways:" + (inner.textContent ?? "").slice(0, 24));
      }
    }
    // `align-content: center` lets a box that is too full spill over both its edges, where scrollHeight
    // sees only the lower one: so every child is also checked against its container's own box.
    for (const holder of section.querySelectorAll("[data-part=items], [data-part=steps], [data-part=points]")) {
      const h = holder.getBoundingClientRect();
      for (const child of holder.children) {
        const c = child.getBoundingClientRect();
        if (c.top < h.top - 1 || c.bottom > h.bottom + 1) crowded.push("spill:" + Math.round(Math.max(h.top - c.top, c.bottom - h.bottom)) + "px " + (child.textContent ?? "").slice(0, 24));
      }
    }
    const flow = [...section.children].filter((c: HTMLElement) => c.getClientRects().length > 0 && getComputedStyle(c).position !== "absolute");
    for (let i = 0; i + 1 < flow.length; i++) {
      const a = flow[i].getBoundingClientRect();
      const b = flow[i + 1].getBoundingClientRect();
      if (a.bottom > b.top + 1 && a.left < b.right && b.left < a.right) crowded.push("overlap:" + (flow[i].textContent ?? "").slice(0, 20) + " / " + (flow[i + 1].textContent ?? "").slice(0, 20));
    }
    let smallest = Infinity;
    for (const element of section.querySelectorAll("*")) {
      const style = getComputedStyle(element);
      if (style.display === "none") continue;
      const own = [...element.childNodes].some((n) => n.nodeType === 3 && (n.textContent ?? "").trim() !== "");
      if (own) smallest = Math.min(smallest, parseFloat(style.fontSize));
    }
    return {
      id: section.id,
      visible: shown.length,
      crowded,
      smallest,
      sectionOverflowY: section.scrollHeight - section.clientHeight,
      sectionOverflowX: section.scrollWidth - section.clientWidth,
      pageOverflowY: getComputedStyle(document.documentElement).overflowY === "hidden" ? 0 : document.documentElement.scrollHeight - window.innerHeight,
      pageOverflowX: document.documentElement.scrollWidth - window.innerWidth,
      fit: deck.hasAttribute("data-fit"),
      barBottom: bar.bottom,
      barTop: bar.top,
      viewportHeight: window.innerHeight,
      outside,
      ratio: box.width / box.height,
    };
  });
}

// The reading controls appear once the app is running and make the masthead taller, and the stage
// follows its height on the next frame.
async function settled(page: Page): Promise<void> {
  await page.locator('.mh-masthead [data-control="theme"]').waitFor();
  await page.evaluate(() => new Promise((done) => window.requestAnimationFrame(() => window.requestAnimationFrame(done))));
}

// The pictures are review evidence, not a check. Headless Chromium now and then fails to capture one
// ("Unable to capture screenshot"), so that one error is retried; a slide's checks have already run.
async function picture(page: Page, path: string): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    try {
      await page.screenshot({ path });
      return;
    } catch (error) {
      if (attempt === 3 || !String(error).includes("Unable to capture screenshot")) throw error;
      await page.waitForTimeout(500);
    }
  }
}

async function eachSlide(page: Page, check: (m: Awaited<ReturnType<typeof measure>>, index: number) => Promise<void> | void, tag: string, fullScreen = false): Promise<void> {
  await page.goto(url("/investors/"), { waitUntil: "load" });
  await settled(page);
  if (fullScreen) {
    await page.getByRole("button", { name: "Full screen" }).click();
    await page.getByRole("button", { name: "Exit full screen" }).waitFor({ timeout: 5000 });
  }
  const failures: string[] = [];
  for (let index = 0; index < sections.length; index++) {
    const m = await measure(page);
    expect(m.id).toBe(sections[index]!.id);
    expect(m.visible, `${tag} slide ${index + 1}`).toBe(1);
    try {
      await check(m, index);
    } catch (failure) {
      // Every slide is reported, not only the first one that fails.
      failures.push(failure instanceof Error ? failure.message : String(failure));
    }
    if (shotsDir !== undefined) {
      const dir = resolve(shotsDir, tag);
      mkdirSync(dir, { recursive: true });
      await picture(page, resolve(dir, `${String(index + 1).padStart(2, "0")}-${m.id}.png`));
    }
    if (index < sections.length - 1) await page.keyboard.press("ArrowRight");
  }
  expect(failures, `${tag}: ${failures.length} of ${sections.length} slides fail`).toEqual([]);
}

describe("S32.1 — the widescreen stage holds every slide without scrolling", () => {
  const cases: { width: number; height: number; theme: "dark" | "light" }[] = [
    { width: 1280, height: 720, theme: "dark" },
    { width: 1280, height: 720, theme: "light" },
    { width: 1920, height: 1080, theme: "dark" },
    { width: 1920, height: 1080, theme: "light" },
  ];
  for (const c of cases) {
    it(`${c.width}x${c.height}, ${c.theme}, full screen: no slide scrolls, clips or touches the controls`, async () => {
      await withPage(c, (page) =>
        eachSlide(
          page,
          (m, index) => {
            const where = `slide ${index + 1} (${m.id})`;
            expect(m.fit, where).toBe(true);
            expect(m.sectionOverflowY, `${where} scrolls inside the stage`).toBeLessThanOrEqual(1);
            expect(m.sectionOverflowX, where).toBeLessThanOrEqual(1);
            expect(m.pageOverflowY, `${where} scrolls the page`).toBeLessThanOrEqual(0);
            expect(m.pageOverflowX, where).toBeLessThanOrEqual(0);
            expect(m.outside, where).toEqual([]);
            expect(m.crowded, `${where} has content spilling out of its box: ${JSON.stringify(m.crowded)}`).toEqual([]);
            expect(m.smallest, `${where} has text under 14px`).toBeGreaterThanOrEqual(14);
            expect(m.barBottom, where).toBeLessThanOrEqual(m.viewportHeight + 0.5);
          },
          `${c.width}x${c.height}-${c.theme}-full`,
          true,
        ),
      );
    });
  }
});

// Regress the actual heading position, not just overflow: centring the title and close layouts
// could pass every fit check while leaving hundreds of pixels of empty space above their headings.
describe("presented slide headings share the same top inset", () => {
  for (const fullScreen of [false, true]) {
    it(`opening, opportunity and invitation start at the top (${fullScreen ? "full screen" : "under the masthead"})`, async () => {
      await withPage({ width: 1640, height: 1120 }, async (page) => {
        await page.goto(url("/investors/"), { waitUntil: "load" });
        if (fullScreen) {
          await page.getByRole("button", { name: "Full screen" }).click();
          await page.getByRole("button", { name: "Exit full screen" }).waitFor({ timeout: 5000 });
        }
        for (const id of ["introduction", "opportunity", "invitation"]) {
          const index = sections.findIndex((section) => section.id === id);
          expect(index, id).toBeGreaterThanOrEqual(0);
          await page.getByRole("button", { name: `Slide ${index + 1} of ${sections.length}: ${sections[index]!.label}` }).click();
          const offset = await page.evaluate(() => {
            const slide = document.querySelector(".deck > section[data-current]");
            const heading = slide.querySelector(":scope > h1, :scope > h2");
            const style = getComputedStyle(slide);
            const headingStyle = getComputedStyle(heading);
            return {
              id: slide.id,
              fit: document.querySelector(".deck").hasAttribute("data-fit"),
              extra: heading.getBoundingClientRect().top - slide.getBoundingClientRect().top
                - parseFloat(style.borderTopWidth) - parseFloat(style.paddingTop) - parseFloat(headingStyle.marginTop),
            };
          });
          expect(offset.id).toBe(id);
          expect(offset.fit).toBe(true);
          expect(Math.abs(offset.extra), `${id} heading is displaced from the top inset by ${offset.extra}px`).toBeLessThanOrEqual(1);
        }
      });
    });
  }
});

// The fit and flowing stages must use the same modest heading hierarchy at every text size.
// Check computed sizes: the document-mode heading selector used to win on ordinary slides.
describe("presented slide heading typography follows the text size", () => {
  for (const viewport of [{ width: 1363, height: 936 }, { width: 390, height: 844 }]) {
    it(`${viewport.width}x${viewport.height}: all headings scale without oversized cover and closing titles`, async () => {
      const sizes = new Map<string, number>();
      for (const text of ["small", "standard", "large"] as const) {
        await withPage({ ...viewport, text }, async (page) => {
          await page.goto(url("/investors/"), { waitUntil: "load" });
          const measured: number[] = [];
          for (let index = 0; index < sections.length; index++) {
            const section = sections[index]!;
            const m = await page.evaluate(() => {
              const slide = document.querySelector(".deck > section[data-current]");
              const heading = slide.querySelector(":scope > h1, :scope > h2");
              return {
                id: slide.id,
                heading: parseFloat(getComputedStyle(heading).fontSize),
                body: parseFloat(getComputedStyle(slide).fontSize),
              };
            });
            const where = `${text}: ${section.id}`;
            expect(m.id, where).toBe(section.id);
            const cover = section.layout === "title" || section.layout === "close";
            expect(m.heading / m.body, where).toBeCloseTo((cover ? 2.9 : 2.45) / 1.4, 2);
            const previous = sizes.get(m.id);
            if (previous !== undefined) expect(m.heading, where).toBeGreaterThan(previous);
            sizes.set(m.id, m.heading);
            measured.push(m.heading);
            if (index < sections.length - 1) await page.keyboard.press("ArrowRight");
          }
          // Check the actual relationship even if a future stylesheet changes the unit itself.
          const regular = measured[1]!;
          expect(measured[0]! / regular).toBeLessThanOrEqual(1.25);
          expect(measured[measured.length - 1]! / regular).toBeLessThanOrEqual(1.25);
        });
      }
    });
  }
});

// The last thing in the slide can be scrolled into view above the controls, and the first is not above
// the start of whatever scrolls: the section under a tall window, the page itself in a small one.
async function ends(page: Page): Promise<{ bottom: number; barTop: number; above: string[] }> {
  return page.evaluate(() => {
    const s = document.querySelector(".deck > section[data-current]");
    const fit = document.querySelector(".deck").hasAttribute("data-fit");
    s.scrollTop = 0;
    const top = s.getBoundingClientRect().top;
    const above: string[] = [];
    for (const element of s.querySelectorAll("*")) {
      const style = getComputedStyle(element);
      if (style.display === "none" || style.position === "absolute") continue;
      const r = element.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      if (r.top < top - 1) above.push(element.tagName + ":" + (element.textContent ?? "").slice(0, 30));
    }
    const scrolled = window.scrollY;
    if (fit) s.scrollTop = s.scrollHeight;
    else window.scrollTo(0, document.documentElement.scrollHeight);
    const last = [...s.children].filter((e: HTMLElement) => getComputedStyle(e).position !== "absolute" && e.getClientRects().length > 0).pop();
    const bottom = last.getBoundingClientRect().bottom;
    const barTop = document.querySelector('[data-part="controls"]').getBoundingClientRect().top;
    s.scrollTop = 0;
    window.scrollTo(0, scrolled);
    return { bottom, barTop, above };
  });
}

const scrolls = async (page: Page, m: Awaited<ReturnType<typeof measure>>, where: string): Promise<void> => {
  expect(m.sectionOverflowX, where).toBeLessThanOrEqual(1);
  expect(m.pageOverflowX, where).toBeLessThanOrEqual(0);
  expect(m.outside, where).toEqual([]);
  expect(m.crowded.filter((c) => c.startsWith("sideways:")), `${where}: a card's content sticks out of it`).toEqual([]);
  expect(m.barBottom, where).toBeLessThanOrEqual(m.viewportHeight + 0.5);
  const e = await ends(page);
  expect(e.bottom, `${where}: its end is under the controls`).toBeLessThanOrEqual(e.barTop + 1);
  expect(e.above, `${where}: content sits above the start of the scroll area`).toEqual([]);
};

describe("S32.2 — a phone and a window zoomed to 200% take one column, and every slide scrolls to its end", () => {
  const cases: { name: string; options: Options }[] = [
    { name: "390x844 portrait, dark", options: { width: 390, height: 844, theme: "dark" } },
    { name: "390x844 portrait, light", options: { width: 390, height: 844, theme: "light" } },
    { name: "844x390 landscape", options: { width: 844, height: 390 } },
    { name: "640x360, which is 1280x720 at 200% zoom", options: { width: 640, height: 360 } },
  ];
  for (const c of cases) {
    it(`${c.name}: not the widescreen stage, nothing off the side, the end of each slide reachable`, async () => {
      await withPage(c.options, (page) =>
        eachSlide(
          page,
          async (m, index) => {
            const where = `slide ${index + 1} (${m.id})`;
            expect(m.fit, where).toBe(false);
            await scrolls(page, m, where);
          },
          c.name.split(" ")[0]!.replace(/\W/g, "") + "-" + (c.options.theme ?? "dark"),
        ),
      );
    });
  }
});

describe("S33.8 and S33.9 — the masthead stays above the slides, and text size keeps the arrangement", () => {
  it("the slide runs the width of the masthead above it, with no rule down its side", async () => {
    await withPage({ width: 1920, height: 1080 }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const edges = await page.evaluate(() => {
        const head = document.querySelector(".mh-masthead").getBoundingClientRect();
        const slide = document.querySelector(".deck > section[data-current]");
        const box = slide.getBoundingClientRect();
        return { head: [head.left, head.right], slide: [box.left, box.right], rule: getComputedStyle(slide).borderLeftWidth };
      });
      expect(Math.abs(edges.slide[0]! - edges.head[0]!)).toBeLessThanOrEqual(1);
      expect(Math.abs(edges.slide[1]! - edges.head[1]!)).toBeLessThanOrEqual(1);
      expect(edges.rule).toBe("0px");
    });
  });

  for (const text of ["standard", "large"] as const) {
    it(`1280x720, ${text} text: under the masthead every slide is reachable to its end`, async () => {
      await withPage({ text }, (page) =>
        eachSlide(
          page,
          async (m, index) => {
            const where = `slide ${index + 1} (${m.id})`;
            expect(m.fit, where).toBe(true);
            expect(m.pageOverflowY, `${where} scrolls the page`).toBeLessThanOrEqual(0);
            await scrolls(page, m, where);
          },
          `1280x720-dark-${text}`,
        ),
      );
    });
  }

  it("shows the masthead with its menu, For Investors marked, and no control of the stage's own for it", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const row = page.locator(".mh-local");
      await row.waitFor();
      expect(await row.locator('[aria-current="page"]').textContent()).toBe("For Investors");
      expect(await row.getByRole("link", { name: "The Echo System" }).getAttribute("href")).toBe("../ecosystem/");
      expect(await row.getByRole("link", { name: "Contact" }).getAttribute("href")).toBe("../contact/");
      expect(await page.evaluate(() => document.querySelectorAll("[inert]").length)).toBe(0);
      const head = await page.locator(".mh-masthead").boundingBox();
      const deck = await page.locator(".deck").boundingBox();
      expect(head!.y).toBeGreaterThanOrEqual(0);
      expect(deck!.y).toBeGreaterThanOrEqual(head!.y + head!.height - 1);
      const labels = await page.locator('[data-part="controls"] > button').allTextContents();
      expect(labels).toEqual(["Previous", "Next", "Full screen", "Read as a page"]);
    });
  });

  it("the text size changes the type and not the columns", async () => {
    const seen: Record<string, { columns: number; size: number }> = {};
    for (const text of ["standard", "large"] as const) {
      await withPage({ width: 1920, height: 1080, text }, async (page) => {
        await page.goto(url("/investors/#product-studio"), { waitUntil: "load" });
        seen[text] = await page.evaluate(() => {
          const items = [...document.querySelectorAll('.deck > section[data-current] [data-part="items"] > li')];
          return {
            columns: new Set(items.map((e: HTMLElement) => Math.round(e.getBoundingClientRect().left))).size,
            size: parseFloat(getComputedStyle(items[0].querySelector("p")).fontSize),
          };
        });
      });
    }
    expect(seen.large!.columns).toBe(seen.standard!.columns);
    expect(seen.large!.size).toBeGreaterThan(seen.standard!.size);
  });
});

describe("S32.3 — the address, the history and the keyboard follow the slide", () => {
  it("the canonical address shows the introduction and is not rewritten, and moving writes and clears the fragment", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const before = await page.evaluate(() => ({ href: location.href, entries: history.length }));
      expect(before.href.endsWith("/investors/")).toBe(true);
      expect(await page.locator(".deck > section:visible").getAttribute("id")).toBe(sections[0]!.id);
      await page.getByRole("button", { name: "Next" }).click();
      expect(await page.evaluate(() => location.hash)).toBe(`#${sections[1]!.id}`);
      await page.getByRole("button", { name: "Previous" }).click();
      expect(await page.evaluate(() => location.href)).toBe(before.href);
    });
  });

  it("a fragment in the address opens that slide, and an unknown one opens the introduction", async () => {
    await withPage({}, async (page) => {
      const id = sections[4]!.id;
      await page.goto(url(`/investors/#${id}`), { waitUntil: "load" });
      expect(await page.locator(".deck > section:visible").getAttribute("id")).toBe(id);
    });
    await withPage({}, async (page) => {
      await page.goto(url("/investors/#nothing-here"), { waitUntil: "load" });
      expect(await page.locator(".deck > section:visible").getAttribute("id")).toBe(sections[0]!.id);
    });
  });

  it("a link inside the deck to a section shows that slide, and the back and forward buttons follow", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const target = sections.find((s) => s.id === "opportunity") ?? sections[1]!;
      const shownIs = async (id: string) => expect.poll(() => page.locator(".deck > section:visible").getAttribute("id")).toBe(id);
      await page.getByRole("link", { name: "Explore the opportunity" }).click();
      await shownIs(target.id);
      await page.goBack();
      await shownIs(sections[0]!.id);
      await page.goForward();
      await shownIs(target.id);
      await page.evaluate((id) => { location.hash = id; }, sections[6]!.id);
      await shownIs(sections[6]!.id);
    });
  });

  it("Previous and Next stop at the ends; the arrows, Home, End and Escape do what they say", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const shown = () => page.locator(".deck > section:visible").getAttribute("id");
      const position = () => page.locator("[data-position]").textContent();
      expect(await page.getByRole("button", { name: "Previous" }).getAttribute("aria-disabled")).toBe("true");
      await page.keyboard.press("ArrowLeft");
      expect(await shown()).toBe(sections[0]!.id);
      await page.keyboard.press("End");
      expect(await shown()).toBe(sections.at(-1)!.id);
      expect(await page.getByRole("button", { name: "Next" }).getAttribute("aria-disabled")).toBe("true");
      await page.keyboard.press("ArrowRight");
      expect(await position()).toBe(`${sections.length} of ${sections.length}`);
      await page.keyboard.press("Home");
      expect(await shown()).toBe(sections[0]!.id);
      await page.keyboard.press("ArrowRight");
      await page.keyboard.press("PageDown");
      expect(await position()).toBe(`3 of ${sections.length}`);
      await page.keyboard.press("PageUp");
      expect(await position()).toBe(`2 of ${sections.length}`);
      await page.keyboard.press("Escape");
      expect(await page.locator(".deck > section:visible").count()).toBe(sections.length);
    });
  });

  it("the slide picker has one button per slide, names each, and selects directly", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const dots = page.locator('[data-part="progress"] button');
      expect(await dots.count()).toBe(sections.length);
      const target = 9;
      expect(await dots.nth(target).getAttribute("aria-label")).toBe(`Slide ${target + 1} of ${sections.length}: ${sections[target]!.label}`);
      await dots.nth(target).click();
      expect(await page.locator(".deck > section:visible").getAttribute("id")).toBe(sections[target]!.id);
      expect(await dots.nth(target).getAttribute("aria-current")).toBe("step");
      expect(await dots.nth(0).getAttribute("aria-current")).toBeNull();
    });
  });

  it("does not take the arrow keys from a link, and keeps focus where the reader put it", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.getByRole("link", { name: "Explore the portfolio" }).focus();
      await page.keyboard.press("ArrowRight");
      expect(await page.locator(".deck > section:visible").getAttribute("id")).toBe(sections[0]!.id);
      await page.getByRole("button", { name: "Next" }).focus();
      await page.keyboard.press("Enter");
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Next");
      await page.locator('[data-part="progress"] button').nth(5).click();
      expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("H2");
      await page.getByRole("button", { name: "Read as a page" }).click();
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Present as slides");
      await page.getByRole("button", { name: "Present as slides" }).click();
      expect(await page.evaluate(() => document.activeElement?.tagName)).toMatch(/^H[12]$/);
    });
  });
});

describe("S32.6 — the keyboard stays on the stage, and leaving it puts the reader back", () => {
  const where = (page: Page) =>
    page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      return { inside: a !== null && a.closest(".deck") !== null, body: a === document.body, label: a?.textContent?.trim().slice(0, 24) ?? "" };
    });

  it("Tab reaches the masthead's links and controls and every control of the stage", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/#godcomplex"), { waitUntil: "load" });
      const reached = new Set<string>();
      for (let i = 0; i < 70; i++) {
        await page.keyboard.press("Tab");
        reached.add((await where(page)).label);
      }
      for (const name of ["For Investors", "Previous", "Next", "Full screen", "Read as a page"]) {
        if (name === "For Investors") continue;
        expect([...reached].some((label) => label.startsWith(name)), `${name} is reachable by Tab`).toBe(true);
      }
      expect([...reached].some((label) => label.startsWith("Journal")), "the masthead is reachable").toBe(true);
    });
  });

  it("the masthead's theme and text-size buttons change the stage", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const before = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
      await page.locator('[data-control="theme"]').click();
      expect(await page.evaluate(() => document.documentElement.getAttribute("data-theme"))).not.toBe(before);
      await page.locator('[data-control="size"]').click();
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe("20px");
      expect(await page.locator(".deck").getAttribute("data-fit")).toBe("");
      expect(await page.locator(".deck > section:visible").count()).toBe(1);
    });
  });

  it("Previous and Next keep the focus at the first and last slide, and do nothing there", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const previous = page.getByRole("button", { name: "Previous" });
      await previous.focus();
      await page.keyboard.press("Enter");
      expect((await where(page)).label).toBe("Previous");
      expect(await page.locator("[data-position]").textContent()).toBe(`1 of ${sections.length}`);
      const next = page.getByRole("button", { name: "Next" });
      await next.focus();
      for (let i = 0; i < sections.length + 3; i++) await page.keyboard.press("Enter");
      expect((await where(page)).label).toBe("Next");
      expect(await page.locator("[data-position]").textContent()).toBe(`${sections.length} of ${sections.length}`);
      expect(await page.getByRole("button", { name: "Next" }).getAttribute("aria-disabled")).toBe("true");
      await previous.focus();
      for (let i = 0; i < sections.length + 3; i++) await page.keyboard.press("Enter");
      expect((await where(page)).label).toBe("Previous");
      expect(await page.locator("[data-position]").textContent()).toBe(`1 of ${sections.length}`);
    });
  });

  it("leaving puts the reader at the slide they were on, with the button that brought them back focused", async () => {
    await withPage({}, async (page) => {
      await page.goto(url(`/investors/#${sections[9]!.id}`), { waitUntil: "load" });
      await page.getByRole("button", { name: "Read as a page" }).click();
      expect((await where(page)).label).toBe("Present as slides");
      const view = await page.evaluate((id) => {
        const r = document.getElementById(id).getBoundingClientRect();
        return { top: r.top, bottom: r.bottom, height: window.innerHeight, scrolled: window.scrollY };
      }, sections[9]!.id);
      expect(view.scrolled).toBeGreaterThan(0);
      expect(view.top).toBeLessThan(view.height);
      expect(view.bottom).toBeGreaterThan(0);
      await page.getByRole("button", { name: "Present as slides" }).click();
      expect(await page.locator(".deck > section:visible").getAttribute("id")).toBe(sections[9]!.id);
    });
  });

  it("an address that is not valid percent-encoding opens the introduction and breaks nothing", async () => {
    await withPage({}, async (page) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      for (const fragment of ["%E0%A4%A", "%", "%zz", "%E0%A4%A#x"]) {
        await page.goto(url(`/investors/#${fragment}`), { waitUntil: "load" });
        expect(await page.locator(".deck > section:visible").getAttribute("id"), fragment).toBe(sections[0]!.id);
        expect(await page.locator('[data-part="controls"] button').count(), fragment).toBeGreaterThan(5);
        await page.getByRole("button", { name: "Next" }).click();
        expect(await page.locator("[data-position]").textContent(), fragment).toBe(`2 of ${sections.length}`);
        await page.evaluate((f) => { location.hash = f; }, fragment);
        expect(await page.locator(".deck > section:visible").count(), fragment).toBe(1);
      }
      expect(errors).toEqual([]);
    });
  });
});

describe("S32.4 — every field, full screen and reading mode", () => {
  it("has no Details button, and every slide shows every field it carries", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      expect(await page.getByRole("button", { name: "Details" }).count()).toBe(0);
      for (let index = 0; index < sections.length; index++) {
        const hidden = await page.evaluate(() =>
          [...document.querySelectorAll(".deck > section[data-current] *")]
            .filter((e: HTMLElement) => e.getClientRects().length === 0 && (e.textContent ?? "").trim() !== "" && e.tagName !== "WBR")
            .map((e: HTMLElement) => e.tagName + ":" + e.textContent!.slice(0, 30)),
        );
        expect(hidden, `slide ${index + 1} (${sections[index]!.id})`).toEqual([]);
        await page.keyboard.press("ArrowRight");
      }
    });
  });

  it("a refused or unsupported full screen leaves the deck as it was and says so", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.evaluate(() => { document.querySelector(".deck").requestFullscreen = () => Promise.reject(new Error("refused")); });
      await page.getByRole("button", { name: "Full screen" }).click();
      await page.getByText("The browser refused full screen.").waitFor();
      await page.evaluate(() => { document.querySelector(".deck").requestFullscreen = undefined; });
      await page.getByRole("button", { name: "Full screen" }).click();
      await page.getByText("Full screen is not available in this browser.").waitFor();
      expect(await page.locator(".deck > section:visible").count()).toBe(1);
    });
  });

  it("full screen is entered and left, and the button says which", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.getByRole("button", { name: "Full screen" }).click();
      await page.getByRole("button", { name: "Exit full screen" }).waitFor({ timeout: 5000 });
      expect(await page.evaluate(() => document.fullscreenElement?.className ?? "")).toContain("deck");
      await page.getByRole("button", { name: "Exit full screen" }).click();
      await page.getByRole("button", { name: "Full screen" }).waitFor({ timeout: 5000 });
    });
  });

  it("without scripting the page is the stacked document: every section, the section list, no controls", async () => {
    await withPage({ js: false }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      expect(await page.locator(".deck > section:visible").count()).toBe(sections.length);
      expect(await page.locator(".deck > nav:visible").count()).toBe(1);
      expect(await page.locator('[data-part="controls"]').count()).toBe(0);
      expect(await page.locator(".deck").getAttribute("data-mode")).toBeNull();
    });
  });

  it("with reduced motion nothing animates or transitions", async () => {
    await withPage({ reducedMotion: true }, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      await page.keyboard.press("ArrowRight");
      expect(
        await page.evaluate(() => ({
          animations: document.getAnimations().length,
          transitions: [...document.querySelectorAll(".deck, .deck *")].filter((e: HTMLElement) => /transform|all/.test(getComputedStyle(e).transitionProperty) && parseFloat(getComputedStyle(e).transitionDuration) > 0).length,
        })),
      ).toEqual({ animations: 0, transitions: 0 });
    });
  });
});

describe("S32.5 — a replacement document keeps the position, the controls and the focus", () => {
  it("swapping the sections while a slide is selected leaves the slide, the controls and the focused control as they were", async () => {
    await withPage({}, async (page) => {
      const id = sections[3]!.id;
      await page.goto(url(`/investors/#${id}`), { waitUntil: "load" });
      await page.getByRole("button", { name: "Full screen" }).focus();
      const marked = await page.evaluate(() => {
        const bar = document.querySelector('[data-part="controls"]');
        bar.setAttribute("data-marker", "same");
        const deck = document.querySelector(".deck");
        for (const s of [...deck.querySelectorAll(":scope > section")]) {
          const clone = s.cloneNode(true);
          clone.querySelector("h1, h2").textContent = "Replaced: " + clone.querySelector("h1, h2").textContent;
          s.replaceWith(clone);
        }
        deck.dispatchEvent(new CustomEvent("deck:replaced"));
        return document.querySelector('[data-part="controls"]').getAttribute("data-marker");
      });
      expect(marked).toBe("same");
      expect(await page.locator(".deck > section:visible").getAttribute("id")).toBe(id);
      expect(await page.locator(".deck > section:visible h2").textContent()).toMatch(/^Replaced: /);
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Full screen");
      expect(await page.evaluate(() => location.hash)).toBe(`#${id}`);
    });
  });

  it("when the replacement drops the selected slide, the position stays inside the new list", async () => {
    await withPage({}, async (page) => {
      await page.goto(url(`/investors/#${sections.at(-1)!.id}`), { waitUntil: "load" });
      await page.evaluate(() => {
        const deck = document.querySelector(".deck");
        const list = [...deck.querySelectorAll(":scope > section")];
        for (const s of list.slice(-3)) s.remove();
        deck.dispatchEvent(new CustomEvent("deck:replaced"));
      });
      expect(await page.locator(".deck > section:visible").count()).toBe(1);
      expect(await page.locator("[data-position]").textContent()).toBe(`${sections.length - 3} of ${sections.length - 3}`);
      expect(await page.locator('[data-part="progress"] button').count()).toBe(sections.length - 3);
    });
  });
});

describe("S32.7 — every slide's text has enough contrast on the stage, in both themes", () => {
  for (const theme of ["dark", "light"] as const) {
    it(`axe color-contrast over each of the ${sections.length} slides, ${theme}`, async () => {
      // Tall enough that no slide scrolls under the masthead: axe cannot judge text cut by a scroll edge.
      await withPage({ theme, width: 1920, height: 1080 }, async (page) => {
        await page.goto(url("/investors/"), { waitUntil: "load" });
        await page.addScriptTag({ content: axeSource });
        const problems: string[] = [];
        for (let index = 0; index < sections.length; index++) {
          const result = await page.evaluate(async () => {
            const r = await axe.run(".deck", { runOnly: ["color-contrast"], resultTypes: ["violations", "incomplete"] });
            return {
              violations: r.violations.flatMap((v: any) => v.nodes.map((n: any) => n.html.slice(0, 80) + " " + (n.any[0]?.message ?? ""))),
              incomplete: r.incomplete.flatMap((v: any) => v.nodes.map((n: any) => n.html.slice(0, 80))),
            };
          });
          for (const v of result.violations) problems.push(`slide ${index + 1} (${sections[index]!.id}): ${v}`);
          for (const v of result.incomplete) problems.push(`slide ${index + 1} (${sections[index]!.id}) could not be decided: ${v}`);
          if (index < sections.length - 1) await page.keyboard.press("ArrowRight");
        }
        expect(problems).toEqual([]);
      });
    });
  }
});

describe("S33 — each slide is drawn by the template the deck's own data gives it", () => {
  it("uses the package's template and variant, a flow wherever there are steps, and none of the old drawings", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/"), { waitUntil: "load" });
      const drawn = await page.evaluate(() => [...document.querySelectorAll(".deck > section")].map((s) => [s.getAttribute("data-section"), s.getAttribute("data-template"), s.hasAttribute("data-visual")]));
      expect(drawn).toEqual(sections.map((section) => [
        section.id,
        section.layout === "title" || section.layout === "close" ? section.layout : section.steps !== undefined ? "flow" : section.layout,
        false,
      ]));
    });
  });
});

describe("S33.12 — while slides are showing the masthead is compact", () => {
  const sizes = [{ width: 1280, height: 720 }, { width: 390, height: 844 }];
  for (const size of sizes) {
    it(`${size.width}x${size.height}: no meta line or slogan, shorter than the apex's, restored by Read as a page and by leaving`, async () => {
      await withPage(size, async (page) => {
        const height = () => page.evaluate(() => document.querySelector(".mh-masthead").getBoundingClientRect().height);
        const taglines = page.locator(".mh-masthead .mh-meta, .mh-masthead .mh-slogan");
        const shown = async () => (await taglines.evaluateAll((all) => all.filter((e: any) => e.getClientRects().length > 0).length));
        await page.goto(url("/"), { waitUntil: "load" });
        await page.locator('.mh-masthead [data-control="theme"]').waitFor();
        const apex = await height();
        await page.goto(url("/investors/"), { waitUntil: "load" });
        await settled(page);
        expect(await shown()).toBe(0);
        expect(await height()).toBeLessThan(apex);
        for (const locator of [".mh-brand", ".mh-ecosystem", ".mh-local", '[data-control="size"]', '[data-control="theme"]']) {
          expect(await page.locator(`.mh-masthead ${locator}`).isVisible(), locator).toBe(true);
        }
        await page.getByRole("button", { name: "Read as a page" }).click();
        expect(await shown()).toBe(2);
        await page.getByRole("button", { name: "Present as slides" }).click();
        expect(await shown()).toBe(0);
        await page.locator('.mh-local a', { hasText: "Effortless Action" }).click();
        // The address changes before the next page is drawn.
        await expect.poll(shown).toBe(2);
      });
    });
  }
});

describe("S33.10 and S33.11 — leaving by the menu and coming back, and one history entry per slide", () => {
  it("Back goes slide by slide and then to the page before, in one document, and returning leaves one set of controls", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/"), { waitUntil: "load" });
      await page.locator('.mh-masthead [data-control="theme"]').waitFor();
      let documents = 0;
      page.on("request", (request) => { if (request.resourceType() === "document") documents++; });
      const current = () => page.locator(".deck > section[data-current]").getAttribute("id");
      const nav = page.locator(".mh-local a", { hasText: "For Investors" });
      await nav.click();
      await settled(page);
      for (const index of [1, 2]) {
        await page.getByRole("button", { name: "Next", exact: true }).click();
        await page.waitForURL(url(`/investors/#${sections[index]!.id}`));
      }
      for (const index of [1, 0]) {
        await page.goBack();
        await page.waitForFunction((id) => document.querySelector(".deck > section[data-current]")?.id === id, sections[index]!.id);
      }
      await page.goBack();
      await page.waitForURL(url("/"));
      expect(await page.locator('[data-part="controls"]').count()).toBe(0);
      expect(await page.evaluate(() => document.documentElement.style.overflow)).toBe("");

      await nav.click();
      await settled(page);
      expect(await page.locator('[data-part="controls"]').count()).toBe(1);
      expect(await current()).toBe(sections[0]!.id);
      await page.keyboard.press("ArrowRight");
      expect(await current(), "one key press moves one slide").toBe(sections[1]!.id);
      expect(documents).toBe(0);
    });
  });
});
