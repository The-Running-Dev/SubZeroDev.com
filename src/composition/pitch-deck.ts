// Composition — the investor introduction's deck region (contract's `renderPitchDeck`, `X14`).
//
// `renderPitchDeck` is under `C20`'s rule: it refers to nothing outside its own body but standard
// globals, so the page can carry it as source text (from `S31`) and the build and the page cannot
// disagree. That is why the class names reach it as an argument, and why it carries its own escaping
// rather than calling `escapeHtml`: a second escaping implementation, accepted because the alternative
// is a second renderer. A test holds the two equal over the five characters `X5` names.
//
// The words that are this file's own are the five status words, the section list's name and the closing
// line's, and nothing else (`X14`). Every other string comes from the deck. The document's fields are
// written in the order the types declare them, each in an element of its own, because
// `assertDeckContent` reads the page back in that order.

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

  // The value with its hyphens as spaces and its first letter capital.
  const statusWord = (status: string): string => {
    const spaced = status.replaceAll("-", " ");
    return spaced.charAt(0).toUpperCase() + spaced.slice(1);
  };
  const statusHtml = (status: string | undefined): string =>
    status === undefined
      ? ""
      : `<span data-status="${escape(status)}">${escape(statusWord(status))}</span>`;

  const paragraphs = (texts: readonly string[] | undefined, part: string): string =>
    (texts ?? []).map((text) => `<p data-part="${part}">${escape(text)}</p>`).join("");
  const bullets = (texts: readonly string[] | undefined): string =>
    texts === undefined || texts.length === 0
      ? ""
      : `<ul data-part="points">${texts.map((text) => `<li>${escape(text)}</li>`).join("")}</ul>`;

  const linkHtml = (link: { readonly label: string; readonly href: string }): string => {
    const outbound = link.href.startsWith("#") ? "" : ` rel="noreferrer"`;
    return `<a class="${escape(classes.link)}" href="${escape(link.href)}"${outbound}>${escape(link.label)}</a>`;
  };
  const links = (list: readonly { readonly label: string; readonly href: string }[] | undefined): string =>
    list === undefined || list.length === 0
      ? ""
      : `<ul data-part="links">${list.map((link) => `<li>${linkHtml(link)}</li>`).join("")}</ul>`;

  // TEMPORARY (decision log, 2026-12-22): until Data publishes `visual`, the drawings for the deck as
  // approved are named here by section id. A section's own `visual` always wins, and so does nothing here
  // for an id the map does not know. Remove this table when Data carries the field.
  const temporaryVisual: Readonly<Record<string, string>> = {
    "introduction": "hero",
    "opportunity": "paths",
    "founder": "credentials",
    "commercial-track-record": "proof",
    "consultancy": "groups",
    "product-studio": "families",
    "shared-technology": "layers",
    "godcomplex": "workflow",
    "interactive-experiences": "channels",
    "ai-assisted-creation": "workflow",
    "games": "showcase",
    "desktop-and-developer-tools": "grid",
    "emerging-opportunities": "concepts",
    "commercial-pathways": "lanes",
    "invitation": "invitation",
  };

  // The drawing a section without a `visual` gets: a flow when it has steps, else one per layout, so a
  // deck that names none still reads as a deck. A live document may name a visual the baseline did not.
  const defaultVisual: Record<string, string> = {
    title: "hero",
    statement: "credentials",
    cards: "grid",
    columns: "groups",
    close: "invitation",
  };

  const sectionHtml = (section: PitchDeck["sections"][number], index: number): string => {
    const level = index === 0 ? 1 : 2;
    const itemLevel = level + 1;
    const steps =
      section.steps === undefined || section.steps.length === 0
        ? ""
        : `<ol data-part="steps">${section.steps
            .map((step) => `<li><span>${escape(step.label)}</span>${statusHtml(step.status)}</li>`)
            .join("")}</ol>`;
    const items =
      section.items === undefined || section.items.length === 0
        ? ""
        : `<ul data-part="items">${section.items
            .map((item) =>
              [
                `<li>`,
                `<h${itemLevel}>${escape(item.title)}</h${itemLevel}>`,
                statusHtml(item.status),
                item.text === undefined ? "" : `<p>${escape(item.text)}</p>`,
                bullets(item.points),
                links(item.links),
                `</li>`,
              ].join(""),
            )
            .join("")}</ul>`;
    return [
      `<section id="${escape(section.id)}" data-layout="${escape(section.layout)}" data-visual="${escape(section.visual ?? temporaryVisual[section.id] ?? (section.steps !== undefined ? "workflow" : (defaultVisual[section.layout] ?? "grid")))}" data-n="${String(index + 1).padStart(2, "0")}">`,
      `<h${level} class="${escape(classes.heading)}">${escape(section.heading)}</h${level}>`,
      paragraphs(section.lead, "lead"),
      bullets(section.points),
      steps,
      items,
      paragraphs(section.closing, "closing"),
      links(section.links),
      `</section>`,
    ].join("");
  };

  const contents = deck.sections
    .map((section) => `<li><a class="${escape(classes.link)}" href="#${escape(section.id)}">${escape(section.label)}</a></li>`)
    .join("");
  const saved = shown.state === "saved-copy" ? " · saved copy" : "";

  return [
    `<div class="${escape(classes.deck)}" data-state="${escape(shown.state)}">`,
    `<nav aria-label="Sections"><ol>${contents}</ol></nav>`,
    deck.sections.map(sectionHtml).join(""),
    `<p class="${escape(classes.meta)}">Reviewed ${escape(deck.reviewedOn)} · version ${escape(shown.sha256.slice(0, 12))}${saved}</p>`,
    `</div>`,
  ].join("");
}
