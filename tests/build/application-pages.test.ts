import { createHash } from "node:crypto";
// S45/S46 — application preview isolation, collision refusal, and route metadata in the real SPA.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { applicationDepths, readApplication } from "../../src/content/application";
import type { Application } from "../../src/content/application";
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

const samplesInRelease = () => [platform, docs].some(({ slug }) => existsSync(join(distDir, "applications", slug)));

describe("S45/S46 — generated application documents", () => {
  it("keeps the application headline on one line when there is room, and wraps on narrow screens", async () => {
    const page = await browser!.newPage({ viewport: { width: 1440, height: 900 } });
    try {
      for (const depth of applicationDepths) {
        await page.goto(server!.url + applicationPath(platform, depth));
        const heading = page.locator("main.application h1");
        await expect.poll(() => heading.evaluate(element => {
          const range = document.createRange();
          range.selectNodeContents(element);
          return range.getClientRects().length;
        })).toBe(1);
        expect(await page.getByRole("navigation", { name: "Reading depth" })
          .getByRole("link", { name: /^Full Dossier/ }).count()).toBe(1);
        await page.setViewportSize({ width: 390, height: 844 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await page.setViewportSize({ width: 1440, height: 900 });
      }
    } finally {
      await page.close();
    }
  });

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
    expect(samplesInRelease()).toBe(false);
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
      await nav.getByRole("link", { name: /^Full Dossier/ }).click();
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

describe("S47 — the external application preview owns a replaceable, isolated tree", () => {
  it("renders an external written view, refuses a release input, keeps the last successful private tree on failure, and removes retired pages", async () => {
    const directory = mkdtempSync(join(tmpdir(), "application-preview-synthetic-"));
    const file = join(directory, "synthetic.json");
    const privateDocument: Application = {
      ...platform,
      id: "synthetic-private",
      slug: "synthetic-private",
      title: "Synthetic private application only",
      sections: [...platform.sections, { id: "private-pie-section", title: "Synthetic outcomes", blocks: [
        { id: "private-pie", kind: "diagram", caption: "Synthetic outcomes", source: 'pie showData\n title Outcomes\n "Passed" : 8\n "Failed" : 0\n "Other" : 2' },
      ] }],
      views: {
        ...platform.views,
        overview: { readingTime: "30 seconds", sections: [{ id: "private-overview", title: "Written overview", blocks: [
          { id: "private-intro", kind: "text", paragraphs: ["SYNTHETIC PRIVATE PREVIEW SENTINEL **Bold** [example](https://example.com/)"] },
          { id: "private-list", kind: "list", items: ["One", "Two"] },
          { id: "private-diagram", kind: "diagram", caption: "Architecture", source: "graph TD\r\n\tA-->B" },
        ] }] },
        evidence: { readingTime: "2 minutes", sections: [{ id: "private-evidence", title: "Written evidence", blocks: [
          { id: "private-table", kind: "table", caption: "Evidence", columns: ["Source"], rows: [["[project](https://example.com/project)"]] },
          { id: "private-chart", kind: "diagram", caption: "Synthetic measurements", source: 'xychart-beta\n title "Measurements"\n x-axis ["First","Second"]\n y-axis "Seconds" 0 --> 20\n bar [12.10,4.5]\n line [10,10]' },
        ] }] },
      },
    };
    const runPrivate = () => execFileSync(process.execPath, ["tools/build-app.mjs", "--preview", "--applications", directory], { stdio: "inherit" });
    const path = applicationPath(privateDocument, "overview");
    let privateServer: StaticServer | undefined;
    let page: Page | undefined;
    try {
      writeFileSync(file, JSON.stringify(privateDocument), "utf8");
      const release = spawnSync(process.execPath, ["tools/build-app.mjs", "--applications", directory], { encoding: "utf8" });
      expect(release.status).not.toBe(0);
      expect(release.stderr).toContain("--applications needs --preview");

      runPrivate();
      privateServer = await startStaticServer(resolve("site/generated/application-preview/site/dist"));
      page = await browser!.newPage();
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => pageErrors.push(error.message));
      await page.goto(privateServer.url + path);
      expect(await page.locator("main h1").textContent()).toBe(privateDocument.title);
      expect(await page.locator("main").textContent()).toContain("SYNTHETIC PRIVATE PREVIEW SENTINEL");
      expect(await page.locator(".application-bullets li").count()).toBe(2);
      expect(await page.locator("pre").textContent()).toBe("graph TD\n\tA-->B");
      const diagram = page.getByRole("img", { name: "Architecture" });
      await diagram.waitFor();
      expect(await diagram.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
      expect(await diagram.getAttribute("src")).toMatch(/^data:image\/svg\+xml,/);
      expect(await page.locator('[data-diagram-kind="flow"] [data-edge-from]').count()).toBe(1);
      expect(await page.locator('meta[name="robots"]').getAttribute("content")).toBe("noindex, nofollow");
      await page.getByRole("navigation", { name: "Reading depth" }).getByRole("link", { name: /^Evidence/ }).click();
      await page.waitForURL(privateServer.url + applicationPath(privateDocument, "evidence"));
      await page.getByRole("heading", { level: 2, name: "Written evidence", exact: true }).waitFor();
      expect(await page.locator("main h2").textContent()).toBe("Written evidence");
      expect(await page.locator("table a").getAttribute("href")).toBe("https://example.com/project");
      expect(await page.locator('[data-diagram-kind="xy"]  img').count()).toBe(1);
      expect(await page.locator('[data-chart-value="12.10"]').count()).toBe(1);
      await page.getByRole("navigation", { name: "Reading depth" }).getByRole("link", { name: /^Full Dossier/ }).click();
      await page.waitForURL(privateServer.url + applicationPath(privateDocument, "full"));
      await page.locator("#application-section_fit").waitFor();
      expect(await page.locator('[data-diagram-kind="pie"]  img').count()).toBe(1);
      expect(await page.locator('[data-chart-value="0"]').count()).toBe(1);
      expect(await page.locator("main").textContent()).not.toContain("SYNTHETIC PRIVATE PREVIEW SENTINEL");
      expect(pageErrors).toEqual([]);

      // The private document is never part of the ordinary preview or production artifact.
      expect((await page.goto(server!.url + path))?.status()).toBe(404);
      expect((await page.goto(server!.url + applicationPath(platform, "overview")))?.status()).toBe(200);
      expect(samplesInRelease()).toBe(false);

      // Invalid replacement must not disturb a previously successful build.
      writeFileSync(file, JSON.stringify({ ...privateDocument, slug: "../invalid" }), "utf8");
      const invalid = spawnSync(process.execPath, ["tools/build-app.mjs", "--preview", "--applications", directory], { encoding: "utf8" });
      expect(invalid.status).not.toBe(0);
      expect(invalid.stderr).toContain("slug");
      expect((await page.goto(privateServer.url + path))?.status()).toBe(200);
      expect(await page.locator("main").textContent()).toContain("SYNTHETIC PRIVATE PREVIEW SENTINEL");

      // A private pin holds the preview to the named document's exact bytes, and to its slug.
      writeFileSync(file, JSON.stringify(privateDocument), "utf8");
      const pinDirectory = mkdtempSync(join(tmpdir(), "application-private-pin-"));
      try {
        const named = join(pinDirectory, `${privateDocument.slug}.json`);
        const pin = join(pinDirectory, "pin.json");
        const bytes = JSON.stringify(privateDocument);
        const pinned = (sha256: string) => {
          writeFileSync(pin, JSON.stringify({ [privateDocument.slug]: { commit: "a".repeat(40), sha256 } }), "utf8");
          return spawnSync(process.execPath, ["tools/build-app.mjs", "--preview", "--applications", pinDirectory, "--applications-pin", pin], { encoding: "utf8" });
        };
        writeFileSync(named, bytes, "utf8");
        const refused = pinned("0".repeat(64));
        expect(refused.status).not.toBe(0);
        expect(refused.stderr).toContain("is missing or is not the pinned document");
        expect((await page.goto(privateServer.url + path))?.status()).toBe(200);
        const accepted = pinned(createHash("sha256").update(bytes).digest("hex"));
        expect(accepted.status, accepted.stderr).toBe(0);
        expect((await page.goto(privateServer.url + path))?.status()).toBe(200);
      } finally {
        rmSync(pinDirectory, { recursive: true, force: true });
      }

      // A successful build with the document removed must no longer serve any of its depths.
      unlinkSync(file);
      runPrivate();
      for (const depth of applicationDepths) expect((await page.goto(privateServer.url + applicationPath(privateDocument, depth)))?.status()).toBe(404);
      expect(existsSync(resolve("site/generated/application-preview/site/dist/applications"))).toBe(false);
      expect((await page.goto(server!.url + applicationPath(platform, "overview")))?.status()).toBe(200);

      // Ordinary previews also replace their complete tree rather than leaving stale sample routes.
      execFileSync(process.execPath, ["tools/build-app.mjs", "--preview"], { stdio: "inherit" });
      expect((await page.goto(server!.url + applicationPath(platform, "overview")))?.status()).toBe(404);
      expect((await page.goto(server!.url + "/"))?.status()).toBe(200);
    } finally {
      await page?.close();
      await privateServer?.close();
      rmSync(directory, { recursive: true, force: true });
    }
  }, 120_000);
});
