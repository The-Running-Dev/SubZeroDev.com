// Presentation — the fifteen layout primitives (contract's `primitives`).
//
// Every selector in a primitive's `rules` is rooted at that primitive's own
// `className` (P6/S4.4): a selector that could match without the class
// belongs in the token block, not here, because `stylesheetFor` emits a
// primitive's rules only when its class is present in the body.
//
// `meta` is the one primitive whose rules reference `--font-mono` (P7) — the
// monospace scale is reserved for the labels the token table names: year,
// stage, ProjectId and escapedFrom edges, never prose.
//
// `row` and `bar` are the two horizontal primitives and are not variants of
// one another: `row` divides a width into equal columns, `bar` leaves its
// children at content width and puts the free space between them. `row` is
// the only primitive that sizes an unnamed child; `grid` also reaches one to
// prevent a card from breaking across columns.

import type { ClassName, PrimitiveSet } from "./types";

const className = (value: string): ClassName => value as ClassName;

export const primitives: PrimitiveSet = {
  page: {
    className: className("page"),
    // The inline padding is the masthead package's SubZeroDev gutter, which
    // the Journal uses as its page gutter too; the masthead's own inset is
    // "0" (X12), so this padding is what places it. Nothing above the
    // masthead: its own top padding is the only space there, as on the
    // Journal (S26.4).
    //
    // The margin reset is one class of specificity, not a class and a type:
    // the masthead's meta line and slogan are paragraphs under .page, and the
    // package's one-class rules for them come later in the stylesheet, so at
    // equal weight theirs win (S26.7). The outer stack's gap, with the
    // masthead's own bottom padding and the package's page-heading margin,
    // puts the section heading as far below the masthead's rule as the
    // Journal puts its page heading (S26.6).
    rules: `.page {
  min-height: 100vh;
  margin: 0;
  padding: 0 1.618rem clamp(3rem, 6vw, 5rem);
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  font-family: var(--font-sans);
  font-size: var(--step-0);
  line-height: 1.65;
}

.page > .stack {
  gap: 0.7rem;
}

.page :where(h1),
.page :where(h2),
.page :where(h3),
.page :where(h4),
.page :where(p) {
  margin: 0;
}

.page h1 {
  max-width: 16ch;
  font-size: clamp(1.9rem, 3.6vw, 2.75rem);
  line-height: 1.05;
  letter-spacing: -0.03em;
  font-weight: 800;
}

.page h2 {
  max-width: 56ch;
  font-weight: 800;
  font-size: 1.1rem;
  letter-spacing: -0.025em;
}

.page h3 {
  font-size: 1.1rem;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.page h4 {
  font-size: 1.1rem;
  line-height: 1.45;
}

.page section {
  max-width: 920px;
}

.page section > p,
.page article > p {
  max-width: 68ch;
}

.page footer {
  padding: 0.7rem 0;
}

.page footer > div {
  flex-wrap: wrap;
}

.page footer p {
  font-size: 1rem;
  line-height: 1.65;
}

.page footer nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--mh-space-gap);
  font-size: var(--mh-size-small);
}

.page footer .link + .link {
  margin-left: 0;
}

.page footer .link[aria-current="page"] {
  font-weight: 700;
  text-decoration: none;
}

`,
  },
  stack: {
    className: className("stack"),
    rules: `.stack {
  display: flex;
  flex-direction: column;
  gap: clamp(0.55rem, 1.1vw, var(--space-0));
}

.stack[hidden] {
  display: none;
}

.stack > .stack {
  margin-top: clamp(0.5rem, 1vw, 0.9rem);
}`,
  },
  entry: {
    className: className("entry"),
    rules: `.entry {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  padding: 0 0 clamp(0.75rem, 1.5vw, 1.1rem);
}

.entry[hidden] {
  display: none;
}

.entry + .entry {
  padding-top: clamp(0.75rem, 1.5vw, 1.1rem);
  border-top: 1px solid var(--rule);
}

.entry > p:not(.meta) {
  color: var(--fg-muted);
}

.entry > h3 {
  overflow-wrap: anywhere;
  font-size: 1.1rem;
  line-height: 1.45;
  letter-spacing: normal;
}

.entry .stack {
  margin-top: clamp(0.5rem, 1vw, 0.8rem);
  padding-left: clamp(0.6rem, 1.6vw, 1.1rem);
  border-left: 1px solid var(--rule);
}`,
  },
  meta: {
    className: className("meta"),
    rules: `.meta {
  font-family: var(--font-mono);
  font-size: var(--step--1);
  color: var(--fg-muted);
  letter-spacing: 0.1em;
  line-height: 1.4;
  text-transform: uppercase;
}`,
  },
  rule: {
    className: className("rule"),
    rules: `.rule {
  width: 100%;
  border: none;
  border-top: 1px solid var(--rule);
  margin: 0;
}`,
  },
  link: {
    className: className("link"),
    // The `text-decoration` is what P2(b) requires: `--link` against `--fg`
    // is below 3:1, so a link must not rely on hue alone to read as a link.
    rules: `.link {
  color: var(--link);
  text-decoration: underline;
  text-decoration-thickness: 0.08em;
  text-underline-offset: 0.2em;
  transition: color 120ms ease;
}

.link:hover,
.link:focus-visible {
  color: var(--fg);
}`,
  },
  "link-current": {
    className: className("link-current"),
    rules: `.link-current { color: var(--fg); }`,
  },
  row: {
    className: className("row"),
    rules: `.row {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: clamp(1.1rem, 2.4vw, var(--space-2));
}

.row > * {
  flex: 1 1 0;
  min-width: 0;
}

@media (max-width: 720px) {
  .row {
    flex-direction: column;
  }
}`,
  },
  bar: {
    className: className("bar"),
    // Children keep their content width — that is the flex default, and it is
    // the whole of what separates this from `row`. The gap is a floor while
    // unwrapped, since `space-between` supplies the actual separation.
    rules: `.bar .link + .link {
  margin-left: 0.9rem;
}

.bar {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: baseline;
  gap: clamp(0.5rem, 1.5vw, var(--space-0));
}

@media (max-width: 720px) {
  .bar {
    flex-direction: column;
    align-items: flex-start;
  }
}`,
  },
  grid: {
    className: className("grid"),
    // `columns` rather than CSS Grid: a card's height is its own content, and
    // a grid track would force every row to its tallest cell. `break-inside`
    // is what keeps a card from splitting across the column break — the same
    // "reaches a child it does not name" shape `row` already has.
    rules: `.grid {
  columns: 3 300px;
  column-gap: clamp(1.1rem, 2.4vw, var(--space-2));
}

.grid > * {
  break-inside: avoid;
  margin-bottom: clamp(1.1rem, 2.4vw, var(--space-2));
}

@media (max-width: 720px) {
  .grid {
    columns: 1;
  }
}`,
  },
  view: {
    className: className("view"),
    // The tab switch. The prototype (`SubZeroDev Landing.dc.html`) puts each
    // of the four sections behind its own `sc-if` and shows exactly one at a
    // time; these rules are that, in CSS, so the switch holds with the
    // enhancement script absent or broken. It is its own primitive rather
    // than part of `page` for the reason `stylesheetFor` exists: these
    // selectors name the apex's four anchors, and the miss route carries
    // `.page` without them — emitting them there would leave a selector with
    // no user, which `assertStyleAgreement` rejects (S4.11).
    //
    // Each id is repeated on the `:target` rule rather than written as a bare
    // `.view:target`, so the selected rule carries an id and outweighs the
    // hiding rule. The nav rules reach a link rather than a section, and
    // still name `.view` in the `:has()` — P6/S4.4 is satisfied by the
    // selector containing the class, not by where in it the class sits.
    // Active is `--fg` against the other three at `--link`: the prototype's
    // `tab.active`/`tab.inactive` pair.
    //
    // `margin-top` is zeroed on `.stack > .view`, not bare `.view`: `.stack`'s
    // own `.stack > .stack` rule has two class selectors, so a one-class
    // `.view` rule loses to it regardless of source order and the section
    // still opens with the doubled gap 56470b3 meant to remove.
    rules: `.view {
  display: none;
}

.stack > .view {
  margin-top: 0;
}

#effortless-action.view:target,
#echo-system.view:target,
#contamination.view:target,
#contamination.view:has([data-contamination-panel]:target),
#testimonials.view:target {
  display: flex;
}

.page:not(:has(.view:target)):not(:has([data-contamination-panel]:target)) #effortless-action.view {
  display: flex;
}

.page:not(:has(.view:target)):not(:has([data-contamination-panel]:target)) nav [href="#effortless-action"],
.page:has(#effortless-action.view:target) nav [href="#effortless-action"],
.page:has(#echo-system.view:target) nav [href="#echo-system"],
.page:has(#contamination.view:target) nav [href="#contamination"],
.page:has(#contamination.view [data-contamination-panel]:target) nav [href="#contamination"],
.page:has(#testimonials.view:target) nav [href="#testimonials"] {
  color: var(--fg);
  font-weight: 700;
}

.view [data-ecosystem-stage] > h2 {
  max-width: none;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.view [data-ecosystem-toolbar] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.45rem 1rem;
}

.view [data-ecosystem-toolbar] > input {
  box-sizing: border-box;
  flex: 1 1 16rem;
  min-width: 0;
  min-height: 2.25rem;
  border: 1px solid var(--rule);
  border-radius: 0.35rem;
  padding: 0.3rem 0.7rem;
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-size: var(--step--1);
}

@media (pointer: coarse) {
  .view [data-ecosystem-toolbar] > input {
    min-height: 2.75rem;
  }
}

.view [data-ecosystem-toolbar] > [data-ecosystem-count] {
  font-size: var(--step--1);
  color: var(--fg-muted);
}

.view [data-ecosystem-grid] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(0.55rem, 1.5vw, 0.9rem);
}

.view [data-ecosystem-grid] > .entry {
  min-width: 0;
  border: 1px solid var(--rule);
  border-radius: 0.4rem;
  padding: 0.65rem 0.85rem;
}

.view [data-ecosystem-grid] > .entry:focus-within,
.view [data-ecosystem-grid] > .entry[role="button"]:hover {
  border-color: var(--link);
}

.view[data-ecosystem-enhanced] [data-ecosystem-grid] .meta {
  display: none;
}

.view[data-ecosystem-enhanced] [data-ecosystem-grid] > .entry > p:not(.meta) {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

@media (min-width: 700px) {
  .view [data-ecosystem-grid] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1080px) {
  .view [data-ecosystem-grid] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.view [data-testimonials-grid] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: clamp(0.55rem, 1.5vw, 1rem);
}

@media (min-width: 700px) {
  .view [data-testimonials-grid] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1050px) {
  .view [data-testimonials-grid] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

.view [data-testimonials-grid] > .card {
  margin: 0;
  justify-content: space-between;
}

.view [data-testimonials-grid] > .card[hidden] {
  display: none;
}

.view [data-contamination-intro] {
  display: grid;
  gap: 0.3rem;
  max-width: 78ch;
}

.view [data-contamination-intro] strong {
  font-size: var(--step-0);
}

.view [data-contamination-stories] {
  margin-block: 0.55rem 0.15rem;
  display: grid;
  gap: 0.45rem;
}

.view [data-contamination-stories] > details {
  min-width: 0;
  border: 1px solid var(--rule);
  border-radius: 0.45rem;
}

.view [data-contamination-stories] summary {
  cursor: pointer;
  padding: 0.8rem 1rem;
  font-weight: 700;
  line-height: 1.4;
}

.view [data-contamination-stories] summary::marker {
  color: var(--link);
}

.view [data-contamination-panel] {
  padding: clamp(0.9rem, 2vw, 1.5rem);
  border-top: 1px solid var(--rule);
  scroll-margin-block: 1rem;
}

.view [data-contamination-panel] > h2 {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  max-width: 36ch;
  font-size: 1.1rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
  text-wrap: balance;
}

.view [data-contamination-columns],
.view [data-contamination-copy] {
  display: grid;
  gap: clamp(0.65rem, 1.25vw, 1rem);
  align-content: start;
  min-width: 0;
  overflow-wrap: anywhere;
}

.view [data-contamination-map] {
  display: grid;
  align-content: start;
  gap: 0.42rem;
  list-style: none;
  margin: 0;
  padding: 0;
}

.view [data-contamination-map] li {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 0.15rem;
  padding: 0.6rem 0.8rem;
  border-inline-start: 2px solid var(--link);
  background: color-mix(in srgb, var(--fg) 4%, var(--bg));
  font-size: var(--step--1);
  line-height: 1.38;
  overflow-wrap: anywhere;
}

.view [data-contamination-verb] {
  color: var(--fg-muted);
}

.view [data-contamination-verb] > span {
  color: var(--link);
}

.view [data-contamination-sources] {
  display: flex;
  gap: 0.3rem 1.15rem;
  flex-wrap: wrap;
  font-size: var(--step--1);
}

.view [data-contamination-atlas] {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.2rem 1rem;
  padding: 0.5rem 0;
}

.view [data-contamination-atlas] > p {
  color: var(--fg-muted);
  font-size: var(--step--1);
}

.view [data-contamination-enhanced] > details:not([open]),
.view [data-contamination-enhanced] > details > summary {
  display: none;
}

.view [data-contamination-enhanced] [data-contamination-panel] {
  border-top: 0;
}

.view [data-contamination-enhanced] [data-contamination-panel] > h2 {
  position: static;
  inline-size: auto;
  block-size: auto;
  overflow: visible;
  clip-path: none;
  white-space: normal;
  margin-bottom: 0.9rem;
}

@media (min-width: 760px) {
  .view [data-contamination-map] li {
    grid-template-columns: 1fr 0.85fr 1.15fr;
    align-items: center;
    column-gap: 0.7rem;
  }
}

@media (min-width: 1080px) {
  .view [data-contamination-columns] {
    grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
    gap: clamp(1rem, 3vw, 2.5rem);
  }
}`,
  },
  card: {
    className: className("card"),
    rules: `.card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  border: 1px solid var(--rule);
  border-radius: 0.4rem;
  padding: clamp(1rem, 2vw, 1.5rem);
}

.card:hover {
  border-color: var(--fg-muted);
}

@media (prefers-reduced-motion: no-preference) {
  .card {
    transition: border-color 140ms ease, transform 140ms ease;
  }

  .card:hover {
    transform: translateY(-2px);
  }
}

.card blockquote {
  margin: 0;
}

.card figcaption {
  margin: 0;
}`,
  },
  "visually-hidden": {
    className: className("visually-hidden"),
    // In the accessibility tree, out of the painted page (S26.1): the apex's
    // h1 repeats the slogan the masthead already paints. Clipped rather than
    // `display: none` or `visibility: hidden`, both of which would take it
    // out of the tree too.
    rules: `.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  clip-path: inset(50%);
  white-space: nowrap;
  border: 0;
}`,
  },
  deck: {
    className: className("deck"),
    // The investor introduction's one region (S30, S32, S33, P8). The slides and the stage are styled
    // by the presentation package (`deck.ts`); these rules are only for what this site puts around
    // them: the section list and the closing line, which the stage hides, and a slide taking the deck's
    // width rather than the reading measure the page gives a section.
    rules: `.deck nav ol {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem 1.1rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--step--1);
  line-height: 1.4;
}

.deck nav li + li {
  margin-top: 0;
}

.deck > section,
.deck > section > p {
  max-width: none;
}

.deck > p:last-child {
  max-width: 68ch;
}

.deck[data-mode="present"] > nav,
.deck[data-mode="present"] > p {
  display: none;
}`,
  },
  "section-tabs": {
    className: className("section-tabs"),
    // The one selector of a section's subdivisions (N12): filter buttons on The Echo System and In
    // the Wild, fragment links on Contamination, route links on Consulting. Columns are equal and as
    // many as fit; 8.9em holds the longest one-word label, so two fit a 390px screen at the default
    // text size and one at the largest.
    rules: `.section-tabs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.9em), 1fr));
  gap: 0.4rem;
  font-size: var(--step--1);
}

.section-tabs[hidden] {
  display: none;
}

.section-tabs > a,
.section-tabs > button {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 0;
  min-height: 2.25rem;
  margin: 0;
  border: 1px solid var(--rule);
  border-radius: 0.35rem;
  padding: 0.3rem 0.4rem;
  background: transparent;
  color: var(--fg);
  cursor: pointer;
  font-family: var(--font-sans);
  font-size: inherit;
  font-weight: 700;
  line-height: 1.25;
  text-align: center;
  text-decoration: none;
  overflow-wrap: break-word;
}

.section-tabs > a:hover,
.section-tabs > button:hover {
  border-color: var(--link);
}

.section-tabs > a:focus-visible,
.section-tabs > button:focus-visible {
  outline: 2px solid var(--fg);
  outline-offset: 2px;
}

.section-tabs > a[aria-current],
.section-tabs > button[aria-pressed="true"] {
  border-color: var(--link);
  background: color-mix(in srgb, var(--link) 12%, var(--bg));
  color: var(--link);
}

@media (pointer: coarse) {
  .section-tabs > a,
  .section-tabs > button {
    min-height: 2.75rem;
  }
}`,
  },
};
