// S28 — the apex's type matches the Journal's, measured in a browser over the real output of
// `npm run build`. The Journal's figures are recorded, not fetched: this shard runs without the
// network. They were measured on 2026-12-21 against https://blog.subzerodev.com/ with computed
// styles, and the pull request that added this file carries the measurement.

import { chromium } from "playwright";
import type { Browser } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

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

// A string: the project's `lib` has no `dom`.
const probe = `(() => {
  const style = (selector) => {
    const e = document.querySelector(selector);
    if (!e) return null;
    const s = getComputedStyle(e);
    const r = e.getBoundingClientRect();
    return { family: s.fontFamily, size: parseFloat(s.fontSize), weight: s.fontWeight, lineHeight: parseFloat(s.lineHeight), letterSpacing: parseFloat(s.letterSpacing) || 0, color: s.color, textAlign: s.textAlign, width: r.width, height: r.height };
  };
  const rule = (selector) => {
    const e = document.querySelector(selector);
    return { top: e.getBoundingClientRect().top, color: getComputedStyle(e).borderTopColor, width: e.getBoundingClientRect().width };
  };
  return {
    heading: style(".view > h1"),
    prose: style(".entry > p:not(.meta)"),
    footer: style("footer"),
    footerQuote: style("footer p"),
    mastheadRule: rule(".mh-masthead .mh-rule"),
    footerRule: rule(".rule:has(+ footer)"),
    closing: style("#effortless-action > div:last-child > p"),
    manifesto: style("#effortless-action"),
    sizeButton: style('[data-control="size"]'),
    themeButton: style('[data-control="theme"]'),
  };
})()`;

type Style = { family: string; size: number; weight: string; lineHeight: number; letterSpacing: number; color: string; textAlign: string; width: number; height: number };
type Rule = { top: number; color: string; width: number };
type Probed = {
  heading: Style;
  prose: Style;
  footer: Style;
  footerQuote: Style;
  mastheadRule: Rule;
  footerRule: Rule;
  closing: Style;
  manifesto: Style;
  sizeButton: Style;
  themeButton: Style;
};

// The front page carries the manifesto and the footer; the project descriptions are on /ecosystem/.
async function measure(width: number): Promise<Probed> {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  try {
    const page = await context.newPage();
    await page.goto(`${server.url}/`, { waitUntil: "load" });
    await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
    const home = (await page.evaluate(probe)) as Probed;
    await page.goto(`${server.url}/ecosystem/`, { waitUntil: "load" });
    const ecosystem = (await page.evaluate(probe)) as Probed;
    return { ...home, prose: ecosystem.prose };
  } finally {
    await context.close();
  }
}

describe("S28 — the apex's type is the Journal's", () => {
  for (const width of [1640, 390]) {
    it(`S28.1 to S28.5 at ${width}px: face, prose, headings, footer and buttons`, async () => {
      const m = await measure(width);
      // S28.1 Verdana, as the Journal's body is.
      expect(m.prose.family).toBe("Verdana, Geneva, sans-serif");
      expect(m.heading.family).toBe("Verdana, Geneva, sans-serif");
      expect(m.footerQuote.family).toBe("Verdana, Geneva, sans-serif");
      // S28.2 The Journal's prose: 18px on 29.7px, normal weight, muted colour.
      expect(m.prose.size).toBe(18);
      expect(m.prose.lineHeight).toBeCloseTo(29.7, 1);
      expect(m.prose.weight).toBe("400");
      expect(m.prose.color).toBe("rgb(154, 152, 159)");
      // S28.3 The Journal's page heading: weight 800, letter-spacing -0.025em.
      expect(m.heading.weight).toBe("800");
      expect(m.heading.letterSpacing / m.heading.size).toBeCloseTo(-0.025, 3);
      // S28.4 The footer and closing use the page width. The two rules match.
      expect(m.footer.textAlign).toBe("start");
      expect(m.footer.width).toBeGreaterThan(width * 0.8);
      expect(m.footerRule.color).toBe(m.mastheadRule.color);
      expect(m.footerRule.width).toBeCloseTo(m.mastheadRule.width);
      expect(m.footerRule.top).toBeGreaterThan(m.mastheadRule.top);
      expect(m.closing.width).toBeCloseTo(m.manifesto.width);
      // S28.5 The reading buttons are the Journal's size: 44.6 x 45.8, within 1.5px.
      expect(Math.abs(m.sizeButton.width - 44.7)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(m.sizeButton.height - 45.6)).toBeLessThanOrEqual(1.5);
    });
  }
});
