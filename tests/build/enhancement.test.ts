// S12's browser-driven coverage — reads the real output of `npm run build`
// off disk and drives Chromium against it, the same convention
// request-capture.test.ts and emitted-document.test.ts already use.

import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { routes } from "../../src/app/routes";
import { projects, testimonials } from "../helpers/site-data";
import inTheWild from "../../site/live-projects.json";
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

async function openEcosystem(page: Page): Promise<void> {
  await page.goto(server.url + "/ecosystem/");
  await page.locator("#echo-system[data-ecosystem-enhanced]").waitFor();
}

describe("Contamination stories", () => {
  it("keeps one desktop story open and follows Hollow Moon between stories", async () => {
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    try {
      await page.goto(server.url + "/contamination/");
      await page.locator("[data-contamination-choices]").waitFor({ state: "visible" });
      const storyNav = page.getByRole("navigation", { name: "Crossover stories" });
      await storyNav.getByRole("link", { name: "An Engine Takes Shape", exact: true }).click();
      expect(await page.locator("#contamination-game-engine").isVisible()).toBe(true);

      await page.getByRole("link", { name: "Follow Hollow Moon into the desktop tools" }).click();
      expect(await page.locator("#contamination-desktop").isVisible()).toBe(true);
      expect(await page.locator("#contamination-game-engine").isVisible()).toBe(false);
      expect(await storyNav.getByRole("link", { name: "Desktop Tools", exact: true }).getAttribute("aria-current")).toBe("true");

      await page.goBack();
      expect(await page.locator("#contamination-game-engine").isVisible()).toBe(true);
    } finally {
      await page.close();
    }
  });

  it("opens a deep link and preserves the native accordion on a narrow screen without JavaScript", async () => {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    try {
      await page.goto(server.url + "/contamination/");
      expect(await page.locator("#contamination-journal").isVisible()).toBe(true);
      await page.locator("#contamination details summary").filter({ hasText: "One game idea" }).click();
      expect(await page.locator("#contamination-game-engine").isVisible()).toBe(true);
      expect(await page.locator("#contamination-journal").isVisible()).toBe(false);
      await page.getByRole("link", { name: "Follow Hollow Moon into the desktop tools" }).click();
      expect(await page.locator("#contamination-desktop").isVisible()).toBe(true);
      expect(await page.locator("html").evaluate((root) => root.scrollWidth)).toBe(390);
    } finally {
      await page.close();
    }
  });
});

describe("with scripting disabled, each tab's page shows its own section and nothing of the others", () => {
  it("every project and testimonial is on its page, unpaged, with no script running", async () => {
    const noScriptContext = await browser.newContext({ javaScriptEnabled: false });
    try {
      const page = await noScriptContext.newPage();
      for (const { id, path } of routes.slice(0, 4)) {
        await page.goto(server.url + path);
        expect(await page.locator(".view:visible").evaluateAll((views) => views.map((v) => v.id))).toEqual([id]);
        if (id === "echo-system") {
          expect(await page.locator("#echo-system .entry:visible").count()).toBe(projects.length);
          expect(await page.getByRole("navigation", { name: "Project pages" }).isVisible()).toBe(false);
        }
      }
    } finally {
      await noScriptContext.close();
    }
  });
});

