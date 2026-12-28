// S50/S51 — the contact channels in a browser. The release tree is read with whatever the committed file
// switches on; a second release build, in a copy of the repository, has every channel on. Its chat is a
// stand-in that speaks the widget's messages, so nothing here reaches a provider.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { chromium } from "playwright";
import type { Browser, BrowserContextOptions, Frame, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { origin } from "../../src/app/origin";
import { offDocument, onDocument } from "../helpers/channels";
import { isolatedBuild } from "../helpers/isolated-build";
import type { IsolatedBuild } from "../helpers/isolated-build";
import { channels } from "../helpers/site-data";
import { distDir, document as emitted } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const chat = onDocument.chat.origin;
const widget = `${chat}/widget?website_token=${onDocument.chat.websiteToken}`;
const token = "aaaa.bbbb.cccc";

// What the widget does as far as the page can tell: it says it has loaded, and records what it is told.
const standIn = `<!doctype html><title>Chat</title><button>Inside the chat</button><script>
  window.received = [];
  window.say = (message) => parent.postMessage("chatwoot-widget:" + JSON.stringify(message), "*");
  addEventListener("message", ({ data }) => received.push(JSON.parse(data.slice("chatwoot-widget:".length))));
  say({ event: "loaded", config: { authToken: "${token}" } });
</script>`;

let copy: IsolatedBuild;
let server: StaticServer;
let browser: Browser;

beforeAll(async () => {
  copy = isolatedBuild();
  copy.write("site/contact-channels.json", onDocument);
  const { status, stderr } = copy.run();
  if (status !== 0) throw new Error(stderr);
  server = await startStaticServer(join(copy.root, "site/dist"));
  browser = await chromium.launch();
}, 120_000);

afterAll(async () => {
  await browser?.close();
  await server?.close();
  copy?.dispose();
});

type Visit = { page: Page; requests: string[]; errors: string[] };

async function visit(path: string, { base = origin, chatAnswers = true, options = {} }: { base?: string; chatAnswers?: boolean; options?: BrowserContextOptions } = {}): Promise<Visit> {
  const context = await browser.newContext(options);
  const requests: string[] = [];
  const errors: string[] = [];
  await context.route((url) => url.origin !== server.url, async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === origin && url.pathname === "/api/contact") return route.fulfill({ json: { code: "ready", siteKey: "test-key" } });
    if (url.origin === origin) return route.fulfill({ response: await route.fetch({ url: `${server.url}${url.pathname}` }) });
    if (url.origin === chat && chatAnswers) return route.fulfill({ contentType: "text/html", body: standIn });
    if (url.hostname === "challenges.cloudflare.com") return route.fulfill({ contentType: "text/javascript", body: "window.turnstile = { render: (_, options) => { options.callback('ok'); return 'widget'; }, reset() {}, remove() {} };" });
    return route.abort();
  });
  const page = await context.newPage();
  page.setDefaultTimeout(7500);
  context.on("request", (request) => requests.push(request.url()));
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
  return { page, requests, errors };
}

const toChat = (requests: string[]) => requests.filter((url) => url.startsWith(chat));
const panel = (page: Page) => page.getByRole("region", { name: "Chat" });
const chatFrame = async (page: Page): Promise<Frame> => (await (await page.waitForSelector("[data-chat-panel] iframe", { state: "attached" })).contentFrame())!;
const told = (frame: Frame) => frame.evaluate(() => (window as unknown as { received: Record<string, unknown>[] }).received);
const say = (frame: Frame, message: unknown) => frame.evaluate((value) => (window as unknown as { say: (m: unknown) => void }).say(value), message);

async function openChat(page: Page): Promise<Frame> {
  await page.getByRole("link", { name: "Start a Chat" }).click();
  const frame = await chatFrame(page);
  await expect.poll(async () => (await told(frame)).filter(({ event }) => event === "toggle-open")).toEqual([{ event: "toggle-open", isOpen: true }]);
  return frame;
}

