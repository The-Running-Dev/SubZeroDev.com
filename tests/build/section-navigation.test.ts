// S42 — one tab design for the sections that have subdivisions (N12), measured on the published
// pages. Set `SECTION_SHOTS` to a directory to keep pictures.

import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { routes } from "../../src/app/routes";
import { distDir } from "./published";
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

const sections = ["/ecosystem/", "/in-the-wild/", "/contamination/", "/testimonials/", "/consulting/"] as const;
const tabs = ".section-tabs > *";

async function open(page: Page, path: string): Promise<void> {
  await page.goto(server.url + path);
  await page.locator(".section-tabs:visible > *").first().waitFor();
  await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
}

// Everything that makes two tabs look the same or different. Width is left out: it follows the row.
const look = (page: Page, selected: boolean) => page.locator(tabs).evaluateAll((nodes, wanted) => {
  const node = nodes.find((tab) => (tab.hasAttribute("aria-current") || tab.getAttribute("aria-pressed") === "true") === wanted)!;
  const style = getComputedStyle(node);
  return JSON.stringify([style.fontFamily, style.fontSize, style.fontWeight, style.textTransform, style.letterSpacing, style.borderRadius,
    style.borderTopWidth, style.borderTopColor, style.padding, style.color, style.backgroundColor, style.minHeight, style.textDecorationLine,
    getComputedStyle(node.parentElement!).columnGap]);
}, selected);

describe("S42.1 — the sections draw the same tabs", () => {
  for (const theme of ["dark", "light"]) {
    it(`in the ${theme} theme, selected and not`, async () => {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      try {
        await page.addInitScript((value) => localStorage.setItem("szd-theme", value), theme);
        const seen = { selected: new Set<string>(), other: new Set<string>() };
        for (const path of sections) {
          await open(page, path);
          seen.selected.add(await look(page, true));
          seen.other.add(await look(page, false));
          const widths = await page.locator(tabs).evaluateAll((nodes) => nodes.map((node) => Math.round(node.getBoundingClientRect().width)));
          expect(new Set(widths).size, path).toBe(1);
          expect(await page.locator(tabs).evaluateAll((nodes) => new Set(nodes.map((node) => node.getBoundingClientRect().y)).size), path).toBe(1);
          expect(await page.getByRole("tab").count(), path).toBe(0);
          await page.locator(tabs).nth(1).focus();
          await page.keyboard.press("Shift+Tab");
          await page.keyboard.press("Tab");
          expect(await page.locator(tabs).nth(1).evaluate((node) => getComputedStyle(node).outlineStyle), path).toBe("solid");
        }
        expect(seen.selected.size).toBe(1);
        expect(seen.other.size).toBe(1);
      } finally {
        await page.close();
      }
    });
  }
});

describe("S42.1 — the four section titles look the same", () => {
  it("Consulting's label matches the other headings", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      const seen = new Set<string>();
      for (const path of sections) {
        await open(page, path);
        seen.add(await page.locator(path === "/consulting/" ? ".page p.mh-page-heading" : "main h1").evaluate((node) => {
          const style = getComputedStyle(node);
          return JSON.stringify([style.fontFamily, style.fontSize, style.fontWeight, style.lineHeight, style.letterSpacing, style.color]);
        }));
      }
      expect(seen.size).toBe(1);
    } finally {
      await page.close();
    }
  });
});

describe("S43 — sizes, and the testimonial tabs", () => {
  it("keeps titles small and gives a touch screen 44px tabs", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    try {
      for (const path of sections) {
        await open(page, path);
        expect(await page.locator(tabs).evaluateAll((nodes) => Math.min(...nodes.map((node) => node.getBoundingClientRect().height))), path).toBeGreaterThanOrEqual(44);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
      for (const path of sections) {
        await open(page, path);
        expect(await page.locator(".page .mh-page-heading").first().evaluate((node) => parseFloat(getComputedStyle(node).fontSize)), path).toBe(27);
      }
    } finally {
      await page.close();
    }
  });

  it("narrows the testimonials by tab and by search", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      await open(page, "/testimonials/");
      const cards = page.locator("#testimonials figure");
      const shown = page.locator("#testimonials figure:visible");
      const count = page.locator("[data-ecosystem-count]");
      const total = await cards.count();
      expect(await shown.count()).toBe(total);
      await page.getByRole("button", { name: "Famous Names" }).click();
      const famous = await shown.count();
      expect(famous).toBeGreaterThan(0);
      expect(famous).toBeLessThan(total);
      expect(await count.textContent()).toBe(`${famous} testimonials`);
      expect(await page.locator("#testimonials h2:visible").allTextContents()).toEqual([`Famous Names (${famous})`]);
      await page.getByRole("searchbox", { name: "Filter testimonials" }).fill("Darth Vader");
      expect(await shown.count()).toBe(1);
      expect(await count.textContent()).toBe("1 testimonial");
      await page.getByRole("searchbox", { name: "Filter testimonials" }).fill("no such quote");
      expect(await shown.count()).toBe(0);
      expect(await page.getByText("No testimonials match. Try a different search or group.").isVisible()).toBe(true);
    } finally {
      await page.close();
    }
  });
});

