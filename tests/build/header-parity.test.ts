// S26 — the apex's header and spacing match the Journal's, measured in a browser over the real
// output of `npm run build`, the same convention section-layout.test.ts uses.
//
// Positions are what this guards, and only rendered boxes carry them: the defect S26 fixes was a
// set of rules that each looked reasonable as text (a centred column, a padded page, a bare `header`
// rule, an `h2` size) and together put the masthead about 260px further in than the Journal's.
//
// The Journal's figures are recorded, not fetched: this shard runs without the network. They were
// measured on 2026-12-21 against https://blog.subzerodev.com/ at both widths with the same probe,
// and the pull request that added this file carries the measurement. If the Journal's spacing
// changes, these two numbers are what to re-measure.

import { chromium } from "playwright";
import type { Browser } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { distDir } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";


// The Journal home page, 2026-12-21, at 1640px and at 390px: masthead rule bottom to page heading
// top, and page heading bottom to the next block's top. Identical at both widths.
const JOURNAL_RULE_TO_HEADING = 56;
const JOURNAL_HEADING_TO_NEXT = 12;
const TOLERANCE = 4;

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

type Probe = {
  readonly viewportWidth: number;
  readonly rootFontSize: number;
  readonly mastheadTop: number;
  readonly brandX: number;
  readonly ruleX: number;
  readonly ruleRightGap: number;
  readonly headingX: number;
  readonly ruleToHeading: number;
  readonly headingToNext: number | null;
  readonly heading: { readonly fontSize: string; readonly fontFamily: string; readonly lineHeight: string; readonly marginTop: string };
  readonly referenceHeading: { readonly fontSize: string; readonly fontFamily: string; readonly lineHeight: string; readonly marginTop: string };
  readonly metaMarginTop: string;
  readonly sloganMarginTop: string;
};

// A string, as section-layout.test.ts passes it: the project's `lib` has no `dom`. The reference
// heading is a detached `mh-page-heading` element appended outside `.page`, so its computed style is
// the package's rule alone, with no rule of this site's able to reach it.
const probe = `(() => {
  const box = (el) => el.getBoundingClientRect();
  const style = (el) => {
    const cs = getComputedStyle(el);
    return { fontSize: cs.fontSize, fontFamily: cs.fontFamily, lineHeight: cs.lineHeight, marginTop: cs.marginTop };
  };
  const masthead = document.querySelector(".mh-masthead");
  const rule = document.querySelector(".mh-rule");
  const brand = document.querySelector(".mh-brand");
  const heading = [...document.querySelectorAll(".view > h1")].find((h) => box(h).height > 0);
  let next = heading.nextElementSibling;
  while (next && box(next).height === 0) next = next.nextElementSibling;
  const reference = document.createElement("h1");
  reference.className = "mh-page-heading";
  reference.textContent = "Reference";
  document.body.appendChild(reference);
  const referenceHeading = style(reference);
  reference.remove();
  return {
    viewportWidth: innerWidth,
    rootFontSize: parseFloat(getComputedStyle(document.documentElement).fontSize),
    mastheadTop: box(masthead).top,
    brandX: box(brand).left,
    ruleX: box(rule).left,
    ruleRightGap: innerWidth - box(rule).right,
    headingX: box(heading).left,
    ruleToHeading: box(heading).top - box(rule).bottom,
    headingToNext: next ? box(next).top - box(heading).bottom : null,
    heading: style(heading),
    referenceHeading,
    metaMarginTop: getComputedStyle(document.querySelector(".mh-meta")).marginTop,
    sloganMarginTop: getComputedStyle(document.querySelector(".mh-slogan")).marginTop,
  };
})()`;

async function measure(width: number, height: number): Promise<Probe> {
  const page = await browser.newPage({ viewport: { width, height } });
  try {
    await page.goto(`${server.url}/`, { waitUntil: "load" });
    return (await page.evaluate(probe)) as Probe;
  } finally {
    await page.close();
  }
}

describe.each([
  [1640, 820],
  [390, 844],
])("S26 — the apex at %ipx wide", (width, height) => {
  let m: Probe;

  beforeAll(async () => {
    m = await measure(width, height);
  });

  it("S26.5 the root font size is 112.5% of the browser default, 18px", () => {
    expect(m.rootFontSize).toBe(18);
  });

  it("S26.4 nothing sits above the masthead", () => {
    expect(m.mastheadTop).toBe(0);
  });

  it("S26.4 the brand, the rule and the section heading all start at the 1.618rem gutter", () => {
    const gutter = 1.618 * m.rootFontSize;
    for (const x of [m.brandX, m.ruleX, m.headingX]) {
      expect(Math.abs(x - gutter)).toBeLessThan(1);
    }
    expect(Math.abs(m.ruleRightGap - gutter)).toBeLessThan(1);
  });

  it("S26.6 rule to heading and heading to the next block are within 4px of the Journal's", () => {
    expect(Math.abs(m.ruleToHeading - JOURNAL_RULE_TO_HEADING)).toBeLessThanOrEqual(TOLERANCE);
    expect(m.headingToNext).not.toBeNull();
    expect(Math.abs(m.headingToNext! - JOURNAL_HEADING_TO_NEXT)).toBeLessThanOrEqual(TOLERANCE);
  });

  it("S26.3 the section heading has the package's face and, since S43, this site's smaller size", () => {
    expect(m.heading.fontSize).toBe(width === 390 ? "22.5px" : "27px");
    expect(m.heading.fontFamily).toBe(m.referenceHeading.fontFamily);
    expect(parseFloat(m.heading.lineHeight)).toBeCloseTo(1.2 * parseFloat(m.heading.fontSize), 1);
  });

  it("S26.7 no page rule outranks the package's: meta and slogan margins are .25rem, the heading's is the gap token", () => {
    expect(m.metaMarginTop).toBe(`${0.25 * m.rootFontSize}px`);
    expect(m.sloganMarginTop).toBe(`${0.25 * m.rootFontSize}px`);
    expect(m.heading.marginTop).toBe(m.referenceHeading.marginTop);
  });
});
