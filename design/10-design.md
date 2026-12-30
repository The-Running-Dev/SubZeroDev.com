# Design — SubZeroDev.com

Derived from [`00-brief.md`](00-brief.md) and the brand material in [`Idea.md`](../Idea.md). Where
this document and the brief disagree, the brief wins and this is the defect.

> **Amended 2026-12-25, for what shipped on 2026-12-23 and 2026-12-24.** The site is one React app of
> seven prerendered pages, built by this repository, and the Contact page sends mail through a small
> Cloudflare Worker. The first decision below, that the served document already contains the page,
> stands and is what the prerendering is for. The second has moved again: this repository now owns the
> build as well as the rendering. Where the text still describes a single apex document, or the
> landing-page package emitting the site, or to Adapter, it describes what `S38` removed on 2026-12-25.

> **Amended 2026-12-30, for JobHunter's private links.** A second Cloudflare Worker, the private handler,
> answers one reserved part of the site's address and asks JobHunter on every request. The public site
> is unchanged and stays static: nothing below about pages, documents, builds or targets covers a private
> page unless it says so. The handler is not built yet; JobHunter's own `S29` and `S30` build it.

**One decision dominates every section below.** The apex's primary content is prose meant to be read
by people and indexed by crawlers. The landing-page package, as `SubZeroDev.Platform` consumes it
today, renders client-side. For a joke status page that trade is invisible. For a manifesto addressed
to recruiters and clients it is a defect: the page's entire substance would be absent from view
source. This design therefore **requires that the served document already contain the page**, with no
linked runtime asset and nothing rendered client-side. The inline enhancement script `X10` admitted on
2026-08-10 does not soften this: it may only act on content the served document already carries, and
`V3` fails the build if any of that content comes to depend on it. *(Since 2026-12-23 there is one
linked asset, the app's own script. The page is complete before it arrives and stays complete if it
never does.)*

**Where the rendering happens is the second decision, and it moved.** An earlier draft of this
document required the *package* to render. Verified against
`subzerodev-platform-ui-landing-page@0.2.0` at `be67a11`, the package has no render path of any kind
— it composes a fixed `<head>`, emits a shell body of `<div id="root"></div>` plus a module script,
and hands the whole thing to Vite. It has no React dependency and no server-render step. Asking it to
render would mean asking it to execute consumer entry modules, which is a large feature in a package
that currently owns bundling and nothing else.

The route entry it bundles is already **consumer-owned code**. So this design puts rendering where the
content already lives — here — and narrows the package's obligation to accepting a caller-supplied
body and omitting the script when one is given. The package keeps Vite, the build invocation, the
document shell and the `<head>`. This repository still owns no build system. It now owns rendering,
and one post-build step over the emitted artifact. That distinction is the subject of *Module
boundaries* and the first two entries in *Alternatives considered*.

**The same output is published twice.** GitHub Pages is the permanent preview/development target,
deployed on every commit without a human or release gate. A container image published from this
repository is the release, delivered by a compose stack. Both serve the *same* emitted tree, byte for
byte — that identity is asserted, not assumed, because a preview that serves different bytes from the
release proves nothing about the release.

> **The disagreement this box recorded is closed, on the owner's ruling of 2026-08-07.** It stood
> here from 2026-08-05: `00-brief.md` § *Environment* opened *"Static site. No server, no application
> runtime…"* while a container serving the site runs a static file server, and *Definition of done*
> was framed around a single deployed target where there are two. Both were flagged rather than
> reconciled, because the brief outranks this document and a model may not author it.
>
> The brief now carries both. *Environment* states the **delivery wrapper** distinction this design
> had been arguing on its own — the container executes nothing per request, holds no state, and adds
> nothing to the bytes it serves, so a static file server inside it is not an application — and
> *Definition of done* names two targets with byte identity asserted between them. Neither this
> document nor the contract moved; the brief did. See [`90-decisions.md`](90-decisions.md),
> 2026-08-07.

---

## Data model

Nothing is persisted. There is no database, no server, no runtime state, no session, no cookie, no
`localStorage`. (Two reading preferences are the exception since `S27`, 2026-12-21: the theme and the
text size, shared by every page. A Contact message is not one: it passes through and is not kept. Nor is a
JobHunter private package: it passes through the private handler and is not kept.) Every entity below but one is a compile-time constant in this repository, materialised into
HTML by the build and immutable thereafter; the exception is the *Pitch deck*, which `Data` owns. "Lifecycle" throughout means *the lifecycle of the record
in this repository*, not a row's lifecycle in a store.

### Project

The only entity with real structure. It is a record **this repository owns about a repository it does
not** — which is the source of the single largest correctness risk in the design, and the reason the
`stage` field is defined as it is.

| Field | Type | Notes |
|---|---|---|
| `id` | slug | **Identity.** Stable, lowercase, hyphenated. Never reused, never renumbered. It is the anchor fragment, the test key, and the sort tiebreak. Renaming a project changes `name`, never `id`. |
| `name` | display string | What the project is called now. |
| `year` | four-digit integer | The year the project began, no later than the build's UTC year. Required so the earliest year, and therefore the displayed "since" year, is derived from the inventory rather than typed into copy. |
| `stage` | `Stage` (below) | Where it sits in `Idea.md`'s lifecycle. **Authored, not observed.** |
| `question` | string or absent | The originating "I wonder…". Present only where one is genuinely recorded; never invented to fill the field. |
| `line` | string | One sentence, in voice, about what it is. |
| `home` | `Home` (below) | Where a visitor goes. May be absent. |
| `genre` | `Genre` or absent | A closed union of the seven values in `Idea.md`'s genre table. Absent for the projects the table does not cover — the closure prevents a typo, while *which* project gets *which* genre, and whether it gets one at all, stays authored brand material this document does not assign. |
| `escapedFrom` | `id` or absent | The project this one escaped out of. Encodes *Cross Contamination* as a real relation rather than a paragraph. |

`Home` is a closed union of three cases, forced by verified reality rather than by symmetry:

- **`Own`** — an absolute URL to its own subdomain. The common case; **how many there are is the
  inventory's to say, not this document's.** A count written here is a second copy of a figure the
  inventory owns, drifting the moment a project gains or loses a subdomain — the same rule the brief
  applies to the page, applied to the document describing it.
- **`Within`** — a parent project `id` plus a path. **Lucifer Chronicles is a series on
  `blog.subzerodev.com`, not a site.** Without this case the page must either lie about it having a
  home or drop it, and it is one of the two most characterful names on the list.
- **`None`** — no address anywhere. Ogre's Kitchen. A project may legitimately be a name and an
  intention; the page says so rather than hiding it.

**`schemas.subzerodev.com` is not an inventory record**, and that is a ruling rather than an omission.
`00-brief.md` verifies it does not exist despite being referenced in the ecosystem's own docs. A
referenced name is not a project: it has no repository, no stage anyone authored and no originating
question, and a `Home.None` record would put a row on this page asserting that SubZeroDev has a project
it does not have — which the house rule against being funnier than is true forbids directly. The
dangling reference is a defect in the documents that carry it, not an entry here.

`Home.Within` is valid only when its parent `id` exists and that parent has `Home.Own`. Its path is
root-relative within that parent's origin. Resolution through a URL parser must preserve the parent
origin; a missing or non-`Own` parent, or a path that changes the origin, fails the build. It never
falls back to a guessed URL.

`escapedFrom` follows the same identity rules: its target must exist and differ from the source, and
the complete edge set must be acyclic. The contamination chain is therefore a forest. A dangling
edge, self-edge or cycle is malformed content, not an empty or truncated chain.

### Stage — and why it is not liveness

`Stage` is a closed, ordered enum taken directly from `Idea.md`'s own method diagram, because the
brand document already contains the vocabulary and inventing a second one would be two vocabularies
for one idea:

`Curiosity` → `Prototype` → `Architecture` → `Infrastructure` → `Reusable` → `Escaped`

`Escaped` is the diagram's "Apparently it's a product now."

**`stage` deliberately does not encode whether the project's site is up.** This is the most
consequential decision in the data model, so the reasoning is stated rather than implied.

Liveness is the tempting choice — the verified facts are very funny. `portfolio.subzerodev.com`
returns 200 and says *"No Portfolio Data Found."* `build-agent.subzerodev.com` serves the unmodified
Docusaurus template. Both are exactly the register the brand asks for, and neither may go on the
page, because **a hand-authored liveness claim becomes a lie the moment the thing is fixed**, and
nothing in this design can notice after publication. The brief requires every status to be true when the
owner authors it, and the non-goals forbid deriving content from sibling repositories
or touching the network at build time. A liveness field satisfies none of that.

A lifecycle stage is a slow, owner-authored fact. It is a claim about the work rather than about a
host. That makes it maintainable; it does not make it self-verifying. Merging to `main` is the author's statement that the
inventory is true; no step asks for it again before release. The networked link check verifies
reachability separately. Neither makes the build derive content from another repository or site, and
the static artifact cannot observe a later change.

**The accepted cost, stated plainly:** the funniest true sentences available today do not appear on
the site.

### Derived values

Every one of these is computed from the `Project` inventory at build time. **No count, total or
figure is typed anywhere**, per the brief:

- project total, and the count per `Stage`
- the ecosystem tree grouped in `Stage` enum order, with `id` as the deterministic order within a
  stage
- the legacy contamination chain, from `escapedFrom` edges, remains an inventory derivation
- the "since" year in *Professional uncertainty since 2026* — derived from the earliest project's
  recorded year, not typed, so it cannot contradict the inventory

### Copy

Prose is not data. The manifesto, philosophy and principle text are authored strings living with the
components that render them, and modelling them as records would buy nothing and cost a schema.

Two exceptions, because both are selections from a set `Idea.md` enumerates and the choice needs to
be visible rather than buried in markup: the **primary slogan** (`Well… Why not?`) and the **apex
footer quote** (`Trust us… It'll be fine. Or not.`). Each is a single named constant, not a
collection. There is no rotation — see *Alternatives considered*.

Contamination presents authored crossover stories. Each describes what moved between projects and
links to its sources. The story records and the Project Atlas link live in Content so Composition
and the outbound link check read the same addresses. The Echo System carries the project inventory.

### Testimonial

The one place this document models prose as data rather than as authored strings living with their
renderer — the opposite call from the paragraph above, made for the opposite reason. The manifesto is
one voice saying one thing; a testimonial is many attributed voices, each short, each independent, and
the renderer must not need to know who any of them are or how many there are. That is a record shape,
not a paragraph.

| Field | Type | Notes |
|---|---|---|
| `quote` | string | The attributed line. Required, non-empty. |
| `author` | string | Who is credited. Required, non-empty. |
| `role` | string or absent | A secondary attribution line, under the author. |
| `organization` | string or absent | A tertiary attribution line, under `role`. |
| `url` | absolute `https:` URL or absent | Where the quote can be read at its source. Present only where the quote is real; a fabricated attribution has nothing to cite, and is never given one. |

**No `avatar` field.** It would be an image asset, and the brief's runtime-request non-goal forbids
any load-triggered request after the document — the same rule that already rules out webfonts and
linked stylesheets in *Presentation*.

**`url` is a citation, and the rejection it replaced was an argument about something else.** This
document excluded an outbound citation field by name until 2026-08-20, reasoning that every candidate
rendering either duplicates `organization` as inert text or turns a *fabricated* attribution into a
clickable claim, which the testimonials carve-out in `00-brief.md` § *Source material* does not extend
to. That reasoning was sound and is retained wherever it applies; it simply never contemplated a quote
that could be cited. Where a testimonial is a real line from a real SubZeroDev repository it is used as
itself and carries its source; where a testimonial is fabricated the field is absent and no rendering
question arises. The carve-out is untouched — the page still labels nothing on it as fictional, and the
field cannot be the thing that labels one, because a fabricated quote never carries it.

**The accepted cost, stated plainly:** a citation on some cards and not others is a **tell**. It
invites a reader to notice which quotes can be checked and which cannot, which is a real cost to the
joke the section exists for, and it is the reason the cheaper reversal — dropping the field — was
seriously considered. It is accepted on the owner's ruling of 2026-08-20: the house rule that nothing
may be funnier than it is true outranks the joke's polish, and a checkable quote about a SubZeroDev
repository is evidence about this site's own subject. The alternatives and their costs are in
[`90-decisions.md`](90-decisions.md), 2026-08-20.

**The link gate does not reach it, on the owner's ruling of 2026-08-23.** `checkedLinks` enumerates
the inventory's homes, `sourceUrl`, the redirect targets and the masthead's ecosystem addresses, and
no testimonial half was ever added. That is now the settled answer rather than an omission: a testimonial may or may not be real by
design, and a gate reporting green on its citation would be this repository asserting which — the one
thing the section is built not to say. The cost is the same one an exemption carries, arrived at from
the opposite direction: a published outbound link nothing observes.

**Order is the data's, not the renderer's.** The renderer preserves the order it is given and sorts
nothing — the same discipline `ecosystemTree` and `contaminationForest` observe over `Project`, so a
consumer supplying real customer quotes gets a plain list rather than an editorial one, and so the
escalation this repository's own collection depends on lives in the committed record order, not in
component logic that would have to know it exists.

### Masthead

**The masthead is not this repository's to define, and that is new on 2026-12-19.** Until then it was
an identity block Composition wrote by hand — wordmark, tagline, slogan and a two-row link bar — and
the Journal and the Portfolio site each carried their own copy of the same idea. The three drifted. The
owner's ruling is that the masthead and the page-level headings match across all three sites, from one
shared source, published as a versioned package. `00-brief.md` admits that package by name as the one
exception to its *no new cross-repo contract* non-goal.

**The package is general-purpose, and that is new on 2026-12-20.** Its core owns the markup, the
structural stylesheet — layout, spacing rhythm, responsive behaviour, focus styles, reduced-motion
handling — and the class the page-level headings carry, and knows nothing about SubZeroDev. A
SubZeroDev **preset**, shipped in the same package at its own entry point, carries the two things the
three sites must share to match: the ecosystem link list and the theme values. The core takes its
content as typed fields it escapes, its look as typed theme tokens it validates, and offers two
injection points this site does not use, described below.

**This site renders the masthead with the preset, and owns every value in it that this site's rules
govern.** It supplies four values:

| Value | Source here | Why it cannot be the package's |
|---|---|---|
| brand | `SubZeroDev`, a constant, linking to `./` | Brand names are site-specific by ruling: the Journal and the Portfolio site carry their own. The link is relative because the apex is the root of the published tree on both targets, and the Pages preview may not be served at a host root |
| meta line | *Professional uncertainty since* the derived `sinceYear` | `X1` forbids typing the year. It is derived from this site's inventory, which no other repository holds |
| slogan | `primarySlogan` | It is one of the two named copy constants above, chosen here |
| local navigation | this site's eight menu pages, in the order of the route list (until 2026-12-23, the apex's four section tabs and a link to `/investors/`) | They are this site's own pages, and nothing outside this repository knows them |

