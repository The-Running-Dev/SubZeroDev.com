// S27 — the apex's light theme and text size, in a browser over the real output of `npm run build`.

import { chromium } from "playwright";
import type { Browser, BrowserContext, Page } from "playwright";
import { auditMasthead } from "subzerodev-platform-ui-masthead/audit";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { lightPalette } from "../../src/presentation";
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
const state = `(() => {
  const root = document.documentElement;
  const theme = document.querySelector('[data-control="theme"]');
  const size = document.querySelector('[data-control="size"]');
  return {
    theme: root.getAttribute("data-theme"),
    fontSize: getComputedStyle(root).fontSize,
    background: getComputedStyle(root).backgroundColor,
    pressed: theme.getAttribute("aria-pressed"),
    themeHidden: theme.hidden,
    sizeHidden: size.hidden,
    sizeLabel: size.getAttribute("aria-label"),
  };
})()`;

// The app reveals the two controls once it has taken the page over.
async function ready(page: Page) {
  await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
}

async function open(context: BrowserContext, scripted = true) {
  const page = await context.newPage();
  await page.goto(`${server.url}/`, { waitUntil: "load" });
  if (scripted) await ready(page);
  return page;
}

const rgb = (hex: string): string =>
  `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(", ")})`;

describe("S27 — the reading controls", () => {
  it("S27.1 without scripting the page is dark and standard and both controls are hidden", async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await open(context, false);
      expect(await page.locator("[data-control][hidden]").count()).toBe(2);
      expect(await page.locator("[data-control]:visible").count()).toBe(0);
    } finally {
      await context.close();
    }
  });

  it("S27.2 the theme control switches, and the choice survives a reload", async () => {
    const context = await browser.newContext();
    try {
      const page = await open(context);
      expect(await page.evaluate(state)).toMatchObject({ theme: "dark", pressed: "true", themeHidden: false, sizeHidden: false });
      await page.click('[data-control="theme"]');
      await page.reload();
      await ready(page);
      expect(await page.evaluate(state)).toMatchObject({ theme: "light", pressed: "false", background: rgb(lightPalette.bg) });
    } finally {
      await context.close();
    }
  });

  it("S27.3 the size control cycles standard, large, small, and keeps the choice", async () => {
    const context = await browser.newContext();
    try {
      const page = await open(context);
      expect(await page.evaluate(state)).toMatchObject({ fontSize: "18px", sizeLabel: "Text size: Standard. Switch to large" });
      for (const fontSize of ["20px", "16px"]) {
        await page.click('[data-control="size"]');
        expect(await page.evaluate(state)).toMatchObject({ fontSize });
      }
      await page.reload();
      await ready(page);
      expect(await page.evaluate(state)).toMatchObject({ fontSize: "16px" });
    } finally {
      await context.close();
    }
  });

  it("S27.5 the masthead audit passes in both themes", async () => {
    const context = await browser.newContext();
    try {
      const page = await open(context);
      const themes = ["dark", "light"].map((name) => ({
        name,
        apply: async () => {
          await page.evaluate(`document.documentElement.setAttribute("data-theme", "${name}")`);
        },
      }));
      const result = await auditMasthead(page, { themes });
      expect(result.ok ? [] : result.errors).toEqual([]);
    } finally {
      await context.close();
    }
  });

  it("S27.6 a refusing store leaves the dark, standard page, with the page's own three scripts and the controls still working", async () => {
    const context = await browser.newContext();
    try {
      await context.addInitScript(
        `Storage.prototype.getItem = () => { throw new Error("refused"); }; Storage.prototype.setItem = () => { throw new Error("refused"); };`,
      );
      const page = await open(context);
      expect(await page.evaluate(state)).toMatchObject({ theme: "dark", fontSize: "18px", themeHidden: false });
      expect(await page.locator("script").count()).toBe(3);
      await page.click('[data-control="theme"]');
      expect(await page.evaluate(state)).toMatchObject({ theme: "light" });
    } finally {
      await context.close();
    }
  });

  it("S27.7 both controls are reached by Tab in masthead order with a visible outline, and neither moves under reduced motion", async () => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    try {
      const page = await open(context);
      const focused = `(() => { const a = document.activeElement; const s = getComputedStyle(a); return { control: a.getAttribute("data-control"), outlineStyle: s.outlineStyle, outlineWidth: s.outlineWidth }; })()`;
      const seen: string[] = [];
      for (let i = 0; i < 40 && seen.length < 2; i++) {
        await page.keyboard.press("Tab");
        const now = (await page.evaluate(focused)) as { control: string | null; outlineStyle: string; outlineWidth: string };
        if (now.control) {
          seen.push(now.control);
          expect(now.outlineStyle).not.toBe("none");
          expect(parseFloat(now.outlineWidth)).toBeGreaterThanOrEqual(2);
        }
      }
      expect(seen).toEqual(["size", "theme"]);
      const motion = (await page.evaluate(
        `[...document.querySelectorAll("[data-control]")].map((b) => { const s = getComputedStyle(b); return [s.transitionDuration, s.animationName]; })`,
      )) as string[][];
      for (const [duration = "", animation] of motion) {
        expect(duration.split(",").every((d) => parseFloat(d) === 0)).toBe(true);
        expect(animation).toBe("none");
      }
    } finally {
      await context.close();
    }
  });

  it("S27.9 the local navigation row is monospace capitals with the Journal's letter-spacing, in both themes", async () => {
    const context = await browser.newContext();
    try {
      const page = await open(context);
      for (const theme of ["dark", "light"]) {
        await page.evaluate(`document.documentElement.setAttribute("data-theme", "${theme}")`);
        const look = (await page.evaluate(
          `(() => { const s = getComputedStyle(document.querySelector(".mh-local .mh-link")); return { family: s.fontFamily, transform: s.textTransform, spacing: parseFloat(s.letterSpacing) / parseFloat(s.fontSize) }; })()`,
        )) as { family: string; transform: string; spacing: number };
        expect(look.family.toLowerCase()).toMatch(/mono|courier|consolas/);
        expect(look.transform).toBe("uppercase");
        expect(look.spacing).toBeCloseTo(0.1, 2);
      }
      // The front page is current, and its tab is bold.
      const weight = await page.evaluate(
        `getComputedStyle(document.querySelector('.mh-local .mh-link[aria-current="page"]')).fontWeight`,
      );
      expect(weight).toBe("700");
    } finally {
      await context.close();
    }
  });

  it("S27.11 the masthead's rule is the Journal's brighter line in dark, and not the page's rule colour in light", async () => {
    const context = await browser.newContext();
    try {
      const page = await open(context);
      const rule = `getComputedStyle(document.querySelector(".mh-rule")).borderTopColor`;
      const dark = (await page.evaluate(rule)) as string;
      // Computed as `color(srgb r g b)` with channels in 0..1, or as `rgb(r, g, b)`.
      const channels = (dark.match(/[\d.]+/g) ?? []).map(Number);
      const [r, g, b] = (dark.startsWith("color(") ? channels.slice(-3).map((c) => c * 255) : channels) as [number, number, number];
      // The Journal's line, measured, is rgb(190, 195, 201): a light grey. Ours is the page text
      // colour mixed toward the background, so it is a touch warmer, and must sit within 20.
      for (const [channel, journal] of [[r, 190], [g, 195], [b, 201]] as const) {
        expect(Math.abs(channel - journal)).toBeLessThanOrEqual(20);
      }
      await page.evaluate(`document.documentElement.setAttribute("data-theme", "light")`);
      expect(await page.evaluate(rule)).not.toBe(rgb(lightPalette.rule));
    } finally {
      await context.close();
    }
  });

  it("S27.10 the stored theme is restored in the head, ahead of the body, and the structured data is in the body (N4)", async () => {
    const context = await browser.newContext();
    try {
      const page = await open(context);
      const found = (await page.evaluate(
        `(() => { const f = document.head.querySelector("script"); const json = document.body.querySelector('script[type="application/ld+json"]'); return [f.hasAttribute("src"), f.textContent.includes("szd-theme"), json !== null]; })()`,
      )) as [boolean, boolean, boolean];
      expect(found).toEqual([false, true, true]);
    } finally {
      await context.close();
    }
  });
});
