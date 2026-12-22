// Fixture pins and baseline files built from the visibly-not-real fixture deck (C22). Nothing here
// reads the fetched baseline.

import { createHash } from "node:crypto";

import type { CommitId, PitchDeck, PitchDeckPin } from "../../src/content";
import { fixtureDeck } from "../content/pitch-deck-fixture";

export const fixtureCommit = "d".repeat(40) as CommitId;

export function sha256Of(text: string): string {
  return createHash("sha256").update(new TextEncoder().encode(text)).digest("hex");
}

export function deckJson(deck: PitchDeck = fixtureDeck()): string {
  return JSON.stringify(deck, null, 2);
}

export function fixturePin(json: string = deckJson()): PitchDeckPin {
  return { commit: fixtureCommit, sha256: sha256Of(json) };
}

// The three-string file `fetch-pitch-deck` writes.
export function baselineFile(json: string = deckJson(), pin: PitchDeckPin = fixturePin(json)): Record<string, string> {
  return { commit: pin.commit, sha256: pin.sha256, json };
}

// A valid deck whose JSON, written as the converter writes it, is exactly `target` UTF-8 bytes. Forty
// sections of 24 paragraphs are cut down paragraph by paragraph, because a string may be 1,200
// characters at most. The first section is a `title` and the last a `close`, as the validator requires.
export function deckJsonOfBytes(target: number): string {
  const deck = fixtureDeck();
  const lead = (n: number): string[] => Array.from({ length: 24 }, () => "y".repeat(n));
  const sections = Array.from({ length: 40 }, (_, i) => ({
    id: `s${i}`,
    layout: (i === 0 ? "title" : i === 39 ? "close" : "statement") as "title",
    label: `L${i}`,
    heading: `H${i}`,
    lead: lead(1200),
  }));
  const write = (): string => deckJson({ ...deck, sections: sections as unknown as typeof deck.sections });
  let surplus = new TextEncoder().encode(write()).byteLength - target;
  if (surplus < 0) throw new Error("the template is smaller than the target");
  for (let i = sections.length - 1; i >= 0 && surplus > 0; i--) {
    for (let j = sections[i]!.lead.length - 1; j >= 0 && surplus > 0; j--) {
      const cut = Math.min(surplus, 1199);
      sections[i]!.lead[j] = "y".repeat(1200 - cut);
      surplus -= cut;
    }
  }
  return write();
}