Beside those four it passes the preset's ecosystem list, unchanged apart from one flag, and the
preset's dark theme as the default, because this site is dark-first, and gives the light one through two constants of its own (below).

**The ecosystem link row is the one rendered content this site takes from another repository**, and
it is that exception, rather than the package as code, that the brief amendment is about. The row names
the sibling sites. Which entries it carries is the preset's decision, which is the point of sharing it.
**Which entry is current is this site's**: the core marks an entry current by a flag on the entry, not
by a site identifier it would have to know, so Composition sets that flag on the one preset entry whose
address has this site's origin, and on no other. A preset that stops carrying such an entry, or carries
two, makes `X12` fail rather than render a row with no current site. Every address the row carries is
still checked here by `V4`, because a dead link on this page is this page's defect wherever the link was
written.

**From 2026-12-23 App draws it with the package's React entry point**, from the same values, once at
build time into every page's HTML and then in the browser, where it stays in place while the pages
under it change. The next paragraph's first sentence is therefore true of the test fixture only; the
rest of it, that the masthead loads nothing, is true of both.

**It is consumed at build time and leaves no trace at runtime.** The package returns the masthead as
an HTML string and its stylesheet as a CSS string. Composition puts both into the document it composes,
so the emitted document is exactly as self-contained as before: no linked stylesheet, no script, no
font, no image. A package release that broke that would be caught by `V2` and `V13` before
publication, as anything else on the page would.

**Its styles are the package's and the preset's, and its obligations are this site's.** Matching
mastheads need one look, so the masthead's structure comes from the core's stylesheet and its colours,
type and spacing from the preset's theme tokens, never from Presentation's tokens, and Presentation's
tokens govern everything below it. The core emits the tokens as custom properties under its own prefix
and rejects a token value that could load or break out of the stylesheet. The brief's legibility,
motion and keyboard requirements are page-wide, so `P1`–`P5` apply to what the package emits exactly as
they apply to the primitives, and the checks run here. The package's class names share one fixed prefix
no primitive uses, so the two stylesheets cannot reach each other's elements.

**This site injects nothing into the masthead beyond those values, and that is a ruling, not an
omission** (owner, 2026-12-20). The core accepts an `extraCss` string appended to its stylesheet
verbatim, and raw-HTML slots — an aside and a local-navigation replacement — inserted verbatim. Both
exist for consumers whose needs a typed field cannot carry, the Journal's reading controls and its own
navigation row being the case in hand, and the
package's guarantees deliberately do not cover them: whatever goes in is the consumer's to escape and
gate. Until 2026-12-21 this site passed neither, because it had no colour modes and no interactive controls and its tabs fit the typed local
navigation field. It now passes one constant of each (`S27`), both from `src/composition/reading-controls.ts`: the Journal's two reading controls, a text-size cycle and a light/dark toggle, in the aside slot, and an `extraCss` carrying the preset's light colours under `:root[data-theme="light"]`, the controls' own styling, and the Journal's look for the local navigation row (monospace capitals). Both are fixed text built at module load with nothing from content, and `X12` asserts that nothing else is passed. **One theme token is the exception, on the owner's ruling of 2026-12-21:** the page pads its own column, so the package's inline padding doubled it, and this site passes the preset's `darkTheme` with `spaceInlineInset` set to the constant `"0"`. That keeps every byte of
the masthead this site inlines inside the package's own guarantees (`20-contract.md` § `U12`) as well
as inside this site's gates.

### Redirect documents

**`/cv/` and `/portfolio/` are addresses this site still answers, and no longer content it serves.**
From 2026-08-21 to 2026-12-19 they were routes carrying hand transcriptions of the CV and the technology
portfolio. Both now live only on `portfolio.subzerodev.com`, built from the `Data` repository's
canonical documents, and these two paths exist so that a link anyone made to them still arrives.

Each is a **redirect document**: a minimal HTML document whose head carries an instant `meta` refresh to
`https://portfolio.subzerodev.com/` and a canonical link to the same address, and whose body
carries one plain link to it, for a browser that does not follow the refresh. It carries no masthead,
no stylesheet beyond what the link needs, no script and no content. It is written by Artifact after the
build rather than declared as a route, because the package's head metadata is a closed set with no
place for a refresh — the same fact that made the build marker Artifact's.

**It is the one document on this site that triggers a request on load,** and the brief admits that
for these two documents only: exactly one navigation, to that document's own target, and nothing else.
A server-side redirect would be cleaner on the container and is not available on Pages, and the two
targets must answer every path the same way.

**The two targets are data, and both are the Portfolio site's root.** Each is the absolute address
`https://portfolio.subzerodev.com/`, owned by Content with every other URL here, and enumerated by
`checkedLinks`, so `V4` notices a target that stops answering. `/cv/` does not point at a CV page: where
the Portfolio site serves its CV is that site's own route, which this repository cannot read, so the
owner ruled on 2026-12-19 that both paths go to the site. A visitor arriving from an old `/cv/` link
lands on the Portfolio site and navigates from there. Pointing `/cv/` at a page within it later is a
one-line change to Content's constant.

### Pitch deck

**The investor introduction at `/investors/` is the one page whose content this repository does not
hold** (amended 2026-12-21). On the owner's decision, its words, its section order, its status labels
and its links are one YAML document in the `Data` repository, published as JSON on that repository's
GitHub Pages, the way the Portfolio site's documents are. This site owns the route, the look, the
finite set of layouts, the validator and the loading behaviour. It holds none of the copy, and no
fallback copy either.

**The deck is the primary view** (amended 2026-12-21, *the owner's clarification*; the decision log has
the reasons). With scripting on, the page opens as slides. Reading as a document is the secondary view,
reached by a button, and is what a reader without scripting, a crawler and the baseline get. Both are the
same markup: the sections are in the document in full, and the stage is attributes and CSS over them.

- **The stage.** One section at a time, on a 16:9 canvas that fills the window's height and width and is
  centred, with the controls in a bar under it. Every size on the stage is a multiple of one unit of the
  canvas's width, so a section scales as one picture. This applies where the window is at least 720px
  wide and 480px tall, at least 1.3 times as wide as tall, and the reader's text size is not the large
  one. Elsewhere the section fills the window above the controls, is set in ordinary units and **scrolls
  inside itself**. That covers a phone in either orientation, a window zoomed to 200% (which is a
  window of half the width) and larger text, so zoom and text size make text bigger instead of
  scaling the picture back down. The widescreen stage is never allowed to scroll: it is a defect for any
  of a deck's sections not to fit.
- **A slide is a drawing, not a paragraph.** Its `visual` (or the one its layout implies) picks one of
  fourteen compositions drawn in CSS from the section's own fields: the title as three capabilities
  joined by a line, two paths, a founder's credentials, proof cards with the patent set apart, three
  connected groups, product families, stacked layers, a creation-to-play workflow, channels with their
  status, a showcase, a product grid, concept-stage directions, three lanes with numbered validation
  steps, and the invitation. A drawing joins items to each other only as the section's own steps and
  order say, never by an invented dependency.
- **Density.** The slide shows the heading, the first lead paragraph and the drawing. The rest of the
  section is kept, not cut: **Details** shows the section as the document shows it, inside the stage,
  scrolling there. No wording exists only for slides.
- **Navigation.** Previous and Next stop at the ends. The arrow keys, Page Up and Down, Home and End move;
  Escape closes Details, then leaves the stage. None of them is taken from a link, a field or a
  modifier-key chord. A slide picker holds one button per slide and names each. A fragment link to a
  section shows it. The address names the slide by its fragment, written when the reader moves and
  cleared on the introduction, never rewritten on arrival; back, forward and a typed fragment move to the
  slide. Focus stays on a button the reader used, goes to the slide's heading when a link, the picker or
  the address chose the slide, and returns to the mode button when the stage is left. Full screen is the
  reader's to ask for; a refusal or a browser without it is said in words and changes nothing else.
- **A live document.** The sections are what a live document replaces; the controls, the slide picker and
  the focus are not inside them. The position is kept by `id`, and by place in the list when the `id` is
  gone (`X16`).

**One document, read twice.** The page is built from a **baseline**: the deck as it stood at one exact
`Data` commit. When the page loads it makes one request for the **live** document and shows that
instead, if it is different and valid. The baseline makes the page complete with scripting off, for a
crawler, and when the live document cannot be used. The live read is what lets an approved change in
`Data` reach the page without a release here.

| Part | Where it lives | What it is |
|---|---|---|
| Deck source | `Data`, `config/pitch-deck/pitchDeck.yml` | The authored copy. The only place it is written |
| Live document | `https://the-running-dev.github.io/Data/pitch-deck/pitchDeck.json` | `Data`'s build output, served by its Pages |
| Pin | this repository, `site/pitch-deck.pin.json` | A `Data` commit and the SHA-256 of the JSON that commit builds. It holds no copy and no address |
| Baseline | `site/generated/`, git-ignored | Fetched before the build from the pinned commit, converted, checked against the pin, never committed. It keeps the JSON's exact text, and the build checks it against the pin again |
| Validator | this repository, one file in Content | Used by the baseline fetch, the build, the page, and `Data`'s own release gate, which fetches it at a pinned commit |

**The baseline is rebuilt from the commit, not downloaded from the live address.** GitHub Pages serves
only the latest build, so a pin to a live file stops resolving at the next `Data` release. The YAML at a
commit is immutable. Both repositories convert YAML with `subzerodev-data-json`, and the two versions
they pin, `0.1.0` and `0.2.0`, produce the same bytes for the same document (checked 2026-12-21 on a
sample), so one digest names the baseline and the live file alike. If a later converter changes its
output, the digest check fails the fetch rather than letting the two drift.

**One byte limit, measured on the published bytes, in all three places.** A deck can satisfy every rule
about its shape and still be megabytes long, so the shape rules do not bound its size and nobody should
read them as if they did. The limit is on the JSON as it is served: its UTF-8 bytes, after any transfer
compression is undone. It is not a count of characters, and not the length of the document after parsing
and writing it out again. `Data`'s release gate, the baseline fetch and the page all measure the same
thing with the same function, so `Data` cannot publish a deck that the page would refuse for its size.
The page counts as it reads and stops at the limit, because a limit checked after reading everything
does not limit anything.

**The build trusts the pin, not the file.** The baseline is generated, ignored by git and left on disk
between builds, so after the pin moves an older one can still be there, perfectly valid and wrong. The
build therefore checks for itself that the baseline names the pinned commit and that the JSON text in
it still hashes to the pinned digest. The original text is kept because parsing a document and writing
it out again need not give the same bytes. A failed fetch leaves any earlier baseline where it was,
which is harmless: it can only be used by a build whose pin it matches.

A deck is a version, a title, a description, a review date and an ordered, non-empty list of sections.
A section has a stable `id`, which is its address on the page (`/investors/#<id>`), a layout from a
closed set, a heading, and plain text, items, steps and links. Everything is plain text or an approved
link. There is no HTML, Markdown, style, script, image or remote asset in the document, and an unknown
field fails validation rather than being ignored.

**A capability's status is not the inventory's `Stage`.** `Stage` places a project in its lifecycle and
says nothing about whether a visitor can use it. An investor reads a claim, so a deck item may carry one
of five statuses, each with a condition someone can check:

| Status | True when |
|---|---|
| `available` | Anyone can use it today at a public address, without asking |
| `preview` | A public pre-release exists and can be downloaded or used |
| `in-development` | It exists and works for its author; there is nothing public to use yet |
| `proposed` | It extends something that exists, and it is not built |
| `concept` | It is being explored, and nothing is built |

The status is always shown as a word, never by colour alone. It is authored in `Data` and attested by
the owner's approval of the `Data` pull request. The validator can check that a status is one of the
five, not that it is true.

**Everything in the deck is public from the moment it is pushed**, because both repositories are public,
and a branch is as public as `main`. Notes, sources, open questions about a claim, the register that ties
each claim to its evidence, and anything not approved for the page stay in the private notes.

**The approval is of exact bytes.** The owner approves one version of the file before it is pushed
anywhere, and that version's digest is what is recorded. The published document and the pin must carry
the same digest, so what was approved, what `Data` serves and what this site is built from can be shown
to be one text. What the approval has to cover is listed with the work, in
[`30-slices.md`](30-slices.md) § *In `Data`, between `S29` and `S30`*. That list is editorial: the
narrative's sections and the opportunities it covers are not fields, ids or rules in the validator, and
this site does not know them.

### Contact message

What a visitor writes on `/contact/`. It has no record anywhere: it exists in the page while it is being
written, in one request, and in one email.

| Field | | |
|---|---|---|
| topic | required | Consulting, Job opportunity or Personal. It starts on Consulting. All three reach the same inbox, and the topic leads the subject line |
| name | required | Also in the subject line |
| email | required | Becomes the mail's Reply-To, so the owner answers by replying. It is checked for shape and not for existence |
| message | required | Line breaks are kept |
| link | optional | An `http` or `https` address. The mail leaves the row out when it is empty |

The limits on each and the wording of each error are in one file that the page and the Worker both use
([`worker/contact-fields.mjs`](../worker/contact-fields.mjs)). Beside the fields the request carries one
Turnstile token, which proves a check was passed once and is worth nothing after.

### Route

**Seven pages and the miss document** (six since 2026-12-23, and `/in-the-wild/` since 2026-12-25). The list is
[`src/app/routes.ts`](../src/app/routes.ts), and everything that needs it reads it there. Each of the
former apex's four sections has its own page, Effortless Action keeping `/`, and `/investors/` and
`/contact/` stand beside them. A page is its address, its label in the menu, its title and description,
and its content as HTML. All seven share one frame, the masthead above and the footer below, and one
stylesheet, because a visitor moves between them without a new document. The rest of this section
describes the arrangement before that date, which is still how the test fixture is built.

**Three since 2026-12-21: `/` is the apex, `/investors/` is the investor introduction, and the miss
route is last.** The paragraphs below describe the apex and the miss route; *Pitch deck* above and
*Control flow* 3c describe the other. Before that there were two. There were four from 2026-08-21 to 2026-12-19,
when `/cv/` and `/portfolio/` were routes; they are now the two redirect documents described above,
written by Artifact rather than declared, so they are not routes in this sense.

**The apex is still one document carrying four sections** — Effortless Action, The Echo System,
Contamination and Testimonials — reached by fragment links in its own navigation, with one visible at
a time. Those fragment links are the masthead's local navigation row. The `view` primitive stays the
apex's alone, because its rules name the apex's four anchor ids. That selection is **CSS**, in Presentation's `view` primitive: `.view` is hidden and
`#<anchor>.view:target` is shown, so it holds with scripting off. One inline enhancement script
(`X10`) upgrades it and adds filtering and a detail overlay; the CSS is what runs with the script never
executed, and remains the whole of section selection without it. Nothing here loads a second document
or starts a request.

