// S11.1, S11.2 — validateTestimonials and testimonialTotal, including the
// committed collection (C16's call site for `testimonials`, beside the
// validator App's build calls).

import { describe, expect, it } from "vitest";

import { testimonialTotal, validateTestimonials } from "../../src/content";
import type { Testimonial } from "../../src/content";
import { testimonials } from "../helpers/site-data";

describe("S11.1 — the committed testimonials validate", () => {
  it("validateTestimonials(testimonials) returns ok: true", () => {
    const result = validateTestimonials(testimonials);
    if (!result.ok) {
      throw new Error(
        `testimonials failed to validate: ${result.errors.map((e) => `${e.code} (${e.field ?? "-"}): ${e.detail}`).join(", ")}`,
      );
    }
    expect(result.ok).toBe(true);
  });

  it("preserves the canonical campaign sequence exactly", () => {
    expect(testimonials.slice(-6).map(({ group, ...rest }) => rest)).toEqual([
      {
        quote: "Vision doc says \"two kinds ship in v1\"; the repository ships three",
        author: "SubZeroDev.GameEngine — GitHub Issue #212",
        url: "https://github.com/The-Running-Dev/SubZeroDev.GameEngine/issues/212",
      },
      {
        quote:
          "You declined to predict a single thing. This is, statistically, the single most reasonable choice available in this entire campaign, and reasonable was never really the point.",
        author: "What Would Lucifer Do?",
      },
      {
        quote:
          "Lucifer, for what it's worth, would probably respect this. Briefly. Then he'd build something about it.",
        author: "What Would Lucifer Do?",
      },
      { quote: "PROGRAM LOADED. YOUR STORY BEGINS HERE.", author: "What Would Lucifer Do?" },
      {
        quote: "THIS MATTER HAS BEEN CONCLUDED WITH EXCESSIVE CEREMONY.",
        author: "What Would Lucifer Do?",
      },
      { quote: "START ANOTHER RUN", author: "What Would Lucifer Do?" },
    ]);
  });
});

describe("S11.1 — validateTestimonials rejects malformed input", () => {
  it("rejects an empty collection with EmptyTestimonials", () => {
    const result = validateTestimonials([]);
    expect(result).toEqual({
      ok: false,
      errors: [
        { code: "EmptyTestimonials", projectId: null, field: null, detail: expect.any(String) },
      ],
    });
  });

  it("rejects an empty (or whitespace-only) quote with TestimonialQuoteEmpty naming its index", () => {
    const fixture: Testimonial[] = [{ quote: "   ", group: "Clients", author: "Someone" }];
    const result = validateTestimonials(fixture);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({ code: "TestimonialQuoteEmpty", field: "quote" });
      expect(result.errors[0].detail).toContain("0");
    }
  });

  it("rejects an empty author with TestimonialAuthorEmpty naming its index", () => {
    const fixture: Testimonial[] = [
      { quote: "Fine.", group: "Clients", author: "Someone" },
      { quote: "Also fine.", group: "Clients", author: "" },
    ];
    const result = validateTestimonials(fixture);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({ code: "TestimonialAuthorEmpty", field: "author" });
      expect(result.errors[0].detail).toContain("1");
    }
  });

  it("rejects a present-but-empty role with TestimonialRoleEmpty naming its index", () => {
    const fixture: Testimonial[] = [
      { quote: "Fine.", group: "Clients", author: "Someone" },
      { quote: "Also fine.", group: "Clients", author: "Someone Else", role: "  " },
    ];
    const result = validateTestimonials(fixture);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({ code: "TestimonialRoleEmpty", field: "role" });
      expect(result.errors[0].detail).toContain("1");
    }
  });

  it("rejects a present-but-empty organization with TestimonialOrganizationEmpty naming its index", () => {
    const fixture: Testimonial[] = [{ quote: "Fine.", group: "Clients", author: "Someone", organization: "" }];
    const result = validateTestimonials(fixture);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toHaveLength(1);
      expect(result.errors[0]).toMatchObject({
        code: "TestimonialOrganizationEmpty",
        field: "organization",
      });
      expect(result.errors[0].detail).toContain("0");
    }
  });

  it("rejects a present URL that is not an https absolute URL", () => {
    const result = validateTestimonials([
      { quote: "Fine.", group: "Clients", author: "Someone", url: "http://example.test/source" },
    ]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors).toEqual([
        {
          code: "TestimonialUrlInvalid",
          projectId: null,
          field: "url",
          detail: expect.stringContaining("0"),
        },
      ]);
    }
  });

  it("accepts role and organization when absent, and when present and non-empty", () => {
    const fixture: Testimonial[] = [
      { quote: "Fine.", group: "Clients", author: "Someone" },
      { quote: "Also fine.", group: "Clients", author: "Someone Else", role: "Sage", organization: "Dagobah" },
    ];
    expect(validateTestimonials(fixture).ok).toBe(true);
  });

  it("reports all failures in one Result for a fixture carrying two bad records", () => {
    const fixture: Testimonial[] = [
      { quote: "", group: "Clients", author: "Someone" },
      { quote: "Fine.", group: "Clients", author: "" },
    ];
    const result = validateTestimonials(fixture);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errors.map((e) => e.code).sort()).toEqual(
        ["TestimonialAuthorEmpty", "TestimonialQuoteEmpty"].sort(),
      );
    }
  });
});

describe("S11.2 — testimonialTotal is a Content derivation, not a typed literal (X1)", () => {
  it("equals the array length over the committed collection", () => {
    const validated = validateTestimonials(testimonials);
    if (!validated.ok) throw new Error("committed testimonials failed to validate");
    expect(testimonialTotal(validated.value)).toBe(testimonials.length);
  });

  it("changes when a record is removed", () => {
    const fixture: Testimonial[] = [
      { quote: "One.", group: "Clients", author: "A" },
      { quote: "Two.", group: "Clients", author: "B" },
    ];
    const full = validateTestimonials(fixture);
    const reduced = validateTestimonials(fixture.slice(0, 1));
    if (!full.ok || !reduced.ok) throw new Error("fixture failed to validate");
    expect(testimonialTotal(full.value)).toBe(2);
    expect(testimonialTotal(reduced.value)).toBe(1);
  });
});
