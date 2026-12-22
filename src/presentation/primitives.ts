// Presentation — the fourteen layout primitives (contract's `primitives`).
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
  letter-spacing: -0.025em;
}

.page h3 {
  font-size: clamp(1.15rem, 2vw, 1.5rem);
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

.entry > h3,
.entry > h4 {
  overflow-wrap: anywhere;
}

.entry > h3 {
  font-size: clamp(1.05rem, 1.6vw, 1.1rem);
  line-height: 1.25;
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

.view [data-ecosystem-toolbar] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1rem;
}

.view [data-ecosystem-pages]:not([hidden]) {
  display: flex;
  gap: 0.4rem;
}

.view [data-ecosystem-pages] button {
  border: 1px solid var(--rule);
  border-radius: 0.4rem;
  padding: 0.35rem 0.65rem;
  color: var(--fg);
  background: transparent;
  font: inherit;
  font-size: var(--step--1);
  cursor: pointer;
}

.view [data-ecosystem-pages] button[aria-disabled="true"] {
  color: var(--fg-muted);
  cursor: default;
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

.view [data-contamination-intro] {
  display: grid;
  gap: 0.3rem;
  max-width: 78ch;
}

.view [data-contamination-intro] strong {
  font-size: var(--step-1);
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

.view [data-contamination-choices] {
  display: none;
}

.view [data-contamination-panel] {
  padding: clamp(0.9rem, 2vw, 1.5rem);
  border-top: 1px solid var(--rule);
  scroll-margin-block: 1rem;
}

.view [data-contamination-panel] > h3 {
  position: absolute;
  inline-size: 1px;
  block-size: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
  max-width: 36ch;
  font-size: clamp(1.25rem, 2.4vw, 2rem);
  text-wrap: balance;
}

.view [data-contamination-columns],
.view [data-contamination-copy] {
  display: grid;
  gap: clamp(0.65rem, 1.25vw, 1rem);
  align-content: start;
  min-width: 0;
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

@media (min-width: 760px) {
  .view [data-contamination-enhanced] > details:not([open]),
  .view [data-contamination-enhanced] > details > summary {
    display: none;
  }

  .view [data-contamination-enhanced] [data-contamination-choices]:not([hidden]) {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 0.45rem;
  }

  .view [data-contamination-enhanced] [data-contamination-panel] {
    border-top: 0;
  }

  .view [data-contamination-enhanced] [data-contamination-panel] > h3 {
    position: static;
    inline-size: auto;
    block-size: auto;
    overflow: visible;
    clip-path: none;
    white-space: normal;
    margin-bottom: 0.9rem;
  }

  .view [data-contamination-choices] > a {
    border: 1px solid var(--rule);
    border-radius: 0.4rem;
    padding: 0.65rem 0.8rem;
    text-decoration: none;
    text-align: center;
    align-content: center;
    font-weight: 700;
    line-height: 1.3;
    color: var(--fg);
  }

  .view [data-contamination-choices] > a:hover {
    border-color: var(--link);
  }

  .view [data-contamination-choices] > a[aria-current] {
    border-color: var(--link);
    background: color-mix(in srgb, var(--link) 12%, var(--bg));
    color: var(--link);
  }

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
    // The investor introduction's one region (S30, S32, P8). Every selector begins at `.deck` and adds
    // no further class: the markup is told apart by attribute, so a live document that uses a layout, a
    // visual or a status the baseline does not is styled by the stylesheet already on the page (X4).
    //
    // Three layers, each only adding to the one before. Reading: the document, which is also what a
    // reader without scripting gets. Presenting: one section on a stage, set by `data-mode`. Composed:
    // the section drawn as its `data-visual`, which only applies while the stage is not showing the
    // section's detail (`data-detail`), so the detail view is the reading layer on the stage.
    //
    // A status is told apart by its word; the border style repeats it and carries no meaning of its
    // own. Nothing animates. Long words and addresses wrap rather than scroll the page.
    //
    // The last rules (S32) were checked against a face as wide as Verdana, which the stage is sized for:
    // the drawings whose cards carry a paragraph or a row of chips are set a little tighter, so the lead
    // above and the closing below keep their own lines. A product's name breaks after its dot (the
    // renderer adds the opportunity) and inside a word only when nothing else is left. A dashed card
    // is told by the item's status, not its place in the list.
    // Where the stage is not the widescreen one, a slide scrolls inside its box. A column that centres its
    // content, or a list allowed to shrink below its content, pushes the first lines above the scroll
    // origin, where nothing brings them back. So there the content starts at the top, and the first and
    // last boxes carry auto margins, which centre a short slide and become nothing on a tall one.
    rules: `.deck {
  display: flex;
  flex-direction: column;
  gap: clamp(2rem, 5vw, 3.5rem);
  min-width: 0;
  overflow-wrap: anywhere;
}

.deck nav ol {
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

.deck > section {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: clamp(0.8rem, 1.8vw, 1.3rem);
  min-width: 0;
  max-width: none;
  padding: clamp(1.25rem, 4vw, 3rem);
  border: 1px solid var(--rule);
  border-left: 4px solid var(--link);
  border-radius: 0.6rem;
  scroll-margin-top: 1rem;
}

.deck > section::before {
  content: attr(data-n);
  content: attr(data-n) / "";
  color: var(--link);
  font-size: var(--step--1);
  font-weight: 700;
  letter-spacing: 0.18em;
}

.deck > section[data-layout="title"],
.deck > section[data-layout="close"] {
  justify-content: center;
  min-height: min(70vh, 34rem);
  border-left-width: 8px;
}

.deck > section[data-layout="title"] h1,
.deck > section[data-layout="close"] h2 {
  font-size: clamp(2rem, 6vw, 3.6rem);
  line-height: 1.08;
  letter-spacing: -0.02em;
}

.deck > section:not([data-layout="title"]):not([data-layout="close"]) h2 {
  font-size: clamp(1.45rem, 3.4vw, 2.3rem);
  line-height: 1.15;
  letter-spacing: -0.015em;
}

.deck h1 {
  max-width: none;
}

.deck h2 {
  max-width: none;
}

.deck > section > p {
  max-width: 68ch;
}

.deck h2:not([class]),
.deck h3:not([class]) {
  font-size: clamp(1.05rem, 1.6vw, 1.15rem);
  line-height: 1.3;
  letter-spacing: -0.01em;
  font-weight: 700;
}

.deck ul,
.deck ol {
  margin: 0;
  padding-left: 1.25rem;
}

.deck li + li {
  margin-top: 0.3rem;
}

.deck [data-part="steps"] {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.75rem;
  padding: 0;
  list-style: none;
  counter-reset: step;
}

.deck [data-part="steps"] > li {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.15rem 0.5rem;
  margin: 0;
  padding: 0.6rem 1.4rem 0.6rem 0.9rem;
  border: 2px solid var(--link);
  border-radius: 0.4rem;
  font-weight: 700;
  counter-increment: step;
}

.deck [data-part="steps"] > li::before {
  content: counter(step) ".";
  color: var(--fg-muted);
  font-size: var(--step--1);
}

.deck [data-part="steps"] > li:not(:last-child)::after {
  content: "\\2192";
  content: "\\2192" / "";
  position: relative;
  left: 0.9rem;
  margin-left: -0.5rem;
  color: var(--link);
  font-weight: 700;
}

.deck [data-part="items"] {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: clamp(0.8rem, 1.8vw, 1.25rem);
  margin: 0;
  padding: 0;
  list-style: none;
}

.deck [data-part="items"] > li {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  min-width: 0;
  margin: 0;
  padding: clamp(0.9rem, 1.8vw, 1.25rem);
  border: 1px solid var(--rule);
  border-radius: 0.4rem;
}

.deck > section[data-layout="statement"] > p:first-of-type,
.deck > section[data-layout="close"] > p:first-of-type {
  font-size: clamp(1.15rem, 2vw, 1.4rem);
  line-height: 1.45;
}

.deck > section[data-layout="title"] > p:first-of-type {
  font-size: clamp(1.1rem, 1.9vw, 1.3rem);
  line-height: 1.5;
}

.deck > section[data-layout="title"] [data-part="items"] > li,
.deck > section[data-layout="statement"] [data-part="items"] > li {
  border-style: none;
  border-top: 1px solid var(--rule);
  border-radius: 0;
  padding-inline: 0;
}

.deck > section[data-layout="cards"] [data-part="items"] {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
}

.deck > section[data-layout="columns"] [data-part="items"] {
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
}

.deck > section[data-layout="columns"] [data-part="items"] > li {
  border-style: none;
  border-left: 1px solid var(--rule);
  border-radius: 0;
}

.deck > section[data-layout="close"] [data-part="items"] > li {
  border-color: var(--fg-muted);
}

.deck [data-part="items"] p {
  margin: 0;
}

.deck [data-part="items"] ul {
  color: var(--fg-muted);
}

.deck [data-part="links"] {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.2rem;
  padding: 0;
  list-style: none;
}

.deck [data-part="links"] > li {
  margin: 0;
}

.deck [data-status] {
  display: inline-block;
  align-self: flex-start;
  padding: 0.05rem 0.5rem;
  border: 1px solid var(--fg-muted);
  border-radius: 999px;
  color: var(--fg);
  font-size: var(--step--1);
  line-height: 1.5;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
}

.deck [data-status="available"] {
  border-style: solid;
  border-width: 2px;
}

.deck [data-status="preview"] {
  border-style: solid;
}

.deck [data-status="in-development"] {
  border-style: dashed;
}

.deck [data-status="proposed"] {
  border-style: dotted;
  border-width: 2px;
}

.deck [data-status="concept"] {
  border-style: dotted;
  color: var(--fg-muted);
}

.deck > p:last-child {
  max-width: 68ch;
}

.deck [data-part="controls"] {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.deck [data-part="controls"] button {
  font: inherit;
  color: var(--fg);
  background: transparent;
  border: 1px solid var(--link);
  border-radius: 0.4rem;
  padding: 0.4rem 0.9rem;
  cursor: pointer;
}

.deck [data-part="controls"] button:hover {
  background: var(--rule);
}

.deck [data-part="controls"] button:disabled {
  border-color: var(--rule);
  color: var(--fg-muted);
  cursor: default;
}

.deck [data-part="controls"] [data-position] {
  color: var(--fg-muted);
  font-size: var(--step--1);
}

.deck [data-part="progress"] {
  display: flex;
  flex: 1 1 8rem;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.deck [data-part="progress"] > li {
  display: flex;
  margin: 0;
}

.deck [data-part="controls"] [data-part="progress"] button,
.deck[data-mode="present"] [data-part="controls"] [data-part="progress"] button {
  width: 1.1rem;
  height: 1.1rem;
  min-width: 0;
  padding: 0;
  border: 1px solid var(--fg-muted);
  border-radius: 999px;
  background: transparent;
}

.deck [data-part="controls"] [data-part="progress"] button[aria-current="step"] {
  border-color: var(--link);
  background: var(--link);
}

.deck [data-part="status"] {
  flex-basis: 100%;
  max-width: none;
  margin: 0;
  color: var(--fg-muted);
  font-size: var(--step--1);
}

.deck[data-mode="present"] {
  position: fixed;
  inset: 0;
  z-index: 10;
  gap: 0;
  padding: 0;
  overflow: hidden;
  background: color-mix(in srgb, var(--fg) 9%, var(--bg));
}

.deck[data-mode="present"] > nav,
.deck[data-mode="present"] > p {
  display: none;
}

.deck[data-mode="present"] > section:not([data-current]),
.deck[data-mode="present"]:not([data-detail]) > section[data-visual]:not([data-current]),
.deck[data-mode="present"][data-fit]:not([data-detail]) > section[data-visual]:not([data-current]) {
  display: none;
}

.deck[data-mode="present"] > section[data-current] {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  border-radius: 0;
  border-width: 0 0 0 6px;
  scroll-margin-top: 0;
  background: var(--bg);
}

.deck[data-mode="present"] [data-part="controls"] {
  flex: none;
  flex-wrap: nowrap;
  justify-content: space-between;
  gap: 0.4rem;
  padding: 0.5rem 0.75rem;
  border-top: 1px solid var(--rule);
  background: color-mix(in srgb, var(--fg) 9%, var(--bg));
}

.deck[data-mode="present"] [data-part="controls"] button {
  padding: 0.3rem 0.65rem;
  font-size: var(--step--1);
  white-space: nowrap;
}

.deck[data-mode="present"] [data-part="status"] {
  position: absolute;
  right: 0.75rem;
  bottom: 3.4rem;
  z-index: 11;
  flex-basis: auto;
  padding: 0.3rem 0.6rem;
  border: 1px solid var(--rule);
  border-radius: 0.4rem;
  background: var(--bg);
}

.deck[data-mode="present"] [data-part="status"]:empty {
  display: none;
}

.deck[data-mode="present"][data-fit] > section[data-current] {
  --u: min(1vw, calc((100dvh - 3.25rem) * 16 / 900));
  flex: none;
  align-self: center;
  margin: auto;
  width: min(100vw, calc((100dvh - 3.25rem) * 16 / 9));
  height: min(calc(100dvh - 3.25rem), calc(100vw * 9 / 16));
  border-width: 0 0 0 calc(var(--u) * 0.5);
}

.deck[data-mode="present"]:not([data-fit]) > section[data-current] {
  --u: 0.6rem;
}

.deck[data-mode="present"]:not([data-fit]) > section[data-current] {
  justify-content: flex-start;
  min-height: 0;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section[data-current] > :first-child {
  margin-top: auto;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section[data-current] > :last-child {
  margin-bottom: auto;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="items"],
.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="steps"],
.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="points"] {
  flex: none;
  min-height: auto;
  align-content: start;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) [data-part="items"] > li > p {
  margin: 0;
  font-size: calc(var(--u) * 1.4);
  line-height: 1.4;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) [data-part="items"] > li > ul {
  margin: 0;
  padding-left: calc(var(--u) * 2);
  font-size: calc(var(--u) * 1.4);
  line-height: 1.4;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > h1,
.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > h2 {
  font-size: calc(var(--u) * 3);
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section[data-layout="title"] > h1,
.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section[data-layout="close"] > h2 {
  font-size: calc(var(--u) * 3.8);
}

.deck[data-mode="present"]:not([data-fit]) [data-part="controls"] {
  flex-wrap: wrap;
  justify-content: center;
}

.deck[data-mode="present"]:not([data-fit]) [data-part="progress"] {
  order: -1;
  flex-basis: 100%;
  gap: 0.2rem;
}

.deck[data-mode="present"]:not([data-fit]) [data-part="controls"] [data-part="progress"] button {
  width: 0.7rem;
  height: 0.7rem;
}

.deck[data-mode="present"]:not([data-detail]) > section[data-current] {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: calc(var(--u) * 1.2);
  padding: calc(var(--u) * 3.2) calc(var(--u) * 3.6) calc(var(--u) * 2.4);
  font-size: calc(var(--u) * 1.4);
  line-height: 1.4;
}

.deck[data-mode="present"]:not([data-detail]) > section::before {
  position: absolute;
  top: calc(var(--u) * 1.6);
  left: calc(var(--u) * 3.6);
  font-size: calc(var(--u) * 1);
}

.deck[data-mode="present"]:not([data-detail]) > section::after {
  content: "SubZeroDev";
  content: "SubZeroDev" / "";
  position: absolute;
  top: calc(var(--u) * 1.6);
  right: calc(var(--u) * 3.6);
  color: var(--fg-muted);
  font-size: calc(var(--u) * 1);
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.deck[data-mode="present"]:not([data-detail]) > section h1,
.deck[data-mode="present"]:not([data-detail]) > section h2:not([class]) {
  font-size: calc(var(--u) * 1.5);
}

.deck[data-mode="present"]:not([data-detail]) > section > h1,
.deck[data-mode="present"]:not([data-detail]) > section > h2 {
  margin: calc(var(--u) * 0.8) 0 0;
  font-size: calc(var(--u) * 3);
  line-height: 1.1;
  letter-spacing: -0.02em;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) > section > h1,
.deck[data-mode="present"][data-fit]:not([data-detail]) > section > h2 {
  max-width: calc(var(--u) * 90);
}

.deck[data-mode="present"]:not([data-detail]) > section[data-layout="title"] > h1,
.deck[data-mode="present"]:not([data-detail]) > section[data-layout="close"] > h2 {
  font-size: calc(var(--u) * 5.4);
  line-height: 1.02;
}

.deck[data-mode="present"]:not([data-detail]) > section > p[data-part="lead"] {
  max-width: calc(var(--u) * 84);
  margin: 0;
  font-size: calc(var(--u) * 1.65);
  line-height: 1.4;
}

.deck[data-mode="present"]:not([data-detail]) > section > p[data-part="lead"] ~ p[data-part="lead"],
.deck[data-mode="present"]:not([data-detail]) > section > p[data-part="closing"]:not(:last-of-type) {
  display: none;
}

.deck[data-mode="present"]:not([data-detail]) > section > p[data-part="closing"]:last-of-type {
  flex: none;
  max-width: calc(var(--u) * 80);
  margin: 0;
  padding-top: calc(var(--u) * 0.9);
  border-top: 1px solid var(--rule);
  color: var(--fg-muted);
  font-size: calc(var(--u) * 1.4);
  line-height: 1.35;
}

.deck[data-mode="present"]:not([data-detail]) > section[data-visual="workflow"] > p[data-part="lead"] ~ p[data-part="lead"] {
  display: block;
  flex: none;
  max-width: calc(var(--u) * 80);
  margin: 0;
  color: var(--fg-muted);
  font-size: calc(var(--u) * 1.4);
  line-height: 1.35;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) > section [data-part="items"] p,
.deck[data-mode="present"][data-fit]:not([data-detail]) > section [data-part="items"] ul {
  display: none;
}

.deck[data-mode="present"]:not([data-detail]) > section > [data-part="items"],
.deck[data-mode="present"]:not([data-detail]) > section > [data-part="steps"],
.deck[data-mode="present"]:not([data-detail]) > section > [data-part="points"] {
  flex: 1 1 auto;
  min-height: 0;
  align-content: center;
  gap: calc(var(--u) * 1.2);
}

.deck[data-mode="present"]:not([data-detail]) > section > [data-part="links"] {
  gap: calc(var(--u) * 0.6) calc(var(--u) * 1.6);
  font-size: calc(var(--u) * 1.3);
}

.deck[data-mode="present"]:not([data-detail]) [data-part="items"] > li {
  flex-flow: row wrap;
  align-content: flex-start;
  align-items: center;
  gap: calc(var(--u) * 0.5) calc(var(--u) * 0.9);
  padding: calc(var(--u) * 1.8);
  border: 1px solid var(--rule);
  border-radius: calc(var(--u) * 0.6);
  background: color-mix(in srgb, var(--fg) 5%, var(--bg));
}

.deck[data-mode="present"]:not([data-detail]) [data-part="items"] > li > p,
.deck[data-mode="present"]:not([data-detail]) [data-part="items"] > li > ul,
.deck[data-mode="present"]:not([data-detail]) [data-part="items"] > li > [data-part="links"] {
  flex: 0 0 100%;
}

.deck[data-mode="present"]:not([data-detail]) [data-part="items"] > li > h2,
.deck[data-mode="present"]:not([data-detail]) [data-part="items"] > li > h3 {
  margin: 0;
  font-size: calc(var(--u) * 2.1);
  line-height: 1.15;
}

.deck[data-mode="present"]:not([data-detail]) h1,
.deck[data-mode="present"]:not([data-detail]) h2,
.deck[data-mode="present"]:not([data-detail]) h3 {
  overflow-wrap: break-word;
}

.deck[data-mode="present"]:not([data-detail]) [data-status] {
  padding: 0 calc(var(--u) * 0.8);
  font-size: calc(var(--u) * 1.2);
}

.deck[data-mode="present"]:not([data-detail]) [data-part="items"] [data-part="links"] {
  gap: calc(var(--u) * 0.4) calc(var(--u) * 1.2);
  margin-top: auto;
  font-size: calc(var(--u) * 1.3);
}

.deck[data-mode="present"]:not([data-detail]) [data-part="steps"] {
  gap: calc(var(--u) * 2.6);
  margin: 0;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-part="steps"] {
  flex-wrap: nowrap;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) [data-part="steps"] {
  flex-direction: column;
  flex-wrap: nowrap;
  flex: none;
  gap: calc(var(--u) * 2.2);
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) [data-part="steps"] > li {
  flex: none;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) [data-part="steps"] > li:not(:last-child)::after {
  content: "\\2193";
  content: "\\2193" / "";
  top: auto;
  right: auto;
  bottom: calc(var(--u) * -2.1);
  left: calc(var(--u) * 1.3);
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) [data-part="items"] {
  grid-template-columns: minmax(0, 1fr);
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="points"] {
  padding: 0;
  list-style: none;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="points"] > li {
  padding: calc(var(--u) * 1.1) calc(var(--u) * 1.4);
  border: 1px solid var(--rule);
  border-left: calc(var(--u) * 0.4) solid var(--link);
  border-radius: calc(var(--u) * 0.6);
  font-weight: 700;
}

.deck[data-mode="present"]:not([data-detail]) [data-part="steps"] > li {
  position: relative;
  flex: 1 1 0;
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  padding: calc(var(--u) * 1.1) calc(var(--u) * 1.3);
  border-radius: calc(var(--u) * 0.6);
  font-size: calc(var(--u) * 1.6);
  line-height: 1.15;
}

.deck[data-mode="present"]:not([data-detail]) [data-part="steps"] > li:not(:last-child)::after {
  position: absolute;
  top: 50%;
  right: calc(var(--u) * -2.3);
  left: auto;
  margin: 0;
  width: calc(var(--u) * 2);
  font-size: calc(var(--u) * 2);
  line-height: 0;
  text-align: center;
}

.deck[data-mode="present"]:not([data-detail]) [data-part="points"] > li {
  margin: 0;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="hero"] > [data-part="items"] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  flex: none;
  position: relative;
  margin-top: calc(var(--u) * 1.5);
  padding-top: calc(var(--u) * 2.4);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="hero"] > [data-part="items"]::before {
  content: "";
  position: absolute;
  top: calc(var(--u) * 0.7);
  right: 16%;
  left: 16%;
  border-top: 2px solid var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="hero"] > [data-part="items"] > li {
  position: relative;
  border-top: 4px solid var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="hero"] > [data-part="items"] > li::before {
  content: "";
  position: absolute;
  top: calc(var(--u) * -2.2);
  left: 50%;
  width: calc(var(--u) * 1.1);
  height: calc(var(--u) * 1.1);
  margin-left: calc(var(--u) * -0.55);
  border-radius: 999px;
  background: var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="hero"],
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="invitation"] {
  justify-content: center;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="hero"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="invitation"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="channels"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="concepts"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="paths"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="proof"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] > [data-part="items"] > li > p {
  display: block;
  margin: 0;
  color: var(--fg-muted);
  font-size: calc(var(--u) * 1.4);
  line-height: 1.35;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="paths"] > [data-part="items"] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: calc(var(--u) * 3);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="paths"] > p[data-part="closing"]:last-of-type {
  max-width: none;
  padding: calc(var(--u) * 1.1) calc(var(--u) * 2);
  border: 1px solid var(--rule);
  border-radius: calc(var(--u) * 0.6);
  background: color-mix(in srgb, var(--fg) 5%, var(--bg));
  color: var(--fg);
  font-size: calc(var(--u) * 1.7);
  font-weight: 700;
  text-align: center;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="paths"] > [data-part="items"] > li {
  border-top: calc(var(--u) * 0.5) solid var(--link);
  padding: calc(var(--u) * 2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="paths"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="paths"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 2.2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="paths"] [data-part="items"] ul {
  display: block;
  padding-left: calc(var(--u) * 1.6);
  color: var(--fg);
  font-size: calc(var(--u) * 1.5);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="credentials"] {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
  grid-template-rows: auto auto 1fr auto;
  column-gap: calc(var(--u) * 4);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="credentials"] > h2 {
  grid-column: 1;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="credentials"] > p[data-part="lead"] {
  grid-column: 1;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="credentials"] > [data-part="points"] {
  display: grid;
  grid-column: 2;
  grid-row: 1 / 5;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-content: center;
  padding: 0;
  list-style: none;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="credentials"] > [data-part="points"] > li {
  padding: calc(var(--u) * 1.4);
  border: 1px solid var(--rule);
  border-left: calc(var(--u) * 0.4) solid var(--link);
  border-radius: calc(var(--u) * 0.6);
  background: color-mix(in srgb, var(--fg) 5%, var(--bg));
  font-size: calc(var(--u) * 1.8);
  font-weight: 700;
  line-height: 1.25;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="credentials"] > [data-part="links"] {
  grid-column: 1;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="proof"] > [data-part="items"] {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  grid-auto-rows: 1fr;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="proof"] > [data-part="items"] > li {
  border-left: calc(var(--u) * 0.5) solid var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="proof"] [data-part="items"] ul {
  display: block;
  margin: 0;
  padding-left: calc(var(--u) * 1.4);
  color: var(--fg);
  font-size: calc(var(--u) * 1.5);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="groups"] > [data-part="items"] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: calc(var(--u) * 3);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="groups"] > [data-part="items"] > li {
  position: relative;
  border: 0;
  border-top: calc(var(--u) * 0.5) solid var(--link);
  border-radius: 0;
  padding: calc(var(--u) * 1.6) calc(var(--u) * 1.2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="groups"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="groups"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 2.4);
  letter-spacing: -0.01em;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="groups"] [data-part="items"] ul,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] [data-part="items"] ul,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] ul {
  display: block;
  padding-left: 0;
  list-style: none;
  color: var(--fg);
  font-size: calc(var(--u) * 1.5);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="groups"] [data-part="items"] ul > li {
  margin-top: calc(var(--u) * 0.45);
  padding-left: calc(var(--u) * 1.4);
  border-left: calc(var(--u) * 0.25) solid var(--rule);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] > [data-part="items"] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: calc(var(--u) * 2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] > [data-part="items"] > li {
  padding: calc(var(--u) * 1.8);
  border-radius: calc(var(--u) * 1.2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] [data-part="items"] ul {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--u) * 0.5);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] [data-part="items"] ul > li {
  margin: 0;
  padding: calc(var(--u) * 0.25) calc(var(--u) * 0.9);
  border: 1px solid var(--fg-muted);
  border-radius: 999px;
  font-size: calc(var(--u) * 1.35);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] > [data-part="items"] {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: calc(var(--u) * 1.2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] > [data-part="items"] > li {
  grid-column: span 2;
  border-top: calc(var(--u) * 0.5) solid var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] > [data-part="items"] > li:nth-child(n + 4) {
  grid-column: span 3;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] [data-part="items"] > li [data-part="links"] {
  display: none;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="steps"] {
  flex: none;
  margin-top: auto;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="items"] {
  flex: none;
  margin-bottom: auto;
  margin-top: calc(var(--u) * 0.6);
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: calc(var(--u) * 1.1);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="items"] > li {
  grid-column: span 2;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="items"] > li:nth-child(n + 4) {
  grid-column: span 3;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.8);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] [data-part="items"] > li > p {
  font-size: calc(var(--u) * 1.3);
  line-height: 1.28;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="steps"] > li {
  flex-flow: row wrap;
  align-items: center;
  gap: calc(var(--u) * 0.4) calc(var(--u) * 0.8);
  padding: calc(var(--u) * 0.7) calc(var(--u) * 1.3);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="items"] > li {
  border-left: calc(var(--u) * 0.4) solid var(--link);
  padding: calc(var(--u) * 0.9) calc(var(--u) * 1.2);
  gap: calc(var(--u) * 0.3) calc(var(--u) * 0.8);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] [data-part="items"] > li [data-part="links"] {
  display: none;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="channels"] > [data-part="items"] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  grid-auto-rows: 1fr;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="channels"] > [data-part="items"] > li {
  border-style: dashed;
  background: transparent;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="channels"] > [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="channels"] > [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.9);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  grid-auto-rows: 1fr;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li {
  grid-column: span 2;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li:nth-child(n + 4) {
  grid-column: span 3;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li:nth-child(5) {
  border-style: dashed;
  background: transparent;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="grid"] > [data-part="items"] {
  grid-template-columns: repeat(4, minmax(0, 1fr));
  grid-auto-rows: 1fr;
  gap: calc(var(--u) * 1);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="grid"] > [data-part="items"] > li {
  justify-content: center;
  padding: calc(var(--u) * 1.1) calc(var(--u) * 1.4);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="grid"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="grid"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.6);
  overflow-wrap: break-word;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="grid"] [data-part="items"] > li [data-part="links"] {
  display: none;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="concepts"] > [data-part="items"] {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: calc(var(--u) * 1.4);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="concepts"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="concepts"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.7);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="concepts"] > [data-part="items"] > li > p {
  font-size: calc(var(--u) * 1.3);
  line-height: 1.28;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="concepts"] > [data-part="items"] > li {
  padding: calc(var(--u) * 1.1) calc(var(--u) * 1.5);
  grid-column: span 2;
  border: 2px dotted var(--fg-muted);
  border-radius: calc(var(--u) * 1.6);
  background: transparent;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="concepts"] > [data-part="items"] > li:nth-child(n + 4) {
  grid-column: span 3;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] > [data-part="items"] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: calc(var(--u) * 2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] > [data-part="items"] > li {
  padding: calc(var(--u) * 1.3) calc(var(--u) * 1.6);
  border-top: calc(var(--u) * 0.5) solid var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.8);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] ul {
  margin-top: calc(var(--u) * 0.2);
  font-size: calc(var(--u) * 1.35);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] ul > li {
  position: relative;
  margin: 0;
  padding: calc(var(--u) * 0.2) 0 calc(var(--u) * 0.2) calc(var(--u) * 1.8);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] ul > li::before {
  content: "";
  position: absolute;
  top: calc(var(--u) * 1.05);
  left: calc(var(--u) * 0.3);
  width: calc(var(--u) * 0.7);
  height: calc(var(--u) * 0.7);
  border-radius: 999px;
  background: var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="invitation"] > [data-part="items"] {
  grid-template-columns: repeat(3, minmax(0, 1fr));
  flex: none;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="invitation"] > [data-part="items"] > li {
  border-top: calc(var(--u) * 0.5) solid var(--link);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="invitation"] > [data-part="links"] a {
  display: inline-block;
  padding: calc(var(--u) * 0.8) calc(var(--u) * 1.8);
  border: 2px solid var(--link);
  border-radius: calc(var(--u) * 0.6);
  font-weight: 700;
}

.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="items"],
.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="steps"],
.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="points"],
.deck[data-mode="present"]:not([data-fit]):not([data-detail]) > section > [data-part="links"] {
  flex: none;
  align-content: start;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"],
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"],
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"],
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] {
  gap: calc(var(--u) * 0.9);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] > [data-part="items"] > li,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] > [data-part="items"] > li,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] > [data-part="items"] > li {
  padding: calc(var(--u) * 1.2) calc(var(--u) * 1.4);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="families"] > [data-part="items"] > li > p,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] > [data-part="items"] > li > p {
  font-size: calc(var(--u) * 1.25);
  line-height: 1.3;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="layers"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.8);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="steps"] > li {
  padding: calc(var(--u) * 0.5) calc(var(--u) * 1.1);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.6);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] [data-part="items"] > li > p {
  font-size: calc(var(--u) * 1.2);
  line-height: 1.25;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="workflow"] > [data-part="items"] > li {
  padding: calc(var(--u) * 0.7) calc(var(--u) * 1.1);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] > [data-part="items"] {
  gap: calc(var(--u) * 1.4);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] > li > h2,
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] > li > h3 {
  font-size: calc(var(--u) * 1.6);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] > [data-part="items"] > li > p {
  font-size: calc(var(--u) * 1.2);
  line-height: 1.3;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] ul {
  font-size: calc(var(--u) * 1.2);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] ul > li {
  padding-top: calc(var(--u) * 0.1);
  padding-bottom: calc(var(--u) * 0.1);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="lanes"] [data-part="items"] ul > li::before {
  top: calc(var(--u) * 0.85);
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="channels"] > [data-part="items"] > li {
  padding: calc(var(--u) * 1.3) calc(var(--u) * 1.6);
}

.deck [data-part="items"] > li > h2,
.deck [data-part="items"] > li > h3,
.deck [data-part="steps"] > li > span {
  overflow-wrap: break-word;
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li:nth-child(5) {
  border-style: solid;
  background: color-mix(in srgb, var(--fg) 5%, var(--bg));
}

.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li:has(> [data-status="concept"]),
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li:has(> [data-status="proposed"]),
.deck[data-mode="present"][data-fit]:not([data-detail]) [data-visual="showcase"] > [data-part="items"] > li:has(> [data-status="in-development"]) {
  border-style: dashed;
  background: transparent;
}`,
  },
};