A `Route` carries:

- its **path**. The package's declared path type admits `/` or a trailing-slash path only. The
  miss route is declared as `/404/` and the package emits it at `404/index.html`. The conventional
  root `404.html` is produced afterwards by *Artifact*, not by the route declaration — and *Artifact*
  then **removes** the emitted `404/index.html`, because a directory index is served with a **200**,
  which would put the miss composition at a fixed, discoverable, self-declared-canonical URL. That is a
  soft 404 by this design's own definition, at the one path the unknown-path checks never request. So
  it is one route with one *published* entry file, relocated, not a third route.
- its **prerendered body** — the composed document content as HTML, produced here.
- the **stylesheet** that body requires, as text, emitted into the head as an inline style element.
- its **static head metadata**: title, description, canonical URL, Open Graph fields, X/Twitter card,
  theme colour, and an icon set. The package's icon declaration is an `href` string, so **icons are
  embedded as data URIs in that existing field** rather than as linked assets. No package change is
  needed for this, and no additional request is triggered.

**The masthead is the shared package's, and the apex and `/investors/` carry it.** On `/investors/` it
carries the apex's local navigation row, addressed from one level down with `For Investors` current; the
deck's own section list can change when the live document loads and belongs beside the sections it
names. The miss route carries none;
it is the one document with no way back except its own single link, and the redirect documents carry
none because nothing is read on them. The ecosystem row marks this site as the current one, on the
flag Composition sets (*Masthead* above). The
masthead that preceded it carried up to five outbound entries, two of them this site's own `/cv/` and
`/portfolio/`, and its Blog entry was looked up in the inventory; all of that went with the 2026-12-19
amendment, and the row's entries are the preset's.

There is deliberately **no `<noscript>` content**. `<noscript>` renders precisely when scripting is
off; on a document that needs no scripting there is no fallback for it to describe. The brief's
*Definition of done* carries that reasoning as of its 2026-08-07 amendment and no longer requires the
element, so the two documents agree — see [`90-decisions.md`](90-decisions.md) and
[`20-contract.md`](20-contract.md) § `U5`.

**Nothing bounds the document's size, and that is recorded rather than checked** — except the pitch
deck, which has a byte limit (`C23`), because that text arrives from outside this repository. Everything this
design ships is inline by construction — the stylesheet, the icon data URI and the JSON-LD block — so
page weight is the one property that could degrade without any assertion noticing. It is accepted
because it cannot degrade quietly: the icon is a single small SVG letterform, the inventory is
hand-authored, and every byte added is added by someone typing it. There is no size budget and no
assertion over one. If either the icon set or the inventory ever stops being author-scale, this is the
first thing that should stop being an accepted risk.

The build marker is **not** part of `Route`. The package's head metadata is a closed set with no
mechanism for arbitrary elements, so the marker is injected after the build — see *Artifact*.

### Publication targets

Two, and they publish the same tree.

| | **Preview** | **Release** |
|---|---|---|
| Target | GitHub Pages | A container image, delivered by a compose stack |
| Identity | the commit's build marker | the image tag, which **is** the full commit id |
| Unknown paths | served by the host's root-`404.html` convention | served by a **server configuration this repository owns** |
| Contact form | Sends nothing and says so | Sends, through the Contact Worker |
| JobHunter's private links | Not served: the address is an unknown path | Served by the private handler, in front of the container |
| Publication checks | post-publication marker, byte and unknown-path read-back. **No image gate or link gate precedes the Pages publish** | the image is run in CI and gated before publication, outbound links are checked, then the endpoint is read back after redeploy |
| Cadence | every commit | every release |

**The two targets serve identical bytes.** Both are built from one emitted tree; neither transforms
it. That is asserted by comparing what **each** serves for each content route against the corresponding emitted file
— the running image at the CI gate, and Pages at its read-back — and it is the only thing that makes a
preview evidence about a release. Comparing one side and arguing the other from shared construction
was the earlier form, and it left the target the brief's clause is half about unchecked.

**The one difference a visitor can find is not in the bytes** (2026-12-25). The page reads its own
address after it loads and decides whether its Contact form may send. The same file therefore behaves
one way on `subzerodev.com` and the other on Pages, and byte identity still holds. What it costs is that
the preview says nothing about whether the form works on the release; only the release can show that.

**Image identity is commit identity.** The image is tagged with the full commit id — the same value
the build marker carries — so there is exactly one answer to what is deployed, and the marker inside a
served document can be checked against the tag of the image serving it. A moving `latest` exists for
the compose stack's convenience and is never an identity.

The container's server is a **delivery wrapper and nothing more**: it serves a read-only tree,
executes nothing per request, holds no state, adds nothing to the body, and sets no response header of
its own choosing. `R4` in [`20-contract.md`](20-contract.md) is the canonical statement of that last
rule and names the forbidden categories, because a server cannot literally add no header at all —
HTTP requires them and every server identifies itself. It must return a
**404 status** for an unknown path, not a 200 carrying the miss page — a soft 404 is a defect that
looks like success to a person and lies to a crawler. Those constraints are the requirement; which
server satisfies them is not a design decision.

**In ordinary use a private link never reaches the container** (2026-12-30). Cloudflare gives those addresses to the private
handler first, so the container neither proxies nor serves them, and everything above stays true of it. If
the handler's route were missing, the container would answer its ordinary 404, and nothing written at the
origin, by the container or by the tunnel's connector, would hold the grant (`H11`). Keeping it out of the
logs is all the container's configuration may do about these addresses.

---

## Module boundaries

Nine modules in this repository, plus the external packages below: App and Contact joined on 2026-12-23,
and Private on 2026-12-30.

**App** — owns the site as one thing: the list of pages, the frame around them, what happens when a
visitor goes from one to another, and the build that renders each page and bundles the script. Depends
on every module below it but Adapter and Verification, on the masthead package's React entry point, and
on React, React Router and Vite. It holds no copy but the page titles and descriptions and the Contact
page's own words. **It does not own the content of the content pages**: Composition still turns data
into markup, and App places what it is given. That keeps one path from data to markup, and it is why the
move to React rewrote no content.

**Contact** — owns the form's behaviour and the Worker behind it. The two are one module in two places
because neither is right alone: they share the field rules and one small set of replies, and they are
released together. The Worker runs in front of the site on Cloudflare and answers one address. It and
Private's handler are the only code of this repository that runs on a server for each request, and neither
keeps anything.

**Private** — owns the handler that serves JobHunter's private pages and downloads, and nothing about what
is in them. It is a Worker of its own on Cloudflare, separate from Contact's: its own name, routes,
credential and deployment. It takes a link apart into a grant and a path, asks JobHunter, and passes on the
answer or refuses. JobHunter decides who may read, which key versions are trusted, what a path means and
what every byte is; the handler decides only how the answer is allowed to travel. No module imports it
and it imports none, so nothing private can reach the build through it.

**Content** — owns `Stage`, `Genre`, the two named copy constants, the validators for the project and
testimonial documents, and the derivation functions that turn a validated inventory into counts,
groupings and the contamination chain. Depends on **nothing** in this repository. Exposes typed data
and pure functions.

**It does not own the records themselves.** Since 2026-08-11 the hand-authored content is versioned
JSON documents outside the module graph — two then, four from 2026-08-21, and two again since
2026-12-19 — declared to the external
package and read by its loader at build time. Content owns the **decoders** for them: a structural Zod
schema per document, wrapped around the semantic validator that earns the domain guarantees. That
split is deliberate — JSON makes strings and numbers available, and nothing else. See
[`20-contract.md`](20-contract.md) § *The content documents*.

**Content also owns the one enumeration of what the link gate checks.** `checkedLinks` collects the
inventory's resolved homes, `sourceUrl`, the two redirect targets and every address in the masthead
package's preset ecosystem list, less the addresses `linkCheckExemptions` names, and it is the only such list.
That is where it belongs for the reason every URL here belongs to Content — a URL is data — and it is
what brought `sourceUrl` inside `V4` on 2026-08-21, which the 2026-08-07 ruling knowingly left outside
when the exposure was one link. The CV's outbound addresses were the rest of that widening and left
with the CV on 2026-12-19. **Reading the preset's ecosystem list is Content's one import from the
masthead package**: the row is rendered from that list, so the preset is the only place its
addresses are written, and a second copy here would be a list nothing compares to the first. The
exemption set belongs to the same enumeration for the same reason: an exemption applied anywhere else
is a second answer to what the gate covers.

**The testimonial collection is not in that enumeration, and that is the one deliberate hole in it.**
A `Testimonial` may carry a citation `url`, and the apex renders it. It is left unchecked because a
testimonial's standing is unsettled on purpose — a gate that fetched the citation would make this
site assert the quote is real, which is precisely what the collection is built not to settle. See
[`20-contract.md`](20-contract.md) § `C17` and *Testimonial*, and [`90-decisions.md`](90-decisions.md),
2026-08-23.

*The binding rule of this design:* **Content imports nothing from Composition, Presentation, Adapter
or Artifact.** That is what makes every count testable without a DOM, and what stops a number from
being "computed" in a component where the next author will quietly hard-code it.

**There is no unvalidated export.** Until 2026-08-11 Content exposed the raw inventory as a typed
array, and the design's protection was an import rule closing the set of modules allowed to read it.
Moving the records to JSON closed that door by construction instead: no module can import what is not
a module, and `Inventory` and `Testimonials` are constructible only by a validator. The import rule
survives in a narrower form — only Adapter may reach a document validator — and what it now protects is
that there stays **one** validation entry point per document, not that unvalidated records stay
unread. Saying which of those two it buys is the point; they are not the same guarantee.

**Presentation** — owns the visual language: the token set, the type scale, the dark-first palette,
the layout primitives, and **the stylesheet those primitives require, as text**. Depends on
**Content** for `Branded` only: every type it exports is branded, and that type has one home.
Per `Idea.md`: minimal, dark, typography-first, large whitespace, no gradients, no
illustrations, no webfont. The stylesheet is a value this module produces, not a file another tool
discovers, because it has to be handed to the package as a string.

**Composition** — owns the two page compositions and the prose. Depends on **Content**,
**Presentation** and the **masthead package**. Each composition exposes prerendered body HTML plus the stylesheet that body
requires, obtained by asking Presentation for the stylesheet its own body needs. It is the only module
that turns data and tokens into markup, and it is **total**: no function can fail, because
validated content cannot be malformed and none performs I/O.

The Consulting section (2026-12-25) is Composition's too. Its words are written there, since this
repository owns them and reads nothing from another to get them; the projects it cites come from the
inventory. It is the one menu entry with pages of its own beneath it: App holds their routes and draws
the section's title and tabs, and Composition returns a page for each route.

The apex composition carries all four of the apex's sections, testimonials included. Which one is
visible is Presentation's, through the `view` primitive's `:target` rules — Composition writes the
class and states nothing about the outcome. A third composition and a fold across two of them existed
between 2026-08-08 and 2026-08-10; see *Alternatives considered*.

**The apex composition renders the masthead through the package and states nothing about it.** It
hands the core this site's four values, the preset's ecosystem list with this site's entry flagged
current, and the preset's theme (*Data model* § *Masthead*), and puts the HTML it gets back at the top
of the body and the CSS beside Presentation's stylesheet. It passes no `extraCss` and no slot. Its
page-level headings carry the package's heading class. **The input is validated before any build
runs** (owner, 2026-12-20): the package returns errors rather than throwing, and a test in the stage
every build job needs renders the exact input the apex uses and fails with each error's field path, so
a preset or pin bump that the package rejects goes red on its pull request rather than in the build
(`20-contract.md` § `X13`). The composition throws on an error only as a backstop.

**The footer's outbound row is this site's markup** (owner, 2026-12-20). The package renders no footer
and its preset does not carry the GitHub account, so Composition renders the footer row itself, with
its own link primitives: the preset's sites in order, the current one marked, then a *Projects* link
to `sourceUrl`. Its site entries come from the same flagged list the masthead uses, never a second
list, and `sourceUrl` was already in `checkedLinks`. The CV and portfolio compositions that used to share the identity block went with the
2026-12-19 amendment.

**Adapter** — owns the **source declarations**, the route declarations, their static head metadata, and
the single origin constant those URLs are built from. Depends on **Composition**, the **external
package**, **Content** for six named things only — the two document validators,
`parseCommitId` and the types `BuildContext`, `Inventory` and `Testimonials` — and **Presentation**
for two: `themeColor` and `iconDataUri`. It does not import the masthead package: everything renderable
still arrives through Composition, so there is still exactly one path from data to markup.

It is the module the package CLI loads, so it is the one place in the import graph where the build's
entry conditions are read. **Two refusals sit here and they belong to different owners.** A malformed
`GITHUB_SHA` is Adapter's own and exits the process during module evaluation, before any source is
resolved. Malformed *content* is the package loader's: Adapter pairs each declared source with the
validator that types it, and the loader invokes each exactly once and refuses to call the composition
callback at all if any fails, reporting every error from a failing document rather than the first. Adapter therefore no
longer calls a validator, and the build's ability to refuse is unchanged — it moved one layer out, into
code that runs before this module's own composition callback does.

Once every document validates, the package hands them back and Adapter composes the apex and the
miss route and declares the two, the miss last. Everything **renderable** still comes from Composition, and nothing
renderable comes from Presentation — its two imports there are head-metadata values, neither derived
from Content — so there is exactly one path from data to markup.

**Artifact** — owns everything that turns the package's emitted output into a publishable tree,
performed as file operations after the build:

1. producing the conventional root `404.html` from the miss route's emitted document, and removing
   that emitted document afterwards so the miss composition has exactly one published path,
2. injecting the full commit id into every emitted document, in a non-visual, machine-readable
   position, extractable from a raw response body without parsing or executing anything, and
3. the **server configuration the container needs** to serve that tree — principally, resolving an
   unknown path to the root `404.html` with a 404 status, and
4. writing the two **redirect documents** at `cv/index.html` and `portfolio/index.html`, each pointing
   at its target from Content, before the marker pass so they are marked like every other document.
   Added 2026-12-19; see *Data model* § *Redirect documents*.

Items 1 and 3 are one concern in two files and belong to one module: the first puts the miss document
where a host convention expects it, the second tells a host with no such convention where it is. Split
across modules they would drift, and the failure is silent — a container that answers every unknown
path with 200 looks fine until a crawler indexes it.

Depends on **Content** for `CommitId`, `parseCommitId`, the shared `Result` type and the two redirect
targets, and on the emitted output. It takes the commit value from the build environment. **This is not a build system.** It compiles nothing, bundles
nothing and resolves no module; it copies one file, rewrites a string in the others, and emits a
static configuration. Owning it here removes two of the four things that would otherwise block this
repository on another repository's release.

