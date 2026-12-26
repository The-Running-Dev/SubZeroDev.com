import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { startStaticServer } from "../tests/build/static-server.ts";
import { menu as menuRoutes, routes } from "../src/app/routes.ts";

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

    for (const { id, path, label } of menuRoutes.slice(1)) {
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

      if (id === "live-projects") {
        const cards = page.locator("[data-live-project]");
        const shown = page.locator("[data-live-project]:visible");
        const total = await cards.count();
        assert.ok(await page.getByRole("heading", { level: 1, name: "In the Wild" }).evaluate((heading) => heading.classList.contains("mh-page-heading") && heading.getBoundingClientRect().height > 1));
        for (const names of await page.locator("#live-projects [data-ecosystem-stage]").evaluateAll((groups) => groups.map((group) => [...group.querySelectorAll("h3")].map((heading) => heading.textContent)))) {
          assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
        }
        const all = page.getByRole("button", { name: "All", exact: true });
        assert.equal(await all.getAttribute("aria-pressed"), "true");
        assert.equal(await shown.count(), total);
        for (const picture of await shown.locator("img").all()) {
          await picture.scrollIntoViewIfNeeded();
          await picture.evaluate((image) => image.decode());
        }
        const tab = page.getByRole("button", { name: "Windows", exact: true });
        await page.getByRole("button", { name: "Gaming", exact: true }).click();
        await tab.click();
        assert.deepEqual(await page.locator('#live-projects button[aria-pressed="true"]').allTextContents(), ["Windows"]);
        assert.equal(await tab.getAttribute("aria-pressed"), "true");
        assert.deepEqual(await page.locator("#live-projects h2:visible").allTextContents(), ["Windows (2)"]);
        assert.equal(await shown.count(), 2);
        const search = page.getByRole("searchbox", { name: "Filter projects" });
        await search.fill("winget");
        assert.equal(await shown.count(), 1);
        await search.fill("no such project");
        assert.equal(await shown.count(), 0);
        assert.ok(await page.getByText("No projects match. Try a different search or group.").isVisible());
        await search.fill("");
        await all.click();
        assert.equal(await shown.count(), total);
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

      if (id === "consulting") {
        const row = page.getByRole("navigation", { name: "Consulting sections" });
        for (const section of routes.filter((route) => route.parent === id && !route.under)) {
          await row.getByRole("link", { name: section.label, exact: true }).click();
          await page.waitForURL(`${server.url}${section.path}`);
          await page.waitForFunction((name) => document.querySelector('nav[aria-label="Consulting sections"] [aria-current="page"]')?.textContent === name, section.label);
          assert.equal(await page.locator(".mh-local [aria-current]").textContent(), label);
        }
        await row.getByRole("link", { name: "Overview", exact: true }).click();
        await page.waitForURL(`${server.url}${path}`);
        await page.locator("main").getByRole("link", { name: "Discuss a project" }).click();
        await page.waitForURL(`${server.url}/contact/`);
        assert.ok(await page.getByRole("radio", { name: "Consulting" }).isChecked());
        await page.goBack();
        await page.waitForURL(`${server.url}${path}`);
      }

      if (id === "contact") {
        assert.equal(await page.locator("html").evaluate((root) => root.style.overflow), "");
        assert.ok(await page.getByRole("radio", { name: "Consulting" }).isChecked());
        const name = page.getByLabel("Name", { exact: true });
        const email = page.getByLabel("Email", { exact: true });
        const url = page.getByLabel("Link (optional)", { exact: true });
        const send = page.getByRole("button", { name: "Send", exact: true });
        const form = page.locator("[data-contact-form]");
        const fieldPositions = () => form.evaluate((node) =>
          [node, ...node.querySelectorAll("input, textarea, button")].map((element) => [element.offsetTop, element.offsetHeight]));
        assert.ok(await form.evaluate((node) => node.noValidate));
        await email.fill("invalid");
        await url.fill("invalid");
        const positions = await fieldPositions();
        await send.click();
        await page.getByText("Enter your name.", { exact: true }).waitFor();
        await page.getByText("Enter a valid email address.", { exact: true }).waitFor();
        await page.getByText("Enter your message.", { exact: true }).waitFor();
        await page.getByText("Enter a link starting with https:// or http://.", { exact: true }).waitFor();
        assert.equal(await form.locator("#contact-status").textContent(), "");
        assert.deepEqual(await fieldPositions(), positions, "Inline errors should not move the form controls");
        assert.equal(await name.getAttribute("aria-invalid"), "true");
        assert.equal(await email.getAttribute("aria-describedby"), "contact-email-error");
        assert.equal(await email.evaluate((input) => getComputedStyle(input).borderTopColor), "rgb(164, 38, 44)");
        await page.waitForFunction(() => document.activeElement?.id === "contact-name");
        await name.fill("Preview Test");
        await email.fill("preview@example.test");
        await page.getByText("Enter a valid email address.", { exact: true }).waitFor({ state: "detached" });
        assert.equal(await email.getAttribute("aria-invalid"), null);
        await url.fill("");
        await page.getByLabel("Message", { exact: true }).fill("Testing the local preview.");
        assert.deepEqual(await fieldPositions(), positions, "Clearing errors should not move the form controls");
        await send.click();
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
    console.log(`${viewport.width}px: menu routes, persistent masthead, history, deck, and Contact`);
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
  console.log(`${routes.length} prerendered pages, legacy bookmark, refresh, and HTTP 404 verified.`);

  if (!process.argv.includes("--preview")) {
    const contact = await browser.newPage();
    contact.setDefaultTimeout(7500);
    const origin = "https://subzerodev.com";
    let submitted;
    let delivery = Promise.withResolvers();
    await contact.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin === "https://challenges.cloudflare.com") {
        return route.fulfill({ contentType: "text/javascript", body: `
          let completeChallenge;
          window.turnstile = {
            render: (node, options) => {
              const responseField = document.createElement("input");
              responseField.type = "hidden";
              responseField.name = "cf-turnstile-response";
              responseField.value = "widget-test-token";
              node.append(responseField);
              const challenge = document.createElement("div");
              challenge.id = "test-challenge";
              challenge.hidden = true;
              challenge.style.height = "65px";
              node.append(challenge);
              completeChallenge = options.callback;
              completeChallenge("widget-test-token");
              return "widget";
            },
            reset: () => completeChallenge("widget-retry-token"),
            remove: () => {}
          };` });
      }
      if (url.origin !== origin) return route.abort();
      if (url.pathname === "/api/contact") {
        if (request.method() === "GET") return route.fulfill({ json: { code: "ready", siteKey: "test-key" } });
        submitted = request.postDataJSON();
        delivery.resolve(route);
        return;
      }
      return route.fulfill({ response: await route.fetch({ url: server.url + url.pathname }) });
    });
    await contact.goto(`${origin}/contact/`);
    const controls = contact.locator("[data-contact-form] :is(input:not([type=hidden]), textarea, button)");
    const disabledControls = () => controls.evaluateAll((elements) => elements.filter((element) => element.matches(":disabled")).length);
    const send = contact.getByRole("button", { name: "Send", exact: true });
    const message = contact.getByLabel("Message", { exact: true });
    await contact.waitForFunction(() => !document.querySelector("[data-contact-actions] button").disabled);
    const spaceAboveSend = () => send.evaluate((button) =>
      button.getBoundingClientRect().top - document.querySelector("[data-contact-verification]").getBoundingClientRect().bottom);
    assert.equal(await spaceAboveSend(), 0, "A hidden challenge should leave no space above Send");
    await contact.locator("#test-challenge").evaluate((node) => { node.hidden = false; });
    await contact.locator("[data-challenge-shown]").waitFor();
    assert.ok(await spaceAboveSend() >= 8, "A solved challenge that stays visible should keep its distance from Send");
    await contact.getByRole("radio", { name: "Personal" }).check();
    await contact.getByLabel("Name", { exact: true }).fill("Contact Test");
    await contact.getByLabel("Email", { exact: true }).fill("contact@example.test");
    await message.fill("Testing production form behavior.");
    await send.click();
    await contact.getByText(/^Sending/).waitFor();
    assert.equal(await disabledControls(), await controls.count());
    const failure = await delivery.promise;
    assert.deepEqual(Object.keys(submitted).sort(), ["email", "message", "name", "token", "topic", "url"]);
    assert.equal(submitted?.token, "widget-test-token");
    delivery = Promise.withResolvers();
    await failure.fulfill({ status: 503, json: { code: "unavailable" } });
    await contact.getByText("The message could not be confirmed. Your details are still here.", { exact: true }).waitFor();
    assert.equal(await disabledControls(), 0);
    assert.equal(await message.inputValue(), "Testing production form behavior.");

    await send.click();
    await contact.getByText(/^Sending/).waitFor();
    assert.equal(await disabledControls(), await controls.count());
    const success = await delivery.promise;
    await success.fulfill({ status: 202, json: { code: "accepted" } });
    await contact.getByText("Thanks for getting in touch. Your message was sent.", { exact: true }).waitFor();
    assert.equal(await disabledControls(), 0);
    assert.equal(submitted?.topic, "personal");
    assert.equal(submitted?.token, "widget-retry-token");
    assert.ok(await contact.getByRole("radio", { name: "Consulting" }).isChecked());
    assert.equal(await message.inputValue(), "");
    await contact.close();
    console.log("Production Contact form: endpoint discovery, submission, confirmation, and reset verified with a stubbed service.");
  }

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
