// X13 — the masthead input is validated by a test in the `typecheck-and-test` stage, before any
// build, over the committed inventory, App's origin and the pinned package.

import { renderMasthead } from "subzerodev-platform-ui-masthead";
import { describe, expect, it } from "vitest";

import { origin } from "../../src/app/origin";
import { apexMastheadInput } from "../../src/composition";
import { validateInventory } from "../../src/content";
import type { BuildContext, CommitId, Year } from "../../src/content";
import { projects } from "../helpers/site-data";

const context: BuildContext = {
  commit: "0".repeat(40) as CommitId,
  utcYear: new Date().getUTCFullYear() as Year,
};

function describeErrors(errors: readonly { code: string; path: string }[]): string {
  return errors.map((e) => `${e.code} at ${e.path}`).join("; ");
}

describe("S23.13 / X13 — renderMasthead(apexMastheadInput(...)) is ok over the committed inventory", () => {
  it("returns ok: true, naming every error's code and path on failure", () => {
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
});