**The image build and its registry push are packaging, not a module.** They consume Artifact's
finished tree and add no behaviour to it. They appear in *Control flow* and *Failure modes*; they
import nothing and are imported by nothing.

**Verification** — owns every assertion: content invariants, derived-value correctness, markup and
stylesheet agreement, accessibility, built-output shape, browser request capture, link resolution,
the in-CI image gate, byte identity between the two targets and deployment
read-back. It may read any other module and the built output; **no repository module imports
Verification** — its own tests necessarily do, which is the one reading of that rule an
implementation can satisfy. Offline checks run against the output *after* Artifact has finished
with it. Networked checks run as a separate CI stage after the build and do not feed content back
into it. Exposes nothing.

**The pitch deck adds no module** (amended 2026-12-21). Content owns its types, its validator, the live
address and the pin's validator. Presentation owns one `deck` primitive holding every layout's rules.
Composition owns the renderer and the page's script. Adapter reads the pin, declares the baseline as a
third build-time source checked against it, and declares `/investors/` as a route. Two command-line tools
outside `src` use the network: one fetches the baseline, and one checks what `Data` is serving. Neither
is part of the build.

**The validator and the renderer each exist once and run in both places.** The build calls them, and
the page's script carries the same functions' own source text. A second implementation for the browser
would be free to disagree with the first, and the disagreement would show only when the live document
changed. This has one cost, found by trying it on 2026-12-21: the package loads this repository's
TypeScript through `tsx`, whose output calls a helper named `__name` that does not exist in a browser,
so a function's source embedded alone fails there. The script therefore declares that helper before the
embedded source, and the functions may refer to nothing outside themselves.

**External: the `Data` repository** — owns the deck's content and publishes it. It checks the document
with this repository's validator, fetched at a pinned commit and digest exactly as it already fetches
the Portfolio site's validators. The two pins point in opposite directions and neither is a release
dependency: `Data` pins a validator that has already merged here, and this site pins a deck that has
already merged there.

**External: the masthead package, `subzerodev-platform-ui-masthead`** — a general-purpose masthead,
shared with the Journal and the Portfolio site. Its core owns the masthead's markup, its structural
stylesheet and the page-heading class; its SubZeroDev preset, at a separate entry point, owns the
ecosystem link list and the shared theme values. Added 2026-12-19; general-purpose since 2026-12-20. It lives in its own repository,
`SubZeroDev.Platform.UI.Masthead`, and is published to the public npm registry, where the other two
packages this site consumes already come from. A release is a version tag in that repository,
published by that repository's own CI, under semantic versioning. **This site pins an exact version**,
so a masthead release reaches this site only through a pull request that bumps the pin and passes every
gate here; a range would let a release arrive on install without passing them. It is pure: a function
of its input returns an HTML string and a CSS string, and the Docusaurus sites use a thin React wrapper
over the same function, on its own entry point, which takes React nodes in the slots this site leaves
empty. Its surface as this site depends on it is in
[`20-contract.md`](20-contract.md) § `U12`, because the package has not been published yet.

**External: `SubZeroDev.Platform.UI.LandingPage`** — owns the build mechanism: the Vite invocation,
the document shell, the `<head>`, and writing the output tree. This repository owns no build system,
and adding one would re-create exactly the duplication that package was extracted to remove.

Three things are required of it, and **all three are delivered as of `0.3.0` and still at the pinned
`0.4.1`** — verified against the
published source rather than its documentation, in [`20-contract.md`](20-contract.md) § `U1`:

1. **Emit a caller-supplied body** into the document instead of the fixed `<div id="root"></div>`.
2. **Omit the entry script** when a body is supplied, so the emitted document loads nothing.
3. Preferred rather than required, and shipped alongside the other two: a caller-supplied inline
   stylesheet emitted as a `<style>` element in the head. See *Alternatives considered* for why the
   stylesheet is not simply carried inside the body string.

The list is retained as the record of what was asked for and why. `0.2.0` provided none of the three,
which is the state every argument in *Failure modes* and *Alternatives considered* below was written
against. The package also declares a per-route hydration flag that nothing reads; whether that flag is
wired to this mechanism or removed is the package's call, not this design's.

### Dependency direction

Arrows mean "imports or reads from"; they point from consumer to provider. Build orchestration is
shown separately because the package CLI loads repository entries rather than becoming a repository
import.

```
App ──────────► Composition, Content, Presentation, Artifact, Contact (the field rules), Masthead package
                (React entry), React, React Router, Vite; and `origin` is its own
Contact ──────► nothing in this repository; at run time Turnstile and Cloudflare's mail service
Private ──────► nothing in this repository; at run time JobHunter
Content ──────► Masthead package (the preset's ecosystem list only)
Presentation ─► Content (Branded)
Composition ──► Content, Presentation, Masthead package
Adapter ──────► Composition, External package, Content (three document validators, parseCommitId, parsePitchDeckPin),
                Presentation (themeColor, iconDataUri)
Artifact ─────► Content (CommitId, parseCommitId, Result, redirect targets), emitted tree
Verification ─► any module, emitted tree, running image

Data (one commit) ─fetched, converted, digest-checked before the build─► deck baseline
Pin + deck baseline ─commit and digest compared again inside the build─► the same validators
Two JSON documents and the deck baseline ─validated by─► Content's document validators
                                       │
App's build ───────────────────────────┴─emits──► tree ──► Artifact ──► publishable tree
                                                                   │
                                                    ┌──────────────┴──────────────┐
                                                    ▼                             ▼
                                              Pages deploy                   image build
```

*(Adapter and its edges were removed by `S38`; the lines that name it are the record of what it did.)*

Content imports no repository module and is, with Contact's Worker, a sink inside the repository; its one edge to
the masthead package leaves the repository and so cannot close a cycle. Nothing imports App or
Verification from within the repository; App imports Artifact. The graph is therefore acyclic: `Content` is the sink,
`Presentation` sits above it, `Composition` above them both, `Adapter` above that, and `App` and
`Verification` are sources with no in-edges. `Private` has no edge to any of them but the tests'.

**The fork at the bottom is where the two targets separate, and it is the last point at which they
are provably the same.** Everything above it is shared by construction; everything below it is
asserted. That is why byte identity is checked at the image gate rather than argued from the diagram.

---

## Control flow

### 1. Author changes content, and the site redeploys

*Since 2026-12-23 the middle of this flow is App's.* App's build validates the same documents, has
Composition render each page's content, renders every page around it, bundles the one script, and
hands the tree to Artifact. Everything before that and everything from Artifact on is as written below,
except that the release deploys the Contact Worker first (flow 2).

The only content write path, the pitch deck excepted (3c). Author edits `site/projects.json`, `site/testimonials.json`, or copy in
Content → the network-free build resolves both declared sources and validates each exactly once —
structurally, then semantically — and recomputes Content's derivations → Composition
renders the apex, masthead included, the investor introduction from the fetched baseline, and the miss composition → Adapter declares those three routes → the package CLI emits the documents →
**Artifact** produces root
`404.html`, writes the two redirect documents, injects the commit marker into every emitted document and emits the server configuration → offline Verification
asserts against the finished output, not intent. The flow then forks. Pages publishes and is read back
as preview/development output immediately from that finished build. In parallel, the image gate and
the separate networked outbound-link check — over the inventory's homes, `sourceUrl`, the redirect
targets and the masthead's ecosystem addresses — prepare the release path; only that path proceeds to release
publication.

**No person gates either target** (amended 2026-12-27). The release waited on a required reviewer until
2026-10-17; it now waits only on its automated gates. The cost is explicit: **a wrong project status
merged to `main` is published to both targets with nothing to stop it.** Post-publication marker, byte
and unknown-path read-back prove what a target serves, not that what it says is true.

Publication and read-back share one critical section. Immediately before publishing, the workflow
confirms that its commit is still the current deployment-branch head; an obsolete run stops. It then
deploys to Pages, polls `/` until the served build marker equals that commit, **compares the served
bytes of each content route against that route's emitted document**, and requests a unique unknown path to verify the 404
composition is served **with a 404 status**. Only that complete read-back licenses a claim about the
preview. A green build or merged pull request does not.

**The two branches never join.** The preview publishes without waiting for release preparation, and
the release publishes without waiting for the preview. This section required the release to wait for
the Pages read-back until 2026-08-08, on the reasoning that a release should ship only bytes a preview
had already proved identical. That reasoning does not survive naming what `V11` compares: **both
halves compare a served response against the corresponding emitted document, never against each other**, so the
image gate establishes the release's byte identity on its own and the Pages read-back adds nothing to
it. The wait bought a schedule rather than a proof, at the price of stalling every release behind a
publisher this repository does not run. See [`90-decisions.md`](90-decisions.md), 2026-08-08.

**The cost, stated plainly:** a release can be pushed while the Pages read-back is still
running, or after it has failed — a preview left unproven beside a proven release. `V8` is what stops
that becoming a false claim: each read-back licenses a claim about its own target and about nothing
else.

**The release checks the head once, immediately before the push.** The release gates take time, and a
branch can move while they run; without the check a superseded commit would still be pushed and
redeployed. The check is a comparison at an instant, never a lock. Until 2026-10-16 the release also
checked at the start of a critical section it shared with the preview; with no shared section left,
that first check guarded nothing. See [`90-decisions.md`](90-decisions.md), 2026-10-16.

### 2. A release is cut, and the image is published

The image is built from Artifact's finished tree — the identical tree Pages received — and tagged
with the full commit id.

**It is gated before it is published, not after.** CI runs the image it just built, polls it until
the served build marker equals the commit, requests a unique unknown path and requires a 404 status
carrying the miss composition, and compares the bytes it serves for `/` and for the two redirect
documents at `/cv/` and `/portfolio/` against the corresponding emitted files. That last comparison is what makes the Pages preview evidence about the release rather
than a separate thing that happens to look similar.

Only a gate that passes licenses the push to the registry. An image that fails is never published, so
no compose stack can pull a broken one. The gate is hermetic: it needs no deployed instance, no
network path into the delivery environment, and it runs identically for anyone who builds the image
themselves.

**After the push, the redeploy is triggered and read back.** This is the half the brief's 2026-08-07
amendment moved into this repository, and an earlier revision of this section wrongly still placed it
outside: the publish job requests the stack's redeploy, then polls the endpoint until the served build
marker equals the commit just pushed and a unique unknown path answers 404 carrying the miss
composition. Those are the same two assertions the image gate already ran, now against the delivered
instance rather than a CI approximation. **Only that read-back licenses a live claim about the site.**
A pushed image is not a deployed one, on exactly the rule that governs the Pages URL.

**The Contact Worker goes out between the push and the redeploy** (2026-12-23). The deploy job deploys
it from the same commit, then asks `/api/contact` on the apex and on `www` until both say they are ready
with that commit, and only then triggers the redeploy. The order is chosen: a new page in front of an old
Worker could offer something the Worker refuses, and a new Worker behind an old page is safe as long as
it still accepts what the old page sends. That is a rule on every change to the form (`W9`), because the
gap is real: it lasts for the redeploy, and for as long as someone leaves a page open.

**The private handler goes out in a job of its own** (2026-12-30), from the same commit, once that commit's
tests have passed and it is still the head of `main`. It shares nothing with the site's release, so neither
waits for the other: a handler that cannot be deployed makes the run red and leaves the site's release
alone, and a failed site release does not hold back a fix to the handler. The job deploys, then asks the
handler on the apex and on `www` which commit it runs, and tries one made-up link, which must be refused.
It does not run at all until the handler's settings exist, as the site's own deploy job does not.

**The Compose file names a variable, and the endpoint supplies the identity.** It pulls the image named by
`SUBZERODEV_COM_IMAGE`, which the Infra deploy sets to the pushed digest (`90-decisions.md`, 2026-11-13;
until then the file named `ghcr.io/the-running-dev/subzerodev-com:latest` with `pull_policy: always`), so
the committed file is static across releases and names no commit — a commit-pinned file would have to be
rewritten and committed per release, which permanently lags the release it deploys by one commit. What is
deployed is therefore established by reading the marker back, never by reading the image reference. The
commit tag stays the immutable identity in the registry and is what a rollback names. The Infra deploy
also polls `__health.json` (`R7`) for the commit before the read-back runs; that is its own gate, not a
substitute for `V15`.

**What the stack declares about the network is one network of its own.** `edge` is created by the
stack's Compose file and joined only by the container and the tunnel connector, which reaches it as
`subzerodev-com`; it is not `internal`, because the connector must reach Cloudflare. What terminates TLS
in front of it, and the configuration of the thing that does, remain out of scope — see the brief's
non-goal as amended on 2026-12-12, which admits that network and re-states that exclusion in the same
breath.

### 3. Visitor requests a page

*Rewritten 2026-12-25; the paragraph after this one describes the document before 2026-12-23.*

1. The server answers with that page's own HTML, whole: masthead, menu, content and stylesheet. A
   crawler or a reader with scripting off has everything at this point.
2. An inline script restores the stored theme and text size before anything is painted.
3. The browser fetches the app's script from this site. React takes over the markup that is already
   there, and changes nothing the visitor can see.
4. The page's own script, if it has one, adds what needs scripting: the filter and the detail view on
   The Echo System, the slides and the live read on For Investors.
5. An old bookmark such as `/#echo-system` is sent on to the page that now holds that section.

Pages edge, or the container's file server → prerendered HTML → the manifesto and the ecosystem list
are **present in the response body**, readable with scripting disabled and by a crawler. The
stylesheet is inline and the icons are data URIs, and the two script elements are an inert
`application/ld+json` block and `X10`'s inline enhancement script — neither fetches anything, so
loading the document triggers no additional request. No content is client-computed: the script
filters and overlays what the response body already carries, so a wrong client state can hide
something the visitor asked to hide, never invent or lose a project, a sentence or a link.
All four sections are present in the same response; three are hidden by default, by CSS the response
also carries. The path is the same on both targets because the bytes are the same.

### 3a. Visitor goes from one page to another

*Rewritten 2026-12-25.* The menu's links are ordinary links with real addresses, so opening one in a new
tab, copying it or following it without scripting all work. With the app running, a click loads no
document: the page being left ends its listeners and requests, the new page's content takes its place,
the address, title and description change with it, the window goes to the top and focus goes to the new
heading. The masthead is the same element throughout, so the theme, the text size and the menu do not
blink. Back and Forward go through the same steps.

The rest describes the switch inside the single apex document, until 2026-12-23.

The apex navigation changes the fragment to one of the four section anchors. CSS `:target` reveals the
selected section and leaves the other three hidden; no request starts and the document is not replaced.
With `X10`'s script executing, the same click additionally resets scroll — a section change is a change
of what is shown, not a jump further down the page — and with the script absent or failed the CSS path
is unchanged and the switch still works.

