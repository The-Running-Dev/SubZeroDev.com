import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { startStaticServer } from "../tests/build/static-server.ts";
import { routes } from "../src/app/routes.ts";

const directory = process.argv.includes("--preview") ? "generated/app-preview/site/dist" : "dist";
const dist = fileURLToPath(new URL(`../site/${directory}`, import.meta.url));
const server = await startStaticServer(dist);
let browser;
try {
  browser = await chromium.launch();
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    page.setDefaultTimeout(7500);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route((url) => url.origin !== server.url, (route) => route.abort());
    let documentLoads = 0;
    page.on("request", (request) => { if (request.resourceType() === "document") documentLoads++; });

    await page.goto(server.url);
    const nav = page.getByRole("navigation", { name: "Site navigation" });
    const link = (name) => nav.getByRole("link", { name, exact: true });
    const menu = await page.locator(".mh-masthead").elementHandle();
    const themeButton = page.locator('[data-control="theme"]');
    await themeButton.waitFor({ state: "visible" });
    await themeButton.click();
    await page.waitForFunction(() => document.documentElement.dataset.theme === "light");

    for (const { id, path, label } of routes.slice(1)) {
      await link(label).click();
      await page.waitForURL(`${server.url}${path}`);
      await page.waitForFunction((name) => document.querySelector('.mh-local [aria-current="page"]')?.textContent === name, label);
      assert.equal(await menu.evaluate((node) => node === document.querySelector(".mh-masthead")), true);
      assert.equal(await page.locator("html").getAttribute("data-theme"), "light");

      if (id === "echo-system") {
        const search = page.getByRole("searchbox", { name: "Filter projects" });
        await search.fill("Game");
        assert.ok(await page.locator(".entry:visible").count());
        await page.locator(".entry[role=button]:visible").first().press("Enter");
        await page.getByRole("dialog").waitFor();
        await page.keyboard.press("Escape");
        await page.getByRole("dialog").waitFor({ state: "detached" });
      }

      if (id === "contamination" && viewport.width >= 760) {
        await page.getByRole("link", { name: "An Engine Takes Shape", exact: true }).click();
        await page.waitForURL((url) => url.pathname === path && url.hash.startsWith("#contamination-"));
        assert.ok(await page.locator("[data-contamination-panel]:visible").count());
      }

      if (id === "investors") {
        await page.locator('.deck[data-mode="present"]').waitFor();
        const next = page.getByRole("button", { name: "Next", exact: true });
        const initial = await page.locator(".deck section[data-current]").getAttribute("id");
        await next.click();
        await page.waitForURL((url) => url.pathname === path && url.hash.length > 1);
        assert.notEqual(await page.locator(".deck section[data-current]").getAttribute("id"), initial);
        await page.goBack();
        await page.waitForURL(`${server.url}${path}`);
        await page.waitForFunction((id) => document.querySelector(".deck section[data-current]")?.id === id, initial).catch(async (error) => {
          const current = await page.locator(".deck section[data-current]").evaluateAll((slides) => slides.map((slide) => slide.id));
          throw new Error(`Expected slide ${initial} after Back, found ${current.join(", ")} at ${page.url()}`, { cause: error });
        });
      }

      if (id === "contact") {
        assert.equal(await page.locator("html").evaluate((root) => root.style.overflow), "");
        await page.getByRole("radio", { name: "Consulting" }).check();
        await page.getByLabel("Name", { exact: true }).fill("Preview Test");
        await page.getByLabel("Email", { exact: true }).fill("preview@example.test");
        await page.getByLabel("Message", { exact: true }).fill("Testing the local preview.");
        await page.getByRole("button", { name: "Send", exact: true }).click();
        await page.getByText("Preview submission received. No email was sent.").waitFor();
      }
    }

    await page.goBack();
    await page.waitForURL(`${server.url}/investors/`);
    await page.locator('.deck[data-mode="present"]').waitFor();
    await page.goForward();
    await page.waitForURL(`${server.url}/contact/`);
    assert.equal(documentLoads, 1, "All navigation after the initial document must be client-side");
    assert.deepEqual(errors, []);
    console.log(`${viewport.width}px: six routes, persistent masthead, history, deck, and Contact`);
    await page.close();
  }

  const legacy = await browser.newPage();
  await legacy.route((url) => url.origin !== server.url, (route) => route.abort());
  await legacy.goto(`${server.url}/#echo-system`);
  await legacy.waitForURL(`${server.url}/ecosystem/`);
  await legacy.getByRole("heading", { name: "The Echo System" }).waitFor();
  await legacy.reload();
  await legacy.getByRole("searchbox", { name: "Filter projects" }).waitFor();
  await legacy.close();

  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  for (const { path } of routes) {
    const response = await staticPage.goto(`${server.url}${path}`);
    assert.equal(response?.status(), 200);
    assert.equal(await staticPage.locator("main h1:visible").count(), 1, path);
  }
  assert.equal((await staticPage.goto(`${server.url}/missing-preview-route/`))?.status(), 404);
  console.log("Six prerendered pages, legacy bookmark, refresh, and HTTP 404 verified.");

  const baseline = JSON.parse(await readFile(new URL("../site/generated/pitch-deck.baseline.json", import.meta.url), "utf8"));
  const updatedDeck = JSON.parse(baseline.json);
  updatedDeck.sections[0].heading = "Updated investor introduction";
  const investors = await browser.newPage();
  let liveReads = 0;
  await investors.route((url) => url.origin !== server.url, (route) => {
    assert.match(route.request().url(), /\/pitch-deck\/pitchDeck\.json$/);
    liveReads++;
    return route.fulfill({ json: updatedDeck, headers: { "Access-Control-Allow-Origin": "*" } });
  });
  await investors.goto(`${server.url}/investors/`);
  await investors.getByRole("heading", { name: "Updated investor introduction" }).waitFor();
  assert.equal(liveReads, 1);
  await investors.close();

  const pages = await startStaticServer(dist, "/SubZeroDev.com");
  try {
    const page = await browser.newPage();
    await page.route((url) => url.origin !== new URL(pages.url).origin, (route) => route.abort());
    const first = await page.goto(`${pages.url}/testimonials/`);
    assert.equal(first?.status(), 200);
    await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
    let documentLoads = 0;
    page.on("request", (request) => { if (request.resourceType() === "document") documentLoads++; });
    await page.getByRole("link", { name: "Contact", exact: true }).click();
    await page.waitForURL(`${pages.url}/contact/`);
    await page.getByRole("heading", { name: "Get in Touch" }).waitFor();
    assert.equal(documentLoads, 0);
    await page.close();
    console.log("GitHub Pages base path verified from a direct route and a client-side navigation.");
  } finally {
    await pages.close();
  }
} finally {
  await browser?.close();
  await server.close();
}