describe("S44 — every page uses the same few text sizes", () => {
  for (const [size, root] of [["small", 16], ["default", 18], ["large", 20]] as const) {
    it(`title, subheading, body and small print only, at the ${size} text size`, async () => {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      try {
        await page.addInitScript((value) => localStorage.setItem("szd-text-size", value), size);
        const allowed = [1.5, 1.1, 1, 0.85].map((step) => (step * root).toFixed(1));
        for (const { path } of routes) {
          await page.goto(server.url + path);
          await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
          // The slides never set text under 14px (`V20`).
          const sizes = path === "/investors/" ? [...allowed, "14.0"] : allowed;
          const stray = await page.locator("main *").evaluateAll((nodes, sizes) => nodes
            .filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent!.trim()) && node.getClientRects().length)
            .filter((node) => !sizes.includes(parseFloat(getComputedStyle(node).fontSize).toFixed(1)))
            .map((node) => `${node.tagName} ${getComputedStyle(node).fontSize} ${node.textContent!.slice(0, 30)}`), sizes);
          expect(stray, path).toEqual([]);
          // A subheading never competes with the page heading.
          const subheadings = await page.locator("main :is(h2, h3)").evaluateAll((nodes) => nodes
            .filter((node) => node.getClientRects().length)
            .map((node) => parseFloat(getComputedStyle(node).fontSize).toFixed(1)));
          expect(new Set(subheadings), path).toEqual(new Set(subheadings.length ? [(1.1 * root).toFixed(1)] : []));
        }
      } finally {
        await page.close();
      }
    });
  }
});

describe("S42.2 — the tabs wrap and nothing scrolls sideways", () => {
  for (const width of [320, 390, 759, 760, 1440]) {
    it(`at ${width}px, at each text size`, async () => {
      const page = await browser.newPage({ viewport: { width, height: 844 } });
      try {
        for (const size of ["small", "default", "large"]) {
          await page.addInitScript((value) => localStorage.setItem("szd-text-size", value), size);
          for (const path of sections) {
            await open(page, path);
            const found = await page.locator(tabs).evaluateAll((nodes) => ({
              short: nodes.filter((node) => node.getBoundingClientRect().height < 36).map((node) => node.textContent),
              // A word wider than its tab would be broken in two.
              clipped: nodes.filter((node) => node.scrollWidth > node.clientWidth).map((node) => node.textContent),
              columns: new Set(nodes.map((node) => node.getBoundingClientRect().x)).size,
            }));
            const where = `${path} ${size}`;
            expect(found.short, where).toEqual([]);
            expect(found.clipped, where).toEqual([]);
            if (width === 390 && size !== "large") expect(found.columns, where).toBe(2);
            expect(await page.evaluate(() => document.documentElement.scrollWidth), where).toBe(width);
          }
        }
      } finally {
        await page.close();
      }
    });
  }
});

describe("S42.3 — title, introduction, tabs, search and count, content", () => {
  it("in that order, with one h1, and search and count only where projects are filtered", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      for (const path of sections) {
        await open(page, path);
        expect(await page.locator("main h1").count(), path).toBe(1);
        const filtered = ["/ecosystem/", "/in-the-wild/", "/testimonials/"].includes(path);
        expect(await page.getByRole("searchbox").count(), path).toBe(filtered ? 1 : 0);
        expect(await page.locator("[data-ecosystem-count]").count(), path).toBe(filtered ? 1 : 0);
        const top = async (selector: string) => (await page.locator(selector).first().boundingBox())!.y;
        if (path === "/consulting/") {
          expect(await page.locator(".page p.mh-page-heading").textContent()).toBe("Consulting");
          expect(await top("p.mh-page-heading")).toBeLessThan(await top(".section-tabs"));
          expect(await top(".section-tabs")).toBeLessThan(await top("main h1"));
        } else {
          expect(await top("main h1")).toBeLessThan(await top(".section-tabs"));
        }
        if (filtered) {
          const [search, count] = await Promise.all(["input[type=search]", "[data-ecosystem-count]"].map(async (s) => (await page.locator(s).boundingBox())!));
          expect(await top(".section-tabs")).toBeLessThan(search!.y);
          expect(count!.x).toBeGreaterThan(search!.x + search!.width);
          expect(count!.y).toBeGreaterThan(search!.y - 1);
          expect(count!.y).toBeLessThan(search!.y + search!.height);
        }
      }
    } finally {
      await page.close();
    }
  });

  it("offers no tab that needs scripting when there is none", async () => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    try {
      for (const path of ["/ecosystem/", "/in-the-wild/", "/contamination/", "/testimonials/"]) {
        await page.goto(server.url + path);
        expect(await page.locator(".section-tabs:visible").count(), path).toBe(0);
        expect(await page.getByRole("searchbox").count(), path).toBe(0);
      }
      await page.goto(server.url + "/consulting/");
      expect(await page.locator(".section-tabs:visible > a").count()).toBe(5);
    } finally {
      await page.close();
    }
  });
});