**Every section is in the response either way**, which is what keeps this a presentation choice rather
than a content one: a crawler, a reader with scripting off and a reader with CSS off all receive all
four, and `V3` asserts exactly that against built HTML.

### 3b. Visitor requests `/cv/` or `/portfolio/`

The same delivery path, from an old link or an address typed directly. The response is the redirect
document for that path, with a 200 status and the same bytes on both targets. The browser follows its
`meta` refresh at once to `https://portfolio.subzerodev.com/`; a browser that does not
follow it shows one link to the same address. **This is the only load-triggered request on the site**,
and it leaves the site: nothing on this origin is requested after the document. Until 2026-12-19 this
path served the CV or the portfolio itself.

### 3c. Visitor requests `/investors/`

1. The served document already contains the whole deck, from the baseline. With scripting off this is
   the end of it: every section reads top to bottom, and the section list at the top links to each.
2. With scripting on, the page's script restores the reader's stored theme and text size before the
   first paint, as on the apex.
3. Once the document is parsed, the script requests the live document once: no credentials, no referrer,
   no retry. It asks the browser to check with the server rather than reuse a stored copy. One
   eight-second limit runs from the request to the last byte of the reply, so a reply that starts
   promptly and then trickles is cut off too.
4. It counts the bytes as they arrive and drops the connection when they pass the limit, whatever length
   the reply claimed. Then it computes the digest and runs the validator. If the digest is the
   baseline's, nothing on the page changes. If it differs and the document is valid, the deck region is
   replaced by the same renderer's output for the live document. The section in view, the address's
   fragment and keyboard focus are kept where the section still exists.
5. On any failure, an over-long or unfinished reply included, the baseline stays exactly as it was.

One line at the foot of the deck states the review date, the first twelve characters of the digest being
shown, and, after a failed live read, that this is the saved copy and the current one could not be
loaded. The digest is computed from the bytes, so nobody has to remember to update a revision number.

### 3d. Visitor sends a message from `/contact/`

1. The served page holds the whole form with Send unavailable. After it loads, the form looks at its own
   address. On any but the release's two hosts it becomes the preview: it checks the fields, contacts
   nobody and says so.
2. On the release it asks `/api/contact` whether the service is ready. A Worker that is missing,
   misconfigured or slow means *temporarily unavailable*, and Send stays off.
3. It then loads Turnstile, which usually finishes on its own and shows a check above Send only when it
   wants one. Send works once Turnstile has given a token.
4. On Send, the page checks the fields and puts each problem beside its field. If they pass, it locks the
   form and posts the fields and the token.
5. The Worker checks the request's origin and type, the rate limit, the size, the fields, and then the
   token with Cloudflare. Only then does it hand the mail over.
6. When the mail service accepts it, the page thanks the visitor and clears the form. On anything else the
   form unlocks with everything still in it and says what is known, and Turnstile issues a new token,
   because a token works once.

The page never waits on any of this to show itself, and leaving it ends whatever is still running but a
message already on its way.

### 3e. Someone opens a JobHunter private link

The address is `https://subzerodev.com/private/<grant>/<path>`. The grant is the secret JobHunter put in the
link. An empty path is the package's first page, and its other pages, pictures and downloads are further
paths under the same grant, so the links inside a package are relative.

1. Cloudflare gives the request to the private handler, before the tunnel and the container.
2. The handler separates the grant from the path. An address or method it does not serve is refused there.
3. It asks JobHunter over HTTPS, with a credential only the handler holds, sending the grant and the path
   and nothing about the visitor. It asks for every request, a picture or a repeated download included,
   and remembers no answer.
4. JobHunter checks the grant, that the release is live and that the grant's key version is trusted now.
   It returns the bytes and their content type, or not found.
5. The handler waits up to 10 seconds for the whole answer before it sends anything, then sends those
   bytes unchanged, with headers that forbid storing them, indexing them or naming the address to another
   site. How long the reader's own download then takes is not limited.
6. Anything else is one refusal, the same whatever the reason: a 404 with a short fixed text. Denied,
   revoked, never existed, too slow and unreachable cannot be told apart by what comes back. How long
   the answer took is not hidden.

**Revoking takes effect on the next request**, because no answer outlives the request it was given to. What
a reader has already received, saved or printed cannot be called back.

**Private pages share the public site's origin**, and part of what JobHunter shows began as text from
strangers' job advertisements. So a private page may run no script, and may load nothing from any other
host. That is a requirement on what JobHunter renders.

### 4. Visitor requests an unknown path

The two targets reach the same document by different routes, which is exactly why both are checked.

On **Pages**, the host's root-`404.html` convention serves it. On the **container**, Artifact's server
configuration resolves the unknown path to the same file. Either way: the same shell, the same voice,
the miss handled in the genre `Idea.md` assigns it — static, prerendered, no generator — returned with
a **404 status**.

The design changes nothing about the network in front of either target. It does own the container's
own server configuration — that is Artifact's third item — and, as of the brief's 2026-08-07
amendment, the Compose file that runs the image; the boundary is the artifact, not the host. The
Pages behaviour is verified by the deployment read-back and fails if the settled target does not
provide it; the container behaviour is verified by the in-CI image gate and fails before the image is
published.

---

## Failure modes

### The app's script does not load, or fails

**What fails:** the file is blocked, lost between two releases, or throws.

**Detected by:** for a broken build, the browser run over the published tree
([`tools/check-app.mjs`](../tools/check-app.mjs)) and the image gate, which fetches the script and
compares it. For one visitor's network, nothing.

**Response:** every page still reads in full and every link still works, as a plain load of the next
page. What is lost is the filter, the slides, the reading controls and sending a message.

**Known limit:** a visitor holding a page from before a release may ask for a script the release has
replaced, and get a 404. A reload fixes it.

### The chat cannot be reached

**Detected by:** the panel itself, when the frame has said nothing for ten seconds.
**Effect:** the reader is offered the chat in a new tab and the form. The form does not depend on the
chat, and no other page changes.
**Recovery:** the chat is its own service, repaired without a release of this site. If it will be down
for long, turn the channel off ([`docs/contact-channels.md`](../docs/contact-channels.md)).

### Contact cannot send

**What fails:** the Worker is down or misconfigured, Turnstile is blocked, the rate limit is reached, or
the mail service refuses.

**Detected by:** the page, which says so where it can tell which. In the release, by the deploy's check
that both hosts are ready. **Afterwards, by nobody**: nothing watches the form between releases, so a mail
service that starts refusing is noticed when a visitor says so some other way.

**Response:** Send stays off, or the form comes back with everything still in it. Nothing is retried and
nothing is queued.

### A message is accepted and never arrives, or arrives twice

**What fails:** the mail service took the message and it was filtered or lost after that; or the reply was
lost on its way back and the visitor pressed Send again.

**Detected by:** neither is detected. The page says *sent* when the service accepts, which is the last
thing it can know.

**Response:** accepted as the cost of keeping no copy. A copy would settle both, and would make this site
a holder of other people's messages. The live test in `S37.8` shows that the path works once, not that it
always will.

### The Worker is released and the site is not

**What fails:** the Worker's step succeeds and a later one does not, so a new Worker stands in front of
the previous site.

**Detected by:** the deploy job, which goes red.

**Response:** safe under `W9`. Run the job again; the Worker's step can be repeated. If the Worker's own
step fails, the site's redeploy never starts and the previous site stays, though its Worker may already be
the new one.

### JobHunter cannot be reached, or does not answer properly

**What fails:** JobHunter is down, slow, refuses the handler's credential, or something in between answers
in its place, such as a proxy's error page.

**Detected by:** the handler, which serves only a complete answer it recognises as JobHunter's allow. The
owner learns of it from JobHunter's own monitoring or from a reader: the handler gives no reason and its
readiness address says nothing about JobHunter.

**Response:** every private link answers the refusal until JobHunter answers again. No earlier copy is
served, because none exists. The public site and Contact are unaffected.

### The private handler is missing, misconfigured or over its limit

**What fails:** its route is gone, a setting is absent, or Cloudflare will not run it because the account's
request limit is reached.

**Detected by:** the deploy job for the first two, at release. Afterwards, nothing here watches it.

**Response:** with a setting missing it refuses everything. It must also be set to fail closed when
Cloudflare cannot run it. Left to fail open, or with its route gone, the request would go on to the
container, which serves nothing private and answers its ordinary 404. The grant would still have travelled
further than it should, so the origin's logs must leave it out whether or not the route is there (`H11`),
and a test with the route removed shows that they do (`V26`). The way to switch private links off is to
withdraw the handler's credential, not to remove its route.

The route can also be there and not match. It distinguishes upper and lower case, so `/Private/` goes to the
container, and other spellings of the prefix may too. `H11` covers those as well.

### A private link or the handler's credential leaks

**What fails:** someone else has a link, or can speak to JobHunter as the handler.

**Detected by:** not by this site, which keeps no record of who asked for what.

**Response:** a leaked link is revoked in JobHunter and the next request is refused. A leaked credential
does not open any package by itself, since a valid grant is still needed; it is replaced in JobHunter and
in the handler, and private links are refused between the two changes unless JobHunter accepts both.

### The package cannot accept a caller-supplied body

*Since 2026-12-23 the package builds only the test fixture, so this concerns no published page.*

**What fails:** the composed content has nowhere to go. The emitted document is the fixed shell, the
manifesto is absent from the served HTML, and the document loads a module script.

**Detected by:** this is a static fact about the pinned version, not a runtime condition. It was true
at `0.2.0` and is **false from `0.3.0` onwards**, which delivers all three capabilities — verified against the
published package source rather than its documentation ([`20-contract.md`](20-contract.md) § `U1`).

**Response:** while it held, this design **stated the requirement and stopped**, exactly as
`SubZeroDev.Platform`'s L2 did — the capabilities were a package slice in
`SubZeroDev.Platform.UI.LandingPage`, not something improvised here. Duplicating the manifesto into
`<noscript>` is rejected in *Alternatives considered*, and so is abandoning the package. The failure
mode is retained rather than deleted because a pin can move and the same fact has to stay checkable: a
version not providing them re-blocks everything that emits or serves a document. Nothing is blocked by
the package today, and nothing is blocked by Presentation's token set either — `U2` was answered and
written on 2026-08-06. What is still unwritten is owner-supplied copy — each route's title and
description, and whether a social image asset exists (`U6`) — and `U9`'s Verification surface, which
blocks nothing that emits a document.

**State left behind:** none. Nothing is built and nothing is published.

### The emitted document is not self-contained

*Since 2026-12-23 each page links one script, the app's own (`N4`), and `V21` says what a page may
request. The rest of this entry stands for everything else a bundler might add.*

**What fails:** the package or Vite injects something the design forbids — a module script, a
preload hint, a linked stylesheet, a rewritten asset URL. This is the failure mode that must not be
assumed away: the package hands the generated HTML to a bundler, and what a bundler adds to a
document is its business, not this design's.

**Detected by:** an assertion over the built output that no stylesheet link, no external asset
reference and no script element carrying `src` survives — the inert `application/ld+json` block and
`X10`'s inline enhancement script are the two permitted elements on a content route, the miss document
permits neither, and a third of any kind fails — followed by a browser network capture that allows the
navigation document and rejects every additional load-triggered request. On the two redirect documents
the capture instead requires exactly one further request, the navigation to that document's own target,
and rejects anything else. **Both are required.** Source
inspection cannot prove runtime behaviour, and a network capture alone does not name what leaked. The
capture is now also what proves the enhancement script fetches nothing, which source inspection of a
script cannot settle.

**Response:** build failure before publication.

**State left behind:** none.

### Markup and stylesheet disagree

**What fails:** Composition emits markup carrying a class Presentation has no rule for, or
Presentation carries a rule nothing uses. This risk is created by this design: splitting the document
into two strings produced by two modules and reassembled by a third means they can drift without a
compiler noticing.

**Detected by:** an assertion that every class referenced in the emitted body has a matching selector
in the emitted stylesheet, and that every selector has a user. A page that silently loses its styling
is otherwise indistinguishable from a page that never had any.

**Response:** build failure. **Not a warning** — an unstyled apex is the failure this whole design
exists to prevent, and a warning in a log nobody reads is how it would ship.

### Artifact's post-build step does not run, or runs on the wrong output

**What fails:** the root `404.html` is missing, or a document carries no build marker or a stale one.
A missing marker makes the deployment read-back unable to prove what is served, which turns the
release gate into an assertion of hope.

**Detected by:** an offline assertion, after Artifact, that root `404.html` exists and that **every**
emitted document carries the exact commit being built. A build whose marker is absent fails; a build
whose marker is any other commit fails.

**Response:** build failure. No publication.

**State left behind:** a partially rewritten output tree. It is never published, and the next build
starts from a clean output directory rather than repairing it.

### The server configuration and the emitted tree disagree

**What fails:** the container answers an unknown path with a 200 carrying the miss page, or with its
own default error page, or with the index document. All three look like a working site. The first two
lie to a crawler; the third is worse, because the apex would appear to exist at every path it does
not have.

**Detected by:** the in-CI image gate requesting a unique unknown path and requiring **both** a 404
status and the miss composition in the body. Neither alone is sufficient — a correct status with the
wrong body is a broken page, and the right body with a 200 is a soft 404.

**Response:** the gate fails and the image is never pushed. No registry state changes.

**State left behind:** a local image in the CI runner, discarded with the runner.

### The two targets serve different bytes

**What fails:** Pages and the image diverge — a transform applied on one path and not the other, a
stale tree copied into the image, a `latest` tag pointing at a different build. The preview then
proves nothing about the release, which is the entire reason the preview exists.

**Detected by:** the image gate comparing what the running container serves for each content route against the
corresponding emitted file, and requiring the marker in the served document to equal the commit the
image is tagged with. Divergence is a mismatch, not a warning.

**Response:** gate failure, no push.

**Why it is checked rather than argued:** both targets are built from one tree by construction, so
this failure "cannot happen". That is precisely the class of assumption that is cheap to assert and
expensive to discover, and the image build is the one step in the pipeline that copies rather than
references.

### The registry push fails

**What fails:** the image is correct and gated, and does not reach the registry — credentials,
quota, an outage.

**Detected by:** the push's own exit status. There is nothing subtle here.

**Response:** the release is reported failed. **No image tag is announced**, on the same rule that
governs the live URL: an artifact is not published until it has been read back.

**State left behind:** possibly a partial upload of layers. A registry addresses layers by digest and
an incomplete manifest is not resolvable by tag, so a partial push does not produce a pullable broken
image. The next attempt re-pushes; nothing is repaired by hand.

### The redeploy does not happen, or the endpoint does not serve the new commit

**What fails:** the image is pushed and the stack does not take it — the trigger never reached the
stack, the stack pulled and the container did not restart, the pull got a cached `latest`, or the
container came up and the endpoint still answers with the previous commit's marker. Every one of these
looks like a successful release from inside CI, because the push succeeded.

