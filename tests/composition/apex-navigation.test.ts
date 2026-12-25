// The apex's navigation since S23: the masthead is the shared package's output over this input. The
// rows as published are asserted in tests/build/emitted-document.test.ts. These cases use a
// fixture Inventory rather than `projects` (C14); the committed-inventory half lives in
// tests/composition/masthead-input.test.ts and tests/content/inventory.test.ts.

import { renderMasthead } from "subzerodev-platform-ui-masthead";
import {
  darkTheme,
  ecosystem,
  ecosystemLabel,
} from "subzerodev-platform-ui-masthead/presets/subzerodev";
import { describe, expect, it } from "vitest";

import { apexMastheadInput, renderApexSections } from "../../src/composition";
import { primarySlogan, sinceYear } from "../../src/content";
import type { Inventory, Project, Testimonials } from "../../src/content";
import { primitives } from "../../src/presentation";
import { apexBody } from "../helpers/apex-body";
import { makeProject, makeTestimonial, pid, TEST_ORIGIN, url, yr } from "../content/fixtures";

const publishing = makeProject({
  id: pid("publishing"),
  name: "Publishing",
  stage: "Reusable",
  home: { kind: "own", url: url("https://blog.example.test") },
});

const inventory = (...ps: readonly [Project, ...Project[]]): Inventory => ps;
const full: Inventory = inventory(publishing, makeProject({ id: pid("portfolio"), name: "Portfolio" }));
const testimonials: Testimonials = [makeTestimonial()];

function mastheadOf(input: ReturnType<typeof apexMastheadInput>): { html: string; css: string } {
  const result = renderMasthead(input);
  if (!result.ok) throw new Error(result.errors.map((e) => `${e.code} at ${e.path}`).join("; "));
  return result.value;
}

const body = apexBody(full, testimonials);
const masthead = mastheadOf(apexMastheadInput(full, TEST_ORIGIN));

describe("S23.3 — the masthead input is this site's values over the preset's", () => {
  it("the input is this site's four values plus the preset's list, label and dark theme", () => {
    const input = apexMastheadInput(full, TEST_ORIGIN);
    expect(input.brand).toEqual({ text: "SubZeroDev", href: "./" });
    expect(input.meta).toBe(`Professional uncertainty since ${sinceYear(full)}.`);
    expect(input.slogan).toBe(primarySlogan);
    expect(input.localNav?.map((l) => l.href)).toEqual([
      "#effortless-action",
      "#echo-system",
      "#contamination",
      "#testimonials",
      "./investors/",
    ]);
    expect(input.labels).toEqual({ ecosystem: ecosystemLabel });
    // The preset's dark theme, with no inline inset (X12, 2026-12-21): every other token is the preset's.
    expect(input.theme?.tokens).toEqual({ ...darkTheme.tokens, spaceInlineInset: "0" });
    expect(input.ecosystem?.map((e) => e.href)).toEqual(ecosystem.map((e) => e.href));
  });

  it("the meta year is derived: an earlier project changes it (X1)", () => {
    const earlier = inventory(makeProject({ id: pid("old"), year: yr(1999) }), publishing);
    expect(apexMastheadInput(earlier, TEST_ORIGIN).meta).toContain("since 1999");
    expect(apexMastheadInput(full, TEST_ORIGIN).meta).not.toContain("since 1999");
  });
});

describe("the masthead carries no inline inset of its own (X12)", () => {
  it("the masthead's stylesheet sets the inset to 0 and the preset's other tokens unchanged", () => {
    expect(masthead.css).toContain("--mh-space-inline-inset: 0");
    expect(masthead.css).toContain(`--mh-space-gutter: ${darkTheme.tokens.spaceGutter}`);
    expect(masthead.css).not.toContain(`--mh-space-inline-inset: ${darkTheme.tokens.spaceInlineInset}`);
  });
});

