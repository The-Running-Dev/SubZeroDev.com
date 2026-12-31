// P2(a), P2(b) for links in text, P3 and P4 over every published page in both themes (U9).
//
// Each page is checked as it first appears: content behind a tab or a closed `details` is not opened.
// axe-core holds text from 24px to 3:1, not from P2's 1.563rem.

import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

import { chromium } from "playwright";
import type { Browser, Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { routes } from "../../src/app/routes";
import { distDir } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

// The functions given to `page.evaluate` run in the browser, which this program's types do not describe.
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const window: any;
declare const document: any;
declare const getComputedStyle: any;
declare const localStorage: any;

const axeSource = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const pins = JSON.parse(readFileSync(resolve(import.meta.dirname, "../../site/applications.pin.json"), "utf8")) as Record<string, unknown>;
const paths = [
  ...routes.map((route) => route.path as string),
  ...Object.keys(pins).flatMap((slug) => ["", "evidence/", "full/"].map((depth) => `/applications/${slug}/${depth}`)),
];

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

async function withPage(path: string, theme: string, run: (page: Page) => Promise<void>): Promise<void> {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
  try {
    await page.route((url) => url.origin !== server.url, (route) => route.abort());
    await page.addInitScript((value) => localStorage.setItem("szd-theme", value), theme);
    const response = await page.goto(server.url + path, { waitUntil: "networkidle" });
    expect(response?.status(), path).toBe(200);
    expect(await page.locator("html").getAttribute("data-theme"), path).toBe(theme);
    await run(page);
  } finally {
    await page.close();
  }
}

// Failing and undecided nodes alike: a colour axe cannot judge has not passed. The one exception is a
// decorative mark, hidden from assistive technology and holding no letter or digit, which axe will not
// judge at all.
async function contrast(page: Page): Promise<string[]> {
  await page.evaluate(axeSource);
  return page.evaluate(async () => {
    const result = await window.axe.run(document, {
      runOnly: { type: "rule", values: ["color-contrast", "link-in-text-block"] },
      resultTypes: ["violations", "incomplete"],
    });
    const decorative = (node: any) => {
      const element = document.querySelector(node.target.join(" "));
      return node.any[0]?.data?.messageKey === "nonBmp" && element?.getAttribute("aria-hidden") === "true" && !/[\p{L}\p{N}]/u.test(element.textContent);
    };
    return [...result.violations, ...result.incomplete.map((rule: any) => ({ ...rule, nodes: rule.nodes.filter((node: any) => !decorative(node)) }))]
      .flatMap((rule: any) => rule.nodes.map((node: any) => `${rule.id} ${node.target.join(" ")}: ${node.any[0]?.message ?? rule.help}`));
  });
}

// Animations, and transitions of a transform or a position. A colour transition is not motion (P3).
function motion(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const positional = /^(transform|translate|scale|rotate|top|right|bottom|left|inset(-.+)?|all)$/;
    const found: string[] = [];
    for (const element of document.querySelectorAll("*")) {
      for (const pseudo of [null, "::before", "::after"]) {
        const style = getComputedStyle(element, pseudo);
        if (pseudo && style.content === "none") continue;
        const where = `${element.localName}.${element.getAttribute("class") ?? ""}${pseudo ?? ""}`;
        const durations = style.transitionDuration.split(",").map(parseFloat);
        style.transitionProperty.split(",").forEach((property: string, i: number) => {
          if (positional.test(property.trim()) && durations[i % durations.length] > 0) found.push(`transition of ${property.trim()} on ${where}`);
        });
        if (style.animationName !== "none" && style.animationDuration.split(",").some((value: string) => parseFloat(value) > 0))
          found.push(`animation ${style.animationName} on ${where}`);
        if (style.scrollBehavior === "smooth") found.push(`smooth scrolling on ${where}`);
      }
    }
    for (const animation of document.getAnimations()) found.push(`running animation ${animation.animationName ?? animation.transitionProperty ?? ""}`);
    return found;
  });
}

// Presses Tab once for each visible control, and returns what took focus beside what should have, in
// DOM order. Disabled, hidden and inert controls are not expected; a radio group is one stop.
async function tabOrder(page: Page): Promise<{ expected: string[]; visited: string[] }> {
  const expected = await page.evaluate(() => {
    const controls = [...document.querySelectorAll("a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex='-1'])")]
      .filter((element: any) =>
        element.checkVisibility({ visibilityProperty: true }) &&
        element.getClientRects().length > 0 &&
        !element.matches(":disabled") &&
        !element.closest("[inert]"),
      )
      .filter((element: any, _: number, all: any[]) => {
        if (element.type !== "radio") return true;
        const group = all.filter((other) => other.type === "radio" && other.name === element.name);
        return element === (group.find((other) => other.checked) ?? group[0]);
      });
    return controls.map((element: any, i: number) => {
      const name = `${i} ${element.localName} ${(element.textContent || element.getAttribute("aria-label") || element.name || "").trim().slice(0, 40)}`;
      element.dataset.audit = name;
      return name;
    });
  });
  const visited: string[] = [];
  for (let i = 0; i < expected.length; i++) {
    await page.keyboard.press("Tab");
    visited.push(await page.evaluate(() => document.activeElement?.dataset.audit ?? `not expected: ${document.activeElement?.outerHTML.slice(0, 80)}`));
  }
  return { expected, visited };
}

describe.each(["dark", "light"])("every published page, %s theme", (theme) => {
  it.each(paths)("%s meets contrast, stays still and takes Tab in order", async (path) => {
    await withPage(path, theme, async (page) => {
      expect(await contrast(page), "contrast").toEqual([]);
      expect(await motion(page), "motion").toEqual([]);
      const { expected, visited } = await tabOrder(page);
      expect(expected.length).toBeGreaterThan(0);
      expect(visited, "Tab order").toEqual(expected);
    });
  });
});

describe("the page audit can fail", () => {
  it("on body text in a muted colour", async () => {
    await withPage("/contact/", "dark", async (page) => {
      await page.addStyleTag({ content: "main * { color: #444 !important; }" });
      expect((await contrast(page)).join("\n")).toContain("color-contrast");
    });
  });

  it("on a transform transition and an animation", async () => {
    await withPage("/contact/", "dark", async (page) => {
      await page.addStyleTag({ content: "@keyframes drift { to { transform: translateX(1px); } } main a, main button { transition: transform 1s; } h1 { animation: drift 1s infinite; }" });
      const found = (await motion(page)).join("\n");
      expect(found).toContain("transition of transform");
      expect(found).toContain("animation drift");
    });
  });

  it("on a control taken out of the Tab order", async () => {
    await withPage("/contact/", "dark", async (page) => {
      await page.locator("a[href]:visible").nth(1).evaluate((link) => link.setAttribute("tabindex", "-1"));
      const { expected, visited } = await tabOrder(page);
      expect(visited).not.toEqual(expected);
    });
  });
});
