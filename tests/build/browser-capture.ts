// Test scaffolding for S8's browser capture (S8.2, S8.3). Not part of the
// public contract — CI-only harness. Chromium, driven by Playwright,
// navigating to a URL served by `startStaticServer` (90-decisions.md,
// 2026-08-06). The navigation request itself is recorded with
// `initiatedByTester: true`; every other request the load triggers is
// recorded with `initiatedByTester: false`, which is what
// `assertNoAdditionalRequests` inspects.

import { chromium } from "playwright";
import type { RequestRecord } from "../../src/verification";

export async function captureRequests(url: string): Promise<RequestRecord[]> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const records: RequestRecord[] = [];

    page.on("request", (request) => {
      records.push({
        url: request.url(),
        resourceType: request.resourceType(),
        initiatedByTester: request.isNavigationRequest() && request.url() === url,
      });
    });

    await page.goto(url, { waitUntil: "networkidle" });
    return records;
  } finally {
    await browser.close();
  }
}

// `V2`'s redirect half (S21.10): loads a redirect document and records the one
// navigation it triggers to `target`, which is aborted at the network layer so
// the test makes no request to that host and the target's own requests are
// never observed.
export async function captureRedirect(url: string, target: string): Promise<RequestRecord[]> {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const records: RequestRecord[] = [];

    // The capture stops at the navigation to `target` (contract, Verification):
    // the browser may retry an aborted navigation, and nothing after the first
    // is the redirect document's doing.
    let stopped = false;
    await page.route(target, (route) => route.abort());
    page.on("request", (request) => {
      if (stopped) return;
      if (request.url() === target) stopped = true;
      records.push({
        url: request.url(),
        resourceType: request.resourceType(),
        initiatedByTester: request.isNavigationRequest() && request.url() === url,
      });
    });

    const followed = page.waitForRequest((request) => request.url() === target, { timeout: 10_000 });
    await page.goto(url, { waitUntil: "load" }).catch(() => undefined);
    await followed.catch(() => undefined);
    await page.waitForTimeout(500);
    return records;
  } finally {
    await browser.close();
  }
}
