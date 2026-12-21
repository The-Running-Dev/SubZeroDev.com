// S32 — the investors page as a deck, read in a browser over the real output of `npm run build`.
//
// Every slide is looked at, not the first one: at the two desktop sizes and both themes the stage must
// hold each section without scrolling, at the phone sizes and with larger text it must reflow and let
// the section scroll to its end, and in every case nothing may sit outside the stage, behind the
// controls or off the side. Set `DECK_SHOTS` to a directory to also write a picture of every slide.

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

import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

import { chromium } from "playwright";
import type { Browser, BrowserContext, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { fetchedBaseline } from "../helpers/fetched-baseline";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const distDir = resolve(import.meta.dirname, "../../site/dist");
const baseline = fetchedBaseline();
const sections = baseline.deck.sections;
const shotsDir = process.env.DECK_SHOTS;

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

type Options = { width?: number; height?: number; theme?: "dark" | "light"; text?: "large" | "standard"; js?: boolean; reducedMotion?: boolean };

async function withPage<T>(options: Options, body: (page: Page, context: BrowserContext) => Promise<T>): Promise<T> {
  const context = await browser.newContext({
    viewport: { width: options.width ?? 1280, height: options.height ?? 720 },
    javaScriptEnabled: options.js ?? true,
    ...(options.reducedMotion === true ? { reducedMotion: "reduce" as const } : {}),
  });
  try {
    if (options.js !== false) {
      await context.addInitScript(
        ([theme, text]) => {
          localStorage.setItem("szd-theme", theme);
          localStorage.setItem("szd-text-size", text);
        },
        [options.theme ?? "dark", options.text ?? "standard"],
      );
    }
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
    return {
      id: section.id,
      visible: shown.length,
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

async function eachSlide(page: Page, check: (m: Awaited<ReturnType<typeof measure>>, index: number) => Promise<void> | void, tag: string): Promise<void> {
  await page.goto(url("/investors/"), { waitUntil: "load" });
  for (let index = 0; index < sections.length; index++) {
    const m = await measure(page);
    expect(m.id).toBe(sections[index]!.id);
    expect(m.visible, `${tag} slide ${index + 1}`).toBe(1);
    await check(m, index);
    if (shotsDir !== undefined) {
      const dir = resolve(shotsDir, tag);
      mkdirSync(dir, { recursive: true });
      await page.screenshot({ path: resolve(dir, `${String(index + 1).padStart(2, "0")}-${m.id}.png`) });
    }
    if (index < sections.length - 1) await page.keyboard.press("ArrowRight");
  }
}

describe("S32.1 — the widescreen stage holds every slide without scrolling", () => {
  const cases: { width: number; height: number; theme: "dark" | "light" }[] = [
    { width: 1280, height: 720, theme: "dark" },
    { width: 1280, height: 720, theme: "light" },
    { width: 1920, height: 1080, theme: "dark" },
    { width: 1920, height: 1080, theme: "light" },
  ];
  for (const c of cases) {
    it(`${c.width}x${c.height}, ${c.theme}: 15 slides, none scrolls, clips or touches the controls`, async () => {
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
            expect(m.barBottom, where).toBeLessThanOrEqual(m.viewportHeight + 0.5);
            expect(Math.abs(m.ratio - 16 / 9), `${where} is not 16:9`).toBeLessThan(0.03);
          },
          `${c.width}x${c.height}-${c.theme}`,
        ),
      );
    });
  }
});

describe("S32.2 — a phone, a window zoomed to 200% and larger text reflow, and every slide scrolls to its end", () => {
  const cases: { name: string; options: Options }[] = [
    { name: "390x844 portrait, dark", options: { width: 390, height: 844, theme: "dark" } },
    { name: "390x844 portrait, light", options: { width: 390, height: 844, theme: "light" } },
    { name: "844x390 landscape", options: { width: 844, height: 390 } },
    { name: "640x360, which is 1280x720 at 200% zoom", options: { width: 640, height: 360 } },
    { name: "1280x720 with large text", options: { width: 1280, height: 720, text: "large" } },
  ];
  for (const c of cases) {
    it(`${c.name}: not the widescreen stage, nothing off the side, the end of each slide reachable`, async () => {
      await withPage(c.options, (page) =>
        eachSlide(
          page,
          async (m, index) => {
            const where = `slide ${index + 1} (${m.id})`;
            expect(m.fit, where).toBe(false);
            expect(m.sectionOverflowX, where).toBeLessThanOrEqual(1);
            expect(m.pageOverflowX, where).toBeLessThanOrEqual(0);
            expect(m.pageOverflowY, where).toBeLessThanOrEqual(0);
            expect(m.outside, where).toEqual([]);
            expect(m.barBottom, where).toBeLessThanOrEqual(m.viewportHeight + 0.5);
            // The last thing in the slide can be scrolled into view above the controls.
            const reachable = await page.evaluate(() => {
              const s = [...document.querySelectorAll(".deck > section")].find((e: HTMLElement) => e.getClientRects().length > 0);
              s.scrollTop = s.scrollHeight;
              const last = [...s.children].filter((e: HTMLElement) => getComputedStyle(e).position !== "absolute" && e.getClientRects().length > 0).pop();
              const r = last.getBoundingClientRect();
              const bar = document.querySelector('[data-part="controls"]').getBoundingClientRect();
              s.scrollTop = 0;
              return { bottom: r.bottom, barTop: bar.top };
            });
            expect(reachable.bottom, `${where}: its end is under the controls`).toBeLessThanOrEqual(reachable.barTop + 1);
          },
          c.name.split(" ")[0]!.replace(/\W/g, "") + "-" + (c.options.theme ?? "dark") + (c.options.text === "large" ? "-large" : ""),
        ),
      );
    });
  }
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
      expect(await page.getByRole("button", { name: "Previous" }).isDisabled()).toBe(true);
      await page.keyboard.press("ArrowLeft");
      expect(await shown()).toBe(sections[0]!.id);
      await page.keyboard.press("End");
      expect(await shown()).toBe(sections.at(-1)!.id);
      expect(await page.getByRole("button", { name: "Next" }).isDisabled()).toBe(true);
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

describe("S32.4 — Details, full screen and reading mode", () => {
  it("Details shows the section's whole text and scrolls inside the stage; changing slide closes it", async () => {
    await withPage({}, async (page) => {
      await page.goto(url("/investors/#desktop-and-developer-tools"), { waitUntil: "load" });
      const text = async () => page.evaluate(() => document.querySelector(".deck > section[data-current]").innerText.length);
      const compact = await text();
      await page.getByRole("button", { name: "Details" }).click();
      expect(await page.getByRole("button", { name: "Details" }).getAttribute("aria-expanded")).toBe("true");
      expect(await text()).toBeGreaterThan(compact * 2);
      expect(await page.evaluate(() => { const s = document.querySelector(".deck > section[data-current]"); return s.scrollHeight > s.clientHeight; })).toBe(true);
      await page.keyboard.press("Escape");
      expect(await page.getByRole("button", { name: "Details" }).getAttribute("aria-expanded")).toBe("false");
      expect(await text()).toBe(compact);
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
      await page.getByRole("button", { name: "Details" }).focus();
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
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe("Details");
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
