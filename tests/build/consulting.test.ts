// S41 — the Consulting section as published: its second menu row, direct loads at every depth, at the
// apex and under a base path, in-app navigation (`N10`), and no sideways scroll at any reading
// preference. Set `CONSULTING_SHOTS` to a directory to keep pictures.

import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { routes } from "../../src/app/routes";
import { distDir } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const shotsDir = process.env.CONSULTING_SHOTS;
let server: StaticServer;
let based: StaticServer;
let browser: Browser;
beforeAll(async () => {
  server = await startStaticServer(distDir);
  based = await startStaticServer(distDir, "/SubZeroDev.com");
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
  await server.close();
  await based.close();
});

const section = routes.filter((route) => route.path.startsWith("/consulting/"));
const primary = (page: Page) => page.locator(".mh-local [aria-current]").allTextContents();
const secondary = (page: Page) => page.locator('nav[aria-label="Consulting sections"] [aria-current]').allTextContents();
const subsection = (path: string): string =>
  ({ services: "Services", engagements: "Engagement Models", "case-studies": "Case Studies", engineering: "Engineering in Practice" })[path.split("/")[2]!] ?? "Overview";

describe("S41.1 — every page of the section loads directly and says where it is", () => {
  for (const [name, origin] of [["apex", () => server.url], ["base path", () => based.url]] as const) {
    it(`at the ${name}`, async () => {
      const page = await browser.newPage();
      try {
        const failures: string[] = [];
        page.on("pageerror", (error) => failures.push(error.message));
        page.on("response", (response) => { if (response.url().startsWith("http://") && response.status() >= 400) failures.push(response.url()); });
        for (const { path } of section) {
          await page.goto(`${origin()}${path}`);
          await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
          await page.reload();
          await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
          expect(await primary(page), path).toEqual(["Consulting"]);
          expect(await secondary(page), path).toEqual([subsection(path)]);
          expect(await page.locator('nav[aria-label="Consulting sections"] [aria-current]').getAttribute("aria-current")).toBe(path.split("/").filter(Boolean).length > 2 ? "true" : "page");
          expect(await page.locator("main h1").count(), path).toBe(1);
        }
        expect(failures).toEqual([]);
      } finally {
        await page.close();
      }
    });
  }
});

describe("N10 — moving through the section loads no document", () => {
  for (const [name, origin] of [["apex", () => server.url], ["base path", () => based.url]] as const) {
    it(`at the ${name}, with Back and Forward, and the reader's preferences kept`, async () => {
      const page = await browser.newPage();
      try {
        let documents = 0;
        page.on("request", (request) => { if (request.resourceType() === "document") documents++; });
        const at = async (path: string) => page.waitForURL(`${origin()}${path}`);
        await page.goto(`${origin()}/`);
        const theme = page.locator('[data-control="theme"]');
        await theme.waitFor({ state: "visible" });
        await theme.click();
        await page.locator('[data-control="size"]').click();
        const size = await page.locator("html").getAttribute("data-text-size");
        const chosen = await page.locator("html").getAttribute("data-theme");
        const masthead = await page.locator(".mh-masthead").elementHandle();
        const main = page.locator("main");
        const row = page.getByRole("navigation", { name: "Consulting sections" });

        await page.locator(".mh-local").getByRole("link", { name: "Consulting" }).click();
        await at("/consulting/");
        await row.getByRole("link", { name: "Services" }).press("Enter");
        await at("/consulting/services/");
        await main.getByRole("link", { name: "DevOps and platform engineering" }).click();
        await at("/consulting/services/devops/");
        await main.getByRole("link", { name: "Derivco: enterprise engineering transformation" }).click();
        await at("/consulting/case-studies/derivco/");
        await main.getByRole("link", { name: "All case studies" }).click();
        await at("/consulting/case-studies/");
        for (const label of ["Engagement Models", "Engineering in Practice", "Overview"]) {
          await row.getByRole("link", { name: label }).click();
          await expect.poll(() => secondary(page)).toEqual([label]);
        }
        await page.goBack();
        await at("/consulting/engineering/");
        await page.goForward();
        await at("/consulting/");
        // The Overview's two ways in sit between the section's title and its tabs (N12).
        expect(await page.locator("[data-section-intro]").evaluate((node) => [node.previousElementSibling?.textContent, node.nextElementSibling?.getAttribute("aria-label")])).toEqual(["Consulting", "Consulting sections"]);
        // Side by side where they fit.
        const [first, second] = await Promise.all((await page.locator("[data-section-intro] a").all()).map((link) => link.boundingBox()));
        if (second) expect(second.y).toBe(first!.y);
        await page.getByRole("link", { name: "Discuss a Project" }).click();
        await at("/contact/");
        expect(await page.getByRole("radio", { name: "Consulting" }).isChecked()).toBe(true);
        expect(await row.count()).toBe(0);
        await page.goBack();
        await at("/consulting/");

        expect(await masthead!.evaluate((node) => node === (globalThis as any).document.querySelector(".mh-masthead"))).toBe(true);
        expect(await page.locator("html").getAttribute("data-text-size")).toBe(size);
        expect(await page.locator("html").getAttribute("data-theme")).toBe(chosen);
        expect(await page.title()).toBe("SubZeroDev | Consulting");
        expect(documents).toBe(1);
      } finally {
        await page.close();
      }
    });
  }

  it("is ordinary links with scripting off, at every depth and under a base path", async () => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    try {
      await page.goto(`${based.url}/consulting/`);
      await page.getByRole("navigation", { name: "Consulting sections" }).getByRole("link", { name: "Case Studies" }).click();
      await page.waitForURL(`${based.url}/consulting/case-studies/`);
      await page.getByRole("link", { name: "NetAssure: systems integration and full-stack delivery" }).click();
      await page.waitForURL(`${based.url}/consulting/case-studies/netassure/`);
      expect(await page.locator("main").textContent()).toContain("Zabbix");
      await page.getByRole("link", { name: "Discuss a Project" }).click();
      await page.waitForURL(`${based.url}/contact/`);
    } finally {
      await page.close();
    }
  });
});

describe("S41.10 — nothing scrolls sideways", () => {
  const pictured: Record<string, string> = {
    "/consulting/": "overview", "/consulting/services/": "services", "/consulting/services/devops/": "service-devops",
    "/consulting/engagements/": "engagements", "/consulting/case-studies/": "case-studies",
    "/consulting/case-studies/derivco/": "case-derivco", "/consulting/engineering/": "engineering",
  };
  for (const [width, height] of [[390, 844], [1440, 900]] as const) {
    for (const theme of ["dark", "light"] as const) {
      it(`${width}px, ${theme}, on every page at each text size`, async () => {
        const context = await browser.newContext({ viewport: { width, height } });
        try {
          await context.addInitScript(`localStorage.setItem("szd-theme", "${theme}")`);
          const page = await context.newPage();
          for (const { path } of section) {
            await page.goto(`${server.url}${path}`);
            const size = page.locator('[data-control="size"]');
            await size.waitFor({ state: "visible" });
            for (let step = 0; step < 3; step++) {
              const name = await page.locator("html").getAttribute("data-text-size");
              expect(await page.evaluate("document.documentElement.scrollWidth - window.innerWidth"), `${path} ${name}`).toBeLessThanOrEqual(0);
              if (shotsDir && name === "standard" && pictured[path]) await page.screenshot({ path: `${shotsDir}/${pictured[path]}-${width}-${theme}.png`, fullPage: true });
              await size.click();
            }
          }
        } finally {
          await context.close();
        }
      }, 60_000);
    }
  }
});
