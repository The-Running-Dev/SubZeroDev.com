// S45/S46 — application preview isolation, collision refusal, and route metadata in the real SPA.
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { applicationDepths, readApplication } from "../../src/content/application";
import { applicationPath } from "../../src/app/application";
import { origin } from "../../src/app/origin";
import { distDir } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const load = async (name: string) => {
  const result = readApplication(await readFile(new URL(`../fixtures/application-${name}.json`, import.meta.url), "utf8"));
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.value;
};
const platform = await load("platform");
const docs = await load("docs");
let server: StaticServer | undefined;
let browser: Browser | undefined;

beforeAll(async () => {
  // The release tree remains untouched; the sample command writes only its preview directory.
  execFileSync(process.execPath, ["tools/check-pitch-deck-baseline.mjs"], { stdio: "inherit" });
  execFileSync(process.execPath, ["tools/build-app.mjs", "--preview", "--sample-applications"], { stdio: "inherit" });
  server = await startStaticServer(resolve("site/generated/app-preview/site/dist"));
  browser = await chromium.launch();
}, 120_000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
});

const metadata = async (page: Page) => page.evaluate(() => ({
  title: document.title,
  description: document.querySelector('meta[name="description"]')?.getAttribute("content"),
  canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
  ogTitle: document.querySelector('meta[property="og:title"]')?.getAttribute("content"),
  ogDescription: document.querySelector('meta[property="og:description"]')?.getAttribute("content"),
  ogUrl: document.querySelector('meta[property="og:url"]')?.getAttribute("content"),
  robots: Array.from(document.querySelectorAll('meta[name="robots"]'), (tag) => tag.getAttribute("content")),
}));

const expected = (title: string, description: string, path: string, unlisted: boolean) => ({
  title, description, canonical: origin + path, ogTitle: title, ogDescription: description, ogUrl: origin + path,
  robots: unlisted ? ["noindex, nofollow"] : [],
});

describe("S45/S46 — generated application documents", () => {
  it("refuses duplicate slugs before writing an artifact", async () => {
    const { buildApp } = await import("../../src/app/build");
    const output = mkdtempSync(join(tmpdir(), "application-slug-"));
    try {
      await expect(buildApp(output, "a".repeat(40), { mode: "demo" }, [platform, { ...docs, slug: platform.slug }]))
        .rejects.toThrow(`Duplicate application slug: ${platform.slug}`);
      expect(readdirSync(output)).toEqual([]);
    } finally {
      rmSync(output, { recursive: true, force: true });
    }
  });

  it("keeps sample applications out of the release and serves each preview depth directly", async () => {
    expect(existsSync(join(distDir, "applications"))).toBe(false);
    const page = await browser!.newPage({ javaScriptEnabled: false });
    try {
      for (const application of [platform, docs]) {
        for (const depth of applicationDepths) {
          const path = applicationPath(application, depth);
          expect((await page.goto(server!.url + path))?.status()).toBe(200);
          expect(await metadata(page)).toEqual(expected(application.title, application.description, path, true));
          expect(await page.locator("main h1").textContent()).toBe(application.title);
          expect(await page.locator('script#application[type="application/json"]').count()).toBe(1);
          const ids = await page.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
          expect(new Set(ids).size).toBe(ids.length);
        }
      }
      expect((await page.goto(server!.url + "/applications/unknown/"))?.status()).toBe(404);
    } finally {
      await page.close();
    }
  });

  it("hydrates a document whose content ids collide with shell identifiers and restores route metadata through history", async () => {
    const page = await browser!.newPage();
    try {
      await page.route((url) => url.origin !== server!.url, (route) => route.abort());
      let loads = 0;
      const errors: string[] = [];
      page.on("request", (request) => { if (request.resourceType() === "document") loads++; });
      page.on("pageerror", (error) => errors.push(error.message));
      const overview = applicationPath(docs, "overview");
      const evidence = applicationPath(docs, "evidence");
      const full = applicationPath(docs, "full");
      const at = async (path: string) => page.waitForURL(server!.url + path);
      const applicationMetadata = (path: string) => expected(docs.title, docs.description, path, true);
      await page.goto(server!.url + overview);
      expect(await page.locator("#application-section_application").count()).toBe(1);
      expect(await page.locator("#application-block_app").count()).toBe(1);
      const nav = page.getByRole("navigation", { name: "Reading depth" });
      await nav.getByRole("link", { name: /^Evidence/ }).click();
      await at(evidence);
      await expect.poll(() => metadata(page)).toEqual(applicationMetadata(evidence));
      await nav.getByRole("link", { name: /^Full dossier/ }).click();
      await at(full);
      await expect.poll(() => metadata(page)).toEqual(applicationMetadata(full));
      await page.locator(".mh-local").getByRole("link", { name: "Consulting", exact: true }).click();
      await at("/consulting/");
      const ordinary = await browser!.newPage({ javaScriptEnabled: false });
      try {
        await ordinary.goto(server!.url + "/consulting/");
        const direct = await metadata(ordinary);
        expect(direct.canonical).toBe(origin + "/consulting/");
        expect(direct.robots).toEqual([]);
        await expect.poll(() => metadata(page)).toEqual(direct);
      } finally {
        await ordinary.close();
      }
      await page.goBack();
      await at(full);
      await expect.poll(() => metadata(page)).toEqual(applicationMetadata(full));
      await page.goBack();
      await at(evidence);
      await expect.poll(() => metadata(page)).toEqual(applicationMetadata(evidence));
      await page.goForward();
      await at(full);
      await expect.poll(() => metadata(page)).toEqual(applicationMetadata(full));
      expect(loads).toBe(1);
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  });
});