describe("S27 / X12 — the masthead carries this site's row styling and the two reading controls", () => {
  it("passes extraCss and the aside slot alone", () => {
    const input = apexMastheadInput(full, TEST_ORIGIN);
    expect(input.extraCss).toContain(".mh-local .mh-link");
    expect(Object.keys(input.slots ?? {})).toEqual(["asideHtml"]);
    expect(input.slots?.asideHtml?.match(/<button [^>]* hidden>/g)).toHaveLength(2);
  });
});

describe("S23.4 — the preset entry at this origin is the one flagged current", () => {
  it("flags one entry for this site's origin and none for another", () => {
    const here = apexMastheadInput(full, TEST_ORIGIN).ecosystem?.filter((e) => e.current === true);
    expect(here?.map((e) => e.href)).toEqual([`${TEST_ORIGIN}/`]);
    expect(apexMastheadInput(full, "https://elsewhere.example.test").ecosystem?.some((e) => e.current === true)).toBe(false);
  });
});

describe("S23.5 — class prefix and heading class", () => {
  it("every class in the masthead begins with mh-, and no primitive's does", () => {
    const classes = [...masthead.html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1]!.split(/\s+/));
    expect(classes.length).toBeGreaterThan(0);
    for (const c of classes) expect(c.startsWith("mh-") || c.startsWith("reading-controls")).toBe(true);
    for (const p of Object.values(primitives)) expect(p.className.startsWith("mh-") || p.className.startsWith("reading-controls")).toBe(false);
  });

  it("the section headings carry the package's page-heading class", () => {
    expect([...body.matchAll(/<h2 class="mh-page-heading">/g)]).toHaveLength(4);
  });
});

describe("S23.6 — hostile brand and slogan arrive escaped through the package (X5)", () => {
  it("none of < > & \" ' reaches the masthead HTML unescaped", () => {
    const hostile = `<b>&"'`;
    const html = mastheadOf({ brand: { text: hostile, href: "./" }, slogan: hostile }).html;
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;b&gt;&amp;");
    expect(html).not.toMatch(/>[^<]*["'][^<]*</);
  });
});

describe("every in-page anchor in the sections resolves to a target in the same section", () => {
  const sections = renderApexSections(full, testimonials);

  it("the crossover links are the only anchors, and all have real targets", () => {
    expect([...sections.contamination.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])).toEqual([
      "contamination-journal", "contamination-game-engine", "contamination-desktop",
      "contamination-publishing", "contamination-desktop", "contamination-game-engine",
    ]);
    for (const section of Object.values(sections)) {
      for (const [, a] of section.matchAll(/href="#([^"]+)"/g)) {
        expect(section).toContain(`id="${a}"`);
        expect(section).not.toMatch(new RegExp(`id="${a}"[^>]*\\shidden`));
      }
    }
  });

  it.each(["Effortless Action", "The Echo System", "Contamination"])(
    "%s is both a heading and a tab",
    (heading) => {
      expect(body).toContain(`>${heading}</h2>`);
      expect(apexMastheadInput(full, TEST_ORIGIN).localNav?.map((l) => l.label)).toContain(heading);
    },
  );

  it("the testimonials tab is a short label, distinct from its own heading", () => {
    expect(masthead.html).toContain(`href="#testimonials">Testimonials</a>`);
    expect(body).toContain(
      "You Can Absolutely 1,000% Believe Something Written on a Page of Internet.</h2>",
    );
  });
});

describe("S26.2 — every view section opens with its h2 and carries no NN / Name label", () => {
  it("in the four sections, in order", () => {
    const sections = [...body.matchAll(/<div class="stack view" id="([^"]+)">(<[^>]+>)/g)];
    expect(sections.map((m) => m[1])).toEqual([
      "effortless-action",
      "echo-system",
      "contamination",
      "testimonials",
    ]);
    for (const [, , firstChild] of sections) {
      expect(firstChild).toMatch(/^<h2[\s>]/);
    }
    expect(body).not.toMatch(/>\s*0[1-9] \/ /);
  });
});
