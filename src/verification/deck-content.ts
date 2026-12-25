// Verification — `assertDeckContent` (contract § The pitch deck, `V3`, `V18`).
//
// Compares everything the deck's author wrote, in order, with what a reader of the page sees. The
// caller reads the page and passes what it found; this function reads nothing. The expected list is
// built by walking the deck, not from a list of the fields worth checking, so a field added to the
// types and forgotten by the renderer fails here. A status is compared as the word a reader sees: the
// value with its hyphens as spaces and its first letter capital.

import type { PitchDeck, Result } from "../content";
import type { VerificationError } from "./errors";

export type ObservedDeck = {
  // The section list: every section's label and address, in order.
  readonly contents: readonly { readonly label: string; readonly href: string }[];
  // Each section, in the page's order, with the visible text and link addresses of its fields.
  readonly sections: readonly { readonly id: string; readonly content: readonly string[] }[];
};

const statusWord = (status: string): string => {
  const spaced = status.replaceAll("-", " ");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
};

type Link = { readonly label: string; readonly href: string };
const linkValues = (links: readonly Link[] | undefined): string[] =>
  (links ?? []).flatMap((link) => [link.label, link.href]);

// `heading`, `lead`, `points`, `steps`, `items`, `closing`, `links` — the order the types declare.
export function expectedSectionContent(section: PitchDeck["sections"][number]): string[] {
  return [
    section.heading,
    ...(section.lead ?? []),
    ...(section.points ?? []),
    ...(section.steps ?? []).flatMap((step) => [
      step.label,
      ...(step.status === undefined ? [] : [statusWord(step.status)]),
    ]),
    ...(section.items ?? []).flatMap((item) => [
      item.title,
      ...(item.status === undefined ? [] : [statusWord(item.status)]),
      ...(item.text === undefined ? [] : [item.text]),
      ...(item.points ?? []),
      ...linkValues(item.links),
    ]),
    ...(section.closing ?? []),
    ...linkValues(section.links),
  ];
}

// A section too long for one slide is drawn on several, `<id>`, `<id>.2` and so on, each repeating the
// heading and the closing paragraphs (`V3`). Those repeats, and no others, are taken out here, so the
// section reads as the deck wrote it. A part whose repeat is missing or different is left as it is and
// fails the comparison.
function joinParts(
  sections: ObservedDeck["sections"],
  deck: PitchDeck,
): ObservedDeck["sections"] {
  const joined: { id: string; content: string[] }[] = [];
  let parts = 1;
  for (const section of sections) {
    const last = joined[joined.length - 1];
    const want = deck.sections.find((s) => s.id === last?.id);
    const closing = want?.closing ?? [];
    const repeats =
      last !== undefined &&
      section.id === `${last.id}.${parts + 1}` &&
      section.content[0] === want?.heading &&
      closing.every((text, i) => last.content[last.content.length - closing.length + i] === text);
    if (!repeats) {
      joined.push({ id: section.id, content: [...section.content] });
      parts = 1;
      continue;
    }
    parts += 1;
    last.content.splice(last.content.length - closing.length, closing.length);
    last.content.push(...section.content.slice(1));
  }
  return joined;
}

export function assertDeckContent(
  observed: ObservedDeck,
  deck: PitchDeck,
): Result<null, VerificationError> {
  const errors: VerificationError[] = [];
  const mismatch = (detail: string, seen: string | null, expected: string | null): void => {
    errors.push({ code: "DeckContentMismatch", detail, observed: seen, expected });
  };
  const show = (value: string | undefined): string | null => (value === undefined ? null : JSON.stringify(value));

  const expectedContents = deck.sections.map((s) => ({ label: s.label, href: `#${s.id}` }));
  const contentsLength = Math.max(expectedContents.length, observed.contents.length);
  for (let i = 0; i < contentsLength; i++) {
    const want = expectedContents[i];
    const seen = observed.contents[i];
    if (want === undefined || seen === undefined || want.label !== seen.label || want.href !== seen.href) {
      mismatch(
        `the section list differs at entry ${i + 1}`,
        seen === undefined ? null : `${seen.label} ${seen.href}`,
        want === undefined ? null : `${want.label} ${want.href}`,
      );
      break;
    }
  }

  const sections = joinParts(observed.sections, deck);
  const sectionCount = Math.max(deck.sections.length, sections.length);
  for (let s = 0; s < sectionCount; s++) {
    const want = deck.sections[s];
    const seen = sections[s];
    if (want === undefined || seen === undefined) {
      mismatch(
        `section ${s + 1} is ${want === undefined ? "on the page but not in the deck" : "in the deck but not on the page"}`,
        seen === undefined ? null : seen.id,
        want === undefined ? null : want.id,
      );
      continue;
    }
    if (want.id !== seen.id) {
      mismatch(`section ${s + 1} is out of order or has the wrong address`, seen.id, want.id);
      continue;
    }
    const expected = expectedSectionContent(want);
    const length = Math.max(expected.length, seen.content.length);
    for (let i = 0; i < length; i++) {
      if (expected[i] !== seen.content[i]) {
        mismatch(`section "${want.id}" differs at field ${i + 1}`, show(seen.content[i]), show(expected[i]));
        break;
      }
    }
  }

  if (errors.length > 0) return { ok: false, errors: errors as [VerificationError, ...VerificationError[]] };
  return { ok: true, value: null };
}
