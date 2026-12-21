// Presentation — the thirteen layout primitives (contract's `primitives`).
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
};
