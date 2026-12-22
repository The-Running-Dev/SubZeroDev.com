// S30.2 (the validator half) and S30.11's reader — the pin's parser and the baseline's validator.
// Every case here builds its file from the fixture deck. The build-level matrix, which runs the real
// CLI, is tests/build/pitch-deck-build.test.ts.

import { describe, expect, it } from "vitest";

import {
  deckAbsoluteAddresses,
  parsePitchDeckPin,
  pitchDeckBaselineValidator,
  pitchDeckMaxBytes,
} from "../../src/content";
import { baselineFile, deckJson, deckJsonOfBytes, fixtureCommit, fixturePin, sha256Of } from "../helpers/deck-baseline";
import { fixtureDeck } from "./pitch-deck-fixture";

const commit = fixtureCommit;
const sha256 = "a".repeat(64);

describe("S30 — parsePitchDeckPin", () => {
  it("accepts exactly a commit and a sha256", () => {
    expect(parsePitchDeckPin({ commit, sha256 })).toEqual({ commit, sha256 });
  });

  it.each([
    ["null", null],
    ["an array", [commit, sha256]],
    ["a string", "pin"],
    ["no sha256", { commit }],
    ["no commit", { sha256 }],
    ["an extra key", { commit, sha256, note: "x" }],
    ["an uppercase commit", { commit: commit.toUpperCase(), sha256 }],
    ["a short commit", { commit: "d".repeat(39), sha256 }],
    ["a branch name", { commit: "main", sha256 }],
    ["an uppercase digest", { commit, sha256: "A".repeat(64) }],
    ["a short digest", { commit, sha256: "a".repeat(63) }],
    ["a non-string digest", { commit, sha256: 1 }],
    ["a pin with a host in it", { commit, sha256, host: "https://example.org" }],
  ])("rejects %s", (_name, raw) => {
    expect(parsePitchDeckPin(raw)).toBeNull();
  });

  it("the committed pin parses", async () => {
    const { readFileSync } = await import("node:fs");
    const { resolve } = await import("node:path");
    const raw = JSON.parse(readFileSync(resolve(import.meta.dirname, "../../site/pitch-deck.pin.json"), "utf8"));
    expect(parsePitchDeckPin(raw)).not.toBeNull();
    expect(Object.keys(raw).sort()).toEqual(["commit", "sha256"]);
  });
});

describe("S30.2 / A8 — pitchDeckBaselineValidator", () => {
  const pin = fixturePin();
  const validate = pitchDeckBaselineValidator(pin);

  it("accepts a matching baseline and returns the deck it carries", () => {
    const result = validate(baselineFile());
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.commit).toBe(pin.commit);
    expect(result.value.sha256).toBe(pin.sha256);
    expect(result.value.deck).toEqual(fixtureDeck());
  });

  // Every refusal names the command that repairs it.
  const refused = (raw: unknown, validator = validate): string => {
    const result = validator(raw);
    expect(result.ok).toBe(false);
    if (result.ok) throw new Error("expected a refusal");
    expect(result.message).toContain("npm run fetch-pitch-deck");
    return result.message;
  };

  it("refuses a baseline for another commit, naming both commits", () => {
    const other = "e".repeat(40);
    const message = refused({ ...baselineFile(), commit: other });
    expect(message).toContain(other);
    expect(message).toContain(pin.commit);
  });

  it("refuses the pinned commit with a different digest in the baseline", () => {
    refused({ ...baselineFile(), sha256: "f".repeat(64) });
  });

  it("refuses the pinned commit with a different digest in the pin", () => {
    const stricter = pitchDeckBaselineValidator({ commit: pin.commit, sha256: "f".repeat(64) });
    refused(baselineFile(), stricter);
  });

  it("refuses a baseline whose JSON was edited by hand, with the digests left as they were", () => {
    refused({ ...baselineFile(), json: deckJson().replace("Fixture heading", "Fixture heading.") });
  });

  it("refuses a baseline whose JSON was parsed and written out again, though it means the same", () => {
    const json = deckJson();
    const rewritten = JSON.stringify(JSON.parse(json));
    expect(rewritten).not.toBe(json);
    expect(JSON.parse(rewritten)).toEqual(JSON.parse(json));
    refused({ ...baselineFile(), json: rewritten });
  });

  it("refuses a baseline cut short", () => {
    const json = deckJson();
    refused({ ...baselineFile(), json: json.slice(0, json.length - 20) });
  });

  it("refuses a baseline with an extra key and one with a key missing", () => {
    refused({ ...baselineFile(), extra: "x" });
    const { json: _json, ...without } = baselineFile();
    refused(without);
  });

  it("refuses what is not an object, and values that are not strings", () => {
    refused(null);
    refused([]);
    refused("text");
    refused({ ...baselineFile(), json: 1 });
  });

  it("refuses a deck the validator refuses even when the digests match, and does not throw", () => {
    const broken = deckJson({ ...fixtureDeck(), reviewedOn: "yesterday" });
    const message = refused(baselineFile(broken), pitchDeckBaselineValidator(fixturePin(broken)));
    expect(message).toContain("reviewedOn");
  });

  it("refuses a deck valid in shape and one byte over the limit, and accepts one at the limit", () => {
    const atLimit = deckJsonOfBytes(pitchDeckMaxBytes);
    expect(new TextEncoder().encode(atLimit).byteLength).toBe(pitchDeckMaxBytes);
    const atLimitResult = pitchDeckBaselineValidator(fixturePin(atLimit))(baselineFile(atLimit));
    expect(atLimitResult.ok ? "ok" : atLimitResult.message).toBe("ok");

    const over = atLimit.replace("y".repeat(1000), "y".repeat(1001));
    expect(new TextEncoder().encode(over).byteLength).toBe(pitchDeckMaxBytes + 1);
    const message = refused(baselineFile(over), pitchDeckBaselineValidator(fixturePin(over)));
    expect(message).toContain(String(pitchDeckMaxBytes));
  });

  it("never throws, whatever it is given", () => {
    for (const raw of [undefined, 0, true, Symbol("x"), () => 1, new Map(), Object.create(null), { get json() { throw new Error("x"); } }]) {
      expect(() => validate(raw)).not.toThrow();
    }
    expect(sha256Of("")).toHaveLength(64);
  });
});

describe("S30.11 — deckAbsoluteAddresses", () => {
  it("lists every absolute address in the document's order, once per occurrence, and no fragment", () => {
    expect(deckAbsoluteAddresses(fixtureDeck())).toEqual([
      "https://subzerodev.com/",
      "https://docs.subzerodev.com/page?x=1#top",
      "https://github.com/The-Running-Dev/placeholder",
      "https://github.com/AbsoluteZeroDev/placeholder",
    ]);
  });
});
