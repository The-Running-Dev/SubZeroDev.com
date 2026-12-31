// S3.7 — the networked CI job. Runs only under `vitest.link-check.config.ts`,
// never under the default `npm test` (S1.9's network-free job) — see that
// config and `vitest.config.ts`'s exclude.
//
// This is also S3.8's fixture: a temporary bad-host entry added to
// committed projects JSON document and validated to turn this job red — see the
// slice report for how that was verified and reverted.
//
// S14.6 — the target set is read from `checkedLinks`, not `resolvedHomes`:
// this now also reaches `sourceUrl`, the one outbound link no earlier gate
// checked.
//
// S19.8, S19.10 — `checkedLinks(inventory)` is passed to `checkLinks`
// unmodified. The subtraction of `linkCheckExemptions` (now empty)
// now happens inside `checkedLinks` itself (C17); this
// shard no longer filters anything locally.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import {
  checkedLinks,
  parsePitchDeckPin,
  pitchDeckBaselineValidator,
  validateInventory,
} from "../../../src/content";
import type { BuildContext, CommitId, Year } from "../../../src/content";
import { checkLinks, linkCheckRetry } from "../../../src/verification";
import { channels, projects, sites } from "../../helpers/site-data";

const context: BuildContext = {
  commit: "0".repeat(40) as CommitId,
  utcYear: new Date().getUTCFullYear() as Year,
};

describe("S14.6 — every checked link in the committed inventory answers", () => {
  it("checkLinks(checkedLinks(inventory), linkCheckRetry) returns ok: true", async () => {
    const inventory = validateInventory(projects, context);
    if (!inventory.ok) {
      throw new Error(
        `inventory failed to validate: ${inventory.errors.map((e) => e.code).join(", ")}`,
      );
    }
    // S30.11: the deck's addresses come through the baseline's own validator, so an older baseline
    // than the pin fails this job as well, and nothing here reads an unchecked file.
    const root = resolve(import.meta.dirname, "../../..");
    const pin = parsePitchDeckPin(JSON.parse(readFileSync(resolve(root, "site/pitch-deck.pin.json"), "utf8")));
    if (pin === null) throw new Error("site/pitch-deck.pin.json is malformed.");
    const read = pitchDeckBaselineValidator(pin)(
      JSON.parse(readFileSync(resolve(root, "site/generated/pitch-deck.baseline.json"), "utf8")),
    );
    if (!read.ok) throw new Error(read.message);
    const baseline = read.value;
    const result = await checkLinks(checkedLinks(inventory.value, baseline.deck, channels, sites), linkCheckRetry);

    if (!result.ok) {
      throw new Error(
        result.errors.map((e) => `${e.code}: ${e.detail}`).join("; "),
      );
    }
    expect(result.ok).toBe(true);
  }, 60_000);
});
