// S30.3 (the function half) — assertDeckContent compares everything the author wrote, in order.
// The page-level half, which reads a built page in a browser, is tests/build/investors-page.test.ts.

import { describe, expect, it } from "vitest";

import type { PitchDeck } from "../../src/content";
import { assertDeckContent, expectedSectionContent } from "../../src/verification";
import type { ObservedDeck } from "../../src/verification";
import { fixtureDeck } from "../content/pitch-deck-fixture";

function observe(deck: PitchDeck): ObservedDeck {
  return {
    contents: deck.sections.map((s) => ({ label: s.label, href: `#${s.id}` })),
    sections: deck.sections.map((s) => ({ id: s.id, content: expectedSectionContent(s) })),
  };
}

const mutable = (o: ObservedDeck) => ({
  contents: o.contents.map((c) => ({ ...c })),
  sections: o.sections.map((s) => ({ id: s.id, content: [...s.content] })),
});

describe("S30.3 — assertDeckContent", () => {
  const deck = fixtureDeck();

  it("accepts the page that carries every field, in order", () => {
    expect(assertDeckContent(observe(deck), deck)).toEqual({ ok: true, value: null });
  });

  it("builds the expected list in the order the types declare, statuses as words", () => {
    const cards = deck.sections.find((s) => s.id === "card-list")!;
    expect(expectedSectionContent(cards).slice(0, 8)).toEqual([
      "Cards heading",
      "Card one",
      "In development",
      "Placeholder text.",
      "A card point.",
      "A subdomain",
      "https://docs.subzerodev.com/page?x=1#top",
      "A repository",
    ]);
    const statement = deck.sections.find((s) => s.id === "plain-statement")!;
    // heading, lead, points, steps (label, status word), closing, links.
    expect(expectedSectionContent(statement)).toEqual([
      "A statement heading",
      "Placeholder lead.",
      "First point.",
      "Second point.",
      "Step one",
      "Available",
      "Step two",
      "Preview",
      "Step three",
      "Placeholder closing.",
      "To the cards",
      "#card-list",
    ]);
  });

  // For each kind of field, removing it from the observed page fails, and names the section.
  const kinds: ReadonlyArray<[string, string, string]> = [
    ["heading", "plain-statement", "A statement heading"],
    ["lead paragraph", "plain-statement", "Placeholder lead."],
    ["point", "plain-statement", "Second point."],
    ["step label", "plain-statement", "Step two"],
    ["step status word", "plain-statement", "Preview"],
    ["item title", "card-list", "Card two"],
    ["item status word", "card-list", "Proposed"],
    ["item text", "card-list", "Placeholder text."],
    ["item point", "card-list", "A card point."],
    ["item link label", "card-list", "A repository"],
    ["item link address", "card-list", "https://github.com/The-Running-Dev/placeholder"],
    ["closing paragraph", "plain-statement", "Placeholder closing."],
    ["section link label", "plain-statement", "To the cards"],
    ["section link address", "plain-statement", "#card-list"],
  ];
  it.each(kinds)("fails when the %s is removed", (_kind, id, value) => {
    const observed = mutable(observe(deck));
    const section = observed.sections.find((s) => s.id === id)!;
    const at = section.content.indexOf(value);
    expect(at).toBeGreaterThan(-1);
    section.content.splice(at, 1);
    const result = assertDeckContent(observed, deck);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]!.code).toBe("DeckContentMismatch");
    expect(result.errors[0]!.detail).toContain(`"${id}"`);
  });

  it("fails for a status left out of a card, a changed word, and text the deck does not have", () => {
    for (const edit of [
      (c: string[]) => c.splice(c.indexOf("In development"), 1, "In-development"),
      (c: string[]) => c.splice(c.indexOf("In development"), 1, "in development"),
      (c: string[]) => c.push("An invented sentence."),
    ]) {
      const observed = mutable(observe(deck));
      edit(observed.sections.find((s) => s.id === "card-list")!.content);
      expect(assertDeckContent(observed, deck).ok).toBe(false);
    }
  });

  it("fails when two sections are swapped, in the list or on the page", () => {
    const onPage = mutable(observe(deck));
    [onPage.sections[1], onPage.sections[2]] = [onPage.sections[2]!, onPage.sections[1]!];
    expect(assertDeckContent(onPage, deck).ok).toBe(false);

    const inList = mutable(observe(deck));
    [inList.contents[1], inList.contents[2]] = [inList.contents[2]!, inList.contents[1]!];
    expect(assertDeckContent(inList, deck).ok).toBe(false);
  });

  it("fails for a missing section, an extra one, a changed label and a changed address", () => {
    const missing = mutable(observe(deck));
    missing.sections.pop();
    expect(assertDeckContent(missing, deck).ok).toBe(false);

    const extra = mutable(observe(deck));
    extra.sections.push({ id: "extra", content: ["Extra"] });
    expect(assertDeckContent(extra, deck).ok).toBe(false);

    const label = mutable(observe(deck));
    label.contents[0]!.label = "Other";
    expect(assertDeckContent(label, deck).ok).toBe(false);

    const href = mutable(observe(deck));
    href.contents[0]!.href = "#elsewhere";
    expect(assertDeckContent(href, deck).ok).toBe(false);
  });

  it("fails for a duplicated field and for fields in another order", () => {
    const dup = mutable(observe(deck));
    const content = dup.sections[1]!.content;
    content.splice(1, 0, content[1]!);
    expect(assertDeckContent(dup, deck).ok).toBe(false);

    const moved = mutable(observe(deck));
    const c = moved.sections[1]!.content;
    [c[1], c[2]] = [c[2]!, c[1]!];
    expect(assertDeckContent(moved, deck).ok).toBe(false);
  });
});

describe("S33 — a section drawn on more than one slide", () => {
  const base = fixtureDeck();
  const at = base.sections.findIndex((s) => (s.items?.length ?? 0) > 0);
  const item = base.sections[at]!.items![0]!;
  const section = {
    ...base.sections[at]!,
    items: [item, { ...item, title: "Another card" }],
    closing: ["A first closing line.", "A second closing line."],
  };
  const deck = { ...base, sections: base.sections.map((s, i) => (i === at ? section : s)) } as unknown as PitchDeck;
  const whole = expectedSectionContent(section);
  const closing = section.closing!;
  // Split after the first item: the second part repeats the heading, both end with the closing.
  const second = whole.indexOf(section.items![1]!.title);
  const tail = whole.slice(second, whole.lastIndexOf(closing[0]!));
  const links = whole.slice(whole.lastIndexOf(closing[closing.length - 1]!) + 1);
  const split = (first: string[], next: string[]): ObservedDeck => {
    const observed = observe(deck);
    const sections = [...observed.sections];
    sections.splice(at, 1, { id: section.id, content: first }, { id: `${section.id}.2`, content: next });
    return { contents: observed.contents, sections };
  };
  const first = [...whole.slice(0, second), ...closing];
  const next = [section.heading, ...tail, ...closing, ...links];

  it("accepts the heading and closing repeated on each part", () => {
    expect(assertDeckContent(split(first, next), deck)).toEqual({ ok: true, value: null });
  });

  it("fails when a part does not repeat the heading or the closing, or repeats anything else", () => {
    expect(assertDeckContent(split(first, next.slice(1)), deck).ok).toBe(false);
    expect(assertDeckContent(split(whole.slice(0, second), next), deck).ok).toBe(false);
    expect(assertDeckContent(split(first, [section.heading, section.items![0]!.title, ...tail, ...closing, ...links]), deck).ok).toBe(false);
  });
});
