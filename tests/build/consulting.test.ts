// S41 — the Consulting page as published: in-app navigation from its own links (`N10`), and no sideways
// scroll at any reading preference (`S41.8`). Set `CONSULTING_SHOTS` to a directory to keep pictures.

import { chromium } from "playwright";
import type { Browser } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { distDir } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const shotsDir = process.env.CONSULTING_SHOTS;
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

describe("N10 — links in the page's content navigate like the menu's", () => {
  it("reaches Contact with Consulting selected, without loading a document, and Back returns", async () => {
    const page = await browser.newPage();
    try {
      let documents = 0;
      page.on("request", (request) => { if (request.resourceType() === "document") documents++; });
      await page.goto(`${server.url}/consulting/`);
      await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
      expect(await page.locator('.mh-local [aria-current="page"]').textContent()).toBe("Consulting");
      const masthead = await page.locator(".mh-masthead").elementHandle();

      await page.getByRole("link", { name: "Discuss a project" }).first().click();
      await page.waitForURL(`${server.url}/contact/`);
      expect(await page.getByRole("radio", { name: "Consulting" }).isChecked()).toBe(true);
      await page.goBack();
      await page.waitForURL(`${server.url}/consulting/`);
      await page.getByRole("link", { name: "Discuss a project" }).last().press("Enter");
      await page.waitForURL(`${server.url}/contact/`);
      await page.goBack();
      await page.getByRole("link", { name: "Explore the ecosystem" }).click();
      await page.waitForURL(`${server.url}/ecosystem/`);

      expect(await masthead!.evaluate((node) => node === (globalThis as any).document.querySelector(".mh-masthead"))).toBe(true);
      expect(documents).toBe(1);
    } finally {
      await page.close();
    }
  });

  it("is an ordinary link with scripting off", async () => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    try {
      await page.goto(`${server.url}/consulting/`);
      await page.getByRole("link", { name: "Discuss a project" }).first().click();
      await page.waitForURL(`${server.url}/contact/`);
    } finally {
      await page.close();
    }
  });
});

describe("S41.8 — nothing scrolls sideways", () => {
  for (const [width, height] of [[390, 844], [1440, 900]] as const) {
    for (const theme of ["dark", "light"] as const) {
      it(`${width}px, ${theme}, at each text size`, async () => {
        const context = await browser.newContext({ viewport: { width, height } });
        try {
          await context.addInitScript(`localStorage.setItem("szd-theme", "${theme}")`);
          const page = await context.newPage();
          await page.goto(`${server.url}/consulting/`);
          const size = page.locator('[data-control="size"]');
          await size.waitFor({ state: "visible" });
          for (let step = 0; step < 3; step++) {
            const name = await page.locator("html").getAttribute("data-text-size");
            expect(await page.evaluate("document.documentElement.scrollWidth - window.innerWidth")).toBeLessThanOrEqual(0);
            if (shotsDir && name === "standard") await page.screenshot({ path: `${shotsDir}/consulting-${width}-${theme}.png`, fullPage: true });
            await size.click();
          }
        } finally {
          await context.close();
        }
      });
    }
  }
});