**Detected by:** polling the endpoint until the served build marker equals the commit just pushed, and
requesting a unique unknown path for a 404 carrying the miss composition. This is the same pair the
image gate ran, and it is deliberately run twice: the gate proves the artifact is correct and this
proves the delivery took it. A marker that never changes is indistinguishable from a trigger that was
never delivered, and neither is distinguishable from success without this read-back.

**Response:** the release is reported failed and **no live claim is made about the site**. The image
stays pushed and correct — it was gated before publication — so this failure is a delivery failure, not
an artifact failure, and re-running the trigger is the remedy rather than rebuilding.

**State left behind:** unknown until read-back, and the two targets can disagree: Pages may be serving
the new commit while the endpoint serves the previous one. That is a real and reachable state, and it
is why the live claim is bound to the endpoint rather than to the preview.

**Not covered:** whether the stack stays on that commit afterwards. Nothing here observes the delivery
environment after the read-back returns, on the same honest limit that applies to a project's site
dying after deploy.

### A project's site dies after deploy

**What fails:** an outbound link 404s. The page is stale, not wrong — it never claimed the site was
up.

**Detected by:** a link check over every `CheckedLink` — the inventory's resolved homes, `sourceUrl`,
the two redirect targets and the masthead package's preset ecosystem addresses, other than the addresses
`linkCheckExemptions` names. In CI
it runs after the network-free build and gates the release, not artifact construction or the Pages
preview. It proves the
address still answers and no more: a redirect is a pass and is not followed, and the check does not
run on a fork pull request, where the hostnames it would reach are the pull request's to choose. The
first limit is written in [`20-contract.md`](20-contract.md) § *Error semantics*; the second is
workflow configuration and is recorded in [`90-decisions.md`](90-decisions.md). An exempt address is
a third: it is on the page and outside this detector entirely, which is why the set is bounded by
`C19` rather than by judgement at the point of use. **A testimonial's citation `url` is a fourth**, and
unlike an exemption it is not bounded by anything — it is excluded because checking it would settle
what the collection deliberately leaves unsettled, not because it cannot be reached. After deploy
nothing notices, which is the honest limit of the chosen static release boundary. A scheduled check is deliberately left to *Open
questions* rather than assumed.

**User sees:** a working page with one dead link.

### Publication fails

**What fails:** the build succeeds but the artifact is not published, or is published and does not
serve.

**Detected by:** polling until the served document's full build marker equals the expected commit,
then asserting its known content and the unknown-path response. An old CDN response cannot satisfy
the marker comparison.

**Response:** the deploy is reported failed and no live URL is announced.

**State left behind:** unknown until read-back. This design does not assume that a static publisher
promotes a whole artifact atomically; a failed publication may leave the previous artifact, the new
artifact or a partial upload. No live claim is made for the failed commit.

**Known limit, recorded rather than fixed:** the read-back proves *what is served*, not *that this run
put it there*. A workflow re-run on a commit already deployed satisfies the marker comparison on its
first poll, so a publication step that silently did nothing reports success. "An old CDN response
cannot satisfy the marker comparison" is true across commits and false on a re-run of one. Making the
marker identify the deployment rather than the commit would mean a per-run value inside the artifact,
and the two targets would then carry different bytes — which `V11` exists to forbid. The honest
statement is the narrower one, and it is why a re-run is not evidence.

**Out of scope:** the domain, its DNS records, TLS termination, and any reverse proxy or host the
deployment sits behind, per the brief as amended 2026-08-07. This design assumes a publishable target
and asserts nothing about how the address reaches it. The deployment artifact itself — the Compose
file, its redeploy step and the endpoint that redeploy is verified against — is in scope; see *Open
questions* 7 and 8.

### Malformed or empty content

**What fails:** an empty inventory; a project with no `id`, invalid `year` or duplicate `id`; a
`Home.Within` with a missing or non-`Own` parent or an origin-replacing path; an `escapedFrom` edge
with a missing target, self-reference or cycle. An empty quote or author, or a malformed citation, in
the testimonial collection.

**Detected by:** Content-level assertions that run before anything renders, reporting **every** fault
in one pass rather than the first.

**Response:** **build failure — never a silently empty section and never a default stage.** An
inventory that reduces to nothing is a fault in the inventory, not a page with no projects on it. A
degraded page is worse than no page, because it looks deliberate.

**An empty *stage group* is a different thing and is not a fault.** The derivation carries one group
per `Stage` including empty ones, so counts and ordering stay total; the composition renders only the
groups with members. A lifecycle stage nothing has reached yet is a true fact about the work, not a
malformed inventory, and it appears as an absence rather than as a heading with nothing beneath it.
This rule was unwritten until 2026-08-07 — the sentence above was about an empty inventory and had been
read as covering both.

### The masthead package is unavailable, drifts, or emits something this site forbids

**What fails:** a pinned version disappears from the registry; a release changes the markup, the
preset's ecosystem list or its theme in a way this site did not expect — including dropping or
duplicating the entry for this site; or a release emits something the brief forbids here — a linked
font, an image, a script, motion under `reduce`, a colour that fails contrast.

**Detected by:** the exact pin and the lockfile, for the first two. A clean install resolving anything
else fails, and a new version arrives only through a pull request that bumps the pin. For the third,
the gates every document already passes: `V2` and `V13` for anything fetched or executed, `X4` for
classes and selectors that disagree, `P2`–`P4` for legibility, motion and keyboard order, and `V4` for
an ecosystem address that does not answer. `X12` for a preset list in which this site's origin is
not exactly one entry's. The package's own guarantees do not extend to `extraCss` or slot content,
and that gap does not reach this site because it passes neither (`X12`).

**Response:** the build or the gate fails and the pin is not bumped. The fix is a package release, not
a local patch, because a local patch is the fourth copy this package exists to remove.

**Known limit, narrowed 2026-12-21:** a package release that fails contrast, motion or keyboard
order over the masthead now fails the build job, through the package's own rendered-page audit run
over the built apex (`S25`). `P2`–`P4` over the page body, and `P2`'s hue clause anywhere, still have
no Verification surface (`20-contract.md` § `U9`).

### The live pitch deck is unreachable, invalid or unsafe

**What fails:** the `Data` address does not answer, answers slowly, stops partway, redirects, loses its
cross-origin header, sends more than the byte limit, or serves something that is not a valid deck:
malformed, truncated, a newer schema version, an unknown layout, a link to a host that is not on the
list.

**Detected by:** the page's script, on every load. Before that, `Data`'s release gate runs the same
validator on the same bytes and does not publish a document that fails it.

**Response:** the baseline stays. The reader sees the whole deck and one line saying it is the saved
copy. Nothing is partly replaced, because rendering happens only after the whole document has passed.

**Known limit:** nobody is told. The site has no analytics, so a live read that fails for every visitor
looks, to the owner, like a page that has stopped picking up changes.

### A deck change is published and a reader still sees the old one

**What happens:** `Data`'s deployment has finished, and for a while some readers are still served the
previous document, because GitHub's network keeps copies near its readers.

**What the page does about it:** it asks for the current version on every load instead of reusing the
browser's own copy, which removes the browser from the question. It does not add anything to the address
to get around GitHub's copies: that would be a different address on every visit, and still no promise.

**What is promised:** that a later visit shows the change, not that the next one does. Both documents are
approved and valid, so a reader sees one or the other and never a mixture. How long it took is measured
once, in `S31`, and written down as an observation.

### What `Data` serves differs from what was approved or pinned

**What fails:** the deployment is of another commit, or failed, or the address answers with bytes other
than the approved ones. Everything in this repository can be green while that is true, because the build
uses the pinned commit and the tests answer the request themselves.

**Detected by:** the live check, `L1` to `L9` in [`20-contract.md`](20-contract.md) § *The pitch deck*,
run against the real addresses after `Data` publishes and before this site pins the result. It is run by
a person or on request, not on every pull request, because a test that depends on another site's state
fails for reasons that are not in the change under review.

**Response:** the pin does not move, and the page is not handed to anyone, until it passes.

### Something in the deck has to be withdrawn

**What fails:** a statement turns out to be wrong or should not be public, and it is removed in `Data`.

**What that does and does not do:** readers whose live read succeeds stop seeing it as soon as `Data`'s
Pages updates. **The baseline still contains it**, in the page's source, for every crawler and every
reader without scripting, and on screen whenever the live read fails.

**Response:** a withdrawal is two steps: the `Data` change, and a pull request here that moves the pin.
Until the second is released the statement is still published. Git history in both repositories keeps it
regardless, which is why approval comes before the first push and not after.

### The baseline cannot be fetched

**What fails:** the pinned commit's file does not answer, or its converted bytes do not match the pin,
are over the byte limit, or are not a valid deck.

**Detected by:** the fetch step, before the build starts. If the build is started anyway, on a machine
that still has an older baseline, the build refuses it (`A8`): the older file names another commit.

**Response:** nothing is built. The previously published site is untouched.

### A redirect target moves or dies

**What fails:** the Portfolio site moves or drops the page a redirect document points at.

**Detected by:** `V4`, before release, because both targets are in `checkedLinks`. A target that
redirects again is a pass and is not followed, so a page replaced by a redirect is not detected.

**Response:** the release is blocked until the target in Content is corrected.

**Accepted risk, on the owner's ruling of 2026-12-19:** the slices that remove `/cv/` and `/portfolio/`
are not ordered behind the Portfolio site serving the CV from the `Data` repository. Until it does, a
redirect can land on a page that answers but does not yet show the CV, and `V4` stays green, because it
checks that the target answers rather than what it says. See [`90-decisions.md`](90-decisions.md),
2026-12-19.

### A React, router or bundler release changes the site

**What fails:** the pages are now drawn by code this repository does not own, and an update could change
the markup, the script or what happens on a click.

**Detected by:** exact pins and the lockfile, so nothing arrives without a pull request, and then the
browser run over the published tree. One copy of React is enforced in `package.json`, because the
validator package offers to bring an older one.

**Response:** the pin is not moved until the checks pass.

### The package is unavailable or drifts

**What fails:** a version disappears, or a floating range moves under the build.

**Detected by:** an exact pin plus a lockfile; a clean install resolving anything else fails.

**Response:** pinned exactly, per the L2 precedent. This section is about the landing-page package; the
masthead package is pinned on the same rule and has its own section above.

### Partial failure and retry

The local build is all-or-nothing and does not retry deterministic failures. Networked verification
and publication are different: they perform reads and writes that can fail after earlier work has
succeeded. The link checker and deployment poll use bounded retry policies defined in the contract;
exhaustion fails the gate. Publication state remains unknown until exact-marker read-back succeeds,
and no failure path is described as atomic without evidence from the settled publisher.

---

## Concurrency and ordering

Runtime page delivery has no shared application state, so visitors do not interact through this
site. CI workflow runs can still overlap, link checks may be parallel, and multiple commits can
become deployment candidates. Those are concurrency even though the artifact is static.

**Within the build, Artifact mutates the output tree that Verification then reads.** That is the one
read-after-write hazard in the system. It is enforced structurally: the package build, Artifact and
the offline assertions run **sequentially in a single CI job** over one working directory. They are
not separate jobs exchanging an uploaded artifact, because a job boundary is where a stale or partial
tree would become invisible. Nothing else in the repository writes to the output tree, and each build
starts from a clean one.

Link checks are read-only and their result is collected before release publication; the Pages preview
does not wait on them. Each publication target is guarded by a branch-head check taken immediately
before it is moved: a run that is no longer the deployment-branch head stops before publishing,
preventing an older queued run from overwriting a newer commit. Both checks belong to the shared
GitHub Actions library's reusable workflows that CI calls — its Pages workflow for the preview, its
container workflow for the release.

**Two publication targets, one rule, two orderings.** The failure neither may permit is the same: an
older run overwriting a newer commit. There are three mutable locations and not two — Pages has one,
the registry has one mutable tag (`latest`), and the deployed stack is the third, since a redeploy
trigger fired by a stale run pulls whatever `latest` then names. A run that has lost the branch-head
check must move none of them. The commit-tagged image is immutable by construction and could safely
be pushed by any run, but it is not treated as an exception — the release's check stops every push,
not only `latest`'s — because a rule with one carve-out is a rule the next author will find a second
carve-out in. The rule is shared; the ordering is not. Neither target waits on the other, and nothing
orders a preview publish against a release publish: each is ordered only against runs publishing the
same target. Until 2026-10-16 this section put both under one concurrency group; see
[`90-decisions.md`](90-decisions.md), 2026-10-16.

**The preview keeps one critical section.** The Pages workflow's deploy job holds a non-cancelling
concurrency group across the branch-head check, the Pages deployment and the exact-commit read-back,
so two runs cannot deploy in one order and read back in the other.

**The release has no critical section, and its read-back pays for that.** Its check is the container
workflow's, immediately before the push; no group spans the push and the redeploy.
The push is therefore ordered, and the redeploy trigger and endpoint read-back are not: two releases
pushed close together can trigger redeploys in one order and read back in the other. The cost is a
false failure, never a false claim — the read-back polls for this run's exact marker, so a run whose
commit the endpoint has already moved past times out red, and `V8` licenses no claim from it.

The ordering invariant forks after the shared build: content validation → render → package build →
Artifact → offline verification. From there, the **preview branch** performs branch-head check → Pages
deploy → Pages read-back (exact marker, bytes, unknown path), without waiting on a release gate. In
parallel, the **release-preparation branch** runs two independent gates rather than a chain — image
build → in-CI image gate, and the networked link check **alongside it, not behind it** — and joins
them before continuing: branch-head
check → registry push → redeploy trigger → endpoint read-back (exact marker, unknown path) → live
claim. **Only one ordering on this branch is load-bearing**: the image gate precedes the push. Nothing requires the link check to sit on either side of the
image gate, so nothing serialises them; this read as a chain until 2026-08-24, which described a
workflow that has always run them as a fan-in. The preview branch ends at its own read-back. Nothing orders the two publishing
steps against each other, nor either against the other's gates. The workflow enforces
that graph; the prose report merely reflects it.

The image gate is hermetic and deterministic: it needs no person and no network, and a failure there
means the artifact is wrong.

**The private handler's deployment is ordered only against itself** (2026-12-30). Its job holds a
non-cancelling group of its own from the branch-head check to the read-back, so an older run cannot
replace a newer handler or read back the wrong one. It is not in the site's group, because neither release
depends on the other.

**Requests to the handler do not affect one another.** Each asks for itself. A revocation that lands while an
answer is on its way does not stop that answer.

---

## Alternatives considered

### One React app of prerendered pages (2026-12-23)

**Chosen:** each section is a page with an address of its own, prerendered to HTML, and one React app
takes the pages over so that going between them loads no document and keeps the masthead in place. This
repository builds it with Vite. It replaces three choices recorded below, which are kept as the record of
why they were made: one document rather than routes, an inline script rather than a client runtime, and
the landing-page package as the build.

