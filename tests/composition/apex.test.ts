// The committed-inventory cases for S5.5 and S5.9 live in
// tests/content/inventory.test.ts — `projects` may be imported only at that
// call site and Verification's inventory assertion (C14); these
// tests supply their own fixture Inventory rather than reading `projects`
// from Composition (S5's own scope note). The same applies to `testimonials`
// (C16) — a fixture `Testimonials` stands in here too.

import { describe, expect, it } from "vitest";

import { renderApexSections } from "../../src/composition";
import type { Inventory, Project, Testimonials } from "../../src/content";
import { assertStyleAgreement } from "../../src/verification";
import { apexBody, apexWithStylesheet } from "../helpers/apex-body";
import { makeProject, makeTestimonial, pid, TEST_ORIGIN } from "../content/fixtures";

function inventory(...projects: readonly [Project, ...Project[]]): Inventory {
  return projects;
}

const alpha = makeProject({ id: pid("alpha"), name: "Alpha", stage: "Prototype" });
const bravo = makeProject({
  id: pid("bravo"),
  name: "Bravo",
  stage: "Reusable",
  escapedFrom: pid("alpha"),
});
const sample: Inventory = inventory(alpha, bravo);

const testimonials: Testimonials = [
  makeTestimonial({ quote: "A sample quote.", author: "A Sample Author" }),
];

describe("S5.5 — the apex's sections carry the project names and every testimonial", () => {
  const body = apexBody(sample, testimonials);

  it.each(sample.map((p) => p.name))("contains project name %s", (name) => {
    expect(body).toContain(name);
  });

  it.each(testimonials.map((t) => t.quote))("contains testimonial quote %s", (quote) => {
    expect(body).toContain(quote);
  });
});

describe("S5.6 — renderApexSections is deterministic", () => {
  it("returns byte-identical sections for the same inventory and testimonials on repeated calls", () => {
    expect(renderApexSections(sample, testimonials)).toEqual(renderApexSections(sample, testimonials));
  });
});

describe("S5.7 — no figure on the page is a typed literal (X1)", () => {
  it("removing a project changes the total, its stage count and the ecosystem grouping", () => {
    const full = apexBody(sample, testimonials);
    const reduced = apexBody(inventory(bravo), testimonials);

    expect(reduced).not.toBe(full);
    expect(reduced).not.toContain(alpha.name);
    expect(full).toContain(`${sample.length} projects.`);
    expect(reduced).toContain("1 projects.");
  });
});

describe("S5.8 — interpolated Content strings are escaped (X5)", () => {
  const dangerous = `<b>&"'>`;
  const inv = inventory(
    makeProject({
      id: pid("hazard"),
      name: `Name ${dangerous}`,
      line: `Line ${dangerous}`,
      question: `Question ${dangerous}`,
    }),
  );
  const bodyHtml = apexBody(inv, testimonials);

  it("does not carry the raw fixture text in text position", () => {
    expect(bodyHtml).not.toContain(`Name ${dangerous}`);
    expect(bodyHtml).not.toContain(`Line ${dangerous}`);
    expect(bodyHtml).not.toContain(`Question ${dangerous}`);
  });

  it("carries the escaped equivalents", () => {
    const escaped = "&lt;b&gt;&amp;&quot;&#39;&gt;";
    expect(bodyHtml).toContain(`Name ${escaped}`);
    expect(bodyHtml).toContain(`Line ${escaped}`);
    expect(bodyHtml).toContain(`Question ${escaped}`);
  });
});

describe("S5.9 — assertStyleAgreement holds for the apex's sections", () => {
  it("returns ok: true for a fixture inventory", () => {
    const { bodyHtml, stylesheet } = apexWithStylesheet(sample, testimonials, TEST_ORIGIN);
    expect(assertStyleAgreement(bodyHtml, stylesheet)).toEqual({ ok: true, value: null });
  });
});

describe("X7 — the ecosystem section omits EcosystemGroups that carry no projects", () => {
  // Inventory has only Prototype projects; Architecture, Curiosity, etc. carry zero.
  const prototypeOnly = inventory(makeProject({ id: pid("p1"), stage: "Prototype" }));
  const bodyHtml = apexBody(prototypeOnly, testimonials);

  it("does not render a heading for a stage with no projects", () => {
    // Each group heading is rendered as `<h2>Stage (count)</h2>`.
    expect(bodyHtml).not.toContain("Architecture (0)");
    expect(bodyHtml).not.toContain("Curiosity (0)");
    expect(bodyHtml).not.toContain("Infrastructure (0)");
    expect(bodyHtml).not.toContain("Reusable (0)");
    expect(bodyHtml).not.toContain("Escaped (0)");
  });

  it("does render the stage that has projects", () => {
    expect(bodyHtml).toContain("Prototype (1)");
  });
});

describe("the testimonials section renders every quote and author, in input order, always visible", () => {
  const first = makeTestimonial({ quote: "First quote.", author: "First Author" });
  const second = makeTestimonial({
    quote: "Second quote.",
    author: "Second Author",
    role: "Second Role",
  });
  const bodyHtml = apexBody(sample, [first, second]);

  it("contains every quote and author", () => {
    for (const t of [first, second]) {
      expect(bodyHtml).toContain(t.quote);
      expect(bodyHtml).toContain(t.author);
    }
  });

  it("author offsets ascend in input order", () => {
    const firstIndex = bodyHtml.indexOf(first.author);
    const secondIndex = bodyHtml.indexOf(second.author);
    expect(firstIndex).toBeGreaterThan(-1);
    expect(secondIndex).toBeGreaterThan(firstIndex);
  });

  it("renders under an id the nav can reach, with no hidden attribute", () => {
    expect(bodyHtml).toContain('id="testimonials"');
    expect(bodyHtml).not.toMatch(/id="testimonials"[^>]*\shidden/);
  });
});
