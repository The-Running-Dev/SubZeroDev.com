// V17 — assertDeckRequestOnly: exactly one request beyond the navigation, to the deck's address.

import { describe, expect, it } from "vitest";

import { pitchDeckUrl } from "../../src/content";
import { assertDeckRequestOnly } from "../../src/verification";
import type { RequestRecord } from "../../src/verification";

const navigation: RequestRecord = { url: "https://example.test/investors/", resourceType: "document", initiatedByTester: true };
const deck: RequestRecord = { url: pitchDeckUrl, resourceType: "fetch", initiatedByTester: false };

describe("assertDeckRequestOnly", () => {
  it("accepts the navigation and one request to the deck", () => {
    expect(assertDeckRequestOnly([navigation, deck], pitchDeckUrl)).toEqual({ ok: true, value: null });
  });

  it("reports DeckNotRequested when the deck was never asked for", () => {
    const result = assertDeckRequestOnly([navigation], pitchDeckUrl);
    expect(result.ok ? [] : result.errors.map((e) => e.code)).toEqual(["DeckNotRequested"]);
  });

  it("reports a second request to the deck and any other request as UnexpectedRequest, and all of them", () => {
    const other: RequestRecord = { url: "https://example.test/x.js", resourceType: "script", initiatedByTester: false };
    const result = assertDeckRequestOnly([navigation, deck, deck, other], pitchDeckUrl);
    expect(result.ok ? [] : result.errors.map((e) => [e.code, e.observed])).toEqual([
      ["UnexpectedRequest", pitchDeckUrl],
      ["UnexpectedRequest", other.url],
    ]);
  });
});
