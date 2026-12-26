// Coverage for the testimonials section, rendered inline on the apex page by
// `renderTestimonials` (src/composition/testimonials.ts) rather than as its
// own route (design/90-decisions.md — "testimonials folds into the apex").
// Fixtures only, never the committed testimonials JSON (content-agnosticism) —
// the committed collection has its own coverage in
// tests/content/testimonials.test.ts and tests/build/emitted-document.test.ts.

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { renderApexSections } from "../../src/composition";
import type { Inventory, Testimonials } from "../../src/content";
import { assertStyleAgreement } from "../../src/verification";
import { apexBody, apexWithStylesheet } from "../helpers/apex-body";
import { makeProject, makeTestimonial, pid, TEST_ORIGIN } from "../content/fixtures";

const inventory: Inventory = [makeProject({ id: pid("alpha"), name: "Alpha" })];

function testimonials(...ts: readonly [ReturnType<typeof makeTestimonial>, ...ReturnType<typeof makeTestimonial>[]]): Testimonials {
  return ts;
}

const first = makeTestimonial({ quote: "First quote.", author: "First Author" });
const second = makeTestimonial({
  quote: "Second quote.",
  author: "Second Author",
  role: "Second Role",
});
const sample = testimonials(first, second);

describe("the testimonials section renders every testimonial quote and author, in input order within a group", () => {
  it("contains every quote and author", () => {
    const bodyHtml = apexBody(inventory, sample);
    for (const t of sample) {
      expect(bodyHtml).toContain(t.quote);
      expect(bodyHtml).toContain(t.author);
    }
  });

  it("author offsets ascend in input order", () => {
    const bodyHtml = apexBody(inventory, sample);
    const firstIndex = bodyHtml.indexOf(first.author);
    const secondIndex = bodyHtml.indexOf(second.author);
    expect(firstIndex).toBeGreaterThan(-1);
    expect(secondIndex).toBeGreaterThan(firstIndex);
  });
});

describe("the testimonial groups", () => {
  it("draws each group that has a quote, in tab order, with its count and its quotes in input order", () => {
    const bodyHtml = renderApexSections(inventory, testimonials(
      makeTestimonial({ quote: "Late group.", group: "Famous Names" }),
      makeTestimonial({ quote: "Client one." }),
      makeTestimonial({ quote: "Client two." }),
    )).testimonials;
    expect([...bodyHtml.matchAll(/<h2>([^<]*)<\/h2>/g)].map((match) => match[1]).slice(-2)).toEqual(["Clients (2)", "Famous Names (1)"]);
    expect(bodyHtml.indexOf("Client one.")).toBeLessThan(bodyHtml.indexOf("Client two."));
    expect(bodyHtml.indexOf("Client two.")).toBeLessThan(bodyHtml.indexOf("Late group."));
    expect(bodyHtml).not.toContain("<details");
    expect(bodyHtml).toContain(">3 testimonials.</p>");
  });
});

describe("the metadata line reflects exactly the fields present (X8)", () => {
  it("role but no organization renders role, omits an organization line", () => {
    const bodyHtml = apexBody(inventory, testimonials(makeTestimonial({ author: "Has Role", role: "A Role" })));
    expect(bodyHtml).toContain(`<p class="meta">A Role</p>`);
  });

  it("organization but no role renders organization", () => {
    const bodyHtml = apexBody(inventory, testimonials(makeTestimonial({ author: "Has Org", organization: "An Org" })));
    expect(bodyHtml).toContain(`<p class="meta">An Org</p>`);
  });

  it("neither role nor organization renders only the author line — no empty metadata line", () => {
    const bodyHtml = apexBody(inventory, testimonials(makeTestimonial({ author: "Solo Author" })));
    const figcaptionMatch = bodyHtml.match(/<figcaption>(.*?)<\/figcaption>/s);
    expect(figcaptionMatch).not.toBeNull();
    const metaLines = figcaptionMatch![1]!.match(/<p class="meta">/g) ?? [];
    expect(metaLines).toHaveLength(1);
    expect(bodyHtml).not.toMatch(/<p class="meta"><\/p>/);
  });

  it("a source URL renders as an escaped Source link", () => {
    const source = "https://example.test/issues/212?topic=two%20kinds";
    const bodyHtml = apexBody(inventory, testimonials(makeTestimonial({ author: "Issue 212", url: source })));
    expect(bodyHtml).toContain(`<a class="link" href="${source}">Source</a>`);
  });
});

describe("the apex's sections are deterministic and testimonials rendering is content-agnostic", () => {
  it("returns byte-identical bodyHtml and stylesheet for the same input on repeated calls", () => {
    expect(renderApexSections(inventory, sample)).toEqual(renderApexSections(inventory, sample));
  });

  it("the module source carries no committed SubZeroDev testimonial author's name", () => {
    // Read as text rather than importing `testimonials` — C16 closes that
    // import to the `validateTestimonials` call site and Verification's
    // assertions, and a composition test is neither.
    const here = dirname(fileURLToPath(import.meta.url));
    const dataSource = readFileSync(
      resolve(here, "../../site/testimonials.json"),
      "utf8",
    );
    const compositionSource = readFileSync(
      resolve(here, "../../src/composition/testimonials.ts"),
      "utf8",
    );
    const authors = (
      JSON.parse(dataSource) as { testimonials: readonly { author: string }[] }
    ).testimonials.map((testimonial) => testimonial.author);
    expect(authors.length).toBeGreaterThan(0);
    for (const author of authors) {
      expect(compositionSource).not.toContain(author);
    }
  });
});

describe("every interpolated field is HTML-escaped in text position (X5)", () => {
  it("quote, author, role and organization each escape all five characters", () => {
    const dangerous = `<script>&"'>`;
    const fixture = testimonials(
      makeTestimonial({
        quote: dangerous,
        author: dangerous,
        role: dangerous,
        organization: dangerous,
      }),
    );
    const bodyHtml = apexBody(inventory, fixture);
    expect(bodyHtml).not.toContain(dangerous);
    expect(bodyHtml).toContain("&lt;script&gt;&amp;&quot;&#39;&gt;");
  });
});

describe("the testimonials section carries no form, iframe, on* attribute, image or embedded script", () => {
  it("carries none of them within the section itself", () => {
    const section = renderApexSections(inventory, sample).testimonials;
    expect(section).not.toContain("<form");
    expect(section).not.toContain("<iframe");
    expect(section).not.toMatch(/\son[a-z]+=/i);
    expect(section).not.toContain("<script");
    expect(section).not.toContain("<img");
    expect(section).not.toContain("data:");
  });
});

describe("assertStyleAgreement holds for the apex's sections with a testimonials section (X4)", () => {
  it("returns ok: true", () => {
    const { bodyHtml, stylesheet } = apexWithStylesheet(inventory, sample, TEST_ORIGIN);
    expect(assertStyleAgreement(bodyHtml, stylesheet)).toEqual({ ok: true, value: null });
  });
});
