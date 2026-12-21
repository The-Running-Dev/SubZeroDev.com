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
  padding: 1rem 0;
  text-align: center;
}

.page footer > div {
  flex-direction: column;
  align-items: center;
}

.page footer p {
  font-size: 1rem;
  line-height: 1.65;
}

.page footer p + p {
  font-size: var(--step--1);
  line-height: 1.4;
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

.entry + .entry {
  padding-top: clamp(0.75rem, 1.5vw, 1.1rem);
  border-top: 1px solid var(--rule);
}

.entry > p:not(.meta) {
  color: var(--fg-muted);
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
#testimonials.view:target {
  display: flex;
}

.page:not(:has(.view:target)) #effortless-action.view {
  display: flex;
}

.page:not(:has(.view:target)) nav [href="#effortless-action"],
.page:has(#effortless-action.view:target) nav [href="#effortless-action"],
.page:has(#echo-system.view:target) nav [href="#echo-system"],
.page:has(#contamination.view:target) nav [href="#contamination"],
.page:has(#testimonials.view:target) nav [href="#testimonials"] {
  color: var(--fg);
  font-weight: 700;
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
    // The investor introduction's one region (S30, P8). Every selector begins at `.deck` and adds no
    // further class: the markup is told apart by attribute, so a live document that uses a layout or a
    // status the baseline does not is styled by the stylesheet already on the page (X4). The rules
    // below name every `DeckLayout` and every `DeckStatus`, whichever the baseline uses.
    //
    // A status is told apart by its word. The border style only repeats it and carries no meaning of
    // its own, so a reader with colour or line style removed loses nothing. Nothing animates, so there
    // is nothing for `reduce` to stop. Long words and addresses wrap rather than scroll the page.
    rules: `.deck {
  display: flex;
  flex-direction: column;
  gap: clamp(2rem, 5vw, 3.5rem);
  min-width: 0;
  overflow-wrap: anywhere;
  counter-reset: slide;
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
  counter-increment: slide;
}

.deck > section::before {
  content: counter(slide, decimal-leading-zero);
  content: counter(slide, decimal-leading-zero) / "";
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
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--rule);
  border-radius: 0.4rem;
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

.deck [data-part="steps"] > li {
  padding: 0.6rem 1.4rem 0.6rem 0.9rem;
  border-color: var(--link);
  border-width: 2px;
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

.deck [data-part="controls"] [data-position] {
  color: var(--fg-muted);
  font-size: var(--step--1);
}

.deck[data-mode="present"] {
  position: fixed;
  inset: 0;
  z-index: 10;
  gap: 0;
  padding: clamp(0.75rem, 2vw, 1.5rem);
  overflow-y: auto;
  background: var(--bg);
}

.deck[data-mode="present"] > nav,
.deck[data-mode="present"] > p {
  display: none;
}

.deck[data-mode="present"] > section:not([data-current]) {
  display: none;
}

.deck[data-mode="present"] > section::before {
  display: none;
}

.deck[data-mode="present"] > section[data-current] {
  flex: 1 1 auto;
  justify-content: center;
  min-height: 0;
}

.deck[data-mode="present"] [data-part="controls"] {
  position: sticky;
  bottom: 0;
  justify-content: space-between;
  padding: 0.6rem 0;
  background: var(--bg);
}`,
  },
};