**What changed since those were made.** `/investors/` and `/contact/` are not sections of the manifesto,
so the menu had to lead across documents, and tabs that switch by fragment cannot do that. Once the menu
does, a full load on some entries and an instant switch on others is what a visitor notices.

**Rejected — keep the sections as tabs and load a document for the other two.** That is the mixed menu
above.

**Rejected — a client-only app behind one HTML file.** Direct links would show nothing without scripting,
and the server would have to answer every address with a 200, unknown ones included.

**The cost, stated plainly:** one script of about 330 KB, 100 KB compressed, where there used to be
small inline ones; React, its router and a bundler to keep current; and a build owned here, which this
document had argued against. The content reaches a reader before any of it runs.

### A frame for the chat instead of its script (2026-12-27)

Chatwoot is normally added by its script, which runs in the page with the page's full access, sets a
cookie and puts its own button on every page. The script is only a wrapper around a frame, so this site
makes the frame itself, sandboxed, after the reader asks. The cost is the message format between the two:
it is Chatwoot's internal one, so an upgrade of Chatwoot can change it. The panel then says the chat has
not loaded, the new tab still works, and the upgrade steps in Infra include opening the chat.

### A Worker of this repository's own for the Contact form (2026-12-23)

**Chosen:** a Cloudflare Worker on the site's own origin that checks a message and hands it to
Cloudflare's mail service, with Turnstile and a rate limit in front.

*The reasons that follow are read from what was built, not from a comparison made at the time; the
decision log says the same.*

**Not taken — a hosted form service.** It would hold visitors' messages, which this site does not do
itself, and would put another party's address in the page.

**Not taken — a mail link.** It needs no service at all, and publishes the inbox.

**Not taken — a server inside the container.** The container stays a delivery wrapper that runs nothing
per request, and so stays checkable by comparing bytes.

**The cost, stated plainly:** the one third-party script on the site, a second thing to release in the
right order, and settings that live in Cloudflare where no check here can read them.

### A second Worker for JobHunter's private links (2026-12-30)

**Chosen (proposed; the owner chose a request-time handler here, not its form):** a Cloudflare Worker of its
own on a reserved part of the site's address.

**Rejected — another route on the Contact Worker.** One deployment would hold both the mail service's settings
and the key to private packages, and a mistake in either would take down both.

**Rejected — a proxy rule in the container.** The container would then compute a response, `R4` and the
byte comparison would no longer describe it, and every grant would pass through the origin in ordinary use.

**Rejected — a hostname of its own.** It would keep private pages off the public site's origin, which is a
real gain, and it needs a DNS and certificate change, which the brief keeps out of scope. The owner asked
for links on `subzerodev.com`. The rule against scripts covers the origin instead.

**Rejected — redirecting an allowed request to JobHunter.** It would hand the reader an address that works
without the check, or move the check to a host the owner did not choose for it.

**Rejected — the grant after `#` or in the query.** A fragment never reaches a server, so a script would have
to fetch the page; a query is what logs, analytics and shared links keep most readily.

**Rejected — keeping an answer for a few seconds, or serving the last good copy.** Either would let a revoked
link work, which is the one thing this handler exists to prevent.

**The cost, stated plainly:** a second Worker to release and a credential to look after, private links that
are down whenever JobHunter is, and a grant that is in the address, so it stays in the reader's history and
in whatever Cloudflare itself records about requests. Keeping grants out of the origin's logs also leaves
those logs saying less when something else is wrong.

### Render here and hand the package a body, rather than making the package render

*Superseded 2026-12-23 for the published site by the first entry in this section.*

**Chosen:** this repository renders its composition to HTML; the package accepts that body, omits the
entry script, and keeps Vite, the shell and the head.

**Rejected — require the package to render.** This was the earlier draft's position and it was
adopted before anyone had read the package. Verified: the package has no render path, no React
dependency and no server-render step, so satisfying it means the package must execute consumer entry
modules and turn into a rendering framework. That is a large feature added to a package whose whole
job is bundling, and every consumer would pay for it. The narrower ask — accept a body — is roughly
two optional fields and lands sooner.

**Rejected — abandon the package and own the emission here.** It is the only option that ships
without another repository moving, which is a real advantage and the reason it was seriously
considered. Rejected because it puts a Vite configuration, a bundler and an HTML pipeline into the
repository that has the least reason to own one, and re-creates precisely the duplication the package
was extracted to remove. The cost of that duplication is paid forever; the cost of waiting is paid
once.

**Rejected — client render plus a `<noscript>` line**, the pattern `Platform` ships. Acceptable for a
status page nobody arrives at from a search result; not acceptable for a manifesto that is the
company's only public statement of what it is, addressed to recruiters and clients.

**Rejected — duplicating the manifesto into `<noscript>`.** It works, and it creates a second copy of
every sentence that will drift from the first. `AGENTS.md` *Single ownership* forbids exactly this,
and `agent.md` records that a missed removal in a duplicated set is silent.

### A post-build step owned here, rather than four requirements on the package

**Chosen:** the root `404.html` and the build marker are produced here, after the package build, by
a step that copies one file and rewrites a string.

**Rejected — asking the package for both.** It is the tidier boundary on paper: everything that
touches the artifact stays in one place, and this repository owns nothing after the build. Rejected
because it doubles the package ask for two operations that need no knowledge of the package at all,
and it blocks two trivially-solvable requirements behind another repository's release schedule. The
distinction that makes this safe is that the step compiles and resolves nothing — the moment it needs
to, it has become a build system and belongs back in the package.

**Rejected — treating the marker as head metadata.** The package's metadata set is closed with no
element for it, so this collapses into the previous option.

**Rejected — deriving the served commit from page content instead of a marker.** Two commits can emit
identical copy, and a CDN can serve either. It cannot distinguish them, which is the one thing the
read-back exists to do.

### The stylesheet is a head element, not carried inside the body string

**Chosen:** the stylesheet is supplied separately and emitted as a `<style>` element in the head.

**Rejected — carrying `<style>` inside the prerendered body string.** Tempting, because it reduces
the package ask to a single field and keeps markup and stylesheet travelling together, which is
exactly where the drift risk is. Rejected because `<style>` is metadata content and is **not
conforming** in `<body>` — every browser renders it, and a validator flags it. A design that asserts
its own output shape should not ship output it would have to except from validation.

### Icons as data URIs in the package's existing field, rather than a new embed mechanism

**Chosen:** icons are embedded as data URIs in the icon declaration the package already emits.

**Rejected — asking the package for an icon-embedding mechanism.** It would be a third requirement on
a release this repository is already waiting for, to buy nothing: the field is an `href` string and a
data URI is a URL. The requirement was in the earlier draft's package ask and did not survive reading
the package's source.

### Two publication targets, with Pages permanent rather than transitional

**Chosen:** GitHub Pages is the permanent preview/development publication, deployed every commit with
no human or release gate; the container image is the release. Both serve one tree, and byte identity
between them is asserted by post-publication read-back.

**Rejected — Pages as scaffolding until the container works, then removed.** The cheaper design: one
target, one gate, no identity assertion. Rejected because it discards a per-commit URL that costs
almost nothing — Pages is already enabled on this repository and the package already ships the deploy
workflow — and because a preview you delete is a preview that was never load-bearing. Reviewing a
prose site from a diff is the thing this whole design is trying to avoid.

**Rejected — Pages as the release, container as an extra distribution.** The original single-target
design with a container bolted on. Rejected on the owner's ruling that delivery is the compose stack;
it also leaves the question of which target the live claim actually governs, and
two answers to that is worse than two targets.

**The cost, stated plainly:** a second publication path, and an identity assertion that exists only
because there are two. If the preview is ever allowed to drift from the release, it becomes worse
than having no preview, because it will be trusted.

### The image is gated in CI before publication, and the deployment is read back after

**Chosen:** CI runs the image it built, polls its marker, checks the unknown-path status and body, and
compares served bytes against the emitted tree. Only a passing gate licenses the registry push. **Then
the redeploy is triggered and the endpoint is read back for the same commit** — both gates, in that
order.

**Rejected — gating against the deployed compose instance *instead*.** It proves the actual delivered
thing rather than a CI approximation, which is a real advantage and the reason it was considered.
Rejected because it inverts the ordering that matters: a broken image would already be published and
pullable by the time anything noticed. **That is now the whole of the argument.** This rejection used
to rest on a second reason as well — that it requires a network path from CI into the delivery
environment, coupling the release gate to infrastructure the brief puts out of scope — and that reason
is gone. The brief's 2026-08-07 amendment puts the redeploy step and the endpoint it is verified
against in this repository, so the path is authorized. It is the ordering that keeps this rejected, not
the reachability.

**Adopted 2026-08-07 — both gates**, which this section previously rejected. It is the most rigorous
option and it closes the genuine gap between *the image is correct* and *the site is serving it*. The
stated reason for rejecting it was that the second gate needs the network path the option above was
rejected for; when that premise was amended away, the rejection had nothing left holding it up. The
first gate stays hermetic and unchanged — it still needs no deployed instance and still runs
identically for anyone who builds the image themselves — and the second is what licenses the live
claim.

**Rejected — publishing on a green build with no image gate at all.** The convention, and it means the
first thing to run the image is the compose stack.

### The image is tagged by commit id, in the repository's own registry

**Chosen:** GHCR, tagged with the full commit id, plus a moving `latest`.

**Rejected — semantic version tags.** They read better in a compose file, which is a real benefit for
the person maintaining one. Rejected because this design binds marker and read-back to
the commit id, and a second identity means two answers to "what is deployed" and a mapping between
them that nothing maintains. There is also no release process in this repository to produce a version.

**Rejected — Docker Hub.** Public and familiar, at the cost of credentials outside the repository's
own permission model for no capability GHCR lacks.

**Rejected — tagging only `latest`.** One less thing to think about, and it makes a rollback
impossible to express and the read-back impossible to bind to a commit.

### Lifecycle stage rather than observed liveness

**Chosen:** `stage` as an authored lifecycle position, with liveness handled as a CI check.

**Rejected — a liveness or health field.** It is the funnier option and the verified material is
excellent. It is rejected because a hand-authored liveness claim cannot stay true: the day
`portfolio.subzerodev.com` gains data, the page is lying, and the deployed static artifact cannot
notice. The brief holds that nothing may be funnier than it is true, and a joke with an expiry date
nobody is watching is the exact defect that rule names.

**Rejected — deriving status from the sibling repositories.** It would stay true, and it is a brief
non-goal: it makes the build depend on twelve repositories' internal formats or on the network.

### One document, rather than routes per section

*Superseded 2026-12-23: the sections are pages. See the first entry in this section.*

**Chosen:** `/` and the miss route. From 2026-08-21 to 2026-12-19 `/cv/` and `/portfolio/` stood beside
them as routes; they are now redirect documents, and the paragraph below is retained as the record of
why adding them did not reverse this rejection.

**That addition did not reverse this rejection, and the distinction is the whole of why.** What is
rejected below is splitting **the apex** into `/manifesto`, `/projects` and `/philosophy` — carving one
document into pieces that are each less than the document. A CV and a technology portfolio are not
pieces of a manifesto; they are separate material with separate audiences that until now lived on a
separate subdomain. The chrome objection is answered by what shipped: the persistent link row this
paragraph feared already exists on the apex, has since 2026-08-07, and carrying two more entries on it
is not the multi-route navigation state the visual identity rules out. See
[`90-decisions.md`](90-decisions.md), 2026-08-21.

**Rejected — separate `/manifesto`, `/projects`, `/philosophy` routes.** The apex's genre is the plain
document, and a document is one thing. Splitting it produces a small site, which is what every child
already is, and the apex's whole distinction is that it is not one. It would also add the navigation
chrome a *multi-route* site requires — a persistent bar carrying route state, a current-page
affordance, a path back — which is what the visual identity rules out.

**That last clause was narrowed on 2026-08-07**, because it had been read as forbidding any link row
at all. It was never entitled to that reading: the visual identity ruling
([`90-decisions.md`](90-decisions.md), 2026-08-06, *"`U2` answered"*) enumerates its constraints —
minimal, dark, typography-first, large whitespace, no gradient, no illustration, no webfont, a closed
primitive set — and names no rule about navigation. `00-brief.md` states the opposite obligation: the
apex *"routes to them"*, and a visitor who arrives and *"has no route to the work"* is the problem
this site exists to solve. This document's own *Data model* already anticipates the mechanism, calling
a project `id` *"the anchor fragment"*. **A single row of links on the one document is in scope**; the
chrome this paragraph rejects is the kind that only a multi-route site can have. See
[`90-decisions.md`](90-decisions.md), 2026-08-07.

**Also rejected, and this one shipped for two days — a route per section, folded into shared-view
documents.** Between 2026-08-08 and 2026-08-10 testimonials had their own composition and their own
`/testimonials/` route, and a `foldRoutes` step combined the two completed compositions into one
shared body emitted at both paths, so the common navigation changed the visible content by fragment
and CSS rather than by loading a second document. It was sound and it worked: the apex gained
navigation state with no client runtime and no duplicated composition. It was removed on the owner's
instruction that testimonials stop being a separate page at all — with one route there is nothing left
to fold, and keeping the mechanism would have been dead structure pretending to still do work. What
survives it is the `view` primitive's `:target` switch, which is the same idea applied **within** one
document rather than across two. Reversing this is expensive; the reasoning, the rejected alternatives
and the cost are in [`90-decisions.md`](90-decisions.md), 2026-08-10, and the mechanism itself is
recoverable from git history.

### One inert script element, rather than none at all

**Chosen:** the apex body carries a single `<script type="application/ld+json">` block holding an
`Organization` object, and the self-containment assertion narrows from *no script element* to *no
executable script element*. **Superseded in part on 2026-08-10**, when `X10` admitted a second,
executing but request-free script; the section below records that change and this one is retained as
the record of the narrowing it built on.

**Rejected — the blanket ban, which is what this design shipped until 2026-08-07.** It is simpler,
trivially checkable, and impossible to erode, which is a real argument and the reason it was written
that way. Rejected because it forbade a non-executing element on the ground that it forbids execution:
JSON-LD runs nothing and fetches nothing, so it satisfies the brief's runtime non-goal completely and
was excluded only by the *shape* of the check. On a page whose stated audiences are recruiters and
search results, the cost of that accident is the one machine-readable statement of what this
organisation is.

**Rejected — putting it in the head.** Where it conventionally belongs, and impossible here: the
package owns the `<head>` and its metadata set is closed, the same fact that sent the build marker to
*Artifact*. Asking for a third package capability to place an element the body accepts would be a
release wait for nothing.

**Rejected — permitting the element and emitting nothing.** Keeps the option without spending it, and
produces a permission with no user — which is the shape this design elsewhere calls an inert
declaration and refuses.

