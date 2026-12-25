// Composition — the investor introduction's deck region (contract's `renderPitchDeck`, `X14`).
//
// The slides are the presentation package's `renderSlides(compose(deck))`; this file puts them inside
// this site's deck element, with the section list above and the closing line below. The build and the
// page's script import this one function, so the two cannot disagree (`V18`).
//
// The words that are this file's own are the five status words, the part indicator, the section list's
// name and the closing line's (`X14`). Every other string comes from the deck.

import { compose, renderSlides } from "subzerodev-platform-ui-presentation";

import type { PitchDeck } from "../content";

export type DeckShown = {
  readonly sha256: string;
  readonly state: "baseline" | "live" | "saved-copy";
};

export type DeckClasses = {
  readonly deck: string;
  readonly meta: string;
  readonly link: string;
  readonly heading: string;
};

export function renderPitchDeck(deck: PitchDeck, shown: DeckShown, classes: DeckClasses): string {
  const escape = (value: string): string =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");

  const version = shown.sha256.slice(0, 12);
  const slides = renderSlides(compose(deck), {
    version,
    words: {
      status: {
        available: "Available",
        preview: "Preview",
        "in-development": "In development",
        proposed: "Proposed",
        concept: "Concept",
      },
      part: "{part} of {parts}",
    },
    classes: { link: classes.link, heading: classes.heading },
  });
  const contents = deck.sections
    .map((section) => `<li><a class="${escape(classes.link)}" href="#${escape(section.id)}">${escape(section.label)}</a></li>`)
    .join("");
  const saved = shown.state === "saved-copy" ? " · saved copy" : "";

  return [
    `<div class="${escape(classes.deck)}" data-deck data-state="${escape(shown.state)}">`,
    `<nav aria-label="Sections"><ol>${contents}</ol></nav>`,
    slides,
    `<p class="${escape(classes.meta)}">Reviewed ${escape(deck.reviewedOn)} · version ${escape(version)}${saved}</p>`,
    `</div>`,
  ].join("");
}
