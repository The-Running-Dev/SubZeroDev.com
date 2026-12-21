// X13 — the masthead input is validated by a test in the `typecheck-and-test` stage, before any
// build, over the committed inventory, Adapter's origin and the pinned package.

import { renderMasthead } from "subzerodev-platform-ui-masthead";
import { describe, expect, it, vi } from "vitest";

import { apexMastheadInput } from "../../src/composition";
import { validateInventory, validateTestimonials } from "../../src/content";
import type { BuildContext, CommitId, Year } from "../../src/content";
import { makeTestimonial, TEST_ORIGIN } from "../content/fixtures";
import { projects } from "../helpers/site-data";

// Adapter's module-level code exits on an invalid commit id (A5); see adapter-config.test.ts.
process.env.GITHUB_SHA ??= "a".repeat(40);

const context: BuildContext = {
  commit: "0".repeat(40) as CommitId,
  utcYear: new Date().getUTCFullYear() as Year,
};

function describeErrors(errors: readonly { code: string; path: string }[]): string {
  return errors.map((e) => `${e.code} at ${e.path}`).join("; ");
}

describe("S23.13 / X13 — renderMasthead(apexMastheadInput(...)) is ok over the committed inventory", () => {
  it("returns ok: true, naming every error's code and path on failure", async () => {
    const { origin } = await import("../../site/landing.config");
    const inventory = validateInventory(projects, context);
    if (!inventory.ok) throw new Error("the committed inventory does not validate");
    const result = renderMasthead(apexMastheadInput(inventory.value, origin));
    if (!result.ok) throw new Error(`masthead input invalid: ${describeErrors(result.errors)}`);
    expect(result.ok).toBe(true);
  });

  it("two entries flagged current turn the check red with current-not-unique", () => {
    const result = renderMasthead({
      brand: { text: "SubZeroDev", href: "./" },
      ecosystem: [
        { href: "https://subzerodev.com/", label: "A", current: true },
        { href: "https://subzerodev.com/other", label: "B", current: true },
      ],
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors.map((e) => e.code)).toContain("current-not-unique");
  });

  it("composeApex throws a message naming the same codes and paths", async () => {
    vi.resetModules();
    vi.doMock("subzerodev-platform-ui-masthead/presets/subzerodev", async (importOriginal) => {
      const real = await importOriginal<typeof import("subzerodev-platform-ui-masthead/presets/subzerodev")>();
      return {
        ...real,
        ecosystem: [
          { href: "https://subzerodev.com/", label: "A" },
          { href: "https://subzerodev.com/other", label: "B" },
        ],
      };
    });
    try {
      const { composeApex: compose, apexMastheadInput: input } = await import("../../src/composition");
      const inv = validateInventory(projects, context);
      if (!inv.ok) throw new Error("inventory");
      const tests = validateTestimonials([makeTestimonial()]);
      if (!tests.ok) throw new Error("testimonials");
      const rendered = renderMasthead(input(inv.value, TEST_ORIGIN));
      expect(rendered.ok).toBe(false);
      const expected = rendered.ok ? "" : describeErrors(rendered.errors);
      expect(expected).toContain("current-not-unique");
      expect(() => compose(inv.value, tests.value, TEST_ORIGIN)).toThrow(expected);
    } finally {
      vi.doUnmock("subzerodev-platform-ui-masthead/presets/subzerodev");
      vi.resetModules();
    }
  });
});