### One inline enhancement script, rather than a client runtime or nothing

*Superseded 2026-12-23: there is a client runtime, bundled here and served from this site. The rejection
of one loaded from a CDN with no content in the HTML stands.*

**Chosen:** a single inline, request-free script (`X10`) that upgrades the apex's section switch and
adds project filtering and a detail overlay, over markup the response body already carries in full.
The CSS-only switch stays as the no-script baseline. `V2` and `V3` are unchanged and are what bound it: zero
requests measured in a real browser, and every manifesto sentence and project name present in built
HTML with scripting never executed.

**Rejected — the imported prototype's runtime**, which injects React, ReactDOM and Babel from a CDN
and renders the page from data held in a script block. It breaches two binding `00-brief.md`
non-goals — no third-party script, no load-triggered request — and renders a blank apex for a
crawler, a JS-off visitor, or a blocked CDN, which is the exact condition § *Problem* exists to fix.

**Rejected — precompiling that runtime and inlining it with hydration.** It keeps the zero-request
property and the server-rendered baseline, and was declined on two facts: `LandingPageRoute.hydrate`
is read by nothing at `0.3.0`, so the package cannot hydrate a route — still true at `0.4.1`, where it
is read only as a type check during data validation; and ~140 KB of inlined framework
plus two new dependencies is a large price for DOM manipulation over markup already rendered.

**Rejected — staying CSS-only.** What shipped on 2026-08-08, and still the cheap reversal. Declined
because `:target`/`:has()` cannot express filtering over a searched string or a focus-managed overlay,
which is the whole of what the import adds.

**The cost, stated plainly:** the assertion is now a rule about `type` attributes rather than about
element names, and a rule with one carve-out is a rule the next author looks for a second carve-out in.
`X6` bounds it to exactly one element in the apex composition, and the miss document carries none.
That is the narrowest form that still admits the block.

### A fixed slogan, rather than rotation

**Chosen:** one primary slogan and one footer quote, each a named constant. `Idea.md` already
designates both.

**Rejected — rotating through the fourteen slogans per load.** Very on-brand, and it makes the page
non-deterministic: the built-output assertions cannot name the tagline, and a slogan seen one time in
fourteen is not a brand statement. Randomness is also the only client-side computation the design
would contain, for no gain.

### One shared masthead package, rather than three copies or a runtime include

**Chosen:** a separate, versioned package that returns the masthead as an HTML string and a CSS string,
pinned exactly and consumed at build time. Settled with the owner on 2026-12-19.

**Rejected — three copies kept in step by hand.** That is what existed, and it is how this site, the
Journal and the Portfolio site came to carry three different mastheads.

**Rejected — folding the masthead into the landing-page package.** It would need no new repository,
but the Journal and the Portfolio site are Docusaurus sites and would depend on a package that owns
this site's bundler, only to get a header.

**Rejected — a static HTML fragment with slots.** No code to publish, but each site fills the slots
by string replacement, which nothing type-checks, and the escaping `X5` requires would be each site's
to remember.

**Rejected — a runtime include from a CDN.** One release would update every site at once. It is a
load-triggered request on every document, which the brief forbids, and it would put a page's masthead
outside every gate this site runs.

### A general-purpose package with a SubZeroDev preset, rather than a SubZeroDev-only package

**Chosen:** a core that knows nothing about SubZeroDev, taking content as escaped typed fields and its
look as validated theme tokens, plus a SubZeroDev preset in the same package carrying the ecosystem
list and the theme values. This site uses the core with the preset and neither injection point. Settled
with the owner on 2026-12-20, amending the 2026-12-19 shape in which the package owned the styles and
the ecosystem row outright.

**Rejected — the 2026-12-19 shape, a package that owns the styles and the row.** Simplest for this
site, but the Journal's light and dark modes and its React reading controls have nowhere to go in it,
so the Journal would either fork the masthead or not adopt it, which is the drift the package exists to
end.

**Rejected — the preset in its own package.** A second repository, a second version and a second pin
on every site, for a list and a handful of values that only make sense beside the core that renders
them.

**Rejected — the footer dropping the GitHub link, or the sibling sites.** The page is this site's
route to the work, and the GitHub account is the one route to every repository; dropping the sites
from the footer saves a few lines and changes the page's shape for no gain. **Rejected — asking the
package for a standalone row renderer**: its brief keeps it to the masthead, and the footer row would
still need the GitHub link the preset does not carry.

**Rejected — `composeApex` failing the build on an invalid masthead input, or Adapter validating it at
load time.** Either surfaces the fault only once a build starts. A test in the stage every build needs
names the same errors on the pull request instead.

**Rejected — this site using `extraCss` or the raw-HTML slots.** It needs neither, and either would put
bytes on this page that the package's escaping, no-fetch and prefix guarantees do not cover, so this
site would have to restate those guarantees as its own and gate slot markup it currently has no check
for. If it ever needs one, that is a contract amendment to `X12`, not an implementer's call. The one theme token changed on 2026-12-21 (`spaceInlineInset`) was such an amendment.

**Rejected — a site identifier in the core, as the 2026-12-19 scaffold had.** A union of three
SubZeroDev site names is exactly the knowledge a general-purpose core must not carry. A flag on the
entry lets each consumer say which entry is current from what it already knows — here, its origin.

### The pitch deck is owned by `Data` and read live, over a built-in copy

**Chosen:** content in `Data`, one request per page load, and a baseline from a pinned commit underneath
it. The ownership and the live read are the owner's decision of 2026-12-21; the baseline is how the page
keeps working without scripting, which every other page here does.

**Rejected — the deck in this repository.** Simplest, and the owner declined it by name.

**Rejected — built from `Data`, with no live read.** No exception to the no-request rule is needed, and
every wording change then needs a pull request and a release here. The owner asked for content that
updates on its own.

**Rejected — live only, with no baseline.** Less to build: no pin and no fetch step. The page would be
empty to a crawler, to a reader without scripting and whenever GitHub Pages is unreachable, which for a
link handed to someone deciding whether to reply is the worst time to be empty.

**Rejected — committing the fetched JSON here.** It removes the fetch step and creates a second copy of
the deck in this repository, which is what the owner ruled out.

**Rejected — trusting the fetch step and not checking again in the build.** The fetch is a separate
command, and the file it writes outlives the pin it was written for. The first version of this design had
that gap.

**Rejected — deleting the baseline when a fetch starts.** It closes the same gap in one of the ways it
opens and not the others: a pin edited with no fetch run at all still builds the old text.

**Rejected — a server-side or edge include.** Pages cannot do it, and the two targets must serve the
same bytes.

**The costs, stated plainly.** Each visit to `/investors/` tells GitHub that some address opened it; the
request carries no credentials and no referrer, but an IP address is visible to whoever serves the
file. The page's head — title, description, link previews — comes from the baseline and changes only
when the pin moves. A crawler can index older wording than a visitor reads.

### One finite set of layouts, rather than a layout language in the document

**Chosen:** a closed list of layouts, with one stylesheet block carrying all of them, so a live document
may use any layout whether or not the baseline did.

**Rejected — emitting only the layouts the baseline uses**, as the other primitives do. A `Data` update
that used a different one would arrive unstyled.

**Rejected — styling hints in the document.** It is the start of the general slide format the owner
deferred, and it would let a content change break the page's legibility.

### Redirect documents, rather than keeping the routes or redirecting on the server

**Chosen:** two static documents at `/cv/` and `/portfolio/`, written by Artifact, each an instant
`meta` refresh plus a plain link, with identical bytes on both targets. Settled with the owner on
2026-12-19.

**Rejected — keeping the routes and reading the canonical CV at build time.** A build-time read of
another repository's tree is a brief non-goal, and the site would still restate another site.

**Rejected — removing the paths with nothing in their place.** Every inbound link to them breaks.

**Rejected — a "moved" page with a link and no refresh.** It needs no brief change, but it is a dead
end that asks the visitor to click.

**Rejected — a server `301`.** The container could send one and Pages cannot, so the two targets would
answer the same path differently, and `V11` exists to stop exactly that.

---

## Open questions

These need information I do not have. I have not assumed answers to any of them.

**Numbers are stable and are never reused.** `20-contract.md` and `30-slices.md` cite these by number,
and renumbering would rot those citations silently. An answered question keeps its number and says so.

1. ~~**Can the package emit this consumer's required artifact shape?**~~ **Answered 2026-08-05: no,
   and there is no path to it in the current design.** Verified against the package source rather
   than its documentation. The question is superseded — this design no longer asks the package to
   render. What it now asks for is in *Module boundaries*, and what happens if it is unavailable is
   in *Failure modes*. Retained so the citations to it resolve.
2. ~~**Which package version?**~~ **Answered 2026-08-06: `0.3.0`, pinned exactly; moved to `0.4.1` on
   2026-08-11 with the JSON-content migration, again pinned exactly.** `0.3.0` was the first
   release that accepts a caller-supplied body and omits the entry script, verified as published
   rather than assumed — [`20-contract.md`](20-contract.md) § `U4`. The separate version drift this
   question also recorded — `SubZeroDev.Platform` pinning `0.2.0` while the package's own
   `30-slices.md` names `0.1.0` as the published handoff — is unaffected by this answer and is tracked
   as issue #4; neither repository is this one. Retained so the citations to it resolve.
3. ~~**What is Ogre's Kitchen?**~~ **Answered 2026-08-05: the owner supplied the copy, and S2
   committed it.** It carries `stage: "Curiosity"`, a `line` and a `question`, and `home` is `none` —
   it has no repository and no subdomain, which is the entry's whole content. Retained so the
   citations to it resolve.
4. **Which repositories are public?** If the page links to source, a link to a private repository is
   a 404 for every visitor but you. I have not checked visibility.
5. ~~**Does *Effortless Action* go on the page, and in which draft?**~~ **Answered 2026-08-07: it is
   the apex's first section, and in none of the three drafts.** `Idea.md` lines 540–604 hold three
   competing versions inside an unresolved conversation, and the answer did not come from choosing
   between them: on the owner's ruling the manifesto prose is owner-supplied final copy that
   supersedes the transcript outright, so no line citation is made for it and `00-brief.md` §
   *Source material* item 3 stays true as written — none of the three was chosen. The other half is
   settled by the brief itself, whose *Definition of done* now names Effortless Action as one of the
   four sections of the single apex document. See [`90-decisions.md`](90-decisions.md), 2026-08-07 —
   "The manifesto supersedes the Idea.md draft". Retained so the citations to it resolve.
6. **Should a scheduled link check run?** It is the only way a dead outbound link is noticed after
   deploy. It costs a workflow and it is the sole thing that would make this repository observe the
   others — adjacent to a brief non-goal, though not obviously inside it.
7. **Where does the compose stack terminate TLS?** **Not an open question — foreclosed.** It is not
   waiting on information; `00-brief.md`'s non-goal excludes it by name, and the brief's amendment of
   2026-08-07 kept it excluded while admitting the artifact around it: *"an agent may not decide what
   terminates TLS in front of this site, or configure the thing that does."* A first answer named
   Nginx Proxy Manager and was walked back for exactly that reason. Retained under its stable number,
   restated so the next session reads it as closed rather than as an invitation. See
   `design/90-decisions.md`, 2026-08-07 — "The Q7 answer below is walked back: TLS termination stays
   undecided".

   The second half this question used to carry — *does anything in the stack need to be true for the
   container to be correct?* — **is answered, and by this design rather than by the stack: no.** The
   image gate in *Control flow* is hermetic. It runs the image it built, polls its marker, checks the
   unknown-path status and body, and compares served bytes against the emitted tree, needing no
   deployed instance and no network path into the delivery environment. Correctness of the container
   is therefore established without reference to whatever fronts it.

   **That is not the same as the live claim, and the distinction sharpened on 2026-08-07.** Since the
   brief's amendment put the redeploy step and its verification endpoint in scope, the claim that *the
   site is serving this commit* does depend on reaching the delivery environment — see *Control flow*
   2 and the redeploy failure mode. The container being correct needs nothing from the stack; the
   deployment being real needs the endpoint to answer. Q7 is untouched by that: an endpoint read-back
   asserts what is served, and decides nothing about what terminates TLS in front of it.
8. ~~**Does the compose file live in this repository?**~~ **Answered 2026-08-07: yes, and it is the
   deployment, not documentation of one.** Follows `SubZeroDev.Blog`'s split, of which only the
   deployment half is written here: the repository-root Compose file pulls the published GHCR image and
   is imported as the Portainer stack, and a separate local-build Compose file — the other half of that
   split there — does not exist in this repository and is not required by anything. See
   `design/90-decisions.md`, 2026-08-07 — "The deployment Compose file and Portainer GitOps redeploy
   are in scope for this repository", which records the local-build form as not yet written.

   **Its footing changed the same day, and that is the part worth reading.** As first written this
   answer stood against a non-goal that put *hosting configuration* out of scope and said no agent
   touches it — the same clause that walked Q7 back, and one this answer wrote past rather than
   changed. The brief was amended instead, on the owner's ruling: the boundary now falls at the
   artifact, so the Compose file, the redeploy step and the endpoint it is verified against are in
   scope, while the network in front of them is not. Q8 now rests on the brief rather than in tension
   with it. See `design/90-decisions.md`, 2026-08-07 — "The brief's hosting non-goal is amended to
   draw its boundary at the deployment artifact".

   **Two things this answer left unstated were settled on 2026-08-07**, both raised by a red-team pass
   that found the file unwritable as specified. The stack **attaches to one already-existing network by
   name** and declares nothing else about it — the brief was amended to admit that, because a service
   publishing no port and joining no network is not a deployment, and the wording as it stood admitted
   neither (superseded 2026-12-12: the stack now declares its own `edge` network; see the decision of
   that date). And the file **pulls `latest` with `pull_policy: always`** rather than a commit tag, so what
   is deployed is established by the endpoint read-back and never by reading the file. See
   `design/90-decisions.md`, 2026-08-07 — "The deployment artifact's network attachment and image
   reference are settled".
9. ~~**Where does `portfolio.subzerodev.com` serve the CV?**~~ **Answered 2026-12-19: it does not
   matter here.** Both redirects point at the Portfolio site's root, on the owner's ruling, so this
   repository needs no path inside that site. Retained so the citations to it resolve.

Further unresolved items were raised downstream and are owned by
[`20-contract.md`](20-contract.md) rather than restated here: whether a social image asset exists
(`U6`), the Verification surface that would check `P2`–`P4` over the page body (`U9`, narrowed by
`S25` to everything outside the masthead), the masthead package's surface
before it is published (`U12`), what `/contact/` shows a visitor without scripting (`U15`), and, answered
2026-12-19, the `/cv/` redirect target (`U13`). Raised there and answered on
2026-08-06: Presentation's token set (`U2`), where the attestation record lives (`U3`), and which
server serves the container tree (`U7`).