describe("S12.7 — the search box and stage chips only ever hide or reveal ecosystem entries already in the DOM", () => {
  it("a filter matching nothing leaves every entry in the DOM, hidden, with the empty-result sentence visible", async () => {
    const page = await browser.newPage();
    try {
      await openEcosystem(page);
      const entries = page.locator("#echo-system .entry");
      const before = await entries.count();
      expect(before).toBeGreaterThan(0);

      const search = page.locator("#echo-system input[type='search']");
      await search.fill("no project on earth matches this string");

      const after = await entries.count();
      expect(after).toBe(before);

      expect(await page.locator("#echo-system .entry:visible").count()).toBe(0);
      expect(await page.getByText("No projects match. Try a different search or stage.").isVisible()).toBe(true);
    } finally {
      await page.close();
    }
  });

  it("paginates the roster, searches beyond the current page, and resets after a filter change", async () => {
    const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
    try {
      await openEcosystem(page);
      const entries = page.locator("#echo-system .entry");
      const total = await entries.count();
      const visibleEntries = page.locator("#echo-system .entry:visible");
      expect(await page.evaluate("document.documentElement.scrollWidth")).toBe(390);
      expect(await visibleEntries.count()).toBe(6);
      const firstPage = await visibleEntries.locator("h4").allTextContents();
      const pager = page.getByRole("navigation", { name: "Project pages" });
      const previous = pager.getByRole("button", { name: "Previous" });
      const next = pager.getByRole("button", { name: "Next" });
      const count = page.locator("[data-ecosystem-count]");
      expect(await count.innerText()).toBe(`1–6 OF ${total} PROJECTS`);
      expect(await previous.isDisabled()).toBe(true);

      await next.focus();
      await next.press("Enter");
      expect(await visibleEntries.count()).toBe(6);
      const secondPage = await visibleEntries.locator("h4").allTextContents();
      expect(secondPage.every((name) => !firstPage.includes(name))).toBe(true);
      expect(await count.innerText()).toBe(`7–12 OF ${total} PROJECTS`);
      expect(await previous.isEnabled()).toBe(true);

      await page.getByRole("button", { name: "Reusable", exact: true }).click();
      expect(await visibleEntries.count()).toBe(6);
      expect(await previous.isDisabled()).toBe(true);

      const search = page.locator("#echo-system input[type='search']");
      await search.fill("AgentKit");
      expect(await visibleEntries.count()).toBe(1);
      expect(await visibleEntries.first().innerText()).toContain("AgentKit");
      expect(await pager.isVisible()).toBe(false);
      expect(await count.innerText()).toBe("1 PROJECT");
      expect(await page.locator("#echo-system .stack:visible > h2").allTextContents()).toEqual([
        expect.stringMatching(/^Reusable \(\d+\)$/),
      ]);

      await search.fill("");
      await page.getByRole("button", { name: "Reusable", exact: true }).click();
      expect(await visibleEntries.locator("h4").allTextContents()).toEqual(firstPage);

      for (let pageIndex = 1; pageIndex < Math.ceil(total / 6); pageIndex++) {
        await next.click();
      }
      expect(await count.innerText()).toMatch(new RegExp(`–${total} OF ${total} PROJECTS$`));
      expect(await visibleEntries.count()).toBe(((total - 1) % 6) + 1);
      expect(await next.isDisabled()).toBe(true);
      expect(await page.evaluate("document.activeElement?.textContent === 'Next'")).toBe(true);
    } finally {
      await page.close();
    }
  });
});

describe("the stage chips are single-select, like tabs", () => {
  it.each([
    ["/ecosystem/", "#echo-system", "Prototype", "Architecture"],
    ["/in-the-wild/", "#live-projects", "Gaming", "Developer Tools"],
  ])("%s shows only the chip last pressed, and everything once it is pressed again", async (path, root, first, second) => {
    const page = await browser.newPage();
    try {
      await page.goto(`${server.url}${path}`);
      const count = page.locator(`${root} [data-ecosystem-count]`);
      const headings = page.locator(`${root} [data-ecosystem-stage]:visible > h2`);
      const pressed = page.locator(`${root} button[aria-pressed="true"]`);
      const everything = await count.textContent();

      await page.getByRole("button", { name: first, exact: true }).click();
      await page.getByRole("button", { name: second, exact: true }).click();
      expect(await pressed.allTextContents()).toEqual([second]);
      expect(await headings.allTextContents()).toEqual([expect.stringMatching(new RegExp(`^${second} \\(\\d+\\)$`))]);

      await page.getByRole("button", { name: second, exact: true }).click();
      expect(await pressed.count()).toBe(0);
      expect(await count.textContent()).toBe(everything);
    } finally {
      await page.close();
    }
  });
});

