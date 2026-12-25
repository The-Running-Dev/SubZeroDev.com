// The apex's four sections as a reader meets them: one on screen at a time, chosen from the tabs.
// Each is its own page of the app, so this clicks the tabs over `site/dist` and reads what is rendered.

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

const sections = routes.slice(0, 4);

// A string: the project's `lib` has no `dom`.
const probe = `(() => ({
  visible: [...document.querySelectorAll(".view")].filter((v) => v.offsetParent !== null).map((v) => v.id),
  scrollY: Math.round(window.scrollY),
  navColors: ${JSON.stringify(sections.map((s) => s.label))}.map((label) =>
    getComputedStyle([...document.querySelectorAll(".mh-local a")].find((a) => a.textContent === label)).color),
}))()`;

type Probe = { readonly visible: string[]; readonly scrollY: number; readonly navColors: string[] };

// --fg and --link, resolved: what the browser computed, not what Presentation declared.
const ACTIVE = "rgb(243, 241, 236)";
const INACTIVE = "rgb(111, 211, 255)";
const colors = (current: number): string[] => sections.map((_, i) => (i === current ? ACTIVE : INACTIVE));

async function open(): Promise<Page> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${server.url}/`, { waitUntil: "networkidle" });
  return page;
}

describe("the apex is a tab switch: one section visible at a time", () => {
  it("opens on the first tab, with only that tab active", async () => {
    const page = await open();
    try {
      const state = (await page.evaluate(probe)) as Probe;
      expect(state.visible).toStrictEqual([sections[0]!.id]);
      expect(state.navColors).toStrictEqual(colors(0));
    } finally {
      await page.close();
    }
  });

  it.each(sections.map((s, i) => [s.label, i] as const))(
    "clicking %s shows only its section, marks only its tab active, and does not scroll",
    async (label, index) => {
      const page = await open();
      try {
        await page.getByRole("navigation", { name: "Site navigation" }).getByRole("link", { name: label, exact: true }).click();
        await page.waitForURL(`${server.url}${sections[index]!.path}`);
        // Off the link and past the `.link` transition: a resting cursor reads as active through `:hover`.
        await page.mouse.move(0, 0);
        await page.waitForTimeout(250);
        const state = (await page.evaluate(probe)) as Probe;
        expect(state.visible).toStrictEqual([sections[index]!.id]);
        expect(state.navColors).toStrictEqual(colors(index));
        expect(state.scrollY).toBe(0);
      } finally {
        await page.close();
      }
    },
  );
});