describe("S42.4 — the story tabs on a narrow screen", () => {
  it("are the only controls, and follow fragments, related links, Back, Forward and resizing", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    try {
      await open(page, "/contamination/");
      const nav = page.getByRole("navigation", { name: "Crossover stories" });
      const current = () => nav.locator("[aria-current]").allTextContents();
      const shown = () => page.locator("[data-contamination-panel]:visible").evaluateAll((panels) => panels.map((panel) => panel.id));
      const expectStory = async (id: string, label: string) => {
        await expect.poll(shown).toEqual([id]);
        expect(await current()).toEqual([label]);
      };
      expect(await page.locator("#contamination summary:visible").count()).toBe(0);
      await expectStory("contamination-journal", "Turning Life into Content");

      await nav.getByRole("link", { name: "An Engine Takes Shape" }).press("Enter");
      await expectStory("contamination-game-engine", "An Engine Takes Shape");
      await page.getByRole("link", { name: "Follow Hollow Moon into the desktop tools" }).click();
      await expectStory("contamination-desktop", "Desktop Tools");
      expect(await page.evaluate(() => document.activeElement?.textContent)).toBe(await page.locator("#contamination-desktop h2").textContent());

      await page.goBack();
      await expectStory("contamination-game-engine", "An Engine Takes Shape");
      await page.goBack();
      await expectStory("contamination-journal", "Turning Life into Content");
      await page.goForward();
      await expectStory("contamination-game-engine", "An Engine Takes Shape");

      for (const width of [1200, 390]) {
        await page.setViewportSize({ width, height: 844 });
        await expectStory("contamination-game-engine", "An Engine Takes Shape");
      }

      await open(page, "/contamination/#contamination-publishing");
      await expectStory("contamination-publishing", "Publishing Tools");
    } finally {
      await page.close();
    }
  });
});

describe("S42.5 — leaving a section and coming back repeats nothing", () => {
  it("keeps one set of tabs, one search box and no new request", async () => {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      await open(page, "/ecosystem/");
      const fetched: string[] = [];
      page.on("request", (request) => { if (request.resourceType() === "fetch" || request.resourceType() === "xhr") fetched.push(request.url()); });
      const menu = page.locator(".mh-local");
      const visit = async (label: string, path: string) => {
        await menu.getByRole("link", { name: label, exact: true }).click();
        await page.waitForURL(server.url + path);
        await page.waitForFunction((name) => document.querySelector('.mh-local [aria-current="page"]')?.textContent === name, label);
        await page.locator(".section-tabs:visible > *").first().waitFor();
      };
      const counts: number[] = [];
      for (let round = 0; round < 2; round++) {
        for (const [label, path] of [["In the Wild", "/in-the-wild/"], ["Contamination", "/contamination/"], ["Testimonials", "/testimonials/"], ["Consulting", "/consulting/"], ["The Echo System", "/ecosystem/"]] as const) {
          await visit(label, path);
          await expect.poll(() => page.locator(".section-tabs").count(), { message: label }).toBe(1);
          expect(await page.getByRole("searchbox").count(), label).toBeLessThanOrEqual(1);
          counts.push(await page.locator(tabs).count());
        }
      }
      expect(counts.slice(5)).toEqual(counts.slice(0, 5));
      expect(fetched).toEqual([]);
    } finally {
      await page.close();
    }
  });
});

const shotsDir = process.env.SECTION_SHOTS;
describe.runIf(shotsDir)("section pictures", () => {
  it("saves each section at both widths and themes", async () => {
    for (const [width, size, theme] of [[1440, "default", "dark"], [390, "default", "dark"], [1440, "default", "light"], [390, "large", "light"]] as const) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
      await page.addInitScript(([t, s]) => { localStorage.setItem("szd-theme", t!); localStorage.setItem("szd-text-size", s!); }, [theme, size]);
      for (const path of sections) {
        await open(page, path);
        await page.screenshot({ path: `${shotsDir}/${path.replaceAll("/", "")}-${width}-${theme}-${size}.png` });
      }
      await page.close();
    }
  });
});