describe("S12.8 — the detail overlay is keyboard-reachable, returns focus on close, closes on Escape, and traps focus", () => {
  it("opens on click, traps Tab within itself, closes on Escape, and returns focus to the trigger", async () => {
    const page = await browser.newPage();
    try {
      await openEcosystem(page);
      // The prototype binds its detail handler to the entry itself rather
      // than to a button, so the entry is the control that opens the overlay.
      const trigger = page.locator("#echo-system .entry").first();
      await trigger.click();

      const dialog = page.locator('[role="dialog"]');
      expect(await dialog.count()).toBe(1);

      const activeIsButton = await page.evaluate(
        "document.activeElement instanceof HTMLButtonElement",
      );
      expect(activeIsButton).toBe(true);

      for (let i = 0; i < 8; i++) {
        await page.keyboard.press("Tab");
      }
      const stillInsideDialog = await page.evaluate(`(() => {
        const overlay = document.querySelector('[role="dialog"]');
        return overlay !== null && overlay.contains(document.activeElement);
      })()`);
      expect(stillInsideDialog).toBe(true);

      await page.keyboard.press("Escape");
      expect(await page.locator('[role="dialog"]').count()).toBe(0);

      const focusReturned = await trigger.evaluate(
        (el: unknown) =>
          el === (globalThis as unknown as { document: { activeElement: unknown } }).document.activeElement,
      );
      expect(focusReturned).toBe(true);
    } finally {
      await page.close();
    }
  });
});

describe("S12.9 — under prefers-reduced-motion: reduce, the script applies no transform, translation, scale, rotation, position change or scroll behaviour", () => {
  it("filtering and opening the overlay introduce no CSS transition or transform on any element the script touches", async () => {
    const page = await browser.newPage();
    try {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openEcosystem(page);

      const search = page.locator("#echo-system input[type='search']");
      await search.fill("documentation");

      const trigger = page.locator("#echo-system .entry:visible").first();
      await trigger.click();

      const motionFound = await page.evaluate(`(() => {
        const elements = Array.from(document.querySelectorAll("body *"));
        return elements.some((el) => {
          const style = getComputedStyle(el);
          const transitionsMotion =
            style.transitionDuration !== "0s" &&
            (style.transitionProperty.includes("transform") ||
              style.transitionProperty.includes("top") ||
              style.transitionProperty.includes("left") ||
              style.transitionProperty.includes("all"));
          const hasTransform = style.transform !== "none";
          return transitionsMotion || hasTransform;
        });
      })()`);
      expect(motionFound).toBe(false);
    } finally {
      await page.close();
    }
  });
});

// What each section must still show, whatever the script did not get to.
const expected = {
  "effortless-action": ["SubZeroDev was always meant to be a business.", "We do the next interesting thing well. Then we see what happened."],
  "echo-system": projects.map((project) => project.name),
  "live-projects": [inTheWild.intro, ...inTheWild.groups.map((group) => group.name)],
  contamination: ["Ideas are not isolated. They spread."],
  testimonials: testimonials.map((testimonial) => testimonial.quote),
};

describe("S12.10 — with the script's own initialisation forced to throw, the page still renders in full", () => {
  it.each(routes.slice(0, 5).map((r) => [r.path, r.id as keyof typeof expected] as const))("%s degrades to the plain served page", async (path, id) => {
    const brokenContext = await browser.newContext();
    try {
      // Only the lookups the enhancement script makes for the sections throw, so the app itself runs.
      await brokenContext.addInitScript(
        `for (const target of [Document.prototype, Element.prototype]) {
          for (const name of ["querySelector", "querySelectorAll"]) {
            const real = target[name];
            target[name] = function (selector) {
              if (/echo-system|ecosystem|live-projects|contamination|effortless|testimonials/.test(selector)) {
                window.__forced = true;
                throw new Error("forced failure for S12.10");
              }
              return real.call(this, selector);
            };
          }
        }`,
      );
      const page = await brokenContext.newPage();
      await page.goto(server.url + path);
      await page.locator('[data-control="theme"]').waitFor({ state: "visible" });
      expect(await page.evaluate("window.__forced === true")).toBe(true);
      expect(await page.locator(`#${id}`).isVisible()).toBe(true);
      const text = await page.locator(`#${id}`).textContent();
      for (const value of expected[id]) expect(text).toContain(value);
    } finally {
      await brokenContext.close();
    }
  });
});