describe("S50.5 — the release publishes exactly the channels that are on", () => {
  const everything = () => readdirSync(distDir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile() && /\.(html|js|json)$/.test(entry.name))
    .map((entry) => readFileSync(join(entry.parentPath, entry.name), "utf8")).join("\n");

  it("carries no address of a channel that is off, and no channel markup or styles while all are", () => {
    const published = everything();
    for (const [name, trace] of [["chat", "website_token="], ["whatsapp", "wa.me/"], ["booking", "Book a Consultation</a>"]] as const) {
      if (channels[name] === null) expect(published.includes(trace), name).toBe(false);
    }
    if (Object.values(channels).every((channel) => channel === null)) expect(emitted("contact/index.html")).not.toContain("data-contact-channels");
  });

  it("carries no telephone link and no WhatsApp link to a number (C24)", () => {
    expect(everything()).not.toMatch(/href=\\?"tel:|wa\.me\/\+?\d|api\.whatsapp\.com|[?&]phone=/);
  });

  it("puts nothing of the channels on a page built with them off, and is otherwise the same page", () => {
    const on = readFileSync(join(copy.root, "site/dist/contact/index.html"), "utf8");
    expect(on).toContain("data-contact-channels");
    const other = isolatedBuild();
    try {
      other.write("site/contact-channels.json", offDocument);
      expect(other.run().status).toBe(0);
      const off = readFileSync(join(other.root, "site/dist/contact/index.html"), "utf8");
      for (const trace of ["data-contact-channels", "data-chat", "chat.example.test", "wa.me", "cal.com"]) expect(off, trace).not.toContain(trace);
      const strip = (html: string) => html.replace(/<ul data-contact-channels[\s\S]*?<\/ul>/, "").replace(/<style>[\s\S]*?<\/style>/, "").replace(/app-[\w-]+\.js/g, "app.js");
      expect(strip(off)).toBe(strip(on));
    } finally {
      other.dispose();
    }
  }, 60_000);

  it("refuses a chat on the site's own origin", () => {
    const other = isolatedBuild();
    try {
      for (const own of [origin, "https://www.subzerodev.com"]) {
        other.write("site/contact-channels.json", { ...onDocument, chat: { ...onDocument.chat, origin: own } });
        const { status, stderr } = other.run();
        expect(status).not.toBe(0);
        expect(stderr).toContain("the chat cannot run on this site's own origin");
      }
    } finally {
      other.dispose();
    }
  }, 60_000);
});

describe("S50.6 — the channels on the Contact page", () => {
  it("are ordinary links that work with scripting off", async () => {
    const { page } = await visit("/contact/", { options: { javaScriptEnabled: false } });
    expect(await page.locator("[data-contact-channels] a").evaluateAll((links) => links.map((link) => [link.textContent, (link as HTMLAnchorElement).href]))).toEqual([
      ["Start a Chat", widget],
      ["Message on WhatsApp", `https://wa.me/${onDocument.whatsapp.username}`],
      ["Book a Consultation", onDocument.booking.url],
    ]);
    await page.context().close();
  });

  it("request nothing from a provider until one is chosen, on any page", async () => {
    for (const path of ["/", "/contact/", "/consulting/", "/investors/"]) {
      const { page, requests } = await visit(path);
      expect(requests.filter((url) => /chat\.example|wa\.me|whatsapp|cal\.com/.test(url)), path).toEqual([]);
      expect(await page.locator("iframe").count(), path).toBe(0);
      await page.context().close();
    }
  });

  it("leave the form working: a message is still sent with the chat blocked", async () => {
    const { page } = await visit("/contact/", { chatAnswers: false });
    let sent: unknown;
    await page.route(`${origin}/api/contact`, (route) => {
      sent = route.request().postDataJSON();
      return route.fulfill({ status: 202, json: { code: "accepted" } });
    });
    await page.getByRole("link", { name: "Start a Chat" }).click();
    await page.getByRole("button", { name: "Hide Chat" }).click();
    await page.getByLabel("Name").fill("Example");
    await page.getByLabel("Email").fill("example@example.test");
    await page.getByLabel("Message").fill("Hello");
    await page.getByRole("button", { name: "Send" }).click();
    await page.getByText("Your message was sent.").waitFor();
    expect(sent).toMatchObject({ name: "Example", message: "Hello" });
    await page.context().close();
  });
});

describe("S51 — the chat panel (W12)", () => {
  it("S51.1 opens in one sandboxed frame, in the page's theme, and runs no script of the provider's in the page", async () => {
    const { page, requests, errors } = await visit("/contact/");
    const frame = await openChat(page);
    expect(toChat(requests)).toEqual([widget]);
    const element = page.locator("[data-chat-panel] iframe");
    expect((await element.getAttribute("sandbox"))!.split(" ").sort()).toEqual(["allow-downloads", "allow-forms", "allow-popups", "allow-popups-to-escape-sandbox", "allow-same-origin", "allow-scripts"]);
    expect(await element.getAttribute("referrerpolicy")).toBe("no-referrer");
    expect(await page.locator("script[src]").evaluateAll((scripts) => scripts.map((script) => new URL((script as HTMLScriptElement).src).hostname)))
      .toEqual(expect.not.arrayContaining([new URL(chat).hostname]));
    expect((await told(frame)).find(({ event }) => event === "config-set")).toMatchObject({ darkMode: "dark", hideMessageBubble: true, showUnreadMessagesDialog: false });
    await page.locator('[data-control="theme"]').click();
    await expect.poll(async () => (await told(frame)).at(-1)).toEqual({ event: "set-color-scheme", darkMode: "light" });
    // Never the page's address: that is what starts a campaign's unasked message.
    expect((await told(frame)).map(({ event }) => event)).not.toContain("change-url");
    expect(errors).toEqual([]);
    await page.context().close();
  });

  it("S51.2 moves focus into the panel and back, from the keyboard alone", async () => {
    const { page } = await visit("/contact/");
    const link = page.getByRole("link", { name: "Start a Chat" });
    await link.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => panel(page).evaluate((node) => node === document.activeElement)).toBe(true);
    await page.keyboard.press("Escape");
    expect(await panel(page).isVisible()).toBe(false);
    expect(await link.evaluate((node) => node === document.activeElement)).toBe(true);
    const launcher = page.getByRole("button", { name: "Open Chat" });
    await launcher.focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect.poll(() => launcher.evaluate((node) => node === document.activeElement)).toBe(true);
    await page.context().close();
  });

  it("S51.3 keeps one frame, and its conversation, across the site, the deck included", async () => {
    const { page, requests } = await visit("/contact/");
    const frame = await openChat(page);
    await frame.evaluate(() => { (window as unknown as { mark: string }).mark = "same"; });
    await say(frame, { event: "closeWindow" });
    await panel(page).waitFor({ state: "hidden" });
    await say(frame, { event: "handleNotificationDot", unreadMessageCount: 2 });
    await page.getByText("2 new").waitFor();
    const nav = page.getByRole("navigation", { name: "Site navigation" });
    await nav.getByRole("link", { name: "For Investors" }).click();
    await page.waitForURL(`${origin}/investors/`);
    await page.getByRole("button", { name: "Open Chat" }).waitFor();
    await nav.getByRole("link", { name: "Testimonials" }).click();
    await page.getByRole("button", { name: "Open Chat" }).click();
    expect(await panel(page).isVisible()).toBe(true);
    expect(await page.locator("iframe").count()).toBe(1);
    expect(await (await chatFrame(page)).evaluate(() => (window as unknown as { mark: string }).mark)).toBe("same");
    expect(toChat(requests)).toHaveLength(1);
    // The widget itself still counts the two that have now been read.
    await page.getByRole("button", { name: "Hide Chat" }).click();
    expect(await page.locator("[data-chat-launcher]").innerText()).toBe("");
    await say(frame, { event: "handleNotificationDot", unreadMessageCount: 3 });
    await page.getByText("1 new").waitFor();
    await page.context().close();
  });

  it.each([[1440, 900], [390, 844]])("S53.1 offers the chat from every page at %i by %i, asking the chat for nothing until it is pressed", async (width, height) => {
    const { page, requests } = await visit("/", { options: { viewport: { width, height } } });
    const launcher = page.getByRole("button", { name: "Open Chat" });
    // What the button rests on, among the things a reader can press.
    const covered = () => page.evaluate(() => {
      const button = document.querySelector("[data-chat-launcher] button")!.getBoundingClientRect();
      return [...document.querySelectorAll("a, button, input, textarea, select")].filter((node) => !node.closest("[data-chat-launcher]")).filter((node) => {
        const box = node.getBoundingClientRect();
        return box.width > 0 && box.left < button.right && box.right > button.left && box.top < button.bottom && box.bottom > button.top;
      }).map((node) => node.textContent);
    });
    for (const path of ["/", "/testimonials/", "/consulting/", "/investors/", "/contact/"]) {
      await page.goto(origin + path, { waitUntil: "networkidle" });
      await launcher.waitFor();
      expect(await covered(), path).toEqual([]);
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      expect(await covered(), `${path}, at its end`).toEqual([]);
    }
    expect(toChat(requests)).toHaveLength(0);
    await launcher.click();
    await panel(page).waitFor();
    expect(await page.locator("iframe[title='Chat with SubZeroDev']").count()).toBe(1);
    await expect.poll(() => toChat(requests).length).toBe(1);
    await page.keyboard.press("Escape");
    await expect.poll(() => launcher.evaluate((node) => node === document.activeElement)).toBe(true);
    await page.context().close();
  });

  it("S51.4 continues the conversation after a reload, and stores nothing before the chat is opened", async () => {
    const { page, requests } = await visit("/contact/");
    const stored = () => page.evaluate(() => sessionStorage.getItem("szd-chat"));
    expect(await stored()).toBeNull();
    await openChat(page);
    expect(await stored()).toBe(token);
    await page.reload({ waitUntil: "networkidle" });
    expect(toChat(requests)).toHaveLength(1);
    await openChat(page);
    expect(toChat(requests).at(-1)).toBe(`${widget}&cw_conversation=${token}`);
    await page.context().close();
  });

  it("S51.5 listens to nothing but its own frame", async () => {
    const { page } = await visit("/contact/");
    const frame = await openChat(page);
    // The page itself, and a second frame of the chat's own origin.
    await page.evaluate(async (src) => {
      const message = `chatwoot-widget:${JSON.stringify({ event: "closeWindow" })}`;
      window.postMessage(message, "*");
      const other = document.createElement("iframe");
      other.src = src;
      const loaded = new Promise((resolve) => { other.onload = resolve; });
      document.body.append(other);
      await loaded;
    }, `${chat}/other`);
    const other = page.frames().find((candidate) => candidate.url() === `${chat}/other`)!;
    await say(other, { event: "closeWindow" });
    await say(other, { event: "loaded", config: { authToken: "dddd.eeee.ffff" } });
    for (const junk of [null, 1, {}, { event: "loaded", config: null }, { event: "handleNotificationDot", unreadMessageCount: "<b>9</b>" }]) await say(frame, junk);
    await frame.evaluate(() => parent.postMessage("chatwoot-widget:{not json", "*"));
    await page.waitForTimeout(200);
    expect(await panel(page).isVisible()).toBe(true);
    expect(await page.evaluate(() => sessionStorage.getItem("szd-chat"))).toBe(token);
    await say(frame, { event: "closeWindow" });
    await panel(page).waitFor({ state: "hidden" });
    await page.context().close();
  });

  it("S51.6 says so when the chat does not load, and offers it in a tab of its own", async () => {
    const { page } = await visit("/contact/", { chatAnswers: false });
    await page.clock.install();
    await page.getByRole("link", { name: "Start a Chat" }).click();
    await page.getByText("Opening the chat.").waitFor();
    await page.clock.runFor(10_500);
    const link = panel(page).getByRole("link", { name: "Open it in a new tab" });
    expect(await link.getAttribute("href")).toBe(widget);
    await page.context().close();
  });

  it("S51.7 opens a new tab instead where the chat is not allowed in a frame, and on a modified click", async () => {
    const preview = await visit("/contact/", { base: server.url });
    const popup = preview.page.waitForEvent("popup");
    await preview.page.getByRole("link", { name: "Start a Chat" }).click();
    expect((await popup).url()).toBe(widget);
    expect(await preview.page.locator("[data-chat-panel], [data-chat-launcher]").count()).toBe(0);
    await preview.page.context().close();

    const release = await visit("/contact/");
    const tab = release.page.context().waitForEvent("page");
    await release.page.getByRole("link", { name: "Start a Chat" }).click({ modifiers: ["ControlOrMeta"] });
    await tab;
    expect(await release.page.locator("[data-chat-panel]").count()).toBe(0);
    await release.page.context().close();
  });

  it.each([[1440, 900], [390, 844], [320, 568]])("S51.8 fits a %i by %i window, in both themes, with no accessibility violation", async (width, height) => {
    const { page } = await visit("/contact/", { options: { viewport: { width, height } } });
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    const violations = async () => {
      await page.addScriptTag({ path: "node_modules/axe-core/axe.min.js" });
      return page.evaluate(async () => {
        const { axe } = window as unknown as { axe: { run: (context: unknown) => Promise<{ violations: { id: string }[] }> } };
        const include = [["[data-contact-channels]"], ["[data-chat-panel]"], ["[data-chat-launcher]"]].filter(([selector]) => document.querySelector(selector!));
        return (await axe.run({ include, exclude: [["iframe"]] })).violations.map(({ id }) => id);
      });
    };
    for (const theme of ["dark", "light"]) {
      if (theme === "light") await page.locator('[data-control="theme"]').click();
      expect(await overflow()).toBeLessThanOrEqual(0);
      if (theme === "dark") await openChat(page);
      else await page.getByRole("button", { name: "Open Chat" }).click();
      const box = (await panel(page).boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.y).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      expect(box.y + box.height).toBeLessThanOrEqual(height);
      expect(await violations()).toEqual([]);
      await page.getByRole("button", { name: "Hide Chat" }).click();
      expect(await violations()).toEqual([]);
    }
    await page.context().close();
  });
});
