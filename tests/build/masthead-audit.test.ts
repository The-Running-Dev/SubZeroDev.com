// S25 — the masthead package's rendered-page audit over the built apex (U9, U12).
//
// The package checks its own CSS text; whether the apex still meets P2(a), P3 and P4 over the masthead,
// after this site's stylesheet and theme are applied, only a browser can say. `auditMasthead` runs
// axe-core's `color-contrast` over `.mh-masthead`, scans the masthead for motion under
// `prefers-reduced-motion: reduce`, Tabs through its links at 360 and 1280 px, and counts headings.
// It is the package's code, pinned exactly, and this file is the only caller. The page body outside
// the masthead is not covered by it, which is what remains of U9.
//
// Reads the real output of `npm run build` off disk and serves it the way the other browser tests in
// this config do.

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";
import type { Browser } from "playwright";
import { auditMasthead } from "subzerodev-platform-ui-masthead/audit";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const here = dirname(fileURLToPath(import.meta.url));
const distDir = resolve(here, "../../site/dist");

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

describe("S25 — the masthead audit over the built apex", () => {
  it("S25.2 the apex passes every check, with no theme option because the site ships one theme", async () => {
    const page = await browser.newPage();
    try {
      await page.goto(`${server.url}/`, { waitUntil: "load" });
      const result = await auditMasthead(page);
      expect(result.ok ? [] : result.errors).toEqual([]);
      if (!result.ok) return;
      // S25.3 — the report shows the checks ran over something: one h1 (S24), links walked, and
      // nothing axe could not decide that would need a hand review.
      expect(result.value.h1Count).toBe(1);
      expect(result.value.links).toBeGreaterThan(0);
      expect(result.value.contrastIncomplete).toBe(0);
    } finally {
      await page.close();
    }
  });

  it("S25.4 the gate can fail on this page: dark grey masthead link text on black fails contrast", async () => {
    const page = await browser.newPage();
    try {
      await page.goto(`${server.url}/`, { waitUntil: "load" });
      await page.addStyleTag({
        content: ".mh-masthead, .mh-masthead a { color: #333 !important; background: #000 !important; }",
      });
      const result = await auditMasthead(page);
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.errors.map((e) => e.code)).toContain("contrast");
    } finally {
      await page.close();
    }
  });

  it("S25.4 the gate can fail on this page: a transform transition on a masthead link fails motion", async () => {
    const page = await browser.newPage();
    try {
      await page.goto(`${server.url}/`, { waitUntil: "load" });
      await page.addStyleTag({
        content: ".mh-masthead a { transition: transform 300ms ease !important; } .mh-masthead a:hover, .mh-masthead a:focus { transform: translateY(-2px) !important; }",
      });
      const result = await auditMasthead(page);
      expect(result.ok).toBe(false);
      if (result.ok) return;
      expect(result.errors.map((e) => e.code)).toContain("motion");
    } finally {
      await page.close();
    }
  });
});
