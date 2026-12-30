# Contract — SubZeroDev.com

Derived from [`10-design.md`](10-design.md). Where this document and the design disagree, one of them
is a defect; say which rather than reconciling.

Language: TypeScript. Established by the consumer pattern `SubZeroDev.Platform` proved and by
`SubZeroDev.Platform.UI.LandingPage`'s published `exports`.

Module names below — Content, Presentation, Composition, App, Contact, Private, Adapter, Artifact,
Verification — are the design's module boundaries, not paths.

**This document declares nothing the tree declares.** Every type, signature and error union it once
scaffolded is now materialised, so each is a pointer to the file that declares it plus the facts a
declaration cannot carry — which is the whole of what is left, and the whole of what this document is
for. Three declarations remain written out, and each is written out because nothing in this tree
declares it: the package's `LandingPageBodyRoute`, whose canonical copy is named where it appears;
and `ModuleName`, `ModuleImport` and `assertImportGraph`, which are a scaffold awaiting the
implementation `V16` records as absent. A scaffold that becomes code becomes a pointer in the same
commit; a pointer never returns to being a scaffold.

**Every interface on the render path is now written.** The external package released `0.3.0` carrying
all three capabilities [`U1`](#u1--the-package-cannot-accept-a-caller-supplied-body) asked for,
verified against the published source; the pin is now `0.4.1`, which adds the validated build-time
data sources this repository's content documents are declared through and changes none of the three.
Adapter's source declarations, route declarations and default export are therefore written
below — as is Artifact's server configuration, which
[`U7`](#u7--which-server-serves-the-container-tree) settled. The last of them,
[`U2`](#u2--presentations-token-set-and-primitives) — Presentation's token set, its primitives and
the per-route stylesheet assembly, with the two head-metadata values that are visual identity — was
answered on 2026-08-06 and is written below.

**One surface is still unwritten, and it is off the render path** — the Verification functions that
would check `P2`–`P4`, raised as [`U9`](#u9--accessibility-has-no-verification-surface). `U2`
discharged half of what that entry said `P2` was waiting for: there is now a palette to compute over,
and an authored definition of what legibility is measured as. What remains is the shape of the check,
which the design determines nothing about. It blocks nothing that emits a document. **Narrowed
2026-12-21 by `S25`:** over the masthead, `P2`(a), `P3` and `P4` are now checked in a browser by the
pinned masthead package's `auditMasthead` (`U12`); what stays unwritten is the check over the page body.

What else is missing is content, not interface, and is owner-supplied rather than derivable: each
route's title and description, transcribed at slice time exactly as the inventory's `line` and
`question` were. Whether a social image exists is no longer open —
[`U6`](#u6--whether-a-social-image-asset-exists) settled it: none.

**Amended 2026-12-19: the CV and portfolio leave this site, and the masthead comes from a shared
package.** On the owner's decisions of that date, recorded in [`90-decisions.md`](90-decisions.md):

- `RoutePath` and `A4` are back to two paths, `/` and `/404/`. The CV and portfolio documents, their
  validators, the two composers, the nine CV and portfolio `ContentErrorCode` members and the `Person`
  JSON-LD block are **withdrawn**. `C18`, `X11` and `U11` are retired; ids are never reused.
- `/cv/` and `/portfolio/` are two **redirect documents** Artifact writes after the build (`R8`), whose
  targets are Content's `redirectDocuments` ([`U13`](#u13--where-the-cv-redirect-points)).
- The masthead is rendered by the shared package `subzerodev-platform-ui-masthead`, pinned exactly
  ([`U12`](#u12--the-masthead-packages-surface)). `X12` replaces `X11`.
- `checkedLinks` keeps `CheckedLink`, `sourceUrl` and the exemption mechanism, and its CV half is
  replaced by the redirect targets and the package's ecosystem addresses.
- `X1`'s derivation half applies to every route again, so the brief and this document agree on it.

**The tree is behind this amendment only for the masthead package**: the redirect and withdrawal
slices (`S21`, `S22`) have landed, and no pointer in this document names a CV or portfolio file the tree
still holds. Where a pointer below names something the
tree does not yet have — the masthead package's surface — the declaration is written out as a
scaffold, on the rule stated above: it becomes a pointer in the commit that implements it. The 2026-08-21 amendments these replace are in git history and in
[`90-decisions.md`](90-decisions.md).

**Amended 2026-12-20: the masthead package is general-purpose.** On the owner's decisions of that
date, recorded in [`90-decisions.md`](90-decisions.md): the package's core knows nothing about
SubZeroDev, and a SubZeroDev preset at its own entry point carries the ecosystem list and the theme.
[`U12`](#u12--the-masthead-packages-surface)'s scaffold is rewritten to that shape, after
the package's own draft contract — `SiteId`, the `site` input and `renderEcosystemRow` are gone,
`renderMasthead` returns a result rather than throwing, and the current entry is a flag this site sets.
`X2`, `X12`, `C17`, `C19` and `V4` follow it. `X12` now also asserts that this site passes the core
neither `extraCss` nor a raw-HTML slot, so `U12`'s guarantees cover every masthead byte this site
inlines, and that the footer's outbound row is this site's markup over the preset's list. `X13` is new:
the masthead input is validated by a test before any build runs.

**Amended 2026-12-21: `U12`'s scaffold follows the package's committed contract.** The package's
contract moved from the project's shared files into its repository and was amended after review. Two
differences reached this site's scaffold: the error-code union gains `text-empty` (blank brand text,
link label or navigation label, adopted by the owner as the package's `P2`), and `Theme` takes the
package's shape, a closed token set. No obligation changes, and no input this site passes is blank, so
`X13` holds as written.

**Amended 2026-12-21: `/investors/`, a page whose content belongs to `Data`.** On the owner's decision
of that date, recorded in [`90-decisions.md`](90-decisions.md):

- `RoutePath` gains `/investors/` and `A4` names three routes.
- Content gains the pitch deck's types, its validator and its live address; the deck itself is in no
  file this repository tracks (`C20`–`C22`), and one byte limit binds all three places it is read
  (`C23`).
- Presentation gains a fourteenth primitive, `deck` (`P8`).
- Composition gains `composeInvestors` and one script for that document (`X14`–`X16`).
- Adapter refuses a baseline that does not match the pin (`A8`).
- Verification gains `assertDeckRequestOnly` (`V17`), a rendered-output comparison (`V18`),
  `assertDeckContent`, which widens `V3` to every authored field, and a rule that evidence about the
  live document is separate from evidence about the built site (`V19`).
- [`U14`](#u14--where-the-pitch-deck-sends-an-interested-reader) was open and blocked no code; it closed
  on 2026-12-22.

**The tree is behind this amendment until `S29` to `S31` land; all three have, and `S31.7` was recorded
as passed on 2026-12-22 (`V19`).** Until then § *The pitch deck* below is a scaffold, and every clause elsewhere marked *(from `S30`)* or *(from `S31`)* describes what those
slices make true. Each becomes a pointer or loses its mark in the commit that implements it.

**Amended 2026-12-25: the React app and the working Contact form.** The site moved to one React app on
2026-12-23 and its form began to send mail the same day (pull requests 182 to 186), ahead of this
document. This amendment describes what shipped. The reasons are in
[`90-decisions.md`](90-decisions.md).

- Two modules are new. **App** builds and runs the pages (`N1`–`N8`) and **Contact** is the form and
  the Worker behind it (`W1`–`W10`). Their surfaces are in *Public signatures*.
- The four sections of the apex are four pages, and Contact is a sixth beside `/investors/`. `X9`,
  `A4` and `A6` are superseded for the published site; the rows they touch say how.
- `V21` says what each page may request, `V22` what counts as evidence that a message arrives, and
  `V23` that a check must run over the files that are published.
- **Adapter and the landing-page package no longer build the site.** They build a second tree that only
  tests read, until `S38`. Everything in § *Adapter* describes that tree.
- [`U15`](#u15--what-contact-shows-without-scripting) is new, and
  [`U14`](#u14--where-the-pitch-deck-sends-an-interested-reader) is closed.

**The tree is behind this amendment in the places the rows name**: `W8` until `S39`.

**Amended 2026-12-25: the Consulting section.** On the owner's decision, `/consulting/` joins the site as
its eighth menu entry, with subordinate pages under it (`N1`, `N10`, `N11`), and its words in
Composition (`X19`). `X1` and `C17` are amended with it, and `S41` builds it. The first build of `S41`
put everything on one page; the owner corrected that the same day.

**`S38` landed 2026-12-25.** Adapter, the landing-page package, `composeApex` and `composeInvestors`
are gone. § *Adapter* is kept as the record of what they were. Where a row still names Adapter: its
`origin` and its use of the document validators are App's, in
[`origin.ts`](../src/app/origin.ts) and [`build.tsx`](../src/app/build.tsx).

**Amended 2026-12-26: one tab design for section navigation.** On the owner's decision of that date,
recorded in [`90-decisions.md`](90-decisions.md): `N12` is new, `N9` and `N11` are reworded to match,
and `section-tabs` joins `PrimitiveName`. `S42` builds it.

**Amended 2026-12-27: the contact channels.** On the owner's decisions of that date, recorded in
[`90-decisions.md`](90-decisions.md): `W11` to `W13`, `C24` and `V24` are new, and `C17`, `X3` and `X19`
are amended. `S50` and `S51` build them with every channel off; `S52` is turning them on.

**Amended 2026-12-30: JobHunter's private handler.** The brief allows a second thing to answer requests, on
the owner's decision recorded in [`90-decisions.md`](90-decisions.md):

- `H1` to `H11` and `V25` to `V28` are new, and *Public signatures* § *Private* holds the routes and the replies.
- `H11` keeps grants out of every log at the origin, with or without the handler's route. The site's server
  configuration may therefore recognise private addresses for that purpose alone, which replaces the clause
  of `S7.7` that it names no path the build does not emit.
- `R4` now says that it governs the container, and `W1` no longer calls the Contact Worker the only thing
  that computes a response.
- A private page is not one of the site's pages. The rows about pages, emitted documents and the two
  publication targets (`N`, `X`, `P`, `R`, `V1` to `V24`) do not cover it; the `H` rows do.
- Choices the owner has not ruled on are marked proposed, and listed in
  [`U16`](#u16--what-the-private-handler-still-needs-settled).

**The tree is behind this amendment** until JobHunter's `S29` and `S30`, which are in that repository's plan
and build the handler here. No slice in this repository's plan carries it. `H11` changes the site's image and
the tunnel's connector, so it is released with the site, before the first link is issued. None of the tests
in `V25` to `V28` exists yet.

---

## Types

### Shared

**Declared in [`src/content/types.ts`](../src/content/types.ts)** — `Branded` and `Result`.

`Result` carries a non-empty error list, and no error is a string. **One** repository-owned surface
uses a bare exception instead: `sourceUrl`'s module-load guard. It is described under § *Content*
below and collected under *Error semantics*. Every other function in this contract returns its
failure or is total. There were two until 2026-08-10, the second being `foldRoutes`'s structural
guards; the fold is gone and so is that surface.

**`Shared` is a grouping, not a module of its own.** Both types live in **Content** and are exported from
it, which is why `C1` needs no exception: a module that owns them imports nothing to obtain them.
Every module returning a `Result` therefore imports it from Content, and the import lists below name
it where that applies. A separate module was rejected — it would buy a boundary around two type
aliases that carry no behaviour, at the cost of a carve-out in `C1`.

### Content

**Every type in this section is declared in
[`src/content/types.ts`](../src/content/types.ts)**, and the file is named once rather than at each
shape below.

The branded scalars are `ProjectId`, `Year`, `AbsoluteUrl`, `RootRelativePath` and `CommitId`. A
brand is all the declaration carries; the constraint each brand stands for is the table below, and is
earned by a validator rather than by the type.

| Type | Constraint |
|---|---|
| `ProjectId` | Matches `/^[a-z0-9]+(?:-[a-z0-9]+)*$/`. Length 1–64. |
| `Year` | Integer, `1000 <= y <= 9999`, and `y <= BuildContext.utcYear`. |
| `AbsoluteUrl` | Parses through the `URL` constructor with no base argument, and `protocol === "https:"`. |
| `RootRelativePath` | Begins with `/`, does not begin with `//`, and for the parent origin `o`, `new URL(path, o).origin === o`. |
| `CommitId` | Matches `/^[0-9a-f]{40}$/`. |

`Stage`, `Genre` and `Home` are the closed unions; `Project` and `Inventory` are the record and
its non-empty collection.

`name`, `line`, and `question` where present are non-empty after trimming. `home` is required; the
absence of a home is `{ kind: "none" }`, not a missing property. `question`, `genre` and
`escapedFrom` are absent, never `undefined`-valued and never empty.

`BuildContext` carries the commit and the build's UTC year, and is what makes `Year`'s ceiling a
property of the run rather than of the calendar.

**`Testimonial` and `Testimonials`.** `quote` and `author` are non-empty after trimming. `role`,
`organization` and `url` are absent, never `undefined`-valued and never empty, on the same convention
as `Project.question`. No `avatar` field —
`10-design.md` § *Testimonial* states why, and that reasoning is untouched by `url` below.
`Testimonials` carries its committed order as data; nothing derives, sorts or ranks it. Each names one
`group`, who is speaking, from a closed list whose order is the order of the tabs.

**`url` is a citation, and the constraint the declaration cannot carry is *when it may be present*.**
A present `url` is an absolute `https:` URL — enforced by `validateTestimonials`, which raises
`TestimonialUrlInvalid` — and it is permitted **only on a quote that is genuinely a real line from a
real SubZeroDev repository**, used as itself. A fabricated attribution has nothing to cite and never
acquires the field. That is the whole of the rule, it is **authored rather than enforced**, and no
assertion in this document checks it: nothing in the tree can tell a real quote from an invented one,
so this is the one testimonial property a reader may not trust without checking the record. The
carve-out in `00-brief.md` § *Source material* item 4 is unchanged — the page still labels nothing on
it as fictional, and the field cannot become that label, because the quotes it would mark are exactly
the ones that never carry it.

**It is also outside `V4`, and for the same reason it is authored rather than enforced.** `checkedLinks`
does not enumerate it and `checkLinks` never fetches it — the gate would otherwise turn an unsettled
claim into a checked one, which is exactly what the carve-out above forbids. `C17` names the exclusion
and § *Content* carries the argument; the cost, an unobserved outbound link on a published page, is
stated there rather than hidden.

**`url` is deliberately not `AbsoluteUrl`,** though it satisfies that type's constraint and is checked
by the same predicate as `Home.own.url`. `Testimonial` carries no branded field at all: a brand exists
here to gate a value into a derivation, and no derivation reads a testimonial — `testimonialTotal`
counts the collection and the renderer consumes each record whole. Branding `url` would buy a
guarantee nothing downstream demands and make `Testimonial` the one record shape that is half-branded,
which is harder to reason about than either end. `TestimonialUrlInvalid` is what earns the property
instead, at the same point every other testimonial guarantee is earned.

**`RedirectDocument` is declared in [`types.ts`](../src/content/types.ts) and `redirectDocuments` in
[`links.ts`](../src/content/links.ts).**

**Exactly two, one per path, and the paths are a closed union rather than `RoutePath`.** They are not
routes: Adapter declares nothing for them and the package emits nothing at them, so `RoutePath`, which
is Adapter's, would be the wrong type and the wrong edge. Each `target` is an absolute `https:` address
on `portfolio.subzerodev.com`, validated at module load the way `sourceUrl` is, and covered by `V4`
through `checkedLinks`. **Both targets are `https://portfolio.subzerodev.com/`** — the site's root, not
a page within it ([`U13`](#u13--where-the-cv-redirect-points), closed).

**The CV and portfolio record shapes are withdrawn** with the 2026-12-19 amendment: `CvLink`,
`CvRole`, `CvEducation`, `CvProject`, `CvOpenSource`, `CvEra`, `CvDocument`, `CvData`, `TechNode`,
`PortfolioCategory`, `PortfolioStat`, `PortfolioDocument`, `PortfolioData` and their `Raw` twins. Their
canonical copies now live in the `Data` repository, which this build does not read. The reasoning that
shaped them is in [`90-decisions.md`](90-decisions.md), 2026-08-21, and in git history.

### Content — derived shapes

**The derived shapes** — declared in the same file as the records they are derived from — are
`StageCount`, `EcosystemGroup`, `EcosystemTree`, `ContaminationNode`, `ContaminationForest`,
`ResolvedHome`, `CheckedLink` and `LinkCheckExemption`.

`EcosystemTree` carries exactly one group per `Stage`, in `stageOrder` order, including groups with
no projects. `ResolvedHome` is produced only for `own` and `within` homes; `none` yields no entry.

**`CheckedLink` is a URL and the name of what carries it, and it is Content's rather than
Verification's** even though `checkLinks` is its only consumer. `V4`'s set is derived from content —
the inventory's homes, `sourceUrl`, the two redirect targets and the addresses in the masthead
package's preset ecosystem list — and a type
Content produces cannot live in a module Content may not import (`C1`). It is the widening of
`LinkCheckResult.target` from `ResolvedHome`, reopened on 2026-08-21; see
[`90-decisions.md`](90-decisions.md).

**`label` is diagnostic and carries no structure.** It names where the URL is written, so a failing
gate points at the record to fix — a `ProjectId` for an inventory home, the path for a redirect
target, the entry's label for an ecosystem address.
It is deliberately not a `ProjectId`: most `CheckedLink`s belong to no project, and a synthetic id
naming nothing is the shape the 2026-08-07 ruling rejected when it left `sourceUrl` outside `V4`.
Nothing derives from a `label` and nothing matches on one.

**A `LinkCheckExemption` is an address `V4` deliberately does not reach, and the constraint the
declaration cannot carry is *what earns membership*.** A member is an address that has been
established by hand to be live and human-reachable while refusing automated requests — the
bot-blocking case, which is a property of the responder rather than of the link. **A dead address is
never a member**: a permanently-404 link on a published page is the thing `V4` exists to catch, not
a case for its exemption mechanism, and the 2026-08-21 ruling declined exactly that use for the
CV's retired QuickSync link. That rule is **authored rather than enforced** — nothing in the tree
can tell a bot-block from an outage — which is why `reason` exists and why it is a field.

**`reason` is a field for the reason `provenance` is one**, and the argument is not repeated here:
see § *The content documents*. What it must record is the evidence — what was observed by hand, and
when — because an exemption is the one place this repository accepts a human's word in place of a
gate, and a carve-out whose justification was never written down is indistinguishable from one
nobody checked.

**Matching is by exact URL and never by host or pattern.** A pattern exempts addresses nobody has
looked at, including ones added later, which turns a per-address judgement into a standing licence.
The cost is that a second path on an exempt host is a second entry someone must justify, and that
cost is the mechanism working.

### Presentation

**Declared in [`src/presentation/types.ts`](../src/presentation/types.ts)** — `HexColor`,
`DataUri`, `ClassName`, `ColorToken`, `Palette`, `PrimitiveName`, `Primitive` and `PrimitiveSet`.

| Type | Constraint |
|---|---|
| `HexColor` | Matches `/^#[0-9A-F]{6}$/`. Six digits, uppercase, no shorthand and no alpha — so one colour has exactly one spelling and two references to it cannot compare unequal |
| `DataUri` | Begins with `data:`. It is what makes `A2` a property of the value rather than a promise about it |
| `ClassName` | Matches `/^[a-z][a-z0-9-]*$/` |
| `Primitive.rules` | CSS text. Every selector in it either **begins with** that primitive's own class selector or carries it in the selector's **subject compound** — the rightmost compound, after the last top-level combinator — and each selector in a selector list is checked independently. The property that has to hold is that no rule reaches an element outside the class's reach, and the two forms establish it by different means: an opening anchor bounds every match to a subtree rooted at the class, which is what lets `page` style an `h1` and `row` size a `> *`; a subject compound bounds the match to an element carrying the class itself, which is what `.stack > .view` and `#effortless-action.view:target` do. This read *begins with* alone until 2026-08-20, which was never a statement of the property — it excluded both of those while admitting nothing safer, and the check written from it compared *contains* instead, which admits selectors that satisfy neither form. What follows an opening anchor is unconstrained: any pseudo-class, pseudo-element, combinator or universal selector. A reusable Presentation rule that could match without the class belongs in the token block, not in a primitive, because `stylesheetFor` emits a primitive's rules only when its class is present. **One exception, named rather than general** — `view`'s six nav-colouring selectors, described below. The fold's composition-wiring rules were a second until 2026-08-10, and `stylesheetFor` now emits the token block and matching primitive rules and nothing else. Rules may sit inside an `@media` block: `row`, `bar` and `grid` each wrap at `720px` (`page` did too until `S26` removed its breakpoint, 2026-12-21), and `card` guards its hover lift behind `prefers-reduced-motion: no-preference`. Contains no `</style` sequence (`P5`) |

`PrimitiveName` is **closed at thirteen, at fourteen from `S30`**, when `deck` joins for
`/investors/` (`P8`), **and at fifteen from `S42`**, when `section-tabs` joins (`N12`). The set reached ten with the 2026-08-08 amendment adding
`grid` and `card` for the testimonials route, which followed the 2026-08-07 amendment adding `bar`
and, before it, `row`; `view` and `link-current` were added by the two 2026-08-10 and 2026-08-13
amendments described below, and `visually-hidden` on 2026-12-21 (`S26`). `visually-hidden` keeps an
element in the accessibility tree and out of the painted page — clipped to a 1px box, not
`display: none`, `visibility: hidden` or `aria-hidden` — and its one user is the apex's `h1`, whose
text the masthead already paints as the slogan. See [`90-decisions.md`](90-decisions.md). Composition references a
primitive through `primitives`, so a further member is a contract amendment rather than a class
someone adds to markup. `rule` and `link` appear in both `ColorToken` and `PrimitiveName` and are
different things in each — a colour custom property in the first, a class in the second.

`view` is the apex's **tab switch**, and it is the reason the four apex sections are not all visible
at once. `.view` is hidden; `#<anchor>.view:target` is shown; a document with no fragment opens on the
first section. Each anchor id is repeated on the `:target` selector rather than written as a bare
`.view:target`, so the selected rule carries an id and outweighs the hiding rule. Further rules colour
the nav link whose section is selected `--fg` against the others at `--link`. **Being CSS, the switch
holds with the enhancement script absent or broken** — that is why it is not script behaviour, and it
is the same property the deleted fold rested on. It is its own primitive rather than part of `page`
because its selectors name the apex's four anchors and the miss route carries `.page` without them;
emitting them there would leave a selector with no user, which `assertStyleAgreement` rejects. This is
the one primitive whose rules name a **specific document's** ids rather than a reusable shape, and
that is a cost accepted rather than an oversight.

**The six nav-colouring selectors are the named exception to `Primitive.rules`' anchoring
constraint.** The four `.page:has(#<anchor>.view:target) nav [href="#<anchor>"]` rules colour
the main section links. The Effortless Action fallback additionally requires that no
`[data-contamination-panel]` is targeted. The sixth rule matches the Contamination nav link when
`.page:has(#contamination.view [data-contamination-panel]:target)` holds. These rules match
links outside `.view`, so `stylesheetFor` emits them only when the document carries `.view`.
Each sets the active link's colour and font weight. The primitive tests enumerate the six
selectors. The original decision is in [`90-decisions.md`](90-decisions.md), 2026-08-20.

`link-current` is `.link-current { color: var(--fg); }`, applied alongside `link`'s own class on the
outbound nav entry that names the current site, so that entry resolves to `--fg` rather than `--link`
by source order in `stylesheetFor`'s output. It carries no selector beyond that one declaration and
reaches no element `link` does not already reach.

**It keeps one call site when the masthead package is adopted: the footer.** The masthead's own
ecosystem row is the package's and marks the entry this site flags with the package's class. The
footer's outbound row is this site's markup over the same preset list and the same flag (`X12`), so
`link-current` marks the current entry there, as it did before 2026-12-19.

`grid` lays its direct children out in a responsive multi-column flow — CSS `columns`, not `grid`
layout, chosen so a card's height is its own and the flow reads top-to-bottom within a column rather
than forcing every row to the tallest cell's height. It collapses to a single column at the same
`720px` breakpoint the rest of the set uses. It is, like `row`, a primitive that reaches a child it does
not name: each direct child gets `break-inside: avoid`, so a card is never split across the column
break, on the same footing `row`'s width rule already established for reaching an unnamed child.

`card` is a bordered, padded container for one attributed quote. It carries **no type rule of its
own** — a card's quote text and attribution reuse `page`'s and `meta`'s existing rules — and two
colour rules, both on its border: `--rule` at rest (`P2`(a)'s named exemption, on the same reasoning
`entry` already rests on) and `--fg-muted` on hover, which needs no exemption because it clears
`P2`(a) against `--bg` at 6.62:1. It is deliberately its own primitive rather than a `grid > *`
selector, because a card is meaningful outside a grid — a future consumer rendering one testimonial
needs the container without the multi-column flow.

**It is also the only primitive that moves**, and the only rule anywhere in this design that does: a
`translateY(-2px)` hover lift, with its transition, inside a `@media (prefers-reduced-motion:
no-preference)` block. `P3` is satisfied by construction rather than by inspection — the guard is
what makes the motion unreachable under `reduce`, so the rule is absent rather than overridden, and
nothing has to compute which declaration wins. It is retained on the owner's ruling of 2026-08-20;
the alternatives and their costs are in [`90-decisions.md`](90-decisions.md), 2026-08-20 —
*"`card`'s hover lift is retained, and is the only motion in the design"*. The hover
*colour* change is deliberately not inside the guard, so a reader under `reduce` still gets hover
feedback rather than none.

`section-tabs` is the one selector of a section's subdivisions (`N12`). It draws anchors and buttons
alike: equal columns, as many as fit, wrapping on narrow screens. Selection is read from the element's
own `aria-current` or `aria-pressed`, so the look cannot disagree with what is announced. It shares the
presentation and no behaviour.

`row` lays its direct children out left-to-right, each taking an equal share of the available width,
wrapping to a single column at a `720px` breakpoint, which `page` also used until 2026-12-21. Its **one** spacing
rule is the gap between those columns. It carries no colour rule, no type rule and no spacing inside a
column — those come from whatever primitive each child already declares.

It **sizes** a child it does not name, through a child combinator on the universal selector. That is
what makes the equal share a property of the row rather than of what is put in it: a child needs no
cooperating class, so `row` composes with the rest of the set instead of constraining what may sit in
one. It read "the only primitive that sizes a child it does not name" until 2026-08-20, which `grid`'s
`break-inside` rule — added 2026-08-08 and described three paragraphs above — had already made untrue.

**`row` currently has no call site, and is retained deliberately.** Its last one went on 2026-08-10
when the apex's four sections stopped sharing a row and became siblings of the outer stack. It stays
because a two-column layout is a shape this design will plausibly want again, and because
`stylesheetFor` makes an unused primitive cost **nothing in the emitted output**: a primitive's rules
reach a stylesheet only when its class is already in a body, so `row` appears in no document and
`X4`'s `SelectorWithoutUser` half has nothing to catch. That is the whole of why this is not the
"permission with no user" [`10-design.md`](10-design.md) § *Alternatives considered* refuses elsewhere
— there, an unexercised permission widens what a document may contain; here it widens nothing, because
the emission is derived from the body rather than declared.

**The narrower verb is load-bearing.** This read "the only primitive whose rules reach elements it
does not name" until 2026-08-08, and that was never true of the set: `page` carries typography and
spacing rules for `h1`–`h4`, `p`, `section`, `article`, `footer` and `.stack` (and for `header` until
2026-12-21, when `S26` removed that rule because its one match was the masthead's own element), and `entry`
carries rules for a nested `.stack`. Those reach a descendant to style it, which any primitive may do
within the `Primitive.rules` anchoring constraint. Imposing a *width* on an unnamed child is the thing
only `row` does, and it is the thing the paragraph was distinguishing. (The count in that sentence was
stale by the same amendments: it read "the other six", from before `row` and `bar` closed the set at
eight.)

`bar` lays its direct children left-to-right and pushes them to the **two ends** of its width,
wrapping to a single column at the same `720px` breakpoint `row` uses. Like `row` it
carries one spacing rule — a gap, which in the unwrapped state is a floor rather than the actual
separation — and no colour rule and no type rule.

**What distinguishes it from `row` is child sizing, and that is the whole of it.** `row` divides a
width between columns and gives each an equal share; `bar` leaves its children at their content width
and puts the free space *between* them. A row of two prose columns and a strip with a group at each
end are different layouts, and neither expresses the other: `row` cannot right-align its second child
without abandoning the equal share that is its purpose, and `bar` cannot give a column half the width
without abandoning the free space that is its. `bar` therefore needs **no** rule sizing a child it
does not name — content sizing is the flex default — which leaves `row` the only primitive that does.

**Presentation imports `Branded` from Content, and nothing else from this repository.** Every type
above is branded and `Branded` has one home; the 2026-08-05 ruling that put it in Content rejected
exempting type-only imports by name, so this is a real edge and
[`10-design.md`](10-design.md) § *Module boundaries* states it. `StylesheetText` and `BodyHtml` below
are **Presentation's** for the same reason the edge runs that way: `stylesheetFor` takes a `BodyHtml`,
so Composition owning it would put Presentation above Composition and cycle the graph.
`ComposedRoute` is Composition's.

### Presentation and Composition

**`StylesheetText` and `BodyHtml` are declared in
[`src/presentation/types.ts`](../src/presentation/types.ts); `ComposedRoute` is declared in
[`src/composition/types.ts`](../src/composition/types.ts).**

Both are branded because both are handed to the external package as strings, and an unbranded `string`
parameter there accepts any string at all — including a document fragment that was never composed.
`BodyHtml` is body **content**, not a `<body>` element: the package owns the shell. `StylesheetText`
is the text of a stylesheet with no `<style>` wrapper, because the package emits the element.

| Type | Constraint |
|---|---|
| `BodyHtml` | Every value interpolated from Content appears HTML-escaped in text position (`X5`). The package inserts this string into the document **unescaped**, so escaping is this repository's obligation and nothing downstream repairs it |
| `StylesheetText` | Contains no `</style` sequence in any case (`P5`). The package emits the text unescaped inside a `<style>` element and throws a bare `Error` on one, which is a failure this contract's error semantics cannot reach |

`ComposedRoute.stylesheet` is the stylesheet **that route's body requires**, not the union of every
rule Presentation can produce. That is what makes `X4` checkable per document rather than only across
the route set, and `P6` is what makes it true of every `ComposedRoute` rather than a habit. On the apex
it is Presentation's stylesheet followed by the masthead package's, verbatim; the masthead's classes
are not primitives, so `stylesheetFor` contributes nothing for them and the package's CSS is the whole
of their styling.

### Route

**`RoutePath` is declared in [`site/landing.config.ts`](../site/landing.config.ts)**, which is
Adapter. It is repeated in § *Adapter* below because that is where the path constants it narrows are
declared; the declaring file is the canonical copy of both.

The design's `Route` — path, prerendered body, required stylesheet, static head metadata — **is** the
external package's `LandingPageBodyRoute`, unchanged from `0.3.0` through the pinned `0.4.1`. This
repository declares no type of its own
around it and extends nothing.

The package's declaration is reproduced here so the fields this contract constrains are readable.
**The canonical copy is the package's `exports`**; it is not this repository's to change. **Removed by
`S38`** with the package; the published pages are `N1`'s:

```ts
type LandingPageBodyRoute = {
  path: "/" | `/${string}/`;
  body: string;
  stylesheet?: string;
  metadata: LandingPageMetadata;
};
```

`RoutePath` narrows `path` to the two values `A4` permits. **The miss path is written last and that
ordering is not cosmetic**: it is the fallback route rather than a peer, and the union's order, the
`config.routes` order and `A4`'s enumeration all state the same thing in the same sequence, so a
reader meets one arrangement rather than three. `body` carries a `BodyHtml` and
`stylesheet` a `StylesheetText`; both cross the boundary as bare `string`, which is what the brands
exist to guard on this side. The metadata half is the package's `LandingPageMetadata` and needs no
addition — the icon set travels in its existing `icons[].href` as data URIs.

The package's other route form, `LandingPageEntryRoute`, is **never declared here**: it requires an
`entry` and emits `<script type="module">`, which `V13` forbids.

### Artifact

**Declared in [`src/artifact/types.ts`](../src/artifact/types.ts)** — `EmittedDocument`,
`ArtifactInput` and `ArtifactReport`.

`ArtifactInput.commit` is the raw value read from the build environment and is **not** a `CommitId`
— validating it is Artifact's first act. `relativePath` and the `*Entry` values are positions inside
the emitted output tree, expressed with `/` separators; they are not repository source paths.

`serverConfigDir` is **not** inside `outputDir`, and `serverConfigPath` is therefore the one value in
this report that is not a position in the published tree. A file the server reads must not also be a
file the server serves: an in-tree configuration would be copied into the container's web root by the
same instruction that copies the documents, and Pages would publish it at the apex. `R6` asserts the
separation.

### Verification

**Declared in [`src/verification/types.ts`](../src/verification/types.ts)** — `RetryPolicy`,
`LinkCheckResult`, `ReadBackResult`, `ServedResponse` and `RequestRecord`.

**Two are not in the tree and stay written out here**, because `assertImportGraph` — their only
consumer — has no implementation either (`V16`). They are a scaffold, not a pointer, and become one
when that function is written:

```ts
export type ModuleName =
  | "Content"
  | "Presentation"
  | "Composition"
  | "Adapter"
  | "Artifact"
  | "Verification";

export type ModuleImport = {
  readonly from: ModuleName;
  readonly to: ModuleName;
  readonly names: readonly string[];
};
```

`ModuleImport` carries the imported binding names because three of the rules it exists to check are
about *which* names cross an edge, not merely whether the edge exists: `A3` enumerates Adapter's Content
and Presentation imports, `C14` closes the set of modules that may import a document validator, and
Artifact is limited to the five names `V16` lists. An edge-only graph would pass all three
while `Adapter` imported a derivation function.

`attempts >= 1`; `initialDelayMs >= 0`; `maxDelayMs >= initialDelayMs`; `attemptTimeoutMs > 0`.
`LinkCheckResult.status` is `null` where every attempt failed before a response.

**The two publication targets are not a type.** Neither Pages nor the image is a value any module
holds; they are workflow configuration, distinguished only by which assertions run against which
address. Modelling them as a union would put a branch in code that has none.

---

### The pitch deck

**Declared in [`src/content/pitch-deck.ts`](../src/content/pitch-deck.ts)** — the types, `pitchDeckSchemaVersion`,
`pitchDeckMaxBytes` (262144, of the serialized JSON in UTF-8 bytes, the only size limit there is), `validatePitchDeck(raw: unknown)`
and `readPitchDeck(bytes: Uint8Array)`. Landed by `S29`.

**`readPitchDeck` is the one definition of an acceptable deck, for both repositories, and it takes
bytes.** `Data` fetches this file at a pinned commit and digest and runs it on the bytes of the JSON file
it is about to upload; the baseline fetch runs it on the bytes it converted; the build runs it on the
bytes of the text in the baseline; the page runs it on the bytes it received. Nothing outside this file
and its tests calls `validatePitchDeck`, because a caller holding a parsed object has already lost the
bytes the limit is about. Both are written by hand rather than in Zod because they travel as one file and
as source text inside a page (`C20`).

`readPitchDeck` stops at the first of these that fails, and reports it as one fault with an empty path:

1. The input is a genuine `Uint8Array` — a Node `Buffer` is one, and so is an array made in another
   realm — judged by `%TypedArray%`'s own type accessor, never by a property of the instance: a
   `Symbol.toStringTag`, `length`, `byteLength`, `buffer` or `byteOffset` written onto an array changes
   nothing. Any other typed array, view, buffer or value is refused. Its size is `%TypedArray%`'s own
   `byteLength` for **that view**, not its backing buffer's, so a slice of a large buffer is judged on
   the slice. The size is taken before anything is decoded, and the bytes are copied once, only after
   the limit is met.
2. The bytes number at most `pitchDeckMaxBytes`. Exactly that many is accepted and one more is not. The
   fault states both numbers.
3. They are well-formed UTF-8 with no byte-order mark. A malformed sequence is refused, not replaced.
4. They parse as JSON.

Then it returns what `validatePitchDeck` returns. **The rules below do not bound a document's size**: a
deck can meet every one of them and be many times the limit, and it is refused by the first step above.

`validatePitchDeck` accepts a document only when **all** of the following hold, and otherwise reports every fault it finds,
each with a path such as `sections[3].links[0].href`:

- **The document is ordinary JSON.** Every object is a plain object (its prototype is some realm's
  `Object.prototype`, or null) and every list is a plain array, each holding only own, enumerable *data*
  properties: no accessor, which is never run; no property inherited from a custom prototype, which is
  never read; no key that is non-enumerable or a symbol, and no named property on a list or hole in it.
  Whatever it accepts is therefore what `JSON.parse` of its own serialization would give back, and the
  value returned is the input. A realm other than the caller's is no fault. A list is judged by its
  length before its entries are visited, so an oversized or sparse list is refused without a traversal,
  and an object carrying unknown keys is reported for at most the first five of them.
- `schemaVersion` is exactly `1`. Any other value is one fault, and nothing else is checked.
- No object carries a key its type does not name. No optional key is present and empty. A section's
  optional `visual` is one of `DeckVisual`'s fourteen names (`hero`, `paths`, `credentials`, `proof`,
  `groups`, `families`, `layers`, `workflow`, `channels`, `showcase`, `grid`, `concepts`, `lanes`,
  `invitation`) and nothing else: a word that picks a composition, never a style, a markup fragment or an
  address (`S32`).
- Every string is non-empty after trimming, has no leading or trailing whitespace, has no control
  character, is at most 1,200 characters (Unicode characters, so a supplementary character counts as one),
  and is made of Unicode scalar values: an unpaired or misordered surrogate, which strict UTF-8 cannot
  carry but a JSON escape such as `\uD800` can, is refused.
- `reviewedOn` is a real calendar date in `YYYY-MM-DD`.
- There are 1 to 40 sections. The first, and no other, has the layout `title`. `close` appears at most
  once and last. `cards` and `columns` carry `items`.
- Every section `id` matches the `ProjectId` pattern **and its length of 1 to 64**, and is unique.
  `contents` is reserved for the page.
- **Every list other than `sections` has 1 to 24 entries when present.** `sections` is the one list with
  another bound, 1 to 40, and the two figures are not to be read as one: 25 sections are accepted and 25
  points are not.
- Every `href` is either `#` followed by the `id` of a section in this document, or an address in this
  one canonical form: it begins with the literal lower-case `https://`, then an authority of a bare host
  alone — no user information, no port (the default `443` written out is a port), nothing that `URL`
  would read differently from the text, a backslash included — and whose host, compared without regard
  to case, is `subzerodev.com`, a subdomain of it, or `github.com` with a path under
  `/The-Running-Dev/` or `/AbsoluteZeroDev/`. `HTTPS://…`, a protocol-relative address and a relative
  path are therefore refused although a browser would read them. No normalisation is done to make an
  address fit. A new host is an edit to this list, made here, by pull request.

**What it cannot check** is whether a sentence is true, whether a status is the right one, and whether
something should be public. Those are the owner's approval of the `Data` pull request. The five statuses
and the condition for each are in [`10-design.md`](10-design.md) § *Pitch deck* and are not repeated.

**Evolving the shape is consumer first.** A new field, layout or host lands here and is released; then
`Data` moves its validator pin and may use it. A document that uses it earlier fails `Data`'s gate, and
would be refused by the page. A change that would make an accepted document invalid takes a new
`schemaVersion`, and the page accepts both until `Data` has moved.

The remaining surface, by module:

```ts
// Content — src/content/links.ts. Parsed and checked at module load, as sourceUrl is.
export const pitchDeckUrl: AbsoluteUrl; // https://the-running-dev.github.io/Data/pitch-deck/pitchDeck.json

// Content — the pin, and what the build makes of the baseline file once it has checked it.
export type PitchDeckPin = {
  readonly commit: CommitId;  // the Data commit
  readonly sha256: string;    // 64 lowercase hex digits, of the published JSON's bytes
};
export function parsePitchDeckPin(raw: unknown): PitchDeckPin | null; // null on any other or extra key
export type PitchDeckBaseline = PitchDeckPin & { readonly deck: PitchDeck };
export function pitchDeckBaselineValidator(pin: PitchDeckPin): Validator<PitchDeckBaseline>;

// Composition
export type DeckShown = { readonly sha256: string; readonly state: "baseline" | "live" | "saved-copy" };
export type DeckClasses = {
  readonly deck: string; readonly meta: string; readonly link: string; readonly heading: string;
};
export function renderPitchDeck(deck: PitchDeck, shown: DeckShown, classes: DeckClasses): string;
export function investorsMastheadInput(inventory: Inventory, origin: string): MastheadInput;
export function composeInvestors(
  baseline: PitchDeckBaseline, inventory: Inventory, origin: string,
): ComposedRoute;

// Verification
export function assertDeckRequestOnly(
  records: readonly RequestRecord[], deckUrl: AbsoluteUrl,
): Result<null, VerificationError>;
export type ObservedDeck = {
  readonly contents: readonly { readonly label: string; readonly href: string }[]; // the section list
  readonly sections: readonly { readonly id: string; readonly content: readonly string[] }[];
};
export function assertDeckContent(observed: ObservedDeck, deck: PitchDeck): Result<null, VerificationError>;
```

**The pin is `site/pitch-deck.pin.json`: a `Data` commit and a SHA-256, and nothing else.**
`npm run fetch-pitch-deck` reads it, fetches `config/pitch-deck/pitchDeck.yml` at that commit from
`raw.githubusercontent.com`, converts it with the pinned `subzerodev-data-json`, compares the digest of
the resulting bytes with the pin, runs `readPitchDeck` on those bytes, and writes the baseline under the
ignored `site/generated/`. The host, the repository and the path are constants in the tool and are not in
the pin, so a pull request that edits the pin can only choose among commits of `Data`. It is the only
step before the build that uses the network, and the build reads only the file it wrote and the pin.

**The baseline file is one JSON object of three strings: `commit`, `sha256` and `json`.** `json` is the
converted document's exact text, which is what lets the build hash the original bytes again; a parsed
copy would have to be written out again first, and that need not give the same bytes. The tool writes the
whole file beside its final place and renames it over the old one as its last act, so there is never a
partly written baseline. Any failure exits non-zero and leaves the previous baseline, if there is one, as
it was. That file is not thereby approved for anything: the next paragraph is what decides.

**The build does not take the fetch step's word for the baseline** (`A8`). Adapter reads the pin when it
loads, through `parsePitchDeckPin`, and refuses to build on a malformed one the way it does on a
malformed `GITHUB_SHA`. It passes the pin to `pitchDeckBaselineValidator`, which accepts the file only
if it has exactly those three strings, its `commit` and `sha256` are the pin's, the SHA-256 of `json`'s
UTF-8 bytes is the pin's, and `readPitchDeck` accepts those bytes. Each refusal says which of these
failed and names `npm run fetch-pitch-deck`. When the file is not there, or is not JSON, the package's
loader fails before any validator runs, with a message that does not say what to do, so `npm run build`
runs a check first that does. That check is a convenience: a build started without it still fails.
Nothing in this uses the network or adds a dependency. The link check reads the baseline through the
same validator.

Tried on 2026-12-21 with the pinned landing-page package and a stand-in deck: a matching baseline built,
and a missing one, one for another commit, one with another digest, one edited by hand, one parsed and
written out again, and one cut short each stopped the build before `compose` was called.

**How the page reads the live document** *(from `S31`)*. The request is a `GET` with these settings and no others:

| Setting | Value | Why |
|---|---|---|
| `credentials` | `omit` | No cookie is sent |
| `referrerPolicy` | `no-referrer` | `Data`'s host is not told which page asked |
| `redirect` | `error` | The address is fixed. A redirect is a failure, not a hint |
| `cache` | `no-cache` | The browser asks the server whether its copy is current, on every load. An unchanged document costs a short reply rather than the whole file |
| `signal` | One abort signal, on an eight-second timer | The timer starts before the request and is cleared after the last byte, so it covers the body |

The body is read as a stream and its bytes are counted as they arrive, after the browser has undone any
transfer compression. As soon as the count passes `pitchDeckMaxBytes` the request is aborted and what was
read is dropped. `Content-Length` is not consulted, so a missing or false one changes nothing. A reply
with no body, a reply that ends early and a reply that is still arriving at eight seconds are failures
like any other (`X16`), and none of them causes a second request. No header is added to the request, so
the browser sends no preliminary one.

**No freshness is promised beyond that.** GitHub's network can serve the previous document for some time
after `Data` has deployed, and nothing here can prevent it. A reader sees an approved document either
way.

Tried in Chromium on 2026-12-21, against a local server: a body of exactly the limit was accepted; one
byte more without a length, an endless body, a stalled one and one arriving a byte at a time were each
stopped, the last two at the timer; a length stated too small or too large bypassed nothing; and a second
load sent the stored copy's validator and was answered `304`, still with one request.

**`assertDeckContent` compares everything the author wrote, in order.** The caller reads the page and
passes what it found; the function reads nothing. `contents` must be every section's `label` and `#id`,
in order. Each section's `content` must equal, with nothing missing, added or moved, the visible text and
link addresses of that section's fields **in the order the types above declare them**: `heading`, `lead`,
`points`, `steps`, `items`, `closing`, `links`; within an item or a step its text and status in the order
declared; and for a link, its label and then its address. A status is compared as the word a reader sees,
which is the value with its hyphens as spaces and its first letter capital. The expected list is built by
walking the deck rather than from a list of the fields worth checking, so a field added to the types and
forgotten by the renderer fails.

**Proving what `Data` serves** *(from `S30`)*. This site's own tests answer the request themselves, so
they are repeatable, and so they say nothing about the real address. `npm run check-live-deck`, a
command-line tool outside `src`, is what does. It takes the pin, or a commit and digest given to it, and
it changes nothing. It passes only if all of these hold, and it prints the observed value for each:

| | What is checked, against the real address |
|---|---|
| **L1** | The commit is the approved one: the document built from it has the digest the owner approved |
| **L2** | `Data`'s latest successful Pages deployment is of that commit, or of a later one whose deck file is unchanged |
| **L3** | A plain request for `pitchDeckUrl` answers 200 itself, with no redirect |
| **L4** | A real browser, on a page of this site's own published origin, can read it with the exact settings above. This is what shows the cross-origin permission is there and that no cookie or referrer is needed |
| **L5** | The served bytes pass `readPitchDeck` |
| **L6** | The SHA-256 of the served bytes is the digest in `L1` |
| **L7** | The served bytes equal, byte for byte, the JSON text in a baseline fetched for that commit |
| **L8** | The reply's caching headers and its age, recorded rather than judged |
| **L9** | The time, the commit, the deployment and every value above are in one block of output that can be pasted into a pull request |

`L2` and `L6` can fail for a few minutes after a deployment, while copies are replaced. The tool can be
told how long to keep trying; it reports how long it took, and running out of time is a failure. It never
runs in a pull request's checks, and **a session that cannot reach the address reports it as not run**.

**`renderPitchDeck` is under `C20`'s rule too: it refers to nothing outside its own body.** That is why
the class names reach it as an argument, built from `primitives` and the masthead package's heading
class, and why it carries its own escaping rather than calling `escapeHtml`. That is a second escaping
implementation, accepted because the alternative is a second renderer; a test holds the two equal over
the five characters `X5` names.

**`checkedLinks` takes the baseline's deck as a second argument** *(from `S30`)* and adds every absolute
address in it, and `pitchDeckUrl`. That gate asks only whether the address answers; it is not the live
check above. The links of a live document that differs from the baseline are
checked by `Data`'s own release, since no gate here runs when `Data` publishes.

### The application document

New on 2026-12-26 ([`S45`](30-slices.md#s45--an-application-document-is-accepted-or-refused-as-a-whole)). An
application page answers one company's role with evidence, at three reading depths made from one
document. **[`src/content/application.ts`](../src/content/application.ts) is the only definition of an
acceptable document**: its types, its limits and `readApplication`, which takes the JSON text and
returns the document or every fault found in the first stage that fails (size, JSON, shape, then what
one part says about another). The file imports nothing, so `Data` can fetch it at a pinned commit.

[`src/app/application.tsx`](../src/app/application.tsx) draws a document at
`/applications/<slug>/`, `/applications/<slug>/evidence/` and `/applications/<slug>/full/`
([`S46`](30-slices.md#s46--an-application-reads-at-three-depths)). These addresses are not in `N1`'s list
or the menu, are marked `noindex`, and only their own pages carry the document. Unlisted is not private:
anyone with the address can read them.

The release site's documents are the ones [`site/applications.pin.json`](../site/applications.pin.json)
names, each by a `Data` commit and a SHA-256 ([`S49`](30-slices.md#s49--an-application-is-published-from-data)).
`npm run fetch-applications` is the only step that fetches them; the build reads the fetched files, and
refuses one that is missing, is not the pinned bytes, is not a regular file, or whose slug is not its name.
A preview of private documents may be held to the same checks by a pin kept outside the repository
([`S49`](30-slices.md#s49--an-application-is-published-from-data)).

| Id | Guarantee |
|---|---|
| AP1 | The full depth contains every section and block as written, with every canonical claim, metric and requirement reachable. A shorter depth is only blocks its view names, in that order, each under its own section, so a claim carries the same words, figures and caveat at every depth. |
| AP2 | A document is refused on an unknown field or block kind, a repeated or dangling id, an address that is not canonical https, or text over its limit. Text is never read as markup. Rendered anchors are unique and cannot collide with the shell or embedded document, even when a shorter view returns to a section. |
| AP3 | A claim that is not `proposed` and every metric rest on at least one source that is not `pending`. Only public evidence has an address. A metric states its scope and date. |
| AP4 | Every requirement has exactly one mapping and appears on the full page. A mapping that is not `pending` names at least one non-proposed claim with non-pending evidence. |
| AP5 | Nothing about a particular company, role or person is written in code. A second application is a second document. A build refuses duplicate application slugs before emitting pages. Each depth has its own canonical and Open Graph address; the active route owns its title, description and robots metadata on both direct load and SPA navigation. |

**A shorter depth may instead have sections written for it** (2026-12-26), where the owner wrote that
version separately; `AP1`'s rule about picked blocks then does not apply to it, and keeping its figures in
step with the full one is the owner's review. All block validation applies equally to these sections and
the full dossier. Inline links obey the same canonical credential-free HTTPS rule as structured links;
bold, emphasis, code and links are drawn as elements and never as HTML. Lists may preserve ordered
numbering. A section may carry a heading level and be an optional disclosure, and a section of a heading
alone keeps a chapter's place. A diagram block holds Mermaid source.
[`tools/draw-diagrams.mjs`](../tools/draw-diagrams.mjs) draws it while the site is built, in a headless
browser with the network off, and only that application's pages carry the result, inline: showing it makes
no request and runs no script. A source Mermaid cannot read fails the build, and a build with no diagram
starts no browser. Under the picture stands its text: a chart's exact values, or, folded, a diagram's
nodes and relationships, and always the original source. The exact data comes from a bounded reader of
flowchart, `xychart-beta` and pie source
([`src/content/application-diagram.ts`](../src/content/application-diagram.ts)); other source shows as
source alone, and the Markdown importer refuses it.

External application documents are accepted only in preview mode. The private application preview
and ordinary preview are separate trees: a successful build promotes its complete staging tree rather
than overlaying prior files; a failed promotion restores the previous tree if possible. Removing an
application from a successful private build removes every one of its routes. The private preview is
for local review, not a publication or Docker build context. `npm run preview -- --applications <directory>`
serves it on loopback; the ordinary preview never serves that tree. A failed initial build must not
start a server on an earlier tree of unknown provenance.

The private Markdown importer accepts an explicit owner-specific projection specification outside this repository. It classifies every source line, validates table widths, exact depth sections and source-reference IDs, and keeps the private source register, row-level requirement mappings, exclusions and normalization receipts in a separate private audit. Only the application JSON enters the private preview. The audit is not published or embedded; imported candidate copy does not invent AP3/AP4 approvals or classified public claims. The importer refuses missing/duplicate markers, unsupported blocks, malformed tables, dangling source references and mismatched expected counts. A claim's words being true, and a shorter wording staying within what its evidence supports, are the owner's review; no check here can establish either.

## Persisted schemas

**None.** There is no database, no collection, no file this repository writes and reads back, and no
runtime state. Every value above is a compile-time constant materialised into HTML by the build. A
Contact message is not an exception: it passes through the Worker and is stored nowhere by it (`W5`). Nor is
a JobHunter private package, which passes through the private handler (`H3`).

Four things resemble persistence and are not:

| Thing | Where it lives | Migration story |
|---|---|---|
| `Project` inventory and `Testimonial` collection | Two versioned JSON documents in this repository, read at build time | Re-read and re-validated on every build. There is **no migration path and none is planned**: the envelope carries a `version`, the schemas are strict, and a document at an unrecognised version or carrying an unknown key fails the build rather than being read leniently. That is the correct response to hand-edited content — the author is present and can fix it, which is exactly the condition under which lenient parsing is a liability. |
| Build marker | Injected by Artifact into each emitted document | No existing data. Every artifact is regenerated per commit; an older artifact is replaced, never migrated. |
| Server configuration | Emitted by Artifact beside the output tree, never into it (`R6`) | Regenerated per build from the same source. Nothing reads a previous build's copy, and it is never published. |
| Registry tags | The image registry | A commit tag is written once and never rewritten — the image it names is immutable. `latest` moves and is never an identity. No tag is ever migrated; an old tag stays resolvable, which is what makes a rollback expressible. |

`ProjectId` values are never reused and never renumbered, so no rename or remap path exists to
define.

---

## Public signatures

Internal helpers are out of scope. Only surfaces crossing a module boundary appear.

### Content

**Content's public surface is [`src/content/index.ts`](../src/content/index.ts).** The declarations
are spread across the module by concern: `stageOrder` in
[`stage-order.ts`](../src/content/stage-order.ts); `primarySlogan` and `apexFooterQuote` in
[`copy.ts`](../src/content/copy.ts); `sourceUrl` in [`links.ts`](../src/content/links.ts); the two
document validators in [`documents.ts`](../src/content/documents.ts); the two semantic validators in
[`validate.ts`](../src/content/validate.ts); `parseCommitId` in
[`commit.ts`](../src/content/commit.ts); `projectTotal`, `countByStage`, `ecosystemTree`,
`contaminationForest`, `sinceYear` and `testimonialTotal` in
[`derivations.ts`](../src/content/derivations.ts); `resolvedHomes` in
[`resolved-homes.ts`](../src/content/resolved-homes.ts); and `linkCheckExemptions` and `checkedLinks`
in [`checked-links.ts`](../src/content/checked-links.ts). `redirectDocuments` joins `sourceUrl` in
[`links.ts`](../src/content/links.ts). `cvOutboundLinks`, the
CV and portfolio document validators and `validateCv`/`validatePortfolio` are withdrawn.

**There is no unvalidated export in this contract.** There were two until 2026-08-11 — `projects` and
`testimonials`, hand-authored arrays in TypeScript — and both are gone. The hand-authored content now
lives in two versioned JSON documents outside the module graph (*The content documents*, below), and
the only way into it is a validator.

**The two document validators are Content's entry points, and each is two checks in sequence.**
`Validator<T>` is `subzerodev-data-json`'s type — `(raw: unknown) => { ok: true, value: T } | { ok:
false, message: string }` — and the package's loader is what calls one. Each validator first decodes
the document **structurally**, through a Zod schema over its envelope and record shapes, then hands the
decoded records to the **semantic** validator below it. That separation is the point: JSON makes
strings and numbers available, and `validateInventory`/`validateTestimonials` are what earn the domain
guarantees on top of them. A structural failure short-circuits; a semantic failure is flattened into
the single `message` the `Validator` contract permits, joining every `ContentError` rather than
reporting the first, so `A5`'s report-every-error property survives the narrower return type.

`projectsDocumentValidator` takes a `BuildContext` and returns a validator, because `Year`'s
constraint is relative to the build's UTC year and the context is not available where a module
constant would be — the inventory's `Project.year` is the one place that type appears.
`testimonialsDocumentValidator` needs none and is a constant.

**Every semantic validator remains exported and remains the semantic half.** They are still callable
directly and the tests do so; what changed on 2026-08-11 is that **production reaches them only
through a document validator**. Each is total over well-typed input
and returns every violation rather than the first. `validateTestimonials`'s violations are an empty
`quote`, an empty `author`, an empty collection and a malformed `url`.

`testimonialTotal` takes the validated `Testimonials` and is what keeps the count on the apex a Content
derivation rather than a typed literal (`X1`), on the same footing as `projectTotal`.

**The brands are still applied rather than earned**, which is why the *Error semantics* table
anticipates raw values that fail their own constraints: the Zod schemas decode to `readonly Project[]`
and `readonly Testimonial[]` by assertion at the transform, and the brands gate the derivations while
runtime validation stays the semantic validators' alone.

Every function other than the two semantic validators and `parseCommitId` takes a validated value —
an `Inventory` or a `Testimonials` — and only the matching validator can produce one. They are total
on that input and return no error. The two semantic validators are the validating entry points into
the module's data.

**`checkedLinks` is the one derivation whose output leaves the render path**, and it is the single
definition of `V4`'s set: one entry per `ResolvedHome`, one for `sourceUrl`, one per
`redirectDocuments` target, one per entry of the masthead package's preset ecosystem list, and
one per Contamination story source and Project Atlas link — **less
the addresses `linkCheckExemptions` names**. Beside the inventory it takes the deck (`S30`) and the contact channels (`S50`): the redirect
targets are a Content constant, and the ecosystem addresses are read from the preset's exported
`ecosystem` ([`U12`](#u12--the-masthead-packages-surface)), which is **Content's
one import from the package** and is not a repository module, so `C1` is untouched. That list is the one place the row's
addresses are written, and the row on the page is rendered from the same package version, so the gate
and the page cannot disagree about which addresses exist. It is non-empty because `sourceUrl` is
unconditional and because no exemption may name `sourceUrl` (`C19`). The CV half, `cvOutboundLinks`,
is withdrawn with the CV.

**The subtraction happens inside `checkedLinks`, and that placement is the whole point of the
mechanism.** It replaced an informal `.filter()` written in the live link-check test, which was
accepted in session on 2026-08-21 and recorded nowhere — an arrangement that put the tree outside
`V4` and `C17` at once, because a test that removes a target is a test assembling its own list. With
the subtraction in Content, `C17` is **strengthened** rather than carved out of: there is still
exactly one enumeration, the exemptions are part of it, and the gate's caller passes
`checkedLinks(inventory)` unmodified. A future exemption is therefore an edit to a reviewed
module constant rather than a line inside whichever test happens to be red.

**An exemption removes a URL from the gate, never from the page.** Composition renders what the
content documents carry and consults nothing here; `V4` narrowing is not a licence to stop
publishing a link, and a reader of the emitted document cannot tell an exempt address from a checked
one. That asymmetry is deliberate — the exemption is an admission about what can be *verified*, not
a claim about what is *shown*.

**It does not deduplicate, and that is deliberate.** `portfolio.subzerodev.com` is carried by the
inventory's `portfolio` record, by the `/portfolio/` redirect target and, as the preset decides, by the
ecosystem row, so a dead address there raises an error naming each place that carries it — which is
correct, because each is a place someone must edit. Deduplicating would report one and leave the others
to be found later.

**A `CheckedLink` is not a promise the link is on the page.** `checkedLinks` enumerates what the
inventory, the redirect targets and the ecosystem row carry; whether a composer renders a given one is
Composition's, and `V4` is deliberately the wider set there. The reverse direction is the one that
would ordinarily be a defect — a rendered outbound URL that `checkedLinks` does not enumerate is outside
every gate — which is why the ecosystem addresses are read from the same preset export the masthead
is rendered from, rather than listed here.

**`Testimonial.url` is the one rendered outbound URL that is deliberately outside this enumeration**,
and it is an exclusion rather than a gap. A testimonial's standing is *unsettled by design* — the
collection mixes real lines with invented ones and the page labels neither, which is the carve-out
`00-brief.md` § *Source material* item 4 protects. A gate that fetched the citation would make this
repository assert something about the quote it exists not to assert: a green `V4` would be evidence
the source is real, and a red one would put a *fabricated* attribution's absent source on the same
footing as a dead project site. `checkedLinks` therefore does not take `Testimonials` and never
should. What it costs is stated plainly: a testimonial citation is an outbound link on a published
page that no gate observes, on the same footing as a `linkCheckExemption` but for a different reason —
the exemption admits an address cannot be *verified*, this admits an address must not be *asserted
about*. Ruled 2026-08-23; see [`90-decisions.md`](90-decisions.md).

`parseCommitId` is here because Content owns `CommitId` and Artifact depends on Content for that type.
It returns `null` rather than an error variant: its one caller turns that into `CommitIdMalformed`, and
a second error vocabulary for a single-condition parse would buy nothing. It is the **only**
implementation of the 40-hex rule; a second one is the drift *Single ownership* forbids.

`stageOrder` is the lifecycle order, length 6, covering `Stage` exactly once.

**`sourceUrl` is the address of the repositories behind the ecosystem**, and is Content's for the
reason every other URL here is: a URL is data, and Content is where data has a home. It is a constant
rather than an inventory field because it addresses the **account**, not a project — modelling it as a
`Project` to reach `Home` would put a row in the ecosystem list and a `stage`, a `line` and a
`question` on something that is none of those. It is written once and Composition never restates it.

**It was deliberately outside `V4` until 2026-08-21, and it no longer is.** `checkLinks` ran over
`resolvedHomes(inventory)` alone, and `sourceUrl` produces no `ResolvedHome` — there is no project it
belongs to, and a synthetic `projectId` to carry it would be a `ProjectId` naming nothing. That cost
was accepted on 2026-08-07 and stated here plainly: it was the one outbound link on the page no gate
checked, verified `200` by hand on the day. **The decision is reopened rather than replaced**, on
evidence the original ruling could not have had: the CV route brings eighteen further outbound
addresses onto this site, so the exposure the 2026-08-07 ruling weighed as one link is nineteen. The
widening it declined — `checkLinks` over a `{ label, url }` shape rather than a `ResolvedHome` — is
what `CheckedLink` now is, and `sourceUrl` enters `V4` through `checkedLinks` with it. See
[`90-decisions.md`](90-decisions.md), 2026-08-07 and 2026-08-21.

What did **not** change is the brief's clause: *Definition of done* requires every outbound **project**
link to resolve, and neither a code-forge account page nor a CV's employer link is one. `V4` is now
wider than that clause rather than exactly it, which is the safe direction for a gate to be wrong in.

**It is still the one value in this contract guarded by a throw, and that is the exception the
*Types* section points at.** The throw is unaffected by the widening above: it checks the literal's
**shape** at module load, before any network exists and before `checkedLinks` can be called, while
`V4` checks whether the address **answers** — two different faults, caught at two different times.
`sourceUrl` is validated where it is declared — parsed through `URL`,
required to be `https:` — and a literal failing either check raises a bare `Error` at module load.
Content has no other throwing path and no `ContentErrorCode` covers this: a `Result` returned from a
module-level constant has no caller, which is the same shape that made `A5`'s handling a process exit
rather than a returned error. The consequence is stated rather than hidden — a malformed `sourceUrl`
fails the build through an uncaught exception during Adapter's module evaluation, **not** through
`A5`'s report-every-error-then-exit path, so it is the one content fault that does not arrive
alongside the others. The alternative was no check at all on a link no gate reached; with `V4` widened
that alternative is weaker still, because an unparseable literal would now reach `checkedLinks` and
fail a networked gate minutes later instead of the build immediately. Recorded on 2026-08-08 and
retained on 2026-08-21; see [`90-decisions.md`](90-decisions.md).

#### The content documents

Two files, declared to the package rather than imported by it. Their paths, ids and cache policy are
in [`site/sources.public.yml`](../site/sources.public.yml) and their shape is in the Zod schemas in
Content — **neither is restated here**, because both are in the tree and a copy in this document is the
one that rots. What this contract states is what the tree cannot:

- **The envelope carries a `version`, and the schemas are `.strict()`.** An unknown key is a failure,
  not an ignored field, and a document at an unrecognised version fails rather than being read
  leniently. Both are deliberate: this is hand-edited content with no migration story (*Persisted
  schemas*), so the only safe response to a shape nobody wrote on purpose is to refuse to build.
- **The documents are read at build time only.** `at: build` in the source map is what makes that
  checkable; nothing in the emitted artifact reads them, and the brief's no-network-in-the-build
  non-goal is what forbids any other origin for them.
- **The cache policy is `manual`.** The build is expected to re-read them every time. A time- or
  mtime-based policy would make a content edit's arrival on the page depend on a clock, which is the
  one thing an author changing a `line` must not have to reason about.
- **They are the *only* source of `Project` and `Testimonial` values.** No TypeScript
  module carries one, which is what makes `C14` a rule about validators rather than about records
  (*Invariants*).
- **`cv.json` and `portfolio.json` are withdrawn** with the 2026-12-19 amendment, with the
  `provenance` field that named their sources. The canonical CV and portfolio documents are the `Data`
  repository's, read by the Portfolio site; this build reads neither and links out.

`site/dist/` is build output and is git-ignored; a stale document under it is not a content source and
nothing reads one.

### Presentation

**Presentation's public surface is
[`src/presentation/index.ts`](../src/presentation/index.ts)** — `palette` and `themeColor` in
[`palette.ts`](../src/presentation/palette.ts), `primitives` in
[`primitives.ts`](../src/presentation/primitives.ts), `iconDataUri` in
[`icon.ts`](../src/presentation/icon.ts), and `stylesheetFor` in
[`stylesheet.ts`](../src/presentation/stylesheet.ts).

**`stylesheetFor` reads the referenced set out of the body rather than being told it.** It collects
which `primitives` class names occur in `body` **as a class token**, and starts with the token block
followed by exactly those primitives' `rules`, in `PrimitiveName` declaration order. **Nothing else is
emitted** — there is no non-primitive rule and no per-body extension. A class in the body that is not a
primitive contributes nothing, which is what
leaves `X4`'s
`ClassWithoutRule` half with teeth against a class Composition wrote by hand; the
`SelectorWithoutUser` half becomes structurally true **over the primitives**, because a primitive's
rules reach the stylesheet only when its class is already in the body. The token block is not covered
by that argument, and is not covered by the invariant either: `X4`'s second half is over class
selectors and the block carries none. That is the sense in which `X4` verifies a property rather
than enforcing one — `P6`.

It is pure and total: no body is malformed for its purposes, and an empty referenced set yields the
token block alone.

**The token block.** It declares exactly these custom properties on `:root`, and one further `:root`
rule applying `--bg` and `--fg` as the document's background and colour and setting the root font size
to `112.5%` — 18px at the browser's default, the Journal's root size, written as a percentage so a
reader's own default still scales it (`S26`, 2026-12-21). Every `rem` below is of that root. Three
more rules follow it, all on the root element and all keyed to an attribute the enhancement script
sets from the reader's stored choice (`S27`): `:root[data-theme="light"]` re-declares the five colour
properties from `lightPalette` and sets `color-scheme: light`, and `:root[data-text-size="large"]` and
`:root[data-text-size="small"]` set the root font size to `125%` and `100%` — 20px and 16px, the
Journal's. With the script never executed the attributes are absent and the page is dark at `112.5%`.
Since the same slice it also carries one `body` rule zeroing the browser's default body margin: once the
page stopped centring a column, that margin was the only space above and beside the masthead, and
the Journal has none. It is a type selector, so `X4` does not reach it either. That rule is the token
block's and not a primitive's for two reasons: a custom property on its own paints nothing, and a
dark-first page whose background is set inside a primitive has a light viewport gutter outside it.
Nothing else is in the block, and it carries no class selector. The five colour values are emitted from `palette`, and the light rule's from `lightPalette`, rather than written a
second time. `lightPalette` has one home, [`palette.ts`](../src/presentation/palette.ts), holds the masthead package's SubZeroDev preset `lightTheme` colours and so the Journal's, and a test holds the two equal (`S27.4`); `--rule` is exempt from `P2`'s contrast half in light as in dark.

| Property | Value | |
|---|---|---|
| `--font-sans` | a sans stack of locally-resolved faces | prose |
| `--font-mono` | a system mono stack | the **`meta` register**: record labels (`year`, `stage`, `ProjectId`, `escapedFrom` edges), section indices, derived counts, the header tagline and the link rows. Reserved to one primitive by `P7`. It is **not** the manifesto or a project's `line` — this row read "never prose" until 2026-08-08, which the composition's tagline, counts and navigation had never satisfied |
| `--step--1` | `0.85rem` | |
| `--step-0` | `1rem` | body |
| `--step-1` | `1.25rem` | |
| `--step-2` | `1.563rem` | the threshold `P2` names |
| `--step-3` | `1.953rem` | |
| `--space-0` | `0.75rem` | |
| `--space-1` | `1.17rem` | |
| `--space-2` | `1.83rem` | |
| `--space-3` | `2.86rem` | |
| `--space-4` | `4.47rem` | |
| `--measure` | `34rem` | |
| `--bg` | `palette.bg`, `#111113` | |
| `--fg` | `palette.fg`, `#F3F1EC` | |
| `--fg-muted` | `palette["fg-muted"]`, `#9A989F` | |
| `--rule` | `palette.rule`, `#2B2B31` | exempt from `P2`'s contrast half, by name |
| `--link` | `palette.link`, `#6FD3FF` | |

Both scales are the single 1.25 ratio the ruling settles, a spacing token advancing two steps of it.
**The step indices are fixed by two statements in that ruling and are not a free choice**: the measure
is "roughly 65 characters at `--step-0`", which puts `1rem` at index 0, and `P2` requires 3:1 at
`1.563rem` and above, which is WCAG's large-text threshold and therefore index 2 at a 16px root. At
the 18px root `S26` set, `1.563rem` is about 28px, above that threshold, so `P2`'s 3:1 clause is
stricter than WCAG requires there and no weaker. The
`0.8rem` step takes `--step--1` as a consequence. The spacing indices run from 0 over the same five
values.

**The block declares the whole scale; a primitive draws on as much of it as it needs, and several
properties have no user.** `--step-1`, `--step-2`, `--step-3`, `--space-3`, `--space-4` and `--measure`
are emitted into every document and referenced by no rule, because the primitives express fluid sizing
and spacing as `clamp()` over the scale's endpoints rather than by naming a single step. That is
declaration, not drift: the scale is the authored ratio the ruling settles, and a step with no user
today is the next author's to reach for rather than a value to re-derive. `X4`'s `SelectorWithoutUser`
half does not reach the token block — it is over class selectors, and the block carries none — so
nothing here is asserted, and nothing is claimed to be. This paragraph was added on 2026-08-08, after a
`/reconcile` pass found the annotations in the table above describing users that several of these
properties did not have.

The two font properties are named here and their stacks are not, because no assertion turns on which
faces they list. A stack may name a face that is not installed anywhere by default — naming one is a
preference the browser resolves locally, not a load, so the stack simply falls through to the next
entry. What does turn on them is `P1` — neither may reference a webfont or an `@font-face` rule —
and `P7`, which reserves `--font-mono` to one primitive.

`themeColor` **is** `palette.bg`, not a second literal of the same colour, and Adapter reads it from
here (`A7`). `iconDataUri` is an inline SVG letterform — the glyph `0` — in `--fg` on `--bg`, encoded
as a data URI; being a `DataUri` is what discharges `A2`.

### Composition

**From 2026-12-23 App takes the content from three functions here**: `renderApexSections` for the four
content pages, `investorsContent` for the deck and its script, and `composeMiss`. `composeApex` and
`composeInvestors` were removed by `S38`, so where this section says *the apex* carries the four
sections, or carries a script element, read the four content pages.

**Composition's public surface is
[`src/composition/index.ts`](../src/composition/index.ts)** — `composeApex` and `composeMiss`, each
in the file its route names, and, from 2026-12-20, `apexMastheadInput` beside `composeApex` (below). `composeCv` and `composePortfolio` are withdrawn with the 2026-12-19
amendment.

These three functions and `ComposedRoute` above are the module's entire public surface. All three are
total, and none performs I/O: a validated document cannot be malformed by construction.
`composeApex`'s one throw is a backstop `X13` keeps unreachable, described below.

**`apexMastheadInput(inventory, origin)` builds the masthead input, and `composeApex` renders what it
returns.** It is pure and total, and returns the core's `MastheadInput`: this site's four values —
`brand` `{ text: "SubZeroDev", href: "./" }`, the meta line built from `sinceYear(inventory)`,
`primarySlogan`, and the four section tabs, then a `For Investors` link to `./investors/`, as `localNav` — plus the preset's `ecosystem`, with
`current: true` set on the entries whose `href` has `origin` as its origin and on no other, the
preset's `ecosystemLabel` as the ecosystem row's label, and the preset's `darkTheme` as `theme` with `spaceInlineInset` set to `"0"` (`X12`). It
also sets `slots.asideHtml` to the reading controls and `extraCss` to the controls' styling, the light colours and the local
navigation row's look, both fixed text from `src/composition/reading-controls.ts`, and sets no other
slot (`X12`). It is exported so that `X13`'s test validates exactly the
value the page is rendered from, rather than a copy of it.

`composeApex` calls `renderMasthead(apexMastheadInput(inventory, origin))`, puts the returned `html` at
the top of the body — after `X10`'s script, which is the body's first element — and appends the returned `css` after `stylesheetFor(body)` to form the route's
stylesheet. **On an error result it throws a bare `Error` naming every error's code and path** — a
backstop, not a path: `X13` runs that same call in the test stage, which every build job needs, so a
preset or a pin bump that fails validation goes red on its pull request with the field paths named,
and the build never starts. This is the footing `P5` gives the landing-page package's `</style` throw.

The footer's outbound row is **this site's markup over the same flagged list**: the preset's entries in
order, through `link` and `link-current`, followed by a `Projects` link to `sourceUrl`. The package
renders no footer, and the GitHub account is not in the preset, so the row is Composition's — but its
site entries come from the one list the masthead is rendered from, never from a second list. The
apex's section headings carry the package's page-heading class. The surface all of this calls is
[`U12`](#u12--the-masthead-packages-surface).

**Flagging by origin is this site's, and it is a filter, not a lookup that can fail.** The preset
decides which entries exist; `apexMastheadInput` decides only which of them is this site, from the
`origin` `composeApex` already takes for `X6`. A preset with no entry at this origin yields a row with
nothing current, and `X12` turns that red; one with two is a `current-not-unique` error, and `X13`
turns that red first. `brand.href` is the relative `./` because the apex is the root of the published
tree on both targets and the Pages preview need not sit at a host root; it is not an HTTP address, so
`C17` does not reach it.

**The values it passes are plain text, and escaping them is the package's obligation.** That covers
the preset's link labels and addresses as well as this site's four values. `X5` still
holds of the emitted body: a test passes a brand and a slogan carrying `<`, `>`, `&`, `"` and `'`
through the package and asserts none arrives unescaped, so a package release that stopped escaping
fails here rather than on the page. **The package receives no `Inventory`** — only the derived meta
line as a string — so `X1` is satisfied in Composition, where the year is derived, and the package
cannot type one.

**`composeApex` composes the whole apex, testimonials included.** It takes a `Testimonials` for the
same reason it takes an `Inventory` — Composition holds no content of its own, and the testimonials
section is one of the apex document's four sections rather than a document of its own. It renders every
`Testimonial` in input order and knows nothing about who any of them are: no `author`, `quote`,
`role`, `organization` or `url` appears in Composition's source, which is what `X8` asserts. Site copy
it does carry, on the same footing as the manifesto's — the section heading and the fixed `Source`
link text are this site's words, and only the quoted people's words and their citation are
parameterised.

**The four sections are selected, not stacked.** All four are in the emitted body; the `view` primitive
is what shows one at a time, in CSS, with no script (*Types* § *Presentation*). That is
a Presentation rule reached through a class Composition writes, not a Composition mechanism, so nothing
in this section describes it beyond naming where it lives. The tab links that select them are the
masthead's local navigation row: Composition supplies their anchors and labels, and the package lays
them out.

Each composer produces its `bodyHtml` first, referencing classes only through `primitives` and the
package's output, and obtains `stylesheet` by calling `stylesheetFor` on that same body, followed on
the apex by the package's `css`. Composition therefore never states which primitives it used, and a
route whose stylesheet describes a primitive its body does not carry is not expressible (`P6`).

`composeMiss` takes no inventory because the miss document displays nothing derived from one — it is
the one route with no masthead. If it ever must — a project count, the since year, the masthead —
that is a contract amendment, not an implementer's call, because a composition with no data cannot
carry a derived figure.

**Adapter supplies every validated document.** Each composer takes what it needs as parameters;
Composition never validates, never imports a document validator and never reads the environment. See
*Adapter* below and [`U8`](#u8--the-validateinventory-call-site-and-load-time-failure).

**No outbound nav entry is derived from the inventory any more.** The masthead's Blog entry was
resolved by looking up the `publishing` record's home, which made it the one rendered link whose
absence no gate could turn red. The ecosystem row's entries are the preset's, so that lookup, `homeOf`,
`renderOutbound` and the test that guarded the `publishing` id for the masthead's sake are withdrawn
with it. The inventory's `publishing` record is unaffected and still appears in the ecosystem list.

**`composeApex` also emits the JSON-LD block (`X6`), which is why it gained an `origin` parameter on
2026-08-07.** The block is in the **body**, not the head, because the package owns the head and its
metadata set is closed — there is no field for an arbitrary element, the same fact that made the build
marker Artifact's. `<script>` is flow content and is conforming in `<body>`, so this needs no exception
to the output-shape rules the design asserts about itself. `composeMiss` emits none: a not-found
document is not an `Organization`, and `X6` says so rather than leaving it to taste.

**The CV's `Person` block is withdrawn with the CV.** `/cv/` is a redirect document now and carries no
script element (`R8`), so the apex's `Organization` block is again the only JSON-LD on the site.

`origin` is a **parameter rather than an import** because `X2` confines Composition to Content,
Presentation and the masthead package, and the site origin is Adapter's (`A1`). Passing it keeps that edge closed. It is typed
`string` and not `AbsoluteUrl` deliberately: Adapter's `origin` is declared as a string literal so
`A1` can assert the concatenation, and branding it would ripple through every metadata field for a
value that never crosses into the package on this path. The brands exist to guard the package
boundary, and this is not one. What the object's `name` and `description` say is owner-supplied copy,
transcribed at slice time like every other route string.

### App

**App is [`src/app/`](../src/app/)**, new on 2026-12-23. It has two ends. At build time
[`build.tsx`](../src/app/build.tsx)'s `buildApp` validates the content, renders every page of `N1` to
HTML, bundles the client script and hands the tree to Artifact;
[`tools/build-app.mjs`](../tools/build-app.mjs) is what `npm run build` runs. In the browser
[`client.tsx`](../src/app/client.tsx) takes the served page over.

It imports Content, Presentation, Composition, Artifact's `finalizeArtifact`, the masthead package
(its React entry point included), React, React Router and Vite, and Contact's field validator. It
holds `origin` itself. It takes the `Validator` type from `subzerodev-data-json`. Nothing imports
App but its build tool and tests.

**Composition still writes the content; App never does.** The four content pages and the deck reach App
as finished HTML strings, which it inserts as they are, so escaping them stays Composition's (`X5`).
App's own markup is the frame around them, the reading controls and the Contact form, whose text React
escapes. Page titles and descriptions are App's, except `/investors/`'s, which are the deck's.

**A failure ends the build with nothing published**: a malformed commit, pin or content document, a
masthead the package rejects, a bundle without its one entry, or Artifact's error. `buildApp` throws,
and a partly written output directory is never uploaded.

**`{ signal, navigateHash }` is the whole of what a page's script is handed** (`N6`). Anything drawn by
another package on one of these pages has to accept the same two, which is a requirement on
`SubZeroDev.Platform.UI.Presentation` before `S33`: its `stageSource` accepts neither today, and its
`R10` says the stage writes the address by `history.pushState`.

### Contact

**Contact is [`src/app/contact-form.tsx`](../src/app/contact-form.tsx) and
[`turnstile.ts`](../src/app/turnstile.ts) in the page, and [`worker/`](../worker/) behind it**, new on
2026-12-23. The two meet at one address, `/api/contact`, on the page's own origin. The replies'
statuses and codes are [`worker/contact.mjs`](../worker/contact.mjs)'s to state; `W1` to `W10` are what
they have to keep true. The Worker imports nothing from `src`. The page imports the Worker's field
rules and nothing else of it.

**The Worker's reply to `GET` says whether it is configured, not whether mail will arrive.** It
reports ready when its secret, its addresses, its rate limit and its mail binding are all present, with
the commit it was deployed from. It does not call Turnstile or the mail service to find out (`V22`).

**Setup outside this repository, and the recovery steps, are in
[`worker/README.md`](../worker/README.md)**: the Turnstile widget, the verified sender and inbox, and
the names of the settings the deploy needs.

**The other channels are data and two components.**
[`site/contact-channels.json`](../site/contact-channels.json) says which are on,
[`contact-channels.ts`](../src/content/contact-channels.ts) in Content is its one validator and builds
the addresses, and [`contact-channels.tsx`](../src/app/contact-channels.tsx) and
[`chat.tsx`](../src/app/chat.tsx) in App draw them. A channel is `null` or on; there is no third state
and no switch at run time, so turning one off is a release. Turning one on, checking it and turning it
off are in [`docs/contact-channels.md`](../docs/contact-channels.md).

### Private

**Not built yet.** JobHunter's `S29` builds it here, in a directory of its own beside
[`worker/`](../worker/). It is one Cloudflare Worker, `subzerodev-private` (proposed), which imports nothing
from this repository and is imported by nothing.

**Its routes** (proposed) are everything under `/private/` on the apex and on `www`:

| Address | Method | What answers |
|---|---|---|
| `/private/<grant>/` | `GET`, `HEAD` | The package's first page, if JobHunter allows it |
| `/private/<grant>/<path>` | `GET`, `HEAD` | One page, file or download of the package, if JobHunter allows it |
| `/private/` | `GET`, `HEAD` | The handler's readiness, as JSON: `code` and `revision`. Ready means its settings are present; nothing is asked of JobHunter, and nothing is said about it |
| anything else under `/private/`, or any other method | | The refusal |

- JobHunter issues links on the apex. `www` is routed as well so that a link retyped there still works.
- The route patterns name no scheme, so a plain `http` request also reaches the handler, which refuses it.
- A grant without the slash after it is refused, since relative links would resolve against the wrong
  address. JobHunter writes the slash.
- A query is ignored and is not passed on.
- `podcasts.subzerodev.com` and the Pages preview have no such route. The first reaches the container, so
  `H11` covers it. The second is GitHub's, and no claim is made about its logs.

**Its one request, to JobHunter,** is JobHunter's `serve(grant, path) → bytes, contentType | NotFound`. The
handler sends the path as it received it; JobHunter decides what it names. The request goes to a fixed
address over HTTPS, carries the handler's credential, and has the grant and the path in its body and never
in its address, so that no log on the way records them. The exact format is agreed with JobHunter
([`U16`](#u16--what-the-private-handler-still-needs-settled)).

**The replies:**

| What happened | Reply |
|---|---|
| JobHunter allowed it, and the whole answer arrived in time and within the size limit | 200, JobHunter's bytes and content type, unchanged |
| JobHunter said not found: denied, revoked, untrusted key version, unknown path | The refusal |
| JobHunter was unreachable or slow, refused the credential, redirected, or gave an answer that is not a recognised allow | The refusal |
| The answer had no content type, stopped early or was too large | The refusal |
| A setting is missing, or the handler itself failed | The refusal |

**The refusal is one reply**: status 404, one fixed plain-text body, and the same headers every time. It does not
retry, and it names no reason anywhere, a log included.

**The limits.** JobHunter has 10 seconds to deliver its whole answer, headers and body, counted from when the
handler sends its request (owner, 2026-12-30). The limit does not time the reader's own download, which starts
after it. The size limit is 25 MB, and is provisional until `V28` passes.

**A reply is always whole.** A `Range` or a conditional header is ignored, no validator such as an `ETag` is
sent, and so there is never a 206 or a 304. A 304 would let a stored copy be used, and there should be none.

**Setup outside this repository** belongs in a README beside the handler, as Contact's does.

### Adapter

**Removed by `S38`.** What follows is the record of the module as it was.

**Adapter is [`site/landing.config.ts`](../site/landing.config.ts)**, which declares `origin`,
`RoutePath`, the two path constants and the default export the package CLI loads.

`RoutePath` is declared **here**, not in Content or Composition, because the set of paths this site
declares is Adapter's alone. Each path constant is written `satisfies RoutePath`, which is
what makes an undeclared path a compile error rather than a review finding; `tests/types/route-path.type-check.ts`
pins the union by mutual assignability so that adding or removing a member fails the typecheck with no
`@ts-expect-error` available to suppress it.

**`cvPath` and `portfolioPath` are withdrawn.** `/cv/` and `/portfolio/` are answered by Artifact's
redirect documents (`R8`), which are not routes, so Adapter declares nothing for them and imports
nothing about them. `portfolio.subzerodev.com` remains the inventory's `portfolio` record with an
`own` home and remains in `checkedLinks`.

**The default export is a `LandingPageDataConfig`, not a `LandingPageConfig`** — this changed with the
2026-08-11 migration to JSON content and is the largest interface consequence of it. Adapter no longer
*holds* a configuration; it declares two build-time **sources**, each paired with the validator that
gives it a type, and a **`compose` callback** the package invokes with the validated data. `config`
therefore exists only as that callback's return value, once per build, after validation has already
succeeded. The package's `defineLandingPageData(sources, config)` is what constructs it, and
`LandingPageDataSource<T>` makes the validator **required**: `T` is this repository's claim about JSON
the package never authored, and an unchecked cast would make the type a lie. Verified against the
published `0.4.1` source.

`config.routes` is exactly two `LandingPageBodyRoute` values, in this order — the apex at `apexPath`
carrying `composeApex(projects, testimonials, origin)`, and the miss at `missPath` carrying
`composeMiss()`. Each route's `body` and `stylesheet` come from its own `ComposedRoute`. The miss stays
last: it is the fallback route, not a peer, and the order documents that.

**Only the miss route's emitted document is relocated.** The package emits `index.html` and
`404/index.html`, and Artifact removes only the second. `cv/index.html` and `portfolio/index.html` are
no longer the package's output: Artifact writes them (`R8`), and `R2`'s removal never touches them.

No repository module imports Adapter — Verification's assertions over `A4` and `A6` necessarily do,
which is the same reading Verification's own boundary rule takes.

**Adapter no longer calls a validator, and that is the other half of the same change.** It *declares*
`projectsDocumentValidator(context)` and `testimonialsDocumentValidator` against the two source ids;
the package's loader invokes each exactly once, before `compose` runs, and refuses to call `compose`
at all if any fails. The build's entry conditions are still read in exactly one place and the build
can still refuse to produce anything — the refusal simply belongs to the loader now, executing a
validator this module handed it. That is what `A5` asserts, and it is why the contract no longer names
Adapter as a *call site* (`C14`).

**From `S30` Adapter reads one more entry condition, the deck's pin**, by importing
`site/pitch-deck.pin.json`, and passes it to `pitchDeckBaselineValidator` for the reason given above for
the context: the validator cannot judge the document without it. See § *The pitch deck* and `A8`.

**What Adapter still owns at build time is `BuildContext`.** It reads `GITHUB_SHA` from the
environment, parses it with Content's `parseCommitId`, and exits non-zero on a malformed value before
any source is resolved. `projectsDocumentValidator` takes that context, which is why it is a factory
rather than a constant. **One `BuildContext` is read once** — a second read of the same environment
could disagree across a UTC midnight, and a build whose failure depends on when it started is a build
nobody can reproduce.

Five fields are declared **absent**, in four groups, and each absence is load-bearing rather than a
default:

| Field | Absent because |
|---|---|
| `config.styles` | The package declares it and **reads it nowhere** — verified against the published source at `0.3.0` and re-verified at the pinned `0.4.1` on 2026-08-20, where only a body route's own `stylesheet` is read. `hydrate` is declared and unread in the same way; at `0.4.1` it is read only as a type check during data validation, never to hydrate anything. Presentation's output therefore travels in each route's own `stylesheet`, which is also what makes `X4` a per-document check rather than a check across the route set |
| `config.publicDir`, `config.allow` | This repository emits no public asset and imports nothing from outside the site root. Note that omitting `publicDir` does not disable it — the package falls back to a `public` directory beside the adapter, which this repository does not create. A public directory is the one path by which a linked asset could enter the tree, and `V13` is what catches one that does |
| `metadata.noScript` | [`U5`](#u5--noscript-is-withdrawn-pending-an-owner-edit-to-the-brief). For a body route the package appends it **inside the body**, so a declaration here would put a false sentence in the document's prose |
| `metadata.repositoryUrl` | The package's adapter path does not emit it. Declaring it would be inert, and an inert declaration reads as a fact about the document |

`metadata.canonicalUrl` and `metadata.openGraph.url` are `origin` concatenated with that route's
path; `metadata.openGraph.type` is `"website"`. `A1` asserts the pairing so no second origin string
exists to drift, and it covers both routes.

`metadata.themeColor` is Presentation's `themeColor`, and `metadata.icons` is exactly one entry whose
`href` is Presentation's `iconDataUri`. One SVG data URI serves every size, so a second entry would be
a second copy of one mark. Both values are **imported, never transcribed** — a hex or a data URI
written out here would be a second copy of visual identity with nothing comparing the two, which is
what `A7` forbids. Whatever else `LandingPageIcon` requires beside `href` is the package's
declaration, transcribed at slice time against the pinned `0.4.1` the same way the route metadata's
other package-owned fields are.

**Adapter therefore imports two named things from Presentation, and only these two** — a route added
does not widen this edge, because everything renderable still
arrives through Composition. That is a
change to `A3`, which said it read nothing from Presentation, and to the clause in
[`10-design.md`](10-design.md) § *Module boundaries* that it came from. Neither value is renderable
and neither is derived from Content, so the property that clause exists to protect — exactly one path
from data to markup, through Composition — is untouched. The design's wording was the stale half;
`/reconcile` corrected it on 2026-08-06 and the two documents now agree.

`socialImageUrl`, `openGraph.imageUrl` and the `twitter` block are **not** written here — `U6`
settled that no social image exists, so all three are omitted entirely. `title`, `description` and
the Open Graph title and description are owner-supplied copy, not this contract's to author. A slice
transcribes them; it does not invent them.

`missPath` is the canonical declaration of the miss route's path. Artifact's `missEmittedEntry` is the
package's emitted mapping of exactly this value and must change with it; `R5` asserts the pairing.
No other route needs such a pairing — Artifact treats every `.html` entry identically (`R1`, `R3`),
and only the miss route has a second, relocated published path.

**Adapter is where the build's entry conditions are read, and where it can still refuse to produce
anything.** It is the module the package CLI loads. Two refusals live here, and they are different in
kind:

1. **A malformed commit is Adapter's own**, and it is a **process exit**, not a thrown exception and
   not a string error: *Error semantics* holds, and the failure is expressible where a `Result`
   returned from module evaluation would have had no caller. It happens during module evaluation,
   before any source is resolved.
2. **Malformed content is the loader's**, through a validator this module declared. Every
   `ContentError` from the failing document is reported — not the first — and `compose` is never
   called, so no route body, stylesheet or document is produced. That is the whole of `A5`. **Whether
   a second failing document also reports is the loader's to decide and is not asserted here**: what
   this contract requires is that each document reports all of its own faults, which is the property a
   single validator can guarantee.

The second was Adapter's own direct call until 2026-08-11 and is why `C14` no longer names Adapter as
a *validation call site*: the only thing Adapter still holds is the **reference** to the validator,
which is what that invariant now closes the importer set around.

Adapter and Artifact each read the commit from the environment independently — Adapter for
`BuildContext`, Artifact for the marker — and both parse it with Content's `parseCommitId`. That they
agree is not assumed: `V1` compares the marker in every emitted document against the commit being
built.

### Artifact

**Artifact's public surface is [`src/artifact/index.ts`](../src/artifact/index.ts)** —
`missEmittedEntry`, `missRootEntry` and `healthEntry` in [`constants.ts`](../src/artifact/constants.ts);
`buildMarkerPrefix`, `buildMarkerSuffix`, `buildMarker` and `injectBuildMarker` in
[`marker.ts`](../src/artifact/marker.ts); `serverConfigFilename` and `serverConfig` in
[`server-config.ts`](../src/artifact/server-config.ts); and `finalizeArtifact` in
[`finalize.ts`](../src/artifact/finalize.ts); and `redirectDocumentFor` in
[`redirect.ts`](../src/artifact/redirect.ts).

`redirectDocumentFor` is pure and total: given a `RedirectDocument`, it returns the complete HTML text `R8` describes, with
the target interpolated, HTML-escaped, in the refresh, the canonical link and the body link, and
nothing else. It takes no marker; the marker pass that follows marks it like every other document.

**The marker format.** `buildMarker(commit)` is exactly
`` `${buildMarkerPrefix}${commit}${buildMarkerSuffix}` `` — an HTML comment carrying the full
forty-character commit id. `injectBuildMarker` inserts it immediately before the first `</head>` and
nowhere else, and fails rather than producing a second one. The format is a comment, not a
`<meta name>` element: an unregistered `meta` name is flagged by a conforming HTML validator, and this
design has already refused once to ship output it would have to except from validation. It is
extractable from a raw response body by a fixed pattern, with nothing parsed and nothing executed, and
because Artifact runs after the bundler no minifier ever sees it.

**`finalizeArtifact`'s order of operations is part of the contract, not an implementation detail.** It
validates `input.commit`, confirms `missEmittedEntry` is present (`R5`), copies it to `missRootEntry`,
writes each of `redirectDocuments` to `cv/index.html` and `portfolio/index.html` (`R8`), injects the
marker into every `.html` document in the tree — the copy included — **then removes
`missEmittedEntry` and, where that leaves it empty, the directory that held it** (`R2`), and writes
`serverConfig()` last, into `serverConfigDir`. The directory is removed **only when the file's removal
emptied it**: a directory holding anything else is something this design did not put there, and
deleting it would be Artifact taking a decision about output it does not own. Copying before
injecting is what makes `R2` hold: both documents are marked in the same pass and are byte-identical at
the moment the identity is asserted. Injecting first and copying after would also work today and would
break silently the day a second post-build rewrite is added. The configuration is written last and
outside `outputDir`, so it is neither a document nor a marking candidate and no ordering question
about it can arise.

**The removal is why the miss document has exactly one published path.** `404/index.html` is a
directory index, so a host serves it with a **200** — the miss composition, at a fixed and discoverable
URL, declaring itself canonical through `A1`. That is a soft 404 by this design's own definition, and
`V12` never sees it because `V12` requests a *unique unknown* path. Removing the emitted entry after
the copy is what stops the path existing on either target.

**Removing the file is not sufficient, and the directory removal is `R2`'s rather than tidying.** The
configuration [`U7`](#u7--which-server-serves-the-container-tree) settles resolves a path against the
directory as well as the file, so an emptied `404/` left in the tree still matches: with no index
inside it and directory listing off, `/404/` answers **403** instead of falling through to the miss
document at 404. `R2`'s stated property survives that — 403 is not 200 — which is exactly why the
clause had to be written down rather than left to the function: an invariant satisfied by a tree the
design does not want is an invariant that cannot go red. The clause is stated over the **finished
tree** rather than over one server's configuration, because what each of the two publication targets
does with a surviving empty directory is that target's own behaviour, and `R2` is not the place to
depend on either. The route declaration is unchanged and
`missPath` still reads `/404/`: what changes is only where the emitted document ends up, which is
`Artifact`'s business and not the route's.

**`finalizeArtifact` also writes `healthEntry`.** After `R2`'s removal and before the server
configuration, it writes `{"revision":"<commit>"}` (one line) to `healthEntry` inside `outputDir` and reports
the name in `ArtifactReport.healthEntry` (`R7`). It is the only non-document file in the tree. The nginx
configuration is unchanged: `try_files $uri $uri/` already serves it as a static file.

**`serverConfig` is Artifact's third duty and takes no argument.** It returns the container server's
configuration text — the format belongs to `nginx`, per [`U7`](#u7--which-server-serves-the-container-tree),
and the two directives that express the requirement are recorded there rather than restated here.
It is pure and deterministic, so the text is assertable without a filesystem, a container or a
network: a test can require it to resolve an unknown path to `missRootEntry` with a 404 status
(`R4`) and to name no path this repository does not emit, except to keep a private address out of the logs
(`H11`). `V12` verifies the behaviour the file is
supposed to produce; this function is what makes the file itself checkable before an image exists.

Artifact imports `CommitId`, `parseCommitId`, `Result`, `RedirectDocument` and `redirectDocuments`
from Content, and nothing else from this repository. The last two were added on 2026-12-19: the targets
are URLs, which are Content's, and `checkedLinks` must enumerate the same values Artifact writes.

### Verification

**Verification's public surface is
[`src/verification/index.ts`](../src/verification/index.ts).** The retry policies are in
[`retry-policy.ts`](../src/verification/retry-policy.ts), and each assertion is in the file its
concern names — [`build-marker.ts`](../src/verification/build-marker.ts),
[`check-links.ts`](../src/verification/check-links.ts),
[`poll-for-commit.ts`](../src/verification/poll-for-commit.ts),
[`request-capture.ts`](../src/verification/request-capture.ts),
[`content-present.ts`](../src/verification/content-present.ts),
[`deployment-candidate.ts`](../src/verification/deployment-candidate.ts),
[`self-contained.ts`](../src/verification/self-contained.ts),
[`style-agreement.ts`](../src/verification/style-agreement.ts),
[`document-marking.ts`](../src/verification/document-marking.ts),
[`served-response.ts`](../src/verification/served-response.ts) and
[`image-identity.ts`](../src/verification/image-identity.ts).

**One signature is not in the tree and stays written out here**, for the reason `V16` records — it is
declared by this contract and implemented by nothing, the graph being checked instead by a test-local
AST helper:

```ts
export function assertImportGraph(
  edges: readonly ModuleImport[],
): Result<null, VerificationError>;
```

**For a page that may make known requests (`V21`)**, is `assertOnlyRequests` in
[`request-capture.ts`](../src/verification/request-capture.ts). `(records: readonly RequestRecord[],
expected: readonly string[], openOrigin?: string) => Result<null, VerificationError>`. Each address in
`expected` is admitted once, beside the navigation. Requests to `openOrigin` are admitted in any number,
for Turnstile's. Any other record, a second copy included, raises `UnexpectedRequest`. An expected
request that was never made is not a fault here.

**Another, for the redirect documents (`V2`, `R8`)**, is `assertRedirectOnly` in
[`request-capture.ts`](../src/verification/request-capture.ts). `(records: readonly RequestRecord[],
target: AbsoluteUrl) => Result<null, VerificationError>`.

It is `assertNoAdditionalRequests` with one permitted exception: exactly one record that is a
navigation to `target`. Any other record raises `UnexpectedRequest`, and a capture with no navigation
to `target` raises `RedirectNotFollowed`. Every fault is reported, not the first. The capture stops at
the navigation and does not load the target, so what the target then requests is the Portfolio site's
and is not observed here.

Concrete policy values:

| Constant | attempts | backoff | initialDelayMs | maxDelayMs | attemptTimeoutMs |
|---|---|---|---|---|---|
| `linkCheckRetry` | 3 | `exponential` | 1000 | 8000 | 10000 |
| `deploymentPollRetry` | 60 | `fixed` | 5000 | 5000 | 10000 |

`readBuildMarker` reads the format Artifact owns, through Artifact's exported constants. It never
restates the pattern.

**`checkLinks` returns no per-target result on failure.** `Result`'s error branch carries errors
only, so a run with any failing target yields no `LinkCheckResult` at all — including for the targets
that passed. Each failing target's attempt count and observed status therefore travel in that
target's `VerificationError.detail` and `observed`, which is the only place they are readable. This
is accepted rather than designed around: `Result` is the one error shape every module returns, and a
bespoke both-branches type for one function's diagnostics would be paid for at every other call site.
The cost lands on the acceptance criteria that name `attempts` for a failing target, which are
checkable only against the stub that answered — see [`30-slices.md`](30-slices.md) § S3.

`checkLinks` does not follow redirects. A 3xx is a pass, per the `LinkNotOk` row below, so a target
that has begun redirecting to a parked page, a registrar hold or a login wall satisfies `V4`. The
gate proves an address still answers, not that what answers is still the project.

**`checkLinks` took `readonly ResolvedHome[]` until 2026-08-21 and now takes `readonly CheckedLink[]`.**
It is otherwise unchanged: the retry semantics, the redirect rule and the no-per-target-result-on-failure
shape all hold as written. What the widening buys is that the function no longer decides what `V4`
covers — `checkedLinks` does, in Content, where the content is — and what it costs is that a failing
target is named by a `label` rather than by a `ProjectId`, so a diagnostic that was a typed identity is
now a string. That is the trade the 2026-08-07 ruling declined and 2026-08-21 accepted; the evidence
that reopened it is in [`90-decisions.md`](90-decisions.md).

**Four codes previously had no producing function, and two invariants no callable surface.** The two
signatures that close it are those added above:

| Code | Producer | Discharges |
|---|---|---|
| `ManifestoAbsent`, `ProjectNameAbsent` | `assertContentPresent` | `V3` |
| `StaleDeploymentCandidate` | `assertDeploymentCandidateCurrent` | `V6` |

**`assertDeploymentCandidateCurrent` is kept as specification; CI no longer calls it.** Since
2026-10-16 both of `V6`'s checks are the shared GitHub Actions library's branch-tip gate, run by its
Pages workflow before the deployment and by its container workflow before the push; that gate compares
the same two commits and stops the same clean way. **Stated plainly so it is a limit rather than an
assumption:** nothing in CI raises `StaleDeploymentCandidate` today, and the function's unit tests are
evidence of what the check means, not that the check ran. See [`90-decisions.md`](90-decisions.md),
2026-10-16.

**`assertSelfContained` takes `documentHtml` alone, and `V13`'s per-route counts are produced by
nothing.** A second parameter carrying the document's permitted counts was ruled on 2026-08-21 and
**withdrawn on 2026-08-23** without ever being implemented; see [`90-decisions.md`](90-decisions.md)
for what that ruling weighed and why it is reversed. **Stated plainly so it is a limit rather than an
assumption:** this function admits one `application/ld+json` block plus one inline script on **every**
document it is given, which is the apex's ceiling applied to every document. A miss or redirect
document that acquired an inline enhancement script would pass it. `V13`'s per-document counts are
therefore a rule this contract states and no callable surface checks — the same standing as
`assertImportGraph` under `V16`, and recorded here for the same reason: a rule believed enforced is
worse than one known not to be.

What is checked, and by what: the composition-level half is held by
`tests/composition/miss.test.ts` and `tests/composition/apex.test.ts` over `bodyHtml`, which cannot
see what the bundler added; `V2`'s browser capture proves no document **fetches** anything whatever it
carries; and this function's other two faults — a linked stylesheet and an external asset reference —
are unaffected and are checked over the built output as written.

`assertDeckContent` does the same work for the deck *(from `S30`)* and is a separate function because it
compares what a reader sees rather than literal document text, so escaping does not get in its way. It is
written out in § *The pitch deck*.

`assertContentPresent` takes the `Inventory` rather than a list of names, so a caller cannot satisfy
`V3` by passing three of fourteen. `manifestoSentences` is non-empty for the same reason: an empty
list would pass vacuously. Both lists are compared as **literal text** against the document. A
manifesto sentence or a project `name` containing `&`, `<` or `>` will have been escaped by `X5` and
will therefore not match — that is accepted rather than worked around, because the failure is a red
build naming the value, and the alternative is a second escaping implementation in the module least
able to own one.

`assertDeploymentCandidateCurrent` compares two values and reads nothing, in the same shape as
`assertImageIdentity`: a caller observes the deployment branch's head immediately before moving a
target and passes it in. Keeping the observation outside the function is what lets `V6` be tested
without a repository, a token or a network.

**`assertImportGraph` takes the graph as data for the same reason**, and it is the reason this
signature could be written at all. Reading imports off disk means choosing a scanner — a dependency
linter, a lint rule, or an AST walk — and that is a new dependency needing its own decision-log entry
naming what it rejected. Nothing here chooses one: the caller observes the edges and passes them in,
so the function is pure, total and testable against a literal graph, and the scanner becomes an
implementation detail of one test rather than a fact in this contract.

It discharges **seven** rules, four of which carry ids — `C1`, `C14`, `X2` and `A3` — and three of
which had none before 2026-08-07, existing only as prose in this section: Presentation imports
`Branded` from Content and nothing else from this repository; Artifact imports `CommitId`,
`parseCommitId` and `Result` and nothing else; and no repository module imports Verification, checked
over `src` rather than over the whole tree. `V16` is what gives those three a checkable home. That
they were unnumbered while four neighbours were is the same defect `U9` names for `P2`–`P4`: an
invariant nothing can call is a habit, and a rule with no id is not even that.

Every `assert*` function reports **all** faults it finds in one `Result`, not the first. A style
disagreement with four unmatched classes returns four errors.

`assertUnknownPathResponse` requires the served body to **equal** `emittedMissDocument`, not to
contain it. A containment check passes on a host that serves the right composition wrapped in its own
error chrome, which is a different page from the one that was built and verified.

`assertServedBytesMatchEmitted` compares bytes rather than parsed documents, because the failure it
exists to catch is a transform applied on one publication path and not the other, and a transform that
preserves the parse tree still changes what a crawler receives.

**No repository module imports Verification.** Its own tests necessarily do — a module nothing may
import is a module nothing can test — so the boundary is enforced over `src`, not over the whole
tree.

---

## Error semantics

### Content

**`ContentErrorCode` and `ContentError` are declared in
[`src/content/errors.ts`](../src/content/errors.ts).** The variant names are in the tree; when each
fires and what the caller does about it is not, and is the whole of what follows.

Every variant is deterministic and **not retryable**. In every case the caller — the build — exits
non-zero and publishes nothing. There is no default value, no fallback stage, no dropped project and
no silently empty section. `validateInventory` reports **all** failures in one `Result`, never the
first only. Every other semantic validator holds to the same rule over its own codes.

The six testimonial codes reuse `ContentError` rather than earning a second error type: `projectId`
is always `null` for them — a `Testimonial` has no `ProjectId` — and `detail` carries the offending
record's zero-based index, since there is no identity field to name it by instead. `field` is `"quote"`,
`"author"`, `"role"`, `"organization"` or `"url"` for the five field-level codes and `null` for
`EmptyTestimonials`. Reusing the shape costs
one always-`null` field on these six variants and buys one error type, one `Result` shape and one
caller-facing report format for both content sets — the alternative, a `TestimonialError` type with its
own union, was considered and rejected for exactly that duplication.

**The nine CV and portfolio codes are withdrawn and retired** with the 2026-12-19 amendment —
`CvFieldEmpty`, `CvCollectionEmpty`, `CvUrlInvalid`, `CvYearInvalid`, `CvYearAfterBuild`,
`PortfolioFieldEmpty`, `PortfolioCollectionEmpty`, `PortfolioTechDepthExceeded` and
`PortfolioDuplicateCategory`. A retired code is never reused for a different fault, for the reason ids
are never reused here. Their reasoning is in [`90-decisions.md`](90-decisions.md), 2026-08-21.

**`TestimonialUrlInvalid` is the only testimonial code that is not an emptiness check**, and the
asymmetry is worth naming: the other four field-level codes reject a field that is present and blank,
while this one rejects a field that is present and *wrong*. It is also the narrower half of the two
rules governing `url` — it constrains the value's **shape** and says nothing about whether the quote
was entitled to carry one, which is authored and unenforceable (§ *Types*).

| Code | Raised when | `projectId` | `field` |
|---|---|---|---|
| `EmptyInventory` | The inventory has no projects | `null` | `null` |
| `MalformedProjectId` | An `id` fails the `ProjectId` pattern or length | the raw value | `"id"` |
| `DuplicateProjectId` | Two projects share an `id` | the duplicate | `"id"` |
| `InvalidYear` | `year` is non-integer or outside 1000–9999 | set | `"year"` |
| `YearAfterBuild` | `year > BuildContext.utcYear`, where `year` is otherwise a valid four-digit integer. `InvalidYear` takes precedence, so one bad value yields one error rather than two carrying the same `field` | set | `"year"` |
| `EmptyField` | `name`, `line`, or a present `question` is empty after trimming | set | the field |
| `HomeOwnUrlInvalid` | `home.url` fails the `AbsoluteUrl` constraint | set | `"home.url"` |
| `HomeWithinParentMissing` | `home.parent` is not an `id` in the inventory | set | `"home.parent"` |
| `HomeWithinParentNotOwn` | `home.parent` exists but its own `home.kind` is not `"own"` | set | `"home.parent"` |
| `HomeWithinOriginEscape` | `home.path` is not root-relative, or resolving it against the parent origin changes the origin | set | `"home.path"` |
| `EscapedFromTargetMissing` | `escapedFrom` names no project in the inventory | set | `"escapedFrom"` |
| `EscapedFromSelfReference` | `escapedFrom === id` | set | `"escapedFrom"` |
| `EscapedFromCycle` | The `escapedFrom` edge set contains a cycle | each project on the cycle | `"escapedFrom"` |
| `EmptyTestimonials` | The testimonial collection has no entries | `null` | `null` |
| `TestimonialQuoteEmpty` | A `quote` is empty after trimming, at the index in `detail` | `null` | `"quote"` |
| `TestimonialAuthorEmpty` | An `author` is empty after trimming, at the index in `detail` | `null` | `"author"` |
| `TestimonialRoleEmpty` | A `role` is present but empty after trimming, at the index in `detail`. Absent is valid; present-and-empty is not (`X8` would otherwise render an empty metadata element) | `null` | `"role"` |
| `TestimonialOrganizationEmpty` | An `organization` is present but empty after trimming, at the index in `detail`. Absent is valid; present-and-empty is not, for `TestimonialRoleEmpty`'s reason | `null` | `"organization"` |
| `TestimonialUrlInvalid` | A `url` is present and is not an absolute `https:` URL, at the index in `detail`. Absent is valid. Emptiness needs no separate code — an empty string fails this one | `null` | `"url"` |

### Artifact

**`ArtifactErrorCode` and `ArtifactError` are declared in
[`src/artifact/errors.ts`](../src/artifact/errors.ts).**

`entry` is a position inside the emitted output tree, with one exception: for a failed
server-configuration write it is `serverConfigFilename`, which is outside that tree by `R6`.

Every variant is **not retryable**, including `WriteFailed`: a build that could not write its own
output directory has an environment fault, and retrying inside the step would hide it. In every case
the caller — the build — exits non-zero and publishes nothing.

**State left behind:** a partially rewritten output tree. It is never published, and the next build
starts from a clean output directory rather than repairing it.

| Code | Raised when | `entry` | Caller does |
|---|---|---|---|
| `CommitIdMalformed` | `ArtifactInput.commit` fails `parseCommitId` | `null` | Fail the build. The environment supplied no usable commit, so nothing can be marked |
| `OutputTreeMissing` | `outputDir` does not exist, or contains no `.html` document | `null` | Fail the build. The package build did not produce a tree |
| `MissDocumentMissing` | `missEmittedEntry` is absent from the tree | `missEmittedEntry` | Fail the build. The miss route did not emit, so no root miss document can exist |
| `MarkerInsertionPointMissing` | A document contains no `</head>` | the document | Fail the build |
| `MarkerAlreadyPresent` | A document already carries a build marker before injection | the document | Fail the build. Artifact ran twice, or the package emitted a marker of its own |
| `WriteFailed` | A copy, a rewrite, or the server-configuration write failed at the filesystem | the document, or `serverConfigFilename` | Fail the build |
| `RemoveFailed` | Removing `missEmittedEntry` after the copy failed at the filesystem, **or removing the directory that held it failed once the file's removal emptied it** (`R2`) | `missEmittedEntry` | Fail the build. The tree would otherwise publish the miss composition at a 200 path, or leave `/404/` answering from an empty directory — the two halves of the defect the removal exists to prevent. One code covers both because the caller's response is identical and the `entry` names the same position |

### Verification

**`VerificationErrorCode` and `VerificationError` are declared in
[`src/verification/errors.ts`](../src/verification/errors.ts).**

**Three of these members have no producer, and the tree's own union does not carry them.**
`ForbiddenModuleImport`, `UnauthorizedValidatorImport` and `UnpermittedImportName` are
`assertImportGraph`'s alone, and that function is declared with no implementation — see
[`V16`](#invariants). The union above is therefore the **specification** the missing implementation
must satisfy, not a transcription of what the module declares today; the three rows below describe
what each code will mean when something raises it. **Stated plainly so it is a limit rather than an
assumption:** the three import rules they carry are checked today by
`tests/content/import-graph.test.ts` against a test-local AST helper, which raises none of these
codes, so a reader must not take their presence here as evidence any of them can fire. The same
standing `V13`'s per-document counts have, recorded here for the same reason — a rule believed
enforced is worse than one known not to be.

| Code | Raised when | Retryable | Caller does |
|---|---|---|---|
| `LinkUnreachable` | Every attempt for one target failed before a response | Yes, within `linkCheckRetry`; exhaustion is terminal | Fail the gate, deploy nothing |
| `LinkNotOk` | A target responded outside 2xx/3xx. A 3xx is a pass and the redirect is never followed, so a redirected-away target is not detected here | No | Fail the gate, deploy nothing |
| `MarkerAbsent` | An emitted or served document carries no build marker | No | Fail the build or the read-back |
| `MarkerDuplicate` | A document carries more than one build marker | No | Fail the build. Artifact's single-injection guarantee is broken |
| `MarkerMismatch` | The served marker is a valid `CommitId` other than the expected one | Yes, within `deploymentPollRetry` — a cache or an in-flight publish | Keep polling; on exhaustion report `PollExhausted`. From `assertImageIdentity`, not retryable — the image is already built |
| `PollExhausted` | `deploymentPollRetry` was consumed without an exact marker match | No | Report the deploy failed. **Announce no live URL** |
| `UnexpectedRequest` | The browser capture recorded a load-triggered request other than the navigation document — on a redirect document, other than the one navigation to its own target (`assertRedirectOnly`) | No | Fail the gate, deploy nothing |
| `RedirectNotFollowed` | A redirect document's capture recorded no navigation to that document's own target. Raised by `assertRedirectOnly`; added 2026-12-19 | No | Fail the gate, deploy nothing |
| `DeckNotRequested` | `/investors/`'s capture recorded no `GET` to `pitchDeckUrl`. Raised by `assertDeckRequestOnly` (`V17`) | No | Fail the gate, deploy nothing |
| `DeckContentMismatch` | Something the deck's author wrote is missing from `/investors/`, or is out of order, or the page shows deck text the document does not have. Names the section and the first difference. Raised by `assertDeckContent` (`V3`, `V18`); arrives with `S30` | No | Fail the build |
| `ScriptElementPresent` | An emitted document contains a script element beyond the fixed pair `assertSelfContained` admits — a `src` attribute on either permitted kind, a **second** block of either kind, an element of neither kind, an opening tag with no matching close, or either permitted element's own content containing a `</script` sequence in any case (`V13`, `X6`, `X10`). The pair is fixed rather than the document's own, so this code does **not** fire for a first inline script on the miss document or a redirect document — `V13`'s per-document counts have no producing function, per that invariant's own closing clause | No | Fail the build |
| `LinkedStylesheetPresent` | An emitted document links a stylesheet rather than inlining it | No | Fail the build |
| `ExternalAssetReference` | An emitted document references an asset by URL other than a data URI. Two things are not asset references and do not raise it: an outbound link, and the document's own `<link rel="canonical">`. The second is an exemption `A1` forces rather than a relaxation — `metadata.canonicalUrl` is required of every route, and it names the address of the document already loaded, so no browser fetches it. Without the exemption `V13` and `A1` would contradict each other on every document this design emits | No | Fail the build |
| `ClassWithoutRule` | A class in a route's body has no selector in that route's stylesheet | No | Fail the build. **Never a warning** |
| `SelectorWithoutUser` | A **class** selector in a route's stylesheet matches nothing in that route's body. The token block's `:root` and `body` rules carry no class selector and cannot raise it (`X4`) | No | Fail the build |
| `RootMissDocumentAbsent` | `missRootEntry` is absent from the finished tree | No | Fail the build |
| `MissEntryStillPresent` | `missEmittedEntry` survives into the finished tree, so the miss composition is reachable at `/404/` with a 200 (`R2`) | No | Fail the build. Artifact's removal did not run |

**`R2`'s directory clause has no Verification signature, and that is deliberate.** `assertMissEntryRemoved`
takes `readonly EmittedDocument[]`, and an `EmittedDocument` is a `relativePath` and an `html` — a
shape that cannot see a directory at all, empty or otherwise. Widening it to carry the tree's shape
would give every caller a parameter only one assertion reads. The clause is checked instead by a
filesystem assertion in the build shard that already reads the finished tree, which cites the ruling of
2026-08-21 in [`90-decisions.md`](90-decisions.md) the way its neighbours cite a criterion id. **Stated
plainly so it is a limit rather than an assumption:** the directory half is not reachable through this
module's surface and no error code names it.
| `UnknownPathStatusWrong` | A unique unknown path answered with a status other than 404 | No | Fail the gate or report the deploy failed. A 200 here is a soft 404 |
| `UnknownPathBodyWrong` | A unique unknown path answered 404 with a body other than the emitted miss document | No | Fail the gate or report the deploy failed |
| `ServedBytesMismatch` | What a target serves for `/`, `/cv/` or `/portfolio/` differs byte for byte from that route's own emitted document. **Both targets raise it** — the running image at the in-CI gate and Pages at its read-back — which is what `V11` requires and what makes the pair comparable | No | From the image gate: fail it and **never push**. From the Pages read-back: fail it and **announce no preview URL**. The two callers differ because the gates sit on different sides of publication, and a row naming only the first read as though the preview had no byte check |
| `ImageTagCommitMismatch` | The image tag is not the full commit id being released | No | Fail the image gate. Never push |
| `ManifestoAbsent` | A known manifesto sentence is missing from built HTML with scripting never executed | No | Fail the build |
| `ProjectNameAbsent` | A project `name` is missing from built HTML with scripting never executed | No | Fail the build |
| `StaleDeploymentCandidate` | Immediately before a publication target is moved, this run's commit is no longer the deployment-branch head | No | Stop before publishing. This is a clean stop, not a failure |
| `ForbiddenModuleImport` | A module imports one the graph does not permit it to — any edge out of Content (`C1`), an edge into Verification (`V16`), or an edge Composition or Adapter is not allowed (`X2`, `A3`) | No | Fail the build. **Never a warning** |
| `UnauthorizedValidatorImport` | A module other than Adapter imports a document validator (`C14`) | No | Fail the build. It was `UnauthorizedInventoryImport` until 2026-08-11, over the raw `projects` array, and guarded against a derivation being recomputed off unvalidated records. **That failure mode is now closed by construction** rather than by this code — the records are JSON outside the module graph and `Inventory`/`Testimonials` are constructible only by a validator — so what this guards is narrower and worth stating plainly: that there stays **one** validation entry point per document |
| `UnpermittedImportName` | A permitted edge carries a binding the rule does not allow — Adapter importing a Content derivation, a copy constant or a Presentation primitive (`A3`), Presentation importing anything but `Branded`, Artifact importing beyond `CommitId`, `parseCommitId` and `Result` | No | Fail the build |

### Composition, Presentation, Adapter

**No error type.** Composition's functions and Presentation operate only on validated values,
cannot be malformed by construction, and perform no I/O. The masthead package's error result is not
surfaced as a Composition error: `X13` validates the one input `composeApex` passes before any build
runs, and `composeApex` throws on an error result only as the backstop *Public signatures* §
*Composition* describes.

Adapter declares none of its own either, and **does not handle `ContentError`** — that changed with
the 2026-08-11 migration and is written out in *Public signatures* § *Adapter*. Adapter declares both
document validators; the package's loader invokes each, flattens every `ContentError` into the single
`message` the `Validator` contract permits, and refuses to call `compose` (`A5`). Adapter's own
refusal is the malformed-`GITHUB_SHA` process exit, which carries no error type either; from `S30` a
malformed deck pin is refused the same way. There is no
Adapter-specific failure to name — malformed content is a Content fault, and Composition has no
failure of its own, both its functions being total.

**One bare-exception surface is ours**, and from `S30` `pitchDeckUrl` shares it. `sourceUrl`'s module-load guard is written out in *Public
signatures* § *Content*. It is not a recoverable content fault and does not gain an error union merely
to convert an invariant breach into a branch. A second surface existed until 2026-08-10 — `foldRoutes`'s
structural guards over the fold's required envelope — and went with the fold.

Every other bare exception belongs to the external package. At the pinned `0.4.1` — re-verified
2026-08-20, unchanged from `0.3.0` — the external package
throws `Error` from `defineLandingPage` on an empty route list, and from `assertRoute` on a route
declaring neither or both of `entry` and `body`, on a `stylesheet` declared beside an `entry`, and on
a stylesheet containing `</style`. Nothing here catches any of them.

The first three are compile-time-visible defects under `LandingPageBodyRoute` and `A4`, not runtime
paths. **The fourth is not**: a stylesheet is generated text, so nothing about the declaration's shape
prevents it. `P5` is what keeps that throw unreachable, which is why it is an invariant on
Presentation rather than a note here.

---

## Invariants

Each is stated so it can become an assertion. The named module is responsible for maintaining it;
where a separate module checks it, that is said in the row.

| Id | Invariant | Owner |
|---|---|---|
| **C1** | Content imports no other repository module | Content |
| **C2** | `Inventory` has at least one project | Content |
| **C3** | `ProjectId` is unique across the inventory | Content |
| **C4** | Every `ProjectId` matches the pattern and length above | Content |
| **C5** | Every `year` is a four-digit integer no greater than `BuildContext.utcYear` | Content |
| **C6** | Every `home.parent` names an existing project whose own `home.kind` is `"own"` | Content |
| **C7** | For every `within` home, `path` begins with `/`, does not begin with `//`, and `new URL(path, parentOrigin).origin === parentOrigin` | Content |
| **C8** | Every `escapedFrom` names an existing project, never itself, and the edge set is acyclic — the relation is a forest | Content |
| **C9** | `stageOrder` contains each `Stage` exactly once, in lifecycle order | Content |
| **C10** | `sinceYear(inventory)` equals the minimum `year` in the inventory | Content |
| **C11** | `ecosystemTree` has one group per `Stage` in `stageOrder` order; within a group projects ascend by `id`; every project appears exactly once across all groups | Content |
| **C12** | `countByStage` has one entry per `Stage` in `stageOrder` order, and its counts sum to `projectTotal` | Content |
| **C13** | `resolvedHomes` yields one entry per `own` and `within` home and none for `none` | Content |
| **C14** | Nothing imports `projectsDocumentValidator` or `testimonialsDocumentValidator` except App's build, which calls them on the two documents, and the tests that exercise them directly. No derivation function, no Composition entry and no Artifact step reads either of them. **Reachability, not naming**: a namespace import, an `export *`, a namespace re-export and a dynamic `import()` each reach a validator without writing its name, and the check fails closed on a clause shape it does not recognise. The set is closed by enumeration, so a third document validator that is not added here is one this invariant does not cover. It named four validators from 2026-08-21 to 2026-12-19, when the CV and portfolio validators were withdrawn **From `S30` it closes over a third, `pitchDeckBaselineValidator`**, on the same terms, with one more permitted reader: the networked link check, which needs the baseline's addresses and must not take them from an unchecked file. **From 2026-12-23** the build that is published is App's, and `src/app/build.tsx` runs the same three validators through the same loader rule: a document that fails ends the build. Adapter still declares them for the test fixture (`V23`), so two modules import them until `S38` removes Adapter. The import check reads `.ts` files only and does not see App's `.tsx`; `S38.5` closes that. | Content |
| **C15** | `parseCommitId` is the only implementation of the `CommitId` pattern in the repository | Content |
| **C17** | `checkedLinks` is the only enumeration of `V4`'s target set, **exemptions included** — it applies `linkCheckExemptions` itself, so its return value is the set the gate runs over with nothing added and nothing removed. Every outbound URL any document renders **from the inventory, from `redirectDocuments` or from the masthead package's preset ecosystem list** is either in `checkedLinks`, or named by `linkCheckExemptions`, or is not an HTTP address at all; no other function, test or workflow step assembles, filters or extends a list for `checkLinks`. The filter clause is what the informal test-local skip of 2026-08-21 breached and is stated explicitly for that reason. **`Testimonial.url` is excluded by name and by ruling** — a testimonial's standing is unsettled by design, so a gate over its citation would assert what the collection exists not to assert; the reasoning is in § *Content* above and in [`90-decisions.md`](90-decisions.md), 2026-08-23. The clause said *every outbound URL any route renders* from 2026-08-21 until then, one day after `X8` gave testimonials a rendered citation, and was false the whole time **From `S30`** the set also covers every absolute address in the pitch deck's baseline, and `pitchDeckUrl`. A live document's own links are outside it and are checked by `Data`'s release (§ *The pitch deck*). Contamination’s story sources and the Project Atlas link are checked from the same Content records that render them. **From `S41`** `/consulting/`'s one link that is in none of these, the public pipeline-templates demonstration, is a Content constant in the set. **From `S50`** the set covers each contact channel that is on. The chat is in it by its origin alone, never by the widget's address, because each request for that address creates a contact in Chatwoot. For WhatsApp and Cal.com an answer proves little: both redirect for a name nobody holds. | Content |
| **C18** | **Retired 2026-12-19**, with the portfolio document. It bounded a `TechNode` tree at three levels. Not reused | — |
| **C19** | Every `linkCheckExemption` is **live, justified and not this repository's own address**: its `url` is carried by `resolvedHomes(inventory)`, by a `redirectDocuments` target or by the masthead package's preset ecosystem list, over the committed documents and the pinned package, its `reason` is non-empty after trimming, and it is never `sourceUrl`. The liveness clause is what stops the set accumulating carve-outs for addresses the content no longer has — a stale member would silently re-exempt the URL the day someone adds it back — and the `sourceUrl` clause is what keeps `checkedLinks` non-empty. `linkCheckExemptions` carries no duplicate `url`. Checked by a test, not by the typechecker | Content |
| **C20** | `src/content/pitch-deck.ts` contains no import of any kind, types included. `validatePitchDeck` refers to nothing outside its own body but standard globals present in both Node 22 and a browser, and `readPitchDeck` to nothing further than those, `validatePitchDeck` and `pitchDeckMaxBytes`. This is what lets `Data` run the file alone and lets the page carry the function as source text. Checked by evaluating the functions' own source in a context holding only that limit and the `__name` helper, not by reading it. From `S29`. **From 2026-12-23** the page no longer carries these functions as source text: the app's bundle imports them. The rule stands because `Data` still runs the file alone. | Content |
| **C21** | `validatePitchDeck` fails closed: it accepts a document only when every rule in § *The pitch deck* holds, reports every fault rather than the first, and never throws, whatever it is given; `readPitchDeck` never throws either, and accepts nothing `validatePitchDeck` would not. Every rule has at least one fixture it rejects. From `S29` | Content |
| **C22** | No file this repository tracks contains the deck. The pin carries a commit and a digest only, `site/generated/` is ignored by git, and no section heading or sentence of the deck appears in `src`, `site` or `tests` (an address may, since the inventory and the redirects already carry some of the same ones); tests use a fixture deck that is visibly not the real one. From `S30`. **From `S41`** `/consulting/` says some of the same short things in its own words (the headline, service names, an employer's name and a job title). The test lists each one and lets only that page's files carry it | Content |
| **C23** | `pitchDeckMaxBytes` is the only size limit on a deck, and it is a limit on the serialized JSON's UTF-8 bytes. It binds `Data`'s release gate, over the file it uploads; the baseline fetch and the build, over the converted text; and the page, over the bytes received. All of them apply it through `readPitchDeck`, and none measures characters, a parsed value or a rewritten document. A document `Data` can publish is therefore never one the page refuses for its size, as long as `Data`'s validator pin is no newer than the released site. From `S29`; each caller from the slice that adds it | Content |
| **C24** | A phone number cannot be published as a contact channel. `contactChannelsValidator` takes a WhatsApp **username** and builds `https://wa.me/<username>`; it has no field for a number or an address, and refuses a username with a run of seven digits, separators ignored. Every other key and value it does not know ends the build. The booking address is one event at a provider the validator names, with no query. Everything in the file is published, so it holds no secret. From `S50` | Content |
| **P1** | Nothing in Presentation references a linked font, an external stylesheet, a gradient or an illustration asset. Neither `--font-sans` nor `--font-mono` names a webfont, and no rule is an `@font-face` | Presentation |
| **P2** | The rendered page is legible in greyscale, in two parts. **(a)** Every foreground colour resolved against the background it is rendered on meets WCAG AA — 4.5:1, or 3:1 at `1.563rem` and above, WCAG's large-text threshold and the value `--step-2` names. The threshold is stated as a size rather than as a token because no rule references that token. `--rule` is **exempt, by name**: record separation is carried by the **spacing around a record**, so a divider reinforces and never signals. This clause named `--space-1` as that spacing until 2026-08-08; the `entry` primitive separates records with its own `clamp()` padding, so the exemption rests on the separation existing rather than on which value expresses it. **(b)** No meaning is carried by hue alone, which obliges the `link` primitive to declare a `text-decoration`, or a font weight distinct from body text. Part (b) is what makes this say greyscale rather than contrast: `--link` against `--fg` is 1.50:1, far below the 4.5:1 body-text threshold, so a link is not reliably separable from body text by luminance alone. The margin against `--bg` is not what is at issue — `--link` clears (a) there at 11.17:1 — which is why (b) is a separate half rather than a consequence of (a) | Presentation |
| **P3** | Nothing **moves** under `prefers-reduced-motion: reduce`: no transform, translation, scale, rotation, position change or scroll behaviour is animated or transitioned. A transition of a non-positional property — `link`'s and `card`'s hover colour changes are the cases in the primitive set — is not motion and is permitted. Motion itself is not forbidden outright, only under `reduce`: `card`'s hover lift is the one rule in the set that moves, and it sits inside a `prefers-reduced-motion: no-preference` block, so under `reduce` the rule is absent rather than overridden. The preference addresses vestibular motion rather than change as such, which is why this names motion and not animation. `00-brief.md` § *Definition of done* states this same narrowed form as of its 2026-08-07 amendment, so the two agree — see [`90-decisions.md`](90-decisions.md) and [`U10`](#u10--p3-is-narrowed-to-motion-pending-an-owner-edit-to-the-brief) | Presentation |
| **P4** | Focus order matches visual order and every interactive element is keyboard-reachable | Presentation |
| **P5** | No `StylesheetText` contains a `</style` sequence in any case — the package emits it unescaped inside a `<style>` element and throws on one | Presentation |
| **P6** | A route's stylesheet is the token block followed by the `rules` of exactly those primitives whose `className` occurs in that route's `bodyHtml`, followed — on the apex, the one route carrying the masthead — by the masthead package's `css` verbatim, and nothing else. `stylesheetFor` derives every primitive inclusion from the body, so no caller states it; the package's `css` is appended by `composeApex` and is not filtered here, which is why `X4` runs over the whole stylesheet. The masthead clause was added 2026-12-19 **From `S30`** `/investors/` carries the masthead too, and its stylesheet is formed the same way. **From 2026-12-23** every page carries **one** stylesheet, the same bytes on every page: the token block, the primitives used by any page body, the masthead package's `css`, and the fixed rules for the footer, the Contact form and the page heading. Going from one page to another changes no style element, so a per-page stylesheet would leave the next page unstyled. The miss document keeps its own. | Presentation |
| **P7** | Exactly one primitive's `rules` reference `--font-mono`; no other primitive and no token-block rule does. What that primitive may carry is `X1`'s, not restated here | Presentation |
| **P8** | The `deck` primitive's rules cover **every** `DeckLayout` and every `DeckStatus`, whichever of them the baseline uses, through attribute selectors anchored at `.deck` and no further class, so a live document that uses another layout is styled by the stylesheet already on the page and `X4` still holds. **From `S32` the same holds for every `DeckVisual`**, and the rules for the stage, the controls and the detail view are in the same primitive. A status is told apart by its word; any colour or border only repeats it. From `S30` | Presentation |
| **X1** | No count, total, year or other figure on any route is a typed literal in Composition's source, and each such figure is a Content **derivation**, computed from the inventory or the testimonial collection and never authored. The meta line handed to the masthead package counts: its year is `sinceYear(inventory)`, derived here and passed as text, never typed and never the package's. From 2026-08-21 to 2026-12-19 the derivation half was narrowed to the apex, because `/cv/` and `/portfolio/` carried authored figures; with those routes withdrawn it applies to every route again and agrees with `00-brief.md` § *Definition of done* as written, so `U11` is closed **From `S30`** the pitch deck's text is outside the derivation half: a figure in it, such as years of experience, is an authored claim that `Data` owns and the owner approves there. The first half holds as written, because none of that text is in Composition's source. **From `S41`** career figures written into the site's own prose (the manifesto's and `/consulting/`'s) are authored claims the owner approves, on the same footing; the derivation half is over figures the site can count from its own content. | Composition |
| **X2** | Composition imports only Content, Presentation and the masthead package, and nothing imports Composition except App. From the package's core entry point it imports `renderMasthead`, `defineTheme`, `pageHeadingClass` and their types, and from its preset entry point `ecosystem`, `ecosystemLabel`, `darkTheme` and `lightTheme`, and nothing else ([`U12`](#u12--the-masthead-packages-surface)). It never imports the React wrapper's entry point. It does not import `RoutePath`. The package edge was added 2026-12-19 and split across the two entry points 2026-12-20. App alone imports the masthead package's React entry point. Composition still never does. | Composition |
| **X3** | The page contains no form, no analytics, no consent surface and no third-party script `/investors/` is bound by this like every other document: it has no form, and its one request (`V17`) carries no credentials, no referrer and nothing about the reader. **From 2026-12-23** one form exists, on `/contact/`, and one third-party script, Cloudflare Turnstile, which that page loads only where the form can send (`W6`). There is still no analytics and no consent surface anywhere, and no other page loads anything from another party but `/investors/`'s one read. **From `S51`** the chat is a frame and not a script, and exists only after the reader opens it (`W12`). | Composition |
| **X4** | For each `ComposedRoute`, every class referenced in `bodyHtml` has a matching selector in `stylesheet`, and every **class** selector in `stylesheet` has a user in `bodyHtml` — checked by `assertStyleAgreement`. The token block's `:root` and `body` rules fall outside both halves and need no exemption clause: they carry no class selector, and `Primitive.rules` roots every other rule at its own `className`. **From 2026-12-23** the agreement is over the six bodies together and their one stylesheet (`P6`): every class in any body has a rule, and every class selector has a user in at least one body. Nothing checks that on the published pages until `S38.2`. | Composition |
| **X5** | Every Content value interpolated into `bodyHtml` is HTML-escaped, in attribute position as well as in text position; `<`, `>`, `&`, `"` and `'` never reach the document unescaped from a content value. The rule is over every interpolated value, not over a named list of fields. The attribute half is not implied by the text half — `"` and `'` are inert in text and are exactly what closes an attribute early — a `ResolvedHome.url` carried in an `href` is the case the apex composition has, a `Testimonial.url` in the `Source` link's `href` (`X8`) is a second one on the same document, and the values handed to the masthead package are a third set, escaped by the package and asserted here through it (§ *Composition*). Asserted with a fixture project carrying all five characters, in both positions. **One exception, and it is not a relaxation**: inside the `application/ld+json` block (`X6`) HTML escaping would corrupt the JSON — `&amp;` in a URL is a different URL — so values there are JSON-string-escaped instead, and `X6`'s `</script` guard is what keeps that safe rather than the escaping | Composition |
| **X6** | The apex body carries **exactly one** `<script type="application/ld+json">` element, holding a single `Organization` object. The **miss** body and the redirect documents carry **none**. Every value in the block is JSON-string-escaped (`X5`), it contains no `</script` sequence in any case — checked as one of `ScriptElementPresent`'s raising conditions, not a separate code — and any figure in it obeys `X1`. The only other script element any document may carry is the single inline enhancement script `X10` admits, on the apex alone. The CV's `Person` block, admitted from 2026-08-21, was withdrawn on 2026-12-19 **From `S30`** `/investors/` carries no JSON-LD, and its one script is `X15`'s. **From 2026-12-23** the block is on the page at `/` and on no other. The other scripts a page may carry are `N4`'s. | Composition |
| **X7** | The apex renders only `EcosystemGroup`s carrying at least one project. `C11` keeps every `Stage` in the tree so counts, ordering and totals stay total and testable; a lifecycle stage nothing has reached yet is not rendered as a heading with nothing beneath it. The two are complementary rather than in tension — the derivation is complete, the page is not a list of empties — and this is stated because the design's "never a silently empty section" rule was written for an empty *inventory* and left the empty *group* unnamed | Composition |
| **X8** | The apex's testimonials section renders every `Testimonial` it is given, under its group and in input order within it — it ranks nothing and drops nothing (`N12`). A testimonial carrying neither `role` nor `organization` omits the metadata line entirely rather than rendering an empty one. A present `url` renders as one further attribution line carrying a single link whose text is `Source` and whose `href` is that value; an absent `url` renders **no** such line and no placeholder, so a card without a citation is indistinguishable from a card that was never eligible for one. The link text is fixed and is Composition's own word rather than the quoted person's, so § *Public signatures*' rule that no testimonial field appears in Composition's source survives the addition intact | Composition |
| **X9** | The apex body carries its four sections — Effortless Action, The Echo System, Contamination and Testimonials — each reached by a fragment link in the apex navigation, and each carrying the `view` primitive's class. Which one is visible is decided by that primitive's `:target` rules and by nothing the composition states; a document requested with no fragment shows the first. A crossover story fragment selects Contamination, and its native disclosure remains usable without the script. Those rules remain the whole of section selection with `X10`'s script never executed — the script enhances the switch and does not replace it. **Superseded 2026-12-23** by `N1` and `N2`: the four sections are four pages, and which one is shown is decided by the address, not by `:target`. The crossover stories keep their fragments, on `/contamination/`. It still describes the test fixture until `S38` removes it. | Composition |
| **X10** | The apex body carries **at most one** script element beyond `X6`'s JSON-LD block: an **inline enhancement script** with no `src` attribute, containing no `</script` sequence in any case, **placed first in the body** since 2026-12-21 (`S27`): the part of it that restores the reader's stored theme and text size onto the root element has to run before the masthead paints, and nothing else in it runs until the document has been parsed. The miss body and the redirect documents carry none — what the script enhances is the apex's tab switch, its stage filtering, its detail overlay and its reading controls, none of which any other document has, so a copy there would be an element with nothing to act on. It initiates **no** network request of any kind — no `fetch`, no `XMLHttpRequest`, no dynamic `import()`, and no element insertion that loads a resource — which is what keeps `V2` true of a document that now executes something. It is **strictly additive**: it may reveal, hide, filter, reorder or overlay content already present in `bodyHtml`, and is never the sole source of any content, figure or link on the page. That constraint is not review-enforced — `V3` asserts every manifesto sentence and project `name` in built HTML **with scripting never executed**, so a script that became load-bearing for content turns `V3` red. `P3` and `P4` bind it as they bind the primitive set: it introduces no motion under `prefers-reduced-motion: reduce`, and any overlay it opens preserves focus order and keyboard reachability. **From 2026-12-23** this script is no longer an element of its own. The app's bundle carries it as a function and runs it when one of the four content pages is shown (`N6`). What it may do is unchanged: it makes no request, and it is never the only source of any content. Restoring the stored theme and text size before paint is `N4`'s inline script; the two reading controls are App's. | Composition |
| **X11** | **Retired 2026-12-19**, with this site's own outbound nav entries. It required exactly one of this site's three own-path entries to be marked current on each route carrying the masthead. `X12` states what replaces it. Not reused | — |
| **X12** | The apex carries exactly one masthead, rendered by `renderMasthead` at the pinned version with brand `SubZeroDev` linking to `./`, the meta line `X1` describes, `primarySlogan`, the apex's four section tabs as its local navigation row in section order, **then (from 2026-12-22) one more entry, `Investors`, linking to `./investors/`**, the preset's `ecosystem` as its ecosystem list under the preset's `ecosystemLabel`, and the preset's `darkTheme` as its theme with `spaceInlineInset` set to `"0"` — the value `apexMastheadInput` returns. **It passes no theme but the preset's own with that one token changed, and exactly two further inputs, each a constant no content reaches:** `slots.asideHtml`, the reading controls, and `extraCss`, the controls' styling, the preset's `lightTheme` colours under `:root[data-theme="light"]` and the Journal's look for the local navigation row (`S27`). **No other slot, and no other CSS, is passed.** This was "no `extraCss`, no raw-HTML slot" on the owner's ruling of 2026-12-20, amended 2026-12-21 for the inset (the page already pads its own column, so the package's inline padding doubled it) and again the same day for the Journal's controls, which the package has no typed field for. The two constants are outside `U12`'s obligations by the package's design — the markup and the CSS are this site's — and are bounded instead here: the slot is fixed text carrying no event-handler attribute, no `src` and no `script` element, whose buttons are `hidden` until `X10`'s script reveals them; the CSS is built from the package's own validated `lightTheme` values and fixed selectors, sets the masthead rule's colour to the page text colour mixed toward the background (the Journal's brighter line), loads nothing (no `url(`, no `@import`) and contains no `</style` sequence in any case (`P5`). Everything else in the masthead is still inside `U12`'s guarantees. In the masthead's ecosystem row **exactly one** entry carries `aria-current="page"`, and it is the entry whose `href` has this site's origin; which entries the row carries is the preset's. **The footer's outbound row is this site's markup**, on the owner's ruling of 2026-12-20: the preset's entries in order with the same entry marked current through `link-current` and `aria-current="page"`, then a `Projects` link to `sourceUrl`, and no package class. The miss route and the redirect documents carry no masthead. Every class the **package** emits in the masthead begins with its fixed prefix, and no primitive's `className` does. The classes this site's slot adds, `reading-controls` and `reading-controls-size`, are not primitives and carry no prefix; they are styled only by the `extraCss` constant, and no primitive's rules name them, so the package's stylesheet and the primitives still reach only their own elements. Added 2026-12-19; `site: "com"` replaced by the origin flag, and the no-injection and footer clauses added, 2026-12-20; the slot and `extraCss` admitted 2026-12-21 **From `S30`** `/investors/` carries one too, by the same function and within the same limits, differing only as `X14` says. **From 2026-12-23** every page but the miss document and the redirects carries this masthead, drawn by the package's React entry point from the same input. Its local navigation row is the eight pages of `N1`, in that order, with the page in view marked current. The reading controls reach it as a React element in the aside slot and not as raw HTML; the limits on what `extraCss` may hold are unchanged. The footer is on every page but `/investors/` and `/contact/`, and ends with a *Get in Touch* link to `/contact/`. | Composition |
| **X13** | `renderMasthead(apexMastheadInput(inventory, origin))` returns `ok: true` over the committed inventory, Adapter's origin and the pinned package. **Checked by a test in the stage every build job needs** (`.github/workflows/ci.yml`'s `typecheck-and-test`), which on failure reports every `MastheadError`'s code and path, so a preset or a pin bump that fails the package's validation goes red on its pull request before any build. `composeApex` throws on an error result as a backstop this check keeps unreachable in CI. Added 2026-12-20, on the owner's ruling that this is a validation check rather than a build failure. **From 2026-12-23** App's build also ends on an error result. | Composition |
| **X14** | The investors body is, in order: `X15`'s script, the masthead, and one deck region that is exactly `renderPitchDeck`'s output for the baseline. The region has one `h1`, the first section's heading; every other section heading is an `h2` and no level is skipped; a section list linking to every section in order; each section under its own `id`, its fields in the order the types declare them; and one closing line giving `reviewedOn` and the first twelve digits of the digest. Every value from the deck is HTML-escaped in text and in attributes (`X5`). The words that are Composition's own are the five status words, the section list's name and the closing line's, and nothing else. **From `S32` each section also carries `data-visual`, its `visual`, else (until Data carries the field, `90-decisions.md` 2026-12-22) the one a temporary table names for its id, else the one its steps or its layout imply, and `data-n`, its place as two digits; its lead and closing paragraphs are marked as such, and its fields and their order are unchanged.** It carries no JSON-LD. The masthead is `investorsMastheadInput`'s: the apex's values, with `brand.href` `"../"` and **no local navigation row**, and `X12`'s limits on slots and CSS apply to it; `X13` covers it too. From `S30` **From `S33`** the region is `SubZeroDev.Platform.UI.Presentation`'s `renderSlides(compose(deck))` for the baseline, inside this site's deck element with the section list and closing line kept; `data-visual` and `data-n` give way to the package's template and variant, and Composition's own words grow by the controls' labels this site passes to the package (and, from `S34`/`S35`, *Save as PDF*, *Download PowerPoint* and `X18`'s line). The package's `compose`, `renderSlides` and stylesheet are pinned to one exact version. **Since 2026-12-22, ahead of `S33`,** the masthead is shown above the slides as it is on the apex, full size, and **carries the apex's local navigation row**, its section tabs leading to the apex and `Investors` marked as the current one; this replaces "no local navigation row" above. The deck's own section list stays with the sections. **From 2026-12-23** the masthead and the script are App's (`X12`, `N4`) and the deck region is the content of `/investors/`. What the region holds is unchanged. **Amended 2026-12-25: while slides are showing the masthead is compact** (`X17`). It is full size otherwise, and on every other page. The package is not changed for it: the site's own stylesheet does it. | Composition |
| **X15** | The investors document carries exactly **one** script element, inline, first in the body, with no `src` and no `</script` sequence. Before paint it restores the theme and text size `X10`'s script stores, from the same source as the apex's. After parsing it wires the same two controls, **and (from `S32`) the stage**: it makes the controls, opens the page as slides, and moves between them, and it knows the region's shape, sections beside a controls bar, and none of its words. The controls are never inside a section. It sets the root element's `overflow` while the stage is open and clears it on leaving, and writes the address only by `history.pushState` to a fragment of this document. It makes no request. *(From `S31`)* it also makes one request for `pitchDeckUrl`, with the settings in § *The pitch deck*, and never a second. It accepts the response only if the status is 200, the whole body has arrived within eight seconds of the request and within `pitchDeckMaxBytes`, and `readPitchDeck` returns `ok` for those bytes. It never holds more than the limit and the one chunk that passed it. The digest it shows is of the bytes received. The validator and the renderer in it are the source of the functions the build calls, preceded by a declaration of the `__name` helper `tsx`'s output refers to; neither is written a second time. `P3` and `P4` bind it **From `S33`** the stage half of the script is the package's `stageSource` with this site's words, carried as source text like the validator and renderer; the live read stays this site's. **From 2026-12-23** the page's script is the app's bundle (`N4`), which imports the validator and the renderer the build calls rather than carrying their source text. The live read and the stage run when `/investors/` is shown and end when the reader leaves it, the request included (`N6`). "Never a second" is per visit to that page: leaving it and coming back within one document reads again. The stage writes the address through the app's router and never through `history` itself, because two writers of one history disagree about where Back goes. **Amended 2026-12-25:** for the published page, the stage is the package's `mountStage`, imported by the app's bundle and given `N6`'s signal and fragment function; no source text is carried, and this replaces the sentence above about `stageSource`. | Composition |
| **X16** | A live read never leaves the page worse than it found it. If the digest equals the baseline's, the deck region is not touched. If it differs and the document is valid, the region is replaced whole, in one step, with the slide in view (the stage's position, controls and slide picker are not part of the region and are kept, and the stage is told with a `deck:replaced` event), the address's fragment and keyboard focus kept where the section still exists. On any failure, whether of the request, its size, its time or its content, the region's sections are byte for byte the baseline's and only the closing line changes, to say this is the saved copy. No partly loaded and no empty state exists. From `S31` | Composition |
| **X17** | The stage (`S32`) is the primary view and keeps these, each by a test: **one** section is shown and it is the one the address names, or the introduction; Previous and Next are `aria-disabled` at the ends, never `disabled`, so the focus stays where the reader put it, and the keys, the slide picker and a fragment link reach every slide; a key is not taken from a link, a field or a chord with a modifier; the introduction's address is not rewritten on arrival; the history's back and forward follow; focus is where the reader put it, the slide's heading after a link, the picker or the address, and the mode button after leaving; a refused or missing full screen leaves the stage as it was and says so; **while the stage covers the page nothing under it can take the focus** (the page beside the deck is `inert`), the stage carries its own theme and text-size buttons that press the masthead's, and leaving restores what was made inert, scrolls to the slide the reader was on and focuses the mode button; a fragment that is not valid percent-encoding names no slide and breaks nothing; Details shows the section's every field and nothing is removed from the document for a slide. **At the widescreen size no section scrolls**, and with scripting off the document is stacked and complete. From `S32` **From `S33`** these behaviours are also the package's `R10`, and its tests hold them there; this site keeps a browser test of each against its own built page, because the masthead, `inert` scope and theme buttons are this page's. Details is withdrawn: every field is on the slide (`V20`). **Since 2026-12-22, ahead of `S33`,** the stage no longer covers the page: it sits below the masthead, with its controls at the bottom of the window, and the masthead stays usable, so nothing is `inert` and the stage carries no theme or text-size buttons of its own. In full screen only the slides and their controls show. Where the window is under 720px wide or under 480px tall, the masthead scrolls away with the slide and the controls stay at the bottom. **From 2026-12-23** a change of slide is a navigation of the app's router, with the same addresses and the same Back and Forward. **Amended 2026-12-25:** while slides are showing, the masthead keeps the brand, the site links, the reading controls and the menu row, leaves out the meta line and the slogan, and tightens its own spacing, so the stage keeps the height. *Read as a page* and leaving `/investors/` restore it. The site had this from #179 until #182 removed it, with no test holding it. **Amended 2026-12-27:** the masthead while slides are showing is the one every page has, meta line and slogan included. Only in a window 480px tall or less does the 2026-12-25 compact form apply, so the slide controls stay in the window. Slides set their text at the site's four sizes (`N12`), with a 14px floor, in place of the package's window-scaled sizes. | Composition |
| **X18** | **The downloads never misstate their version** (`S34`, `S35`). Each prebuilt file, the PDF and the PowerPoint file, is made from the baseline, shows the digest's short form on every page or slide, carries the full digest in its document information, and has that full digest in its file name, so a page from one build cannot fetch another build's file. **Both are offered only while the full digest of the deck shown equals theirs**: when a live read replaces the deck with a different one, both links are withdrawn and one line says the files for this version follow the site's next build. When the live read fails, the page shows the saved copy, which is their version, and both stay. *Save as PDF* is the browser's print: it prints the revision on screen and is always offered. From `S34` | Composition |
| **X19** | The Consulting section is an Overview at `/consulting/` and four subsections, each with its own address: services, engagement models, case studies and engineering in practice. Each service and each case study has a page of its own. Every one of these pages has one `h1`, no skipped heading level, and its own title and description. The Overview introduces and links; it does not repeat the other subsections. A service page gives the problems, the representative work, the related commercial experience where there is some, the related independent work where there is some, and a link to `/contact/`. A case study is the owner's first-person account of previous employment, says on the page that it was not a SubZeroDev client engagement, and states nothing the owner has not approved. While the booking channel is on, the Overview, and no other page of the section, also links to it (`S50`). No page states a price or rate, or implies staff, a client roster or third-party adoption. A project cited is read from the inventory by id, with the inventory's address; an id the inventory lacks ends the build, as does a route with no page or a page with no route. `S41` | Composition |
| **A1** | Every URL in route metadata is built from `origin`; no origin string is written twice. Each route's `canonicalUrl` and `openGraph.url` equal `origin` concatenated with that route's `path` | Adapter |
| **A2** | Every entry in `metadata.icons` carries a `DataUri` as its `href`; no icon is a linked asset | Adapter |
| **A3** | Adapter obtains everything renderable from Composition; it imports Content only for `projectsDocumentValidator`, `testimonialsDocumentValidator`, `parseCommitId` and the types `BuildContext`, `Inventory` and `Testimonials`, and Presentation only for `themeColor` and `iconDataUri` — never a derivation function, a copy constant, a primitive or the stylesheet. It does not import the masthead package. Both import lists are enumerated, and nothing renderable is on either. Composition and the external landing-page package are closed as **modules**, not as name lists: `A3` bounds which modules Adapter may reach, and only Content's and Presentation's edges are further narrowed to exact names **From `S30`** Content's list gains `pitchDeckBaselineValidator`, `parsePitchDeckPin` and the types `PitchDeckBaseline` and `PitchDeckPin`. **From 2026-12-23** Adapter builds only the test fixture (`V23`). `origin` is still declared in its file, and App reads it from there. | Adapter |
| **A4** | Exactly two routes are declared, in this order: `apexPath`, `missPath`. The miss is last because it is the fallback rather than a peer, and `RoutePath`'s member order states the same sequence. It named four from 2026-08-21 to 2026-12-19; `/cv/` and `/portfolio/` are now Artifact's redirect documents (`R8`), not routes **From `S30` it is three**: `apexPath`, `investorsPath` (`/investors/`), `missPath`, the miss still last. `investorsPath`'s `title` and `description`, and its Open Graph pair, are the baseline deck's; every other metadata rule applies unchanged. **Superseded 2026-12-23** for the published site by `N1`: six pages and the miss document. It still describes the fixture. | Adapter |
| **A5** | Each of the two content documents is validated exactly once per build, before any route is composed, against one `BuildContext` read once. On any document's failure every `ContentError` from that document is reported — not the first — and no route body, stylesheet or document is produced. Adapter declares the validators; the package's loader invokes them and refuses to call `compose`, which is why this is stated as a property of the build rather than as a call Adapter makes **From `S30`** the deck baseline is a third such document. Its validator's faults are reported the same way, and `A8` says what it checks. **From 2026-12-23** App's build does this itself for the published site, before anything is rendered, and it stops at the first document that fails rather than reading the rest. | Adapter |
| **A6** | Both routes are `LandingPageBodyRoute` values: none declares `entry`, `hydrate` or `noScript`, and the configuration declares no `styles`, `publicDir` or `allow`. Each route's stylesheet travels in its own `stylesheet` field **From `S30`** the same is true of the third route. **From `S34` and `S35`** two generated files sit beside `/investors/`, the deck's PDF and PowerPoint file for the pinned baseline, written after the build by a step of their own from the built page and the package's `…/pptx`. They are downloads, not assets: no document fetches either on load (`V17`), and no other route gains any file. The configuration still declares no `publicDir`. **Superseded 2026-12-23** for the published site by `N1`, `N4` and `P6`. The clause on the PDF and PowerPoint files stands and is App's build's to meet. | Adapter |
| **A7** | No colour literal and no data URI is written in Adapter. `metadata.themeColor` is Presentation's `themeColor` and every `metadata.icons[].href` is Presentation's `iconDataUri`, by reference — the same rule `A1` applies to `origin`, applied to visual identity | Adapter |
| **A8** | The build uses a deck baseline only if it is the pinned one. The baseline's commit and digest equal the pin's, the SHA-256 of the original JSON text it carries equals them too, and `readPitchDeck` accepts that text. A missing, stale, altered, malformed or mismatched baseline, or a malformed pin, ends the build before any route is composed, with no document emitted. The build does this with no network and no knowledge of whether the last fetch succeeded. From `S30`. **From 2026-12-23** the published build is App's, and it holds to this. | Adapter |
| **R1** | Every emitted document carries exactly one build marker, and it carries the commit being built | Artifact |
| **R2** | `missRootEntry` is a byte-identical copy of the document the package emitted at `missEmittedEntry`, asserted at the copy; and `missEmittedEntry` is **absent** from the finished tree, **as is the directory that held it where removing the file leaves that directory empty**, so the miss document has exactly one published path and `/404/` resolves on no host — neither as a 200 directory index nor as the 403 an empty directory answers with. The directory clause was implicit until 2026-08-21 and is stated because the property it protects is not the file's: removing the file alone satisfies "no host can serve it with a 200" while leaving `/404/` answering, which is a path that still exists at a status the design never chose. Only the miss route's directory is removed — `cv/` and `portfolio/` hold the redirect documents `R8` writes | Artifact |
| **R3** | Artifact compiles nothing, bundles nothing and resolves no module; the only change it makes to a document is the marker | Artifact |
| **R4** | The emitted server configuration resolves every unknown path to `missRootEntry` with status 404; sets no cookie, no cache-control directive chosen by application logic, and no tracking or rewrite header; and executes nothing per request. **It governs the container and the static tree, on every path that reaches them.** From 2026-12-30 the private handler answers its own routes in front of the container (`H1`): the configuration does not proxy or serve them, and one that reaches the container is an unknown path like any other. It may recognise them only to keep them out of its logs (`H11`). A response header that is an unconfigured byproduct of serving a static file over HTTP — a content-type, a content-length, a last-modified time, an entity tag, the server's own identifying header — is not a violation | Artifact |
| **R5** | `missEmittedEntry` is the package's emitted entry for Adapter's `missPath` — checked against the emitted tree **before `R2`'s removal**, never assumed. A pairing asserted after the file is gone would assert nothing. **From 2026-12-23** App's build writes that entry itself. | Artifact |
| **R6** | The emitted server configuration is written outside `outputDir` and never appears in the published tree, on either target | Artifact |
| **R7** | The finished tree carries exactly one file that is not an HTML document: `healthEntry` (`__health.json`), whose body is the JSON object `{"revision":"<commit>"}` for the commit being built, so a deployment pipeline can ask the running site which commit it serves without parsing a document. It is not a route, is linked from nowhere, and `R1` and `R3` are unchanged: they are about documents, and this is not one. Added 2026-11-13 for the Infra-hosted deploy (`90-decisions.md`, same date). **From 2026-12-23** there is a second such file, the app's script (`N4`). | Artifact |
| **R8** | The finished tree carries exactly two redirect documents, at `cv/index.html` and `portfolio/index.html`, each the output of `redirectDocumentFor` for the matching `redirectDocuments` entry plus the build marker (`R1`). Each is a complete HTML document whose head carries a `meta` refresh with a delay of `0` to its target, a canonical link to its target and a `noindex` robots directive, and whose body carries exactly one link, to its target. It carries no script element, no masthead, no linked asset and no `src` attribute. Both are written before the marker pass, are served with a 200 on both targets, and are byte-identical between them (`V11`). Added 2026-12-19 | Artifact |
| **N1** | [`src/app/routes.ts`](../src/app/routes.ts) is the only list of the site's pages. The menu has exactly eight entries, in this order: `/`, `/ecosystem/`, `/in-the-wild/`, `/contamination/`, `/testimonials/`, `/consulting/`, `/investors/`, `/contact/`. A page may belong to one of those entries as a subordinate page: it has its own route, is not in the menu, and only `/consulting/` has any. The build, the image gate and both read-backs take every page from the list, and the menu takes the entries that belong to no other, so a page cannot be served and missing from a gate. Adding, renaming or removing a menu entry is an amendment here | App |
| **N9** | `/in-the-wild/` shows every inventory project whose home is a `subzerodev.com` site, once, grouped as `site/live-projects.json` says and sorted within each group by the name shown, ignoring case, and takes each name, line and address from the inventory, except that `site/live-projects.json` may give this page a shorter name or line. It may also list other published sites: an inventory project whose own address is outside `subzerodev.com`, or a site the inventory does not hold, on any host, whose name, line and address that file's `sites` gives. An override or site for an id no group lists ends the build, as does a site whose id the inventory holds. With scripting it filters as The Echo System does, by the same script: a search field, an All tab that starts pressed and one tab per group, one pressed at a time, and no paging; with scripting off every group and project shows. Its pictures are committed JPEG files that App copies into the tree and the page alone loads, lazily and by a relative address (`N7`). An id neither the inventory nor `sites` holds, an inventory project with no home of its own, one listed twice or a missing picture ends the build | App |
| **N2** | Every page is whole in the HTML that is served: opened directly at its own address with scripting off it answers 200 and shows its one `h1` and all of its content, and its title, description and canonical address are its own. The one thing it cannot do without scripting is send the Contact form (`W8`). Known gap: `/ecosystem/` and `/contamination/` go from `h1` to `h3`, because the page heading was raised and the headings under it were not (`S38.6`) | App |
| **N3** | A visit loads one document. Going from page to page replaces the page's content and keeps the masthead element, the theme and the text size. The address, title, description, canonical and Open Graph values follow the page, the window goes to the top and focus goes to the new `h1`. Back and Forward do the same. A visitor who opens a link in a new tab gets the same page from the server | App |
| **N4** | A page carries exactly: one inline script in the head, which restores the stored theme and text size before the first paint; one module script from this site's own origin, `assets/app-<hash>.js`, not split into parts; and on `/` alone `X6`'s JSON-LD. The app's script is named by its content, so a page and a script from two different builds never pair up under one name. The miss document and the redirects carry no script | App |
| **N5** | What React first draws in the browser is what the build put in the HTML. So nothing drawn before the page has settled depends on the clock, the stored preferences, the window's size, the address the site is served from or anything random; those are read afterwards. The Contact form's mode is the case that would break it (`W7`) | App |
| **N6** | A page's own script (`X10`, `X15`) is given two things: a signal that ends when the reader leaves the page, and a function that changes the address's fragment. Every listener, observer, timer and request it starts ends with the signal, and it changes the address in no other way. React does not touch the content that script works on while the page is shown | App |
| **N7** | The same files work at the root of a domain and under a path, which is what lets Pages and the release serve identical bytes (`V11`): every link between pages is relative, and the app takes its base path from its own script's address | App |
| **N8** | A bookmark to a section of the old single document still arrives. `/#echo-system`, `/#contamination`, `/#testimonials` and any `/#contamination-…` story go to their page, replacing the entry in the history. This needs scripting, since a fragment never reaches a server; without it the visitor gets `/` and the menu | App |
| **N10** | A link inside a page's own content that leads to another page of this site is a plain relative link that also carries the route, and App turns a plain left click or Enter on it into the same navigation as the menu's (`N3`). With scripting off, or with a modifier key, it is an ordinary link | App |
| **N11** | On a subordinate page and on its section's own, the menu marks the section, and the section's title and, under it, tabs that are links to its Overview and subsections, in order, stand between the masthead and the page (`N12`). The title is not a heading. The page shown is `aria-current="page"` in whichever row names it; an entry that only contains it is `aria-current="true"`. The tabs are part of the served HTML, so it works with scripting off | App |
| **N12** | The Echo System, In the Wild, Contamination, Testimonials and Consulting show their subdivisions with one selector, the `section-tabs` primitive, in this order: masthead, title, introduction where there is one, tabs, then the content. The three filtered pages alone (the two project pages and Testimonials) have a search field and a live count of what is shown, below the tabs and beside one another where they fit. Each page keeps its own semantics: filter tabs are buttons with `aria-pressed`, stories are fragment links and Consulting's are route links, both with `aria-current`, and none claims the ARIA tab roles. A tab that needs scripting is not shown without it: the project pages show every project, and the stories are their native disclosures. With scripting the stories use the tabs at every width. Text in a page's body uses four sizes: the page heading (1.5rem, smaller than the masthead package's own, `S43`), subheadings (1.1rem), body (1rem) and `--step--1` for labels and small print (`S44`); `/investors/` uses the same sizes on its slides, with a 14px floor (`X17`), and a tab is at least 44px tall on a touch screen | App, Composition |
| **W1** | The Contact Worker answers `/api/contact` on the apex and on `www` and serves nothing else. An address that only begins that way (`/api/contact-us`) also reaches it, and gets its JSON 404 instead of the miss document. **From 2026-12-30** it is one of two things on this site that compute a response; the other is the private handler, on its own routes (`H1`), and the two share no route, no secret they hold at run time and no deployment. Every Contact Worker reply is JSON with a fixed `code` and `Cache-Control: no-store`, and none carries text from the mail service or from Turnstile | Contact |
| **W2** | No mail is sent unless all of these hold, checked in the Worker whatever the page did: the request comes from the same origin; it is JSON of a bounded size carrying the known fields and no other; the address it came from is within the rate limit; every field is valid; and Turnstile confirms a token issued for that host name and for the `contact` action. The rate limit and the size are checked before Turnstile is asked | Contact |
| **W3** | The page and the Worker validate with the same function, [`worker/contact-fields.mjs`](../worker/contact-fields.mjs). The page's check is a courtesy to the reader; the Worker's is the one that decides | Contact |
| **W4** | *Your message was sent* is shown only after the Worker answers 202, and the Worker answers 202 only after the mail service has accepted the message. **That is acceptance, not arrival.** Every other outcome keeps what the reader wrote and says it could not be confirmed. If the reply is lost or takes more than fifteen seconds the message may have gone, so a second press can send it twice: a duplicate is accepted, a false *sent* is not | Contact |
| **W5** | This site keeps no copy of a message. The Worker writes to no store and logs no field; the message exists in the reader's browser, in the request and in the owner's inbox. The visitor's address is the mail's Reply-To and never its sender, and visitor text is HTML-escaped in the HTML part. What Cloudflare records about a request or a mail is Cloudflare's, and no claim is made about it | Contact |
| **W6** | Turnstile is requested only when the reader has opened `/contact/`, only on an origin the Worker answers for, and only after the Worker has said it is ready. If it is blocked or fails, Send stays unavailable, the page says why, and nothing else on the page changes | Contact |
| **W7** | On any other origin, the Pages preview included, the form contacts nobody: it checks the fields, says *Preview only*, and reports that no email was sent. Which of the two a page is, it learns from its address after it loads, so both targets serve the same bytes (`N5`, `V11`) | Contact |
| **W8** | With scripting off the form cannot send, and the page says so in the HTML that is served, without `<noscript>`. **Not true yet:** today Send is unavailable and nothing explains it. `S39` makes it true ([`U15`](#u15--what-contact-shows-without-scripting)) | Contact |
| **W9** | The release deploys the Worker first and the site second, from one commit, and goes on only when `/api/contact` on both hosts reports ready with that commit. A failure stops the site's release. So a new Worker is always in front of the previous site for a while, and longer for a page a reader left open: **a change to the fields or the replies must still accept what the previous release's form sends** | Contact |
| **W10** | The Turnstile secret and the inbox address are in no tracked file, no emitted file and no reply. The Turnstile site key is public by design and comes from the Worker's reply, so changing it needs no build | Contact |
| **W11** | A channel that is off leaves nothing on any page: no link, text, style or request. The form is on `/contact/` whatever is on, and nothing about a channel can stop it sending. Each channel is an ordinary link in the served HTML, so all three work with scripting off. No text promises an answer time, states availability or claims anyone is there. From `S50` | Contact |
| **W12** | The chat is one sandboxed frame of the chat's own origin, which is never this site's: the sandbox allows that frame its own origin, so sharing one would undo it, and the build refuses it. The frame is created when the reader opens the chat and at no other time, on an origin the Contact Worker answers for; anywhere else, and on a modified click, the link opens a new tab. No script of the chat's runs in the page. The page listens only to that frame's window at that origin, takes four facts from it (loaded, the conversation's token, the unread count, close) and tells it the theme and whether it is open. It never tells it the page's address, which is what starts Chatwoot's unasked messages. From `S51` | Contact |
| **W13** | There is one chat frame for a visit, above the routes, so a conversation survives navigation. The conversation's token is kept in the tab's `sessionStorage`, only once the chat has been opened, and goes with the tab; the chat sets no cookie. Opening moves the focus into the panel, and hiding it, by its button or Escape, puts the focus back. From `S53` a button in the bottom corner of every page opens it, where the frame is allowed; it asks the chat for nothing until it is pressed. It covers no control: a page ends with room under it, and a slide deck's controls make room beside it. A chat that has not loaded in ten seconds says so and offers the new tab and the form. From `S51` | Contact |
| **H1** | The private handler answers everything under `/private/` on the apex and on `www`, over HTTPS, and nothing else. It is a Worker of its own. No other part of the site has a page, file or redirect under that prefix, and no public page links to it | Private |
| **H2** | Every request for a private page, file or download asks JobHunter first, whatever was asked before. No answer is remembered, no earlier copy is served, and a refusal is the only reply such a request may get without asking. So a revoked release or key version is refused from the next request on; JobHunter decides that, and the handler never judges a grant itself. An answer already on its way is not recalled | Private |
| **H3** | The handler keeps nothing: it writes to no store and no cache, and it reads the whole of JobHunter's answer before it sends the first byte. The request to JobHunter is not one that a cache may answer | Private |
| **H4** | Whatever the reason, a request that is not allowed gets the same status, body and headers, and nothing from JobHunter. Denied, revoked, unknown, unreachable and misconfigured look alike. The time taken may differ, and that is accepted | Private |
| **H5** | Every reply, refusals and downloads included, forbids storage by the browser and by any CDN, with `Cache-Control: private, no-store, no-transform` and the matching `no-store` for Cloudflare's own cache. `no-transform` also keeps Cloudflare from adding anything to a page. No cache rule of the zone may override it | Private |
| **H6** | Every reply tells crawlers not to index or archive it (`X-Robots-Tag`), sends no referrer (`Referrer-Policy: no-referrer`), forbids guessing the content type (`nosniff`), sets no cookie and allows no other origin to read it. The only header taken from JobHunter is the content type | Private |
| **H7** | A private page runs no script, loads nothing from another host, submits no form and cannot be framed. The handler's Content-Security-Policy enforces it on every reply. It exists because the page has the public site's origin and shows text that came from outside. (Proposed) | Private; JobHunter renders within it |
| **H8** | A grant is a secret. The handler puts it in no log, error, header or address it sends, and records nothing about a request; Worker logs and traces are off. No analytics or third-party script sees a private address. The visitor's address, cookies and headers are not passed to JobHunter. What Cloudflare itself records about a request is Cloudflare's, and no claim is made about it, as in `W5` | Private |
| **H9** | JobHunter answers only a caller that proves it is this handler. The credential is a secret of the Worker alone: it is in no tracked file, no emitted file, no reply and no log, and is not shared with Contact. With it missing, every request is refused. No private package file is ever in this repository, the build, the image or a CI artifact | Private |
| **H10** | The handler is deployed by a job of its own, from a commit whose tests passed and which is still the head of `main` immediately before, in a non-cancelling group of its own. It counts as deployed only when `/private/` on both hosts reports ready with that commit and a made-up link gets the refusal with the headers of `H5` and `H6`. It neither waits for nor stops the site's release, and does not run until its settings exist. It fails closed: when Cloudflare cannot run it, a request is not passed on to the container. No link is issued before the first such deployment. (Proposed) | Private |
| **H11** | No log written at the origin holds any part of a grant, encoded or decoded, **whether or not the handler's route exists**. The origin is the container, with every server in it, and the tunnel's connector; anything added there later is included. The rule covers access logs, error logs and the connector's report of a request it could not deliver. It covers the address as received, its query, and the `Referer` of any request, one for a public page included, since a link followed from the 404 page sends one. It covers every hostname the origin answers, and spellings the route may not match: percent-encoded, with a doubled slash, in another case. The entry may be left out or the grant replaced; a log that can do neither for a kind of entry does not write that kind. Requests for public pages are still logged. No link is issued before `V26` has passed | Artifact, for the site's server; the container and the connector's configuration for the rest |
| **V1** | No document reaches publication unless it carries the exact commit's marker | Verification |
| **V2** | Loading a route document triggers zero requests other than the navigation document itself. Checked against the **apex** and the **miss document**, reached the only way it is reachable — through the unknown-path fallback `V12` covers, which resolves to root `404.html` at a 404 status. **Each redirect document** is checked by `assertRedirectOnly` instead: exactly one further request, the navigation to its own target, and nothing else. That is the brief's one scoped exception to its no-load-triggered-request non-goal, and it is asserted rather than assumed. The miss half was written as *excluded* from 2026-08-21 until 2026-08-24 and was false the whole time; `/cv/` and `/portfolio/` were checked as content routes from 2026-08-21 to 2026-12-19 **From `S31`** `/investors/` is checked by `assertDeckRequestOnly` instead (`V17`), which is the brief's second scoped exception; in `S30`, before the live read exists, it is checked as the apex is. **From 2026-12-23** what each page may request on load is `V21`'s, because every page of the app loads its script. `/in-the-wild/` may also load its own pictures (`N9`). The miss document and the redirect documents are bound as before. | Verification |
| **V3** | Every manifesto sentence asserted, and every project `name`, appears in built HTML with scripting never executed **From `S30`** the same holds on `/investors/` for **every authored field of the baseline deck, in the document's order**: the section list's labels, headings, lead paragraphs, points, steps, item titles, text and points, status words, closing paragraphs, and every link's label and address. `assertDeckContent` compares the whole sequence, so an omission, a duplicate and a changed order each fail. **From `S33`** a section drawn on more than one slide repeats its heading and its closing paragraphs on each part, the closing because it qualifies the whole section; `assertDeckContent` expects exactly those repeats and fails on any other duplicate. **From 2026-12-23** each sentence and each project `name` is on its own page rather than all on one document. The check runs over the fixture only until `S38.2`. | Verification |
| **V4** | Every `CheckedLink` in `checkedLinks(inventory)` responds 2xx or 3xx before release — the inventory's resolved homes, `sourceUrl`, the two redirect targets and every address in the masthead package's preset ecosystem list, **less exactly the members of `linkCheckExemptions`** and no others. It covered the CV document's outbound URLs from 2026-08-21 to 2026-12-19. What an exemption costs is stated plainly rather than hidden: an exempt address is the one kind of outbound link on a published page that no gate observes, and `C19` is the whole of what bounds that set. A redirect target that answers proves only that: it does not prove the page shows the CV, which is the accepted risk [`90-decisions.md`](90-decisions.md) records on 2026-12-19. The Pages preview does not wait on this networked gate **From `S30`** the set includes the baseline deck's absolute addresses and `pitchDeckUrl` (`C17`). It also covers Contamination’s story sources and the Project Atlas link. | Verification |
| **V5** | **Withdrawn 2026-12-27.** Nothing attests a release, and no person approves one (`U3`). The number is not reused | — |
| **V6** | Publication happens only while this run's commit is the deployment-branch head, and a run that has lost that check moves **none of the three mutable locations** — the Pages deployment, the registry's `latest` tag, and the deployed stack, which a redeploy trigger moves by pulling whatever `latest` then names. The commit-tagged image is immutable by construction and could safely be pushed by a run that lost the check; it is deliberately **not** carved out, because a rule with one carve-out is a rule the next author finds a second one in. The head is checked **once per target, after every gate in front of that target and immediately before it is moved** — for the release, after the image and link gates (`V7`). The two targets do not share a critical section: the Pages check, deployment and read-back hold one non-cancelling concurrency group; the release's push, redeploy and read-back hold none, so its read-back can fail when a newer release redeploys first, and never claim the newer commit (`V8`) | Verification |
| **V7** | After content validation → render → package build → Artifact → offline verification, publication forks. The preview branch performs branch-head check → Pages deploy → Pages read-back (exact marker, bytes, unknown path) without waiting on the image gate or link gate. In parallel the release-preparation branch performs image build → in-CI image gate, **and the networked link check alongside it rather than behind it** — the two are independent and join before the push — and continues through **branch-head check** → registry push → redeploy trigger → endpoint read-back (exact marker, unknown path) → live claim. **The two branches never join**, and neither waits on the other: `V11`'s two halves each compare a served response against the corresponding emitted document rather than against each other, so neither is evidence the other needs, and nothing orders one branch's publication against the other's. The release's head check follows its gates, because the branch can move while they run **From `S30`** the baseline fetch runs before the build in each job that needs the baseline, and is not part of the build. The live check (`V19`) is in neither branch. **From 2026-12-23** the release branch has one more step: the Contact Worker is deployed and answers for this commit before the site's redeploy is triggered (`W9`). The Pages branch has no Worker step. | Verification |
| **V8** | No live URL is stated or implied until `pollForCommit` returns `ok` for the exact commit **and** the unknown-path check passes **against the target that claim is about** — Pages for the preview URL, the endpoint for the site. A read-back on one target licenses no claim about the other | Verification |
| **V9** | No image is pushed to the registry unless the in-CI gate passed for that image | Verification |
| **V10** | The image tag equals the full commit id, and equals the marker the running image serves | Verification |
| **V11** | For each of `/`, `/cv/` and `/portfolio/` — the apex and, since 2026-12-19, the two redirect documents — what the running image serves and what Pages serves are **each** byte-identical to that route's own emitted document. Both targets are compared, which is what makes the brief's "asserted rather than assumed" true of the pair rather than of one side of it. The endpoint is deliberately not compared — `V15` covers it with the marker and unknown-path pair instead, because a byte match across a proxy this repository does not own would fail on transport differences that are not divergence. It named `/` only while that was the only content route; since 2026-08-21 it names `/`, `/cv/` and `/portfolio/`, because checking one document and arguing the others from shared construction is the reasoning this same invariant already rejected once when it covered one target and argued the other **From `S30`** it names `/investors/` as well. The comparison is over the served document, whose baseline is fixed by the pin; what the live read then shows is not part of it. **From `S34` and `S35`** the same holds for `/investors/`'s PDF and PowerPoint file, each byte-identical across two builds of one commit and between the image, Pages and the emitted file. **From 2026-12-23** it names every page, taken from `N1`'s list, and the two redirect documents. The app's script is held to the same rule: the image gate compares its bytes, and the Pages read-back does not until `S38.4`. | Verification |
| **V12** | An unknown path returns status 404 carrying the emitted miss document, on **both** targets | Verification |
| **V13** | No emitted document contains a linked stylesheet, an external asset reference, or a script element carrying a `src` attribute. The apex document contains **at most two** script elements — its inert `application/ld+json` block (`X6`) and `X10`'s single inline enhancement script; the **miss** document and the two **redirect** documents contain none. No document may contain more than its own count. Both permitted elements are inline and fetch nothing. Any `src` attribute on any script element fails, as does any script element that is neither of the two permitted. The rule was a blanket ban until 2026-08-07, narrowed then to admit a non-executing block because it forbade one on the ground that it forbade execution; it was widened again on 2026-08-10 to admit one executing but request-free enhancement script, on the reasoning that what is worth checking is what a document **fetches** and whether its content survives with scripting off — which `V2` and `V3` check directly, against a real browser and against built HTML — rather than whether anything executes at all. **Its per-document half is produced by nothing, and that is stated rather than implied.** `assertSelfContained` admits one block of each kind on any document — the apex's ceiling applied to all four routes — so the counts above and the miss and redirect clauses hold as a rule and not as a check. A parameter carrying each document's own counts was ruled on 2026-08-21 and withdrawn on 2026-08-23 without being implemented; see [`90-decisions.md`](90-decisions.md). This has the same standing as `assertImportGraph` under `V16` **From `S30`** the investors document contains exactly one, `X15`'s, and no JSON-LD. **From 2026-12-23** a page's scripts are `N4`'s, and one of them carries a `src`. The ban on a linked stylesheet and on an external asset stands. The miss document and the redirects still contain no script. `assertSelfContained` would reject a published page as written, and it runs over the fixture only until `S38.2`. | Verification |
| **V14** | No image tag is stated or implied until the push for that tag has succeeded and the tag resolves in the registry | Verification |
| **V15** | After the registry push, the redeploy is triggered and the endpoint serves the pushed commit's marker, with a unique unknown path answering 404 carrying the emitted miss document, before anything claims the site is deployed. **A successful push is not a deployment.** Both checks reuse `pollForCommit` and `assertUnknownPathResponse` against the endpoint; the trigger itself is workflow configuration and has no surface here, on the same footing as the registry push. **From 2026-12-23** every page of `N1` must answer with that marker, and the app's script must answer as JavaScript. | Verification |
| **V16** | The module import graph is exactly the one *Public signatures*, `C1`, `C14`, `X2` and `A3` describe — checked over `src` plus Adapter's own file, with the edges observed by the caller. **`assertImportGraph` is declared above and has no implementation**; the graph is currently checked by `tests/content/import-graph.test.ts` against a test-local AST helper, which is the arrangement `assertImportGraph` was written to replace and has not yet. It is the checkable home for the three import rules carrying no other id: Presentation imports only `Branded`, Artifact imports only `CommitId`, `parseCommitId`, `Result`, `RedirectDocument` and `redirectDocuments`, and no repository module imports Verification. **From 2026-12-25** the graph gains App and Contact (*Public signatures* § *App*, § *Contact*), and Adapter leaves it (`S38`). | Verification |
| **V17** | Loading `/investors/` triggers exactly one request beyond the navigation, a `GET` to `pitchDeckUrl`, and nothing else, whether that request succeeds, fails, times out or returns an invalid deck. `assertDeckRequestOnly` reports any other record as `UnexpectedRequest` and none at all as `DeckNotRequested`. The browser test answers the request itself, so the build stays off the network. From `S31`. **From 2026-12-23** the app's own script is allowed beside it, as on every page (`V21`). | Verification |
| **V18** | The page's script and the build produce the same markup: for one deck and one `DeckShown`, the region after a live read equals `renderPitchDeck`'s return value, compared in a browser as parsed DOM. It is run on a deck using every layout, every status, every optional field and all five characters `X5` names. With the site's files unchanged, serving a different valid deck at `pitchDeckUrl` changes the page to match it, and `assertDeckContent` passes over the result for the document served. From `S31`. **From 2026-12-23** the page and the build import one renderer, so the two cannot be different code. The full comparison runs over the fixture; on the published page one changed heading is checked. `S38.3` moves the rest. | Verification |
| **V19** | Evidence about the built site and evidence about the live document are kept apart. Tests and gates in this repository answer `pitchDeckUrl` themselves and are never described as showing what `Data` serves; only `L1` to `L9`, run against the real addresses, show that. No pull request, note or report calls the investor introduction ready to send to anyone before `S31.7` is recorded as passed. From `S30` **From `S34`** a downloadable PDF or PowerPoint file is a way of sending the introduction, so no link to either is shown on the page before `S31.7` is recorded as passed. | Verification |
| **V20** | Every slide is looked at, not the first. At 1280x720 and 1920x1080, in both themes, each section of the baseline fits the widescreen stage without scrolling or clipping, with the controls inside the window and no sideways scroll; at 390x844, 844x390, a window of half those sizes (200% zoom) and large text, the stage reflows, nothing scrolls sideways and the end of each section can be scrolled to above the controls. Nothing a slide shows spills out of its own box, no text is under 14px, text meets `color-contrast` in both themes, a slide shows what it means without Details (items' text, a caption saying what the slide is not) and **draws no relationship the deck does not state**: no label made from an item's position, no arrow or number except for the deck's own steps. A picture of every slide at each size can be written for the owner's review. Passing these says the slides fit; it does not say they are good, which is the owner's to judge. From `S32` **From `S33`** "shows what it means without Details" becomes: **every authored field of the section is visible on its slide at 1280x720 and 1920x1080 with standard text**, since Details is withdrawn; a section with more items than its template holds continues on a numbered further slide that repeats its closing paragraphs. **Since 2026-12-22, ahead of `S33`,** every field is on its slide, Details is gone, and the no-scrolling rule holds for standard text in a stage of 1280x720 or 1920x1080, as in full screen. Below the masthead, or at large text, a slide that does not fit scrolls inside the slide area with **the same arrangement**: text size changes the size of the type and nothing else, at small, standard and large. A single column is used only for a narrow, short or upright window (under 720px wide, under 480px tall, or an aspect under 1.3). | Verification |
| **V21** | What loading a page requests, beyond the page itself. Every page: the app's script. `/investors/`: also `V17`'s one read. `/contact/`, on an origin the Worker answers for: also one `GET /api/contact` and then Turnstile's script, with whatever Turnstile requests from `challenges.cloudflare.com`; on any other origin, neither. The miss document: nothing. From `S38.1` a browser test holds it over the published tree | Verification |
| **V22** | Evidence about the form and evidence about the mail are kept apart, as `V19` keeps the deck's. The tests stub the Worker, Turnstile and the mail service, and show how each side behaves. The deploy's check shows that the Worker is up, on this commit and configured. **Neither shows that a message arrives.** Only a message sent from the live page and received does, and that is recorded in `S37.8` | Verification |
| **V23** | A check counts as evidence about the site only if it runs over the files that are published. From 2026-12-23 to `S38` the landing-page package built a second tree that only tests read; `S38` removed it, and the build tests read `site/dist` | Verification |
| **V24** | Evidence about a channel is kept in three kinds, as `V22` keeps the mail's. The browser tests use a stand-in and show the page's side. A run against a real Chatwoot shows the two speak the same messages. **Only the owner's own check on the live site shows that a message reaches the phone, that a WhatsApp profile hides the number, or that a booking lands in the calendar**, and a channel is turned on for good only after its check in `S52`. | Verification |
| **V25** | Evidence about the private handler and evidence about a private link are kept apart, as `V22` keeps the mail's. The tests stand in for JobHunter and show each reply of *Public signatures* § *Private*, and that nothing of a grant is written anywhere. The deploy's check shows that the handler is up, routed, configured and on this commit; it says nothing about JobHunter. **Only real links that open on the live site and are then refused, as `V27` sets out, show that private links work** | Verification |
| **V26** | **The missing-route test**, for `H11`. It runs in a test environment with the release's image, server configuration and connector version and settings, and only with made-up grants. (1) With the route in place, a made-up link gets the handler's refusal. (2) The route is removed, and the same link gets the container's 404, which shows that the request reached the origin. (3) Requests are made for a page and a download under the made-up grant; with it in the query; in each other spelling `H11` names; on each hostname; malformed and over-long; and for a public page with the private address as `Referer`. (4) With the container stopped, the link is requested again, so that the connector has a failure to report. (5) The full output of every log at the origin is searched for the grant, raw and decoded, and it is in none. **Controls:** a public address with a marker of its own, requested before and after step 3, appears in the access log; the error log and the connector's log are each shown to be collected, by an entry the test causes that holds no grant. If a control's entry is missing, the test fails. It is repeated when the server configuration, the image's server or the connector's version or settings change | Verification |
| **V27** | **The two revocation tests** use two links made for them, A and B, to different releases and under different key versions. Neither starts until both links open, a page and a download each. (1) A is revoked and its key version stays trusted. The next request for A's page is refused, and so is the next for its download; B's page and download still open. (2) B's key version is then revoked, and B itself is not. The next request for B's page is refused, and so is the next for its download. Each is the first request for that address after the revocation is confirmed, with no wait and no retry, and must be the refusal of `H4`. JobHunter is shown to be answering after step 2, by a third link under a key version still trusted, so that an outage cannot pass for a revocation. The tests run against the stand-in, and once on the live site before a link is issued to anyone | Verification |
| **V28** | **The concurrent download test**, for the size limit. It runs on a handler deployed to a test environment in Cloudflare's own runtime, on the plan the release uses, because a local emulator does not enforce the same limits. A stand-in for JobHunter serves files of exactly the limit. Four downloads at once (proposed), some read slowly, and a page requested among them, all arrive whole and byte for byte the same, over repeated runs, and Cloudflare reports no request ended for memory or processor time. A file one byte over the limit is refused. Until it passes, 25 MB is provisional; if it fails, the size comes down or `H3`'s reading of the whole answer is reconsidered with the owner | Verification |

**`N` is App and `W` is Contact** (2026-12-25), named for navigation and for the Worker because `A` and
`C` were taken. **`H` is Private** (2026-12-30), for the handler, because `P` was taken.

**`C18` and `X11` are retired and are not reused** (2026-12-19), with the portfolio document and this
site's own outbound nav entries; `X12` is a new id rather than a reused one.

**`C16` is retired and is not reused.** It was `S11`'s testimonial-import closure and merged into
`C14` with the 2026-08-11 JSON migration; the three invariants added on 2026-08-21 take `C17`, `C18`
and `C19` rather than filling the gap. Four test-file comments still cite `C16` meaning the old rule, and
reusing the number would silently repoint them at a rule about link checking. Ids are never reused
here for the reason `30-slices.md` gives for criterion ids: a renumbering rewrites what an existing
citation refers to.

What the design states that this contract deliberately does **not** encode as build-time checks,
because encoding them would duplicate a fact another module owns or claim a check that cannot be
performed. It said *three* until 2026-08-21 while listing five, which is why it now states no count:
the list carries its own length, and a numeral beside it is the copy that rots.

- **`home.url` addresses the project's own site.** Checking that its host is a subdomain of the apex
  would require Content to know the apex origin, which Adapter owns (`A3`). Covered by `V4` and the owner's
  authorship, not by a Content assertion.
- **The masthead package's ecosystem row says what is true.** Which sites it lists and how it labels
  them is the preset's, and this site checks only that every address answers (`V4`) and that this
  site is the one entry marked current (`X12`).
- **The preset's themes are legible.** Their colours are the package's, and the light palette's five are the preset's `lightTheme`'s. Since `S25` (2026-12-21) a theme
  release that fails `P2`(a) over the masthead fails the build job through the package's
  `auditMasthead` run over the built apex; `P2`(b) is not checked there (`U9`).
- **A redirect target shows what its path promises.** `V4` proves the target answers. Whether the page
  at `portfolio.subzerodev.com` shows the CV is that site's, and is the risk the owner accepted on
  2026-12-19.
- **`genre` and `stage` are true of the project.** Both are authored facts. `Genre` is closed at the
  type level; whether the assigned value is the right one is the author's to get right.
- **An exempt address still answers.** `linkCheckExemptions` names addresses `V4` does not reach, and
  the reason a member earns exemption — that it bot-blocks rather than being dead — is established by
  hand once and never again. `C19` bounds the set to live, justified, non-`sourceUrl` entries; it
  cannot bound the truth of the `reason` behind any of them, because the fault an exemption exists to
  tolerate is indistinguishable over HTTP from the fault `V4` exists to catch.
- **A testimonial's citation still answers.** `Testimonial.url` is rendered as a `Source` link (`X8`)
  and is outside `checkedLinks` by ruling rather than by oversight. Checking it would make a green gate
  evidence that the quote is real, which is the one thing the collection is built not to settle. This
  is the only rendered outbound URL in that position, and it is the reason `C17`'s coverage clause is
  scoped to the inventory, the redirect documents and the masthead package rather than to every route.
- **The deployed compose stack *keeps* serving the published image.** This entry read "the deployed
  compose stack serves the published image" until 2026-08-07, on the reasoning that the design
  guarantees a published image is correct and stops there. It no longer stops there: the brief's
  amendment put the redeploy step and its verification endpoint in scope, so `V15` observes the
  delivery environment once, at release. What remains uncovered is *afterwards* — no invariant observes
  the stack between releases, so a container stopped, rolled back by hand, or repointed after `V15`
  passes is not detected. That is the same honest limit `V4` has for a project's site.

---

## Unresolved

Nothing below is invented. Each item names what is missing and what would settle it. **Numbers are
stable and are never reused** — [`30-slices.md`](30-slices.md) cites these by number, and an item keeps
its number even where it has narrowed or been answered. No range is named here, because a range rots
the moment a higher number is cited.

### U1 — The package cannot accept a caller-supplied body

**Answered 2026-08-06: released at `0.3.0`, with all three capabilities including the preferred one.**
Retained so citations resolve.

Verified against the published package, not its documentation: `npm` carries `0.3.0`, whose `gitHead`
is `ab44435e3bc1af90509dd0364856a84aa7d932e8` — the `Release landing page package 0.3.0 (#8)` commit —
so the inspected source is the published source. `LandingPageRoute` is now
`LandingPageEntryRoute | LandingPageBodyRoute`. A `LandingPageBodyRoute` carries `body: string` and
`stylesheet?: string`, has **no** `entry` field, and the adapter emits the `<script type="module">`
only on the entry-route branch. The stylesheet is emitted as a `<style>` element inside `<head>`.
`LandingPageMetadata.noScript` remains optional, so `U5`'s decision to declare none still holds.

**Written 2026-08-06.** Adapter's default export, its two route declarations and the metadata rules
are in *Public signatures*, and `A1`, `A2`, `A4` and `A6` are enforceable against them. The
`styles`-versus-`stylesheet` question this entry left open is answered by inspection rather than by
preference: `LandingPageConfig.styles` is **read by nothing** at `0.3.0`, exactly as `hydrate` is, so
Presentation's output travels in each route's own `stylesheet`. Two package behaviours found in the
same reading became invariants here — the body and the stylesheet are both inserted **unescaped**,
which is `X5` and `P5`.

Only metadata *values* remained unwritten, and none of them was blocked by the package: `themeColor`
and `icons` by `U2`, since answered and written; the social-image fields by `U6`, since answered and
omitted; and the titles and descriptions by their being owner-supplied copy.

The paragraphs below describe the superseded `0.2.0` state and are retained as the record of what was
asked for and why.

Verified against `subzerodev-platform-ui-landing-page@0.2.0`: the adapter composes one fixed document
per route — `<div id="root"></div>` plus `<script type="module" src="…">` — and hands it to Vite.
`LandingPageRoute` requires an `entry` and declares no field for a body or a stylesheet.
`LandingPageRoute.hydrate?: boolean` exists and is read by nothing.

Required of the package, and **only these**:

1. Emit a caller-supplied body into the document instead of the fixed shell.
2. Omit the entry script when a body is supplied, so the emitted document loads nothing.
3. Preferred, not required: accept a caller-supplied stylesheet and emit it as a `<style>` element in
   the head. Without it the stylesheet has nowhere conforming to go, since `<style>` is not conforming
   in `<body>`.

This is narrower than the four requirements the previous revision recorded. The root `404.html` and
the build marker moved to Artifact and are written above; the icon set needs no package change, since
`LandingPageIcon.href` is a string and a data URI is a URL.

**Blocked by U1:** Adapter's `LandingPageConfig` default export, its two route declarations and their
metadata — the field names carrying a body and a stylesheet do not exist yet, and a contract may not
invent another repository's public interface. `A1`, `A2` and `A4` are unenforceable until they do.

Per the design's *Failure modes*, that is a slice in `SubZeroDev.Platform.UI.LandingPage`, not
something improvised here. **This contract stops at that boundary.**

### U2 — Presentation's token set and primitives

**Answered 2026-08-06 by the owner, authored whole.** Retained so citations resolve. The ruling and
its rejected alternatives are in [`90-decisions.md`](90-decisions.md); the measurable definition of
`P2` that came with it is a separate entry there.

**Written 2026-08-06.** Presentation's surface is in *Public signatures* — `palette`, `primitives`,
`themeColor`, `iconDataUri` and `stylesheetFor` — with the token block's properties and values, and
the `HexColor`, `DataUri`, `ClassName`, `ColorToken`, `Palette`, `PrimitiveName`, `Primitive` and
`PrimitiveSet` types above them. `P2` becomes measurable, and `P6` and `P7` are new. The single
`stylesheet: StylesheetText` constant the previous revision carried is **gone**: the ruling makes a
route's stylesheet the token block plus the rules of exactly the primitives that route referenced,
which a module-level constant cannot express.

Three things the ruling underdetermined were decided with it, each on the owner's answer and each
recorded in [`90-decisions.md`](90-decisions.md):

- **The palette is exported as typed values**, not left inside the token block as text. Two consumers
  need values rather than CSS — `themeColor`, which the ruling derives from `--bg` rather than
  choosing separately, and any checker for `P2`(a).
- **`stylesheetFor` takes the body**, so the referenced set is observed rather than declared. That is
  what makes `X4` verify a property that already holds (`P6`) instead of enforcing one.
- **Adapter imports `themeColor` and `iconDataUri` from Presentation.** `A3` widens by two names and
  `A7` is added; see *Public signatures* § *Adapter* for why the one-path-from-data-to-markup property
  survives it.

**The divergence this entry recorded is closed.** `10-design.md` § *Module boundaries* said Adapter
"reads nothing from Presentation" and its dependency block omitted the edge; `/reconcile` corrected
both on 2026-08-06, and corrected a second, older one found in the same pass — Presentation was
described as depending on nothing while every type it exports is `Branded<…>`. Nothing is outstanding
here.

What the entry said before it was answered is retained below, as the record of what was blocked and
why.

The design fixes the constraints — dark-first, minimal, typography-first, large whitespace, no
gradient, no illustration, no webfont — and names no token, no scale step and no primitive. A token
set written here would be authored visual identity, which is brand material and not the contract's to
author. The same gap covers how a route obtains only the rules its body requires, which `X4` demands
and which depends on what a primitive is. `stylesheet: StylesheetText` is written; the rest is not.
`P1`–`P5` hold regardless of what the set turns out to be.

### U3 — Where the attestation record lives

**Withdrawn 2026-12-27.** Retained so citations resolve. Answered 2026-08-06 with a protected GitHub
Environment with required reviewers. The attestation job and then the reviewer were removed on
2026-10-17 (pull requests 138 and 139), and the owner accepted a release with no approval on
2026-12-27. See [`90-decisions.md`](90-decisions.md).

### U4 — Package version to pin

**Answered 2026-08-06: pin `0.3.0` exactly.** Retained so citations resolve. The pin moved to `0.4.1`
on 2026-08-11, exactly, with the JSON-content migration; the ruling that it is pinned rather than
ranged is what this entry settled and it is unchanged.

It is the version that satisfies `U1`, verified as published rather than assumed — see that entry for
the evidence. The pin is exact, with a lockfile, per the design's *The package is unavailable or
drifts*.

The prior drift this entry recorded — `SubZeroDev.Platform` pinning `0.2.0`, the package's own
`30-slices.md` naming `0.1.0` as the published handoff — is superseded for this repository's purposes
but is still live for the other two, and is tracked as issue #4. Neither repository is this one.

### U5 — `<noscript>` is withdrawn, pending an owner edit to the brief

**Answered 2026-08-07: the brief was amended and this is closed.** Retained under its original heading
so the citations to it resolve — `30-slices.md` and *Public signatures* § *Adapter* both link this
anchor. The edit named below as remaining was made: `00-brief.md` § *Definition of done* now reads
"It carries no `<noscript>` content", carrying the reasoning below. Nothing is outstanding here.

The paragraphs below are retained as the record of what was asked for and why.

The brief's *Definition of done* requires `<noscript>` content asserted against the built HTML, while
the design requires a document with no script at all. `<noscript>` renders precisely when scripting
is off; on a page that needs no scripting there is no fallback for it to describe, and the pattern
`SubZeroDev.Platform` ships — *"This site needs JavaScript to render the status page."* — would be
false here.

**Adjudicated 2026-08-05: the brief is the defect.** The requirement is vestigial, inherited from a
client-rendered status page where it was load-bearing. This contract therefore declares no
`noScript` metadata and no assertion over it.

Remaining: the owner strikes `` and `<noscript>` content `` from the *Definition of done* bullet in
`00-brief.md`. A model may interrogate that file but not author it, so the edit is not made here.
Until it is made, the brief and this contract disagree on a released requirement.

### U6 — Whether a social image asset exists

**Answered 2026-08-06: no social image asset.** `socialImageUrl` and `openGraph.imageUrl` are both
omitted, and the whole `twitter` block is omitted with them. No route declares an `og:image` or a
Twitter card.

The brief requires Open Graph and X/Twitter metadata. Verified at `0.3.0` and re-verified at the
pinned `0.4.1` on 2026-08-20: `socialImageUrl`,
`openGraph.imageUrl` and `twitter.imageUrl` are all optional, and the whole `twitter` block is
omitted when absent. An Open Graph image is fetched by a crawler, not by the document, so it does not
engage the zero-additional-request non-goal.

Two consequences made this a real fork rather than a missing string, and both are moot now that no
image exists: `card: "summary_large_image"` with no image would have been a claim about a picture
that does not exist, so an image would have forced either `card: "summary"` or no `twitter` block;
and `socialImageUrl` and `openGraph.imageUrl` each emit an `og:image`, so declaring both would have
emitted the element twice.

An image would also have been the **only** asset in this design that is neither inline nor a data
URI — `V13` permits it, since a crawler fetch is not a load-triggered request — but with no image
declared, this design has no such asset and the self-contained-document rule has no edge to hold.

### U7 — Which server serves the container tree

**Answered 2026-08-06: `nginx:alpine`.** Retained so citations resolve.

The design states the requirements — a read-only tree, nothing executed per request, no state, no
added header, and an unknown path resolved to the root miss document with a **404 status** — and says
explicitly that which server satisfies them is not a design decision. It became a contract decision the
moment Artifact had to emit a configuration file, because the file's format belongs to the server.

`try_files $uri $uri/ =404` with `error_page 404 /404.html` expresses the requirement. Settling this
also reworded `R4`: "adds no header of its own" was unsatisfiable, since HTTP requires headers and
every server sends an identifier. A later pass (PR #12 review) found the rewording itself untestable —
"the protocol and the file's content type require" named no boundary a verifier could check — and
sharpened it to name the forbidden category directly: no cookie, no application-chosen cache-control
directive, no tracking or rewrite header, with the unconfigured byproducts of serving a static file
carved out by name rather than by an open-ended "require".

**Written 2026-08-06.** `serverConfig()`, `serverConfigFilename`, `finalizeArtifact`'s third duty and
the `ArtifactInput` and `ArtifactReport` fields are in *Public signatures*. One thing the entry did
not anticipate had to be decided with them: the configuration is written **outside** `outputDir`, not
into it, because a file the server reads must not also be a file it serves — `R6`. `V12` verifies the
behaviour whatever the file says.

### U8 — The `validateInventory` call site and load-time failure

**Answered 2026-08-05: Adapter holds it.** Retained so citations resolve.

**Superseded in part on 2026-08-11.** The question this entry answered — *which module holds the call
site* — stopped having an answer inside this repository when the content moved to JSON: the package's
loader invokes the validators, and Adapter only declares them. What the ruling actually secured is
intact and is why this is a supersession rather than a reversal — validation still happens exactly
once per document, before anything is composed, in the one place the build reads its entry conditions.
Everything below describes the arrangement as it stood between 2026-08-05 and 2026-08-11.

The design places content validation first in the ordering and closes the set of modules permitted to
import `projects` to "the single call site that hands it to the validator, and Verification" — without
naming which module that call site is in. The owner ruled Adapter, and `A3` narrowed accordingly: it
still obtains everything renderable from Composition, and its Content imports are enumerated rather
than forbidden outright. What Adapter does with a failing `Result` is written in *Public signatures*
and asserted as `A5`.

**The divergence this entry recorded is closed.** `10-design.md` § *Module boundaries* said Adapter
"reads nothing from Content or Presentation directly"; `/reconcile` changed the clause on 2026-08-05
and it now enumerates the permitted Content imports, with nothing renderable among them. Nothing is
outstanding here.

### U9 — Accessibility has no Verification surface

**Raised 2026-08-06 by a full re-derivation, and open. Nothing is invented here.**

**Narrowed 2026-12-21 to the page body.** Over the masthead's own region, `P2`(a), `P3` and `P4` are
checked on the built apex in a browser by the masthead package's `auditMasthead`, called from
[`tests/build/masthead-audit.test.ts`](../tests/build/masthead-audit.test.ts) (`S25`, `U12`). That
check is the package's code, not a function of this site's Verification module, so it adds no
`VerificationErrorCode` and nothing to *Public signatures*; a failure fails the build job's test step,
and the package's own error codes name it. What it does not reach, and what the rest of this entry
still describes: everything outside `.mh-masthead` for all three invariants, and `P2`(b) (hue alone)
anywhere. Two further limits, stated so they are limits rather than assumptions. axe-core's
large-text threshold is 24px (`1.5rem`), not `P2`'s `1.563rem`, so text between those sizes is held to
3:1 where `P2` asks 4.5:1; and axe does not decide contrast over an image or gradient, which the
audit reports as `contrastIncomplete` and `S25.3` requires to be zero. The owner chose this scope on
2026-12-21 over adding this site's own page-wide checks in the same slice ([`90-decisions.md`](90-decisions.md)).

`10-design.md` § *Module boundaries* gives Verification ownership of "content invariants,
derived-value correctness, markup and stylesheet agreement, **accessibility**, built-output shape,
browser request capture, link resolution, the in-CI image gate, byte identity between the two
targets, deployment read-back". Accessibility is the only item in that list
with nothing callable behind it **at all**. Two others — content invariants and derived-value
correctness — also have no function in *Public signatures*, and need none: each is discharged by a
test calling Content's own total functions, which this contract does write. Accessibility has neither a
Verification function nor a Content one to call, and no `VerificationErrorCode` names it.

`P2`, `P3` and `P4` are therefore invariants with nothing callable behind them — the same shape `V3`,
`V5` and `V6` were in before 2026-08-06. It survived that pass because that pass counted error codes
against the signature list, and these three have no code to count.

All three are `00-brief.md` *Definition of done* bullets. That bullet is also the only one in the
list that does **not** say how it is asserted, where the two around it say "asserted against the
built HTML" and "asserted with a browser network log". Whether that omission is deliberate is the
owner's to say, and it does not change that the design assigns the check to Verification.

What is missing, and what would settle each:

- **`P3` — `prefers-reduced-motion`.** Determinable in shape but not in kind. A check over
  `StylesheetText` is static and cheap; a computed-style check in a browser is what proves the
  rendered page. The design's own precedent for `V13` and `V2` — "Source inspection cannot prove
  runtime behaviour, and a network capture alone does not name what leaked. **Both are required**" —
  makes that a fork rather than an implementer's choice.
- **`P2` — greyscale legibility.** A contrast computation over resolved colour pairs. **Both halves of
  what this bullet said it needed are supplied as of 2026-08-06**: `palette` is exported as typed
  values, so there is something to compute over, and the invariant now names its own thresholds, its
  one exemption and its hue-independence clause. What is still unwritten is only the surface — which
  module holds the function, what it takes, and which `VerificationErrorCode` a failure carries.
  Part (a) is a static computation over `palette` and could be written today; part (b) is a claim
  about the rendered link affordance, which puts it on the same static-versus-browser fork as `P3`.
  Writing (a) alone would leave one invariant discharged by two mechanisms in two states, which is why
  neither is written here.
- **`P4` — focus order and keyboard reachability.** Needs a rendered document and a driver.
  [`30-slices.md`](30-slices.md) § *The publication CI* already lists the browser driver for `V2` as a
  choice needing a decision-log entry before implementation; this rides on the same one.

**Not blocked by this:** anything that emits a document. `P2`–`P4` stay Presentation's to maintain
and stay in the invariant table; what is unwritten is the surface that would check them, which is why
this is a contract gap rather than a design one. [`30-slices.md`](30-slices.md) § *Blocked* listed
`P1`–`P5` as "blocked by `U2` alone", which this narrows; `/reconcile` corrected that entry on
2026-08-06, so nothing is outstanding there.

### U10 — `P3` is narrowed to motion, pending an owner edit to the brief

**Answered 2026-08-07: the brief was amended and this is closed.** Retained under its original heading
so the citations to it resolve. The edit named below as remaining was made: `00-brief.md`
§ *Definition of done* now states the narrowed form — the page "**moves** nothing", with transform,
translation, scale, rotation, position change and scroll behaviour named, and a transition of a
non-positional property permitted. `P3` and the brief now state the same rule. Nothing is outstanding
here; what would *check* `P3` is still [`U9`](#u9--accessibility-has-no-verification-surface)'s.

The paragraphs below are retained as the record of what was asked for and why.

`00-brief.md` § *Definition of done* requires that the page "animates nothing under
`prefers-reduced-motion: reduce`". `P3` as it now stands requires that nothing **moves** — no
transform, translation, scale, rotation, position change or scroll behaviour animated or transitioned
— and permits a transition of a non-positional property, the `link` primitive's
`transition: color 120ms ease` being the case in the set.

**Adjudicated 2026-08-07: the narrow form is correct and the brief states the broader one.** The
preference addresses vestibular motion rather than change as such, which is WCAG 2.3.3's subject; a
colour change on hover moves nothing. The ruling and its rejected alternatives — adding a
reduced-motion block to `link` instead, and reporting only — are in
[`90-decisions.md`](90-decisions.md).

**The brief outranks this document, so until it is edited the two disagree on a released
requirement.** Remaining: the owner narrows or strikes that clause in `00-brief.md`. A model may
interrogate that file but not author it, so the edit is not made here.

This is the same shape as [`U5`](#u5--noscript-is-withdrawn-pending-an-owner-edit-to-the-brief), and
it is numbered for the same reason: a brief conflict recorded only in an append-only log is one
nobody re-reads. It blocks nothing — `P3` stays Presentation's to maintain, and
[`U9`](#u9--accessibility-has-no-verification-surface) still owns the question of what would check
it.

### U11 — `X1`'s derivation clause is narrowed to the apex, pending an owner edit to the brief

**Closed 2026-12-19, by withdrawal rather than by a brief edit.** The narrowing existed for `/cv/` and
`/portfolio/`, and both are now redirect documents carrying no figures. `X1`'s derivation half applies
to every route again, which is what `00-brief.md` § *Definition of done* already says, so the two agree
and the edit requested below is no longer needed. Retained under its number so citations resolve.

`00-brief.md` § *Definition of done* requires that *"No count, project total or figure anywhere on the
page is a typed literal."* `X1` as it now stands keeps the typed-literal half over **every** route —
no figure is ever written into Composition's source — and narrows the **derivation** half to the apex:
on `/cv/` and `/portfolio/` a figure may be authored content carried in that route's own validated
document.

**Adjudicated 2026-08-21: the narrow form is correct and the brief states the broader one.** The
source data does not support deriving most of these figures, and the two that look derivable are the
ones that show why. `PortfolioStat.value` carries `"20+"`, `"50+"` and `"Open Source"` — the author's
estimates about a twenty-year career, not counts of anything either document holds; the portfolio
document lists eleven technology categories, not fifty projects, so there is nothing to count.
`CvRole.period` is prose with no end date (`"2023 – Present"`), which no `Year` pair expresses. A
derivation over data that does not contain the fact would have to invent it, and a figure invented by
code is worse than one an author typed, because the author knew it was an estimate.

Two things this does **not** relax. A figure still never appears as a literal in Composition's source
on any route — that half of `X1` is unchanged and is what the rule was written to prevent. And the
apex is untouched: `projectTotal`, `countByStage`, `sinceYear` and `testimonialTotal` remain
derivations, and a count added to the apex is still a derivation or a contract amendment.

**The brief outranks this document, so until it is edited the two disagree on a released requirement.**
Remaining: the owner narrows that clause in `00-brief.md`. A model may interrogate that file but not
author it, so the edit is not made here. The bullet to change reads, in full:

> - No count, project total or figure anywhere on the page is a typed literal.

and the narrowed form it needs to state is that no figure on any route is a typed literal in rendering
code; that every figure on the apex is derived from the project inventory or the testimonial
collection; and that on the CV and portfolio routes a figure may instead be authored content carried
in that route's own content document.

This is the same shape as [`U5`](#u5--noscript-is-withdrawn-pending-an-owner-edit-to-the-brief) and
[`U10`](#u10--p3-is-narrowed-to-motion-pending-an-owner-edit-to-the-brief), and it is numbered for the
same reason: a brief conflict recorded only in an append-only log is one nobody re-reads. It blocks
nothing — `X1` stays Composition's to maintain, and the two routes ship under it as narrowed, exactly
as `P3` shipped under `U10`. The ruling and its rejected alternatives are in
[`90-decisions.md`](90-decisions.md), 2026-08-21.

### U12 — The masthead package's surface

`subzerodev-platform-ui-masthead` is decided — its repository, registry, versioning and role are in
[`10-design.md`](10-design.md) § *Module boundaries* and [`90-decisions.md`](90-decisions.md),
2026-12-19, and its general-purpose shape in the same log, 2026-12-20. **The canonical copy of its
surface is the pinned release's published `exports`** (`package.json`'s exact pin names the release;
`npm view subzerodev-platform-ui-masthead@<pin> exports` or the installed `dist/*.d.ts` state it), and
this site imports only what *X2* names: from the core entry point `renderMasthead`, `pageHeadingClass`
and the `MastheadInput` type, from the preset entry point `ecosystem`, `ecosystemLabel`, `darkTheme` and `lightTheme`, and from the core `defineTheme`, which this site calls once to set `darkTheme`'s `spaceInlineInset` to `"0"`. `lightTheme` is read for its colour values only, which the site's `extraCss` emits under `:root[data-theme="light"]`.
From the audit entry point it imports `auditMasthead`, in the build shard's tests only: nothing in
`src` or Adapter imports that entry point, because it brings `axe-core` and Playwright (`S25.5`).
A published surface that differs from the obligations below is a contract amendment for this site
rather than something an implementing slice reconciles quietly. The scaffold this entry carried until
`S23` was verified against release 0.0.2 (re-checked at 0.0.3, which only adds a theme token) and replaced by this pointer.

**What this site relies on, which the types cannot carry.** Each obligation is stated over the
package's own output: its markup, the typed fields, its stylesheet and its own themes. `extraCss`,
slot content and consumer-supplied token values are outside every obligation by the package's design;
this site passes one constant of each of the first two and one built theme (`X12`), each bounded there,
so for this site the obligations cover everything in the masthead but those two constants.

1. **Pure, total and deterministic.** No I/O, no clock, no environment; the same input yields the same
   bytes. `V11`'s byte identity depends on it. `renderMasthead` never throws: it returns both strings
   or every error it found, each with a field path (`X13`).
2. **Every typed field value is HTML-escaped**, in text and attribute position (`X5`): the brand, the
   meta line, the slogan, every link's `label` and `href`, and the navigation labels.
3. **Nothing in `html` fetches or executes**: no `script`, `style`, `link`, `img` or `iframe` element,
   no `src` attribute and no event-handler attribute. **Nothing in `css` loads anything**: no
   `@import`, no `@font-face`, no `url(`, and no `</style` sequence in any case (`P1`, `P5`, `V13`).
   This holds for the package's own themes, `darkTheme` among them. A theme built from consumer-supplied
   token values is outside it — the package's validation is a blocklist that stops a value breaking
   out of its declaration but not every value that loads — and this site's one built theme changes a single token to the constant `"0"`, not a value derived from content.
4. **One fixed class prefix.** Every class in `html` and `pageHeadingClass` begins with it, and so does
   every custom property the theme is emitted as. Every class selector in `css` names such a class and
   has a user in `html` or is `pageHeadingClass` (`X4`).
5. **Motion only under `prefers-reduced-motion: no-preference`** (`P3`).
6. **The preset's `ecosystem` `href`s are absolute `https:` addresses, no two equal, and no entry is
   flagged current.** The renderer marks as current, with `aria-current="page"`, exactly the entry the
   caller flagged and nothing else, and more than one flagged entry in a row is an error, never a
   render (`X12`, `X13`). `checkedLinks` reads this same list (`C17`).
7. **React is an optional peer, imported only by the wrapper's entry point.** Since 2026-12-23 App
   imports that entry point and supplies this site's own React; nothing else here does. The core and the
   preset entry points still bring none.
8. **A change to anything above is a major version.** This site pins exactly regardless, so this is
   what tells the author of a pin bump that the contract may have moved.

**Settled 2026-12-21** by `S23`, against release 0.0.3: the exports match the scaffold this entry
carried, and obligations 1, 3 and 5 are asserted over the package's output by
[`tests/composition/masthead-obligations.test.ts`](../tests/composition/masthead-obligations.test.ts).
The hand review of contrast, motion and keyboard order this paragraph required on each pin bump was
**retired 2026-12-21 by `S25`**, against release 0.0.4: `auditMasthead` checks the package's output on
the built apex in the build job, so a bump that breaks `P2`(a), `P3` or `P4` over the masthead fails
there. What it does not reach is `U9`'s.

### U13 — Where the CV redirect points

**Closed 2026-12-19.** Both `/cv/` and `/portfolio/` point at `https://portfolio.subzerodev.com/`, the
Portfolio site's root. The Portfolio site's CV path was not determinable from this repository, and the
owner ruled that the redirects go to the site rather than to a page within it. Changing `/cv/`'s target
later is an edit to the constant `redirectDocuments` holds, and `V4` checks whatever it then names.
Retained under its number so citations resolve.

### U14 — Where the pitch deck sends an interested reader

**Closed 2026-12-22**, on the owner's decision: the section keeps its links to the apex and the Portfolio
site ([`90-decisions.md`](90-decisions.md)). What follows is the question as it stood.

**Open 2026-12-21.** The deck's closing section invites a conversation, and no approved contact
destination is recorded anywhere this repository can read. Without one the section links to
`https://subzerodev.com/` and `https://portfolio.subzerodev.com/`, which the validator already admits.
A `mailto:` address or another host needs the owner to name it, and then one line in
`validatePitchDeck`'s address rule. The brief already permits both forms of contact. It blocks nothing
in `S29` to `S31`.

### U15 — What Contact shows without scripting

**Taken as drafted, 2026-12-25: the served page says the form needs JavaScript** (`W8`, `S39`). The
owner has not ruled on it, and changing it later costs one line. What follows is the question.

A visitor whose browser runs no script, or whose copy of the app's script fails to
load, sees the whole form with a Send button that does not work and no word about why. The form cannot
be made to work for them as it stands, because Turnstile needs scripting.

**Chosen for now:** one line in the served page says that the form needs JavaScript, and it
goes away once the form works. The alternatives are to hide the form until it works, which leaves a page
with a heading and an invitation and nothing to act on; to publish an address to write to, which puts
the inbox in public; or to leave it as it is. It blocks nothing else.

### U16 — What the private handler still needs settled

**Open 2026-12-30.** Each but the test environment has a default above, and none changes `H2`, `H4` or `H5`.

- **The format of the request to JobHunter, and the credential.** JobHunter's contract leaves both open.
  Proposed: a `POST` with the grant and path in its body and a random secret in `Authorization`, with
  JobHunter accepting an old and a new secret during a change; and an allow that carries a mark of
  JobHunter's own, so that a proxy's page with status 200 is never taken for one. It blocks JobHunter's
  `S29`, and is settled in both repositories before the handler is written.
- **The address.** `/private/` is proposed. It is plain about what it is; a neutral word would say less to
  anyone who sees the link. Changing it after links are out breaks them.
- **No script on private pages** (`H7`). It limits what JobHunter's `S30` may render. If a private page must
  run a script, private pages should first move off the public site's origin. Whether every browser shows
  a PDF under the policy is checked in `S29`; if one does not, the policy may be left off PDF replies only.
- **The size limit**, 25 MB, provisional until `V28` passes. It has to be above the largest download JobHunter
  makes. The 10 seconds are settled. The risk is memory: Cloudflare gives each running copy of a Worker
  128 MB, shared by all the requests it is serving at once
  ([limits](https://developers.cloudflare.com/workers/platform/limits/), read 2026-12-30). `H3` holds each
  answer whole, so five at 25 MB use nearly all of it before any overhead, joining the parts of an answer can
  briefly need twice its size, and a slow reader keeps an answer in memory after the 10 seconds. A request
  Cloudflare ends for this gets Cloudflare's error and not the refusal. The free plan also allows 10 ms of
  processor time a request, which `V28` has to show is enough if that plan is used.
- **The test environment** for `V26` and `V28`. None exists: it needs a hostname, a tunnel and a handler
  deployment of its own, apart from the release's.
- **Whether a failed handler deployment should stop the site's release** (`H10`). Proposed: no.
- **Settings in Cloudflare that this repository cannot read:** the route's fail-closed setting, no cache rule
  over `/private/`, and no request-log export or web analytics that would record private addresses.
  The owner checks them once before the first link is issued.
