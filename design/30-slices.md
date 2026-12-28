# Slices — SubZeroDev.com

Derived from [`10-design.md`](10-design.md) and [`20-contract.md`](20-contract.md). Where this
document and the contract disagree, one of them is a defect; say which rather than reconciling.

## How this document is kept

Two sections carry slices, and the difference between them is what a reader may assume.

**[`## Outstanding`](#outstanding) is specification.** A slice there has not shipped. Its `Acceptance:`
criteria are live claims, an implementing agent works against them, and `/track` syncs only these.

**[`## Landed`](#landed) is record.** A slice there shipped, and its criteria state what was accepted
**at merge** — not what is true today. Later work has withdrawn parts of several of them; the index
below names every such supersession, so a reader meets the correction before the criterion.
**Nothing under `## Landed` is re-derived, re-run, or reported as drift.**

**The criteria bodies are kept rather than retired, and that is a departure from the kit's default.**
That default is that a landed slice's body goes once its issue closes
([`.claude/commands/track.md`](../.claude/commands/track.md)). Here the bodies stay, because **211
citations across 63 files** name an individual criterion id as the reason that file exists —
`tests/verification/style-agreement.test.ts` cites `S4.11` and `S4.12`, `src/presentation/types.ts`
cites `S4.14`, `.github/workflows/ci.yml` cites `S10.5` through `S10.10`, and every `vitest.*.config.ts`
names the criterion its shard runs. Retiring the bodies would turn all 211 into references to ids this
document no longer contains, which [`agent.md`](../agent.md) § *Drift* records as the failure that is
invisible. Landed sections are demoted to `###` instead, so what a tracker parses as the slice set is
the index table and the `## Outstanding` entries alone.

**Ids are never reused and never renumbered.** Removing `S3.2` leaves a gap; the next criterion is
`S3.4`. A criterion later work has falsified — `S11.15` is the one that has — **keeps its id and its
wording**, and the supersession is recorded against it rather than by editing it. Renumbering silently
rewrites what an existing citation refers to, which is the one failure this scheme exists to prevent.

**A re-run appends.** New slices go under `## Outstanding` at the next free number. `## Landed` is not
rewritten and no retired id is reused, even for a slice that never got an issue.

Two rules bind a new slice, and they are why the landed set is shaped as it is:

- **Slices are vertical.** Each goes from entry point to persistence and leaves the system runnable. A
  slice that only adds a layer cannot be run, so it cannot be verified, so it accumulates undetected
  error. A static site with no runtime has two observable ends — a served document and a CI outcome —
  and both count as an end.
- **The riskiest assumption is exercised earliest.** `S6` carried this set's largest bet — that a
  bundler hands back a self-contained document — and `S4` and `S5` were the shortest path to running
  that bet rather than arguing it. `S6` could not move earlier: the package cannot be handed a body
  until there is a body, and `A4` requires both routes declared at once.

**Issues were enabled on this repository on 2026-08-21** ([`90-decisions.md`](90-decisions.md) § *Open*).
Each slice under [`## Outstanding`](#outstanding) has a tracker item, and `/track` syncs them.

---

## Landed

Nineteen slices have landed. Each row names the pull request that merged it and what has changed
underneath it since; an em dash means the slice's criteria still describe the tree.

| Id | Name | Merged | Superseded since |
|---|---|---|---|
| **S1** | Repository scaffold and the content gate | [#7](https://github.com/The-Running-Dev/SubZeroDev.com/pull/7) | `ContentErrorCode` has grown from the thirteen `S1.3` counts against to twenty-eight — five testimonial codes with `S11`, `TestimonialUrlInvalid` with the 2026-08-20 citation ruling, and five CV plus four portfolio codes with `S15` |
| **S2** | The project inventory | [#8](https://github.com/The-Running-Dev/SubZeroDev.com/pull/8) | The `projects` export this slice's `Touches` names is **gone**: the records moved to `site/projects.json`, reachable only through `projectsDocumentValidator` (2026-08-11, [#83](https://github.com/The-Running-Dev/SubZeroDev.com/pull/83)). `S2.8`'s import check is now over the two document validators, which is `C14` as rewritten 2026-08-20 |
| **S3** | Outbound link verification | [#10](https://github.com/The-Running-Dev/SubZeroDev.com/pull/10) | `checkLinks` took `readonly ResolvedHome[]` until 2026-08-21 ([`S14`](#s14--the-link-gate-stops-caring-what-a-link-belongs-to)) and now takes `readonly CheckedLink[]`; `LinkCheckResult.target` is a `CheckedLink`. `S3.2`–`S3.6`'s fixtures are asserted against that shape, and a failing target's diagnostic is named by `label` rather than `projectId`. `S3.1`, which exercises `resolvedHomes` alone, is unaffected |
| **S4** | The visual language and the miss page | [#27](https://github.com/The-Running-Dev/SubZeroDev.com/pull/27) | `PrimitiveName` is closed at **thirteen**, not the six `S4.3` counts: `row` and `bar` (2026-08-07), `grid` and `card` (2026-08-08, `S11.3`), `view` (2026-08-10), `link-current` (2026-08-13) and `visually-hidden` (2026-12-21, `S26`). `S4.9`'s single `--font-mono` user is unchanged and is still `meta` |
| **S5** | The apex composition | [#28](https://github.com/The-Running-Dev/SubZeroDev.com/pull/28) | `composeApex` takes `(inventory, testimonials, origin)` since 2026-08-10; `S5.5`–`S5.10` name the two-parameter form. The apex carries four sections rather than the three this slice composed |
| **S6** | The emitted document | [#30](https://github.com/The-Running-Dev/SubZeroDev.com/pull/30) | The pin `S6.1` names is **`0.4.1`**, not `0.3.0` (2026-08-11), and the default export is a `LandingPageDataConfig` built by `defineLandingPageData`, so `A5`'s refusal is the package loader's rather than Adapter's. `S6.7`'s `projects` import is now the two document validators. `S6.3`'s two-route count went to three under `S11` and is two again. **Its route copy is still placeholder text and now stays that way**: [`S13`](#s13--the-apexs-real-title-and-description) was withdrawn on 2026-08-21 and nothing replaces it |
| **S7** | The publishable tree | [#31](https://github.com/The-Running-Dev/SubZeroDev.com/pull/31) | — |
| **S8** | The browser request capture | [#32](https://github.com/The-Running-Dev/SubZeroDev.com/pull/32) | `S8.5` names issue #17; the issue it actually closed is [#16](https://github.com/The-Running-Dev/SubZeroDev.com/issues/16), recorded 2026-08-06. The finding it reports — no automatic `/favicon.ico` request — is unaffected |
| **S9** | The container image and its in-CI gate | [#34](https://github.com/The-Running-Dev/SubZeroDev.com/pull/34) | — |
| **S10** | Publication | [#35](https://github.com/The-Running-Dev/SubZeroDev.com/pull/35), [#45](https://github.com/The-Running-Dev/SubZeroDev.com/pull/45) | — |
| **S11** | The testimonials route | [#66](https://github.com/The-Running-Dev/SubZeroDev.com/pull/66), [#73](https://github.com/The-Running-Dev/SubZeroDev.com/pull/73) | **The route is withdrawn** (2026-08-10, [#77](https://github.com/The-Running-Dev/SubZeroDev.com/pull/77)). `composeTestimonials` is now `renderTestimonials`, composing one section of the apex; `testimonialsPath` and the third route are deleted. `S11.11`'s three route entries are two, and **`S11.15` asserts the opposite of the tree** — `tests/types/route-path.type-check.ts` pins `RoutePath` to two members. `S11.3`'s ten primitives are thirteen. Its `Touches` line counts three new error codes where `S11.1` names five. What survives untouched: the collection, `validateTestimonials`, `testimonialTotal`, `grid`, `card`, the escaping and the content-agnosticism suite |
| **S12** | The inline enhancement script | [#76](https://github.com/The-Running-Dev/SubZeroDev.com/pull/76) | **The fold went with the route** (2026-08-10, [#77](https://github.com/The-Running-Dev/SubZeroDev.com/pull/77)): `foldRoutes` is deleted and `enhancementScript()` is emitted into one apex body, not two folded ones, so `S12.3`'s three emitted documents are two. The view switch `S12.6` names was removed with it and then **restored** as the `view` primitive's `:target` rules ([#79](https://github.com/The-Running-Dev/SubZeroDev.com/pull/79), adjudicated 2026-08-20), guarded by `tests/build/section-layout.test.ts` rather than by `:has()`. The search box, stage chips, detail overlay, manifesto layout and every criterion from `S12.7` to `S12.10` survive as written |
| **S14** | The link gate stops caring what a link belongs to | [#90](https://github.com/The-Running-Dev/SubZeroDev.com/pull/90) | `checkedLinks` took `inventory` alone as this slice shipped it and takes `(inventory, cv)` since `S15` ([`S15.14`](#s15--the-cv-and-portfolio-content-documents)), so `S14.3` through `S14.6` name the one-parameter form. **`S14.6`'s shard does not pass the derivation unmodified**: `S15` added a `.filter()` removing `https://derivco.com`, accepted in session and recorded nowhere, so `C17` is breached in the tree until [`S19`](#s19--the-link-gates-exemptions-become-a-reviewed-list) lands. `S14.7`'s single-caller clause and `S14.8`'s index edit are unaffected |
| **S15** | The CV and portfolio content documents | [#92](https://github.com/The-Running-Dev/SubZeroDev.com/pull/92) | `S15.9`'s brand holds and the shape behind it does not: a `/cr` pass inside this slice ([`e0f7c8d`](https://github.com/The-Running-Dev/SubZeroDev.com/commit/e0f7c8d)) retyped every list on `CvDocument` and `PortfolioDocument` to a plain array, so `CvData` and `PortfolioData` promise nothing about emptiness where [`20-contract.md`](20-contract.md) declares non-empty tuples — [`S20`](#s20--the-cv-and-portfolio-shapes-stop-promising-less-than-they-enforce) restores it. `S15.2` has no assertion of its own — nothing reads the committed `site/sources.public.yml` — and `S15.12` was ruled on 2026-08-21 to cover the substance. `S15.14`'s closing claim is qualified by the `.filter()` `S14`'s row names |
| **S16** | The `/cv/` route | [#115](https://github.com/The-Running-Dev/SubZeroDev.com/pull/115) | The `assertSelfContained` amendment ruled to ride with this slice — the two-parameter `PermittedScripts` form — was never implemented and was **withdrawn on 2026-08-23** ([`90-decisions.md`](90-decisions.md)), so `S16.5` stands as written against the one-parameter form the contract has again. What changed is the claim around it: `V13`'s per-document script counts are now stated as enforced by nothing — the count `S16.5` names is held at composition level, over `bodyHtml`, not over the emitted document |
| **S17** | The `/portfolio/` route | [#116](https://github.com/The-Running-Dev/SubZeroDev.com/pull/116) | `S17.5`'s zero-script count is touched by the same 2026-08-23 withdrawal `S16`'s row names: true of the tree, held at composition level, and no longer described by `V13` as an enforced per-document check |
| **S18** | The masthead's five entries | [#117](https://github.com/The-Running-Dev/SubZeroDev.com/pull/117) | — |
| **S19** | The link gate's exemptions become a reviewed list | [#118](https://github.com/The-Running-Dev/SubZeroDev.com/pull/118) | `C17`, which this slice strengthened, was **narrowed on 2026-08-23**: `X8` renders `Testimonial.url` and `checkedLinks` never gained a testimonial half, so its "every rendered outbound URL" claim was false from the day it was written. On the owner's ruling the citation stays outside `V4` by design and `C17` narrows to the inventory and the CV document — the exemption machinery `S19.1`–`S19.10` assert is untouched, and the slice's "covers exactly what it claims to" now reads with that named exclusion |
| **S20** | The CV and portfolio shapes stop promising less than they enforce | [#119](https://github.com/The-Running-Dev/SubZeroDev.com/pull/119) | — |


The nineteen bodies follow, verbatim as merged. **Read the index above first** — several criteria below
were true when they were accepted and are not true now, and none of them has been edited to hide that.

---

### S1 — Repository scaffold and the content gate

Delivers: The repository becomes a real TypeScript project that typechecks, tests and reports in CI
for the first time, and it gains the one thing everything else depends on — a single validator that
reads a set of project records and either hands back a checked inventory or refuses it, listing every
problem it found rather than stopping at the first. From here on, malformed content stops the build
instead of quietly producing a wrong page.

Touches: Content — `Branded`, `Result`, `ProjectId`, `Year`, `AbsoluteUrl`, `RootRelativePath`,
`CommitId`, `Stage`, `Genre`, `Home`, `Project`, `Inventory`, `BuildContext`, `ContentErrorCode`,
`ContentError`, `stageOrder`, `validateInventory`. Repository scaffold — `package.json`,
`tsconfig.json`, test runner configuration. CI — one workflow running typecheck and tests.

Depends on: none.

Acceptance:
  - S1.1 `stageOrder` has length 6 and equals `["Curiosity", "Prototype", "Architecture", "Infrastructure", "Reusable", "Escaped"]`, and a test asserts every `Stage` member appears in it exactly once.
  - S1.2 `validateInventory([], context)` returns `{ ok: false }` carrying exactly one error, with `code: "EmptyInventory"`, `projectId: null` and `field: null`.
  - S1.3 Each of the twelve remaining `ContentErrorCode` values has a fixture that provokes it and a test asserting the returned error's `code`, `projectId` and `field` equal that code's row in the contract's *Error semantics* table.
  - S1.4 A fixture carrying three distinct faults returns three errors in one `Result`; no test observes only the first failure.
  - S1.5 A valid fixture returns `{ ok: true }`, and a type-level test fails typecheck if a raw `readonly Project[]` is passed where `Inventory` is required — so the brand cannot be dropped without CI noticing.
  - S1.6 A fixture whose `escapedFrom` edges form `a → b → c → a` returns `EscapedFromCycle` with one error per project on the cycle.
  - S1.7 A `within` home with path `/blog/lucifer` against parent origin `https://blog.subzerodev.com` validates; the same home with path `//example.com/x` returns `HomeWithinOriginEscape`; a `within` home whose parent's own `home.kind` is `"within"` returns `HomeWithinParentNotOwn`.
  - S1.8 `year` equal to `BuildContext.utcYear` validates; `utcYear + 1` returns `YearAfterBuild`; `999` and `2026.5` each return `InvalidYear`.
  - S1.9 A CI workflow runs typecheck and the test suite on push and on pull request, is green on this slice's head commit, and is demonstrated red by a temporary commit that breaks one assertion — verified and reverted before merge.
  - S1.10 Content imports no other repository module, asserted by a check over Content's import graph that fails when such an import is added.

Out of scope: The real project inventory — S1 ships fixtures only. Every derivation function
(`projectTotal`, `countByStage`, `ecosystemTree`, `contaminationForest`, `sinceYear`,
`resolvedHomes`). Presentation, Composition and Adapter. Adding
`SubZeroDev.Platform.UI.LandingPage` as a dependency — Content depends on nothing, so this slice does
not touch the version question `U4` leaves open. Anything that emits HTML.

---

### S2 — The project inventory

Delivers: The real list of projects lands in the repository — every product named in `Idea.md`'s
ecosystem, plus the subdomains that actually serve, each carrying the year it began, where it sits in
the lifecycle, where a visitor goes, and which project it escaped out of. This is the record this
repository keeps about repositories it does not own, which makes it the highest-stakes content on the
site; from this slice on it is checked by the validator on every commit rather than by eye.

Touches: Content — the inventory source and its `projects` export. CI — the existing job now validates
the committed inventory, not only fixtures.

Depends on: S1, and on owner-supplied copy. Each project's `line`, `question`, `stage` and `genre` are
brand material the design's *Open questions* 3 and 5 reserve to the owner. An implementing agent that
reaches a project with no supplied `line` or `stage` stops and asks; it does not invent one.

Acceptance:
  - S2.1 `validateInventory(inventory, { commit, utcYear })` over the committed inventory returns `{ ok: true }`, asserted by a test that CI runs on every push.
  - S2.2 Every product named in `Idea.md`'s *Product Ecosystem* block — Game Engine, Platform, Publishing, Automation, Documentation, Lucifer Chronicles, Ogre's Kitchen — appears in the inventory exactly once, asserted by name.
  - S2.3 Every project with a live subdomain carries `home.kind === "own"` with an `https:` URL, and the twelve verified subdomains each appear exactly once across the inventory's `own` homes.
  - S2.4 Lucifer Chronicles carries `home.kind === "within"`, its `parent` names the blog project, and the blog project's own `home.kind` is `"own"`.
  - S2.5 Ogre's Kitchen carries `home.kind === "none"`.
  - S2.6 No `home.url` in the inventory has host `schemas.subzerodev.com`, which does not resolve.
  - S2.7 At least one project's `escapedFrom` names a project that itself carries an `escapedFrom`, so *Cross Contamination* is a chain in the data rather than a single edge.
  - S2.8 The import-graph check S1.10 introduced is extended to `C14` and fails when any module other than the `validateInventory` call site or Verification imports `projects`, demonstrated by a temporary import that turns it red — verified and reverted before merge.

Out of scope: `line`, `question`, `stage` and `genre` values — transcribed from what the owner
supplies, never authored by the implementing agent. Any liveness claim: `stage` is a lifecycle
position and the inventory says nothing about whether a host answers. Every derivation function.
Rendering. Checking that any URL responds — that is S3.

On 2026-12-22, the Data project catalogue superseded the launch inventory for the Echo System.
This changes S2.2–S2.5 and S2.7. The curated inventory uses catalogue names and distinct public
destinations. It includes the recorded project origins that still have both endpoints in the
inventory. Fixtures continue to exercise longer ancestry chains.

---

### S3 — Outbound link verification

Delivers: Every address the release will send a visitor to is checked by CI before the release can be
published, and the check goes red when one of them stops answering. It runs on the network, after the
network-free build, so the build never reaches another site and no content the site shows is derived
from what a check found. The Pages preview is development output and does not wait on this gate.

Touches: Content — `ResolvedHome`, `resolvedHomes`. Verification — `RetryPolicy`, `linkCheckRetry`,
`LinkCheckResult`, `checkLinks`, `VerificationError`, and the `LinkUnreachable` and `LinkNotOk` codes.
CI — a networked job, separate from the network-free build job.

Depends on: S2.

Acceptance:
  - S3.1 `resolvedHomes(inventory)` returns one entry per `own` home and one per `within` home and none for a `none` home; for a `within` home the returned `url` is the parent's origin with the path applied, so Lucifer Chronicles resolves to `https://blog.subzerodev.com` plus its path.
  - S3.2 `linkCheckRetry` equals `{ attempts: 3, backoff: "exponential", initialDelayMs: 1000, maxDelayMs: 8000, attemptTimeoutMs: 10000 }`, asserted field by field.
  - S3.3 Against a local stub answering 200, `checkLinks` returns `{ ok: true }` with one `LinkCheckResult` per target, each carrying `status: 200` and `attempts: 1`.
  - S3.4 Against a local stub answering 301, `checkLinks` returns `{ ok: true }` for that target.
  - S3.5 Against a local stub answering 500, `checkLinks` returns `{ ok: false }` with a `LinkNotOk` error naming that target, and that target's `attempts` is 1 — the code is not retryable.
  - S3.6 Against a local address that refuses connection, `checkLinks` returns `{ ok: false }` with `LinkUnreachable`, and that target's `LinkCheckResult` carries `status: null` and `attempts: 3`.

> **S3.5 and S3.6 name a value the contract does not return — reported by `/reconcile`, not
> re-sliced.** `Result`'s error branch carries errors only, so a failing run yields no
> `LinkCheckResult` and neither criterion's `attempts` is readable through `checkLinks`. Both are met
> against the stub that answered — a request count for S3.5, a connection count for S3.6 — which
> observes the same fact from the other end. [`20-contract.md`](20-contract.md) § *Public signatures*
> now states the loss. Whether the criteria are reworded to match is a slicing decision this note
> does not make.
  - S3.7 The link check runs as a CI job distinct from the typecheck-and-test job, over `resolvedHomes` of the committed inventory; no Content or Composition source imports Verification, asserted by the same import-graph check S1.10 introduced.
  - S3.8 A temporary inventory entry addressing a host known not to resolve turns the networked job red and leaves the build job green — verified and reverted before merge.

Out of scope: The deployment poll (`pollForCommit`), the build marker (`readBuildMarker`), the browser
request capture (`assertNoAdditionalRequests`) — each is
blocked below. A scheduled or post-deploy re-check, which is the design's *Open question* 6 and
undecided. Publishing anything, or stating any live URL.

---

### S4 — The visual language and the miss page

Delivers: The site gets its look — a dark, typographic token set and six layout primitives — and its
first complete page, the one a visitor sees when they ask for something that is not there. Each page
from here on carries only the style rules its own markup actually uses, worked out from the markup
rather than declared alongside it, so a page can neither silently lose its styling nor accumulate
rules for markup it no longer has.

Touches: Presentation — `HexColor`, `DataUri`, `ClassName`, `ColorToken`, `Palette`, `PrimitiveName`,
`Primitive`, `PrimitiveSet`, `StylesheetText`, `BodyHtml`, `palette`, `primitives`, `themeColor`,
`iconDataUri`, `stylesheetFor`. Composition — `ComposedRoute`, `composeMiss`. Verification —
`assertStyleAgreement`, and the `ClassWithoutRule` and `SelectorWithoutUser` codes. CI — the existing
typecheck-and-test job now covers two new modules.

Depends on: S1, and on owner-supplied copy for the miss page. The brief requires it be on-voice and
the non-goals rule out the excuse generator named in `Idea.md`; what it actually says is brand
material. An implementing agent that reaches a sentence the owner has not supplied stops and asks.

Acceptance:
  - S4.1 `palette` has exactly the five `ColorToken` keys, each value matches `/^#[0-9A-F]{6}$/`, and each equals the value the contract's token-block table records for it — asserted key by key.
  - S4.2 `themeColor === palette.bg`, and Presentation's source carries no six-digit hex literal outside the `palette` declaration, so one colour has exactly one spelling.
  - S4.3 `primitives` has exactly the six `PrimitiveName` keys; every `className` matches `/^[a-z][a-z0-9-]*$/`, and no two primitives share one.
  - S4.4 Every selector in every primitive's `rules` contains that primitive's own `className`, asserted by a check demonstrated red by a temporary rule whose selector omits it — verified and reverted before merge.
  - S4.5 `stylesheetFor` on a body carrying no primitive class returns the token block alone: each custom property named in the contract's token-block table declared on `:root` and no others, plus one further `:root` rule applying `--bg` and `--fg`. Its five colour values are emitted from `palette` rather than written a second time, asserted by changing a `palette` value in a fixture and observing the block change with it.
  - S4.6 `stylesheetFor` on a body carrying two primitives' class names returns the token block followed by exactly those two primitives' `rules` in `PrimitiveName` declaration order; a body carrying a class that belongs to no primitive contributes nothing (`P6`).
  - S4.7 No `StylesheetText` returned by any of these functions contains `</style` in any case, asserted over `composeMiss()`'s stylesheet and over a fixture body referencing all six primitives (`P5`).
  - S4.8 The stylesheet for a body referencing all six primitives contains no `@font-face`, no gradient function, no illustration asset and no `url(` naming a scheme other than `data:`, and neither `--font-sans` nor `--font-mono` names a webfont (`P1`).
  - S4.9 Exactly one primitive's `rules` reference `--font-mono`, and no token-block rule does (`P7`).
  - S4.10 `iconDataUri` begins with `data:` and decodes to SVG whose only colour literals are `palette.fg` and `palette.bg`, by interpolation rather than transcription.
  - S4.11 `assertStyleAgreement` returns `{ ok: true }` for `composeMiss()`; a fixture body carrying a class with no rule returns `ClassWithoutRule` naming that class; a fixture stylesheet carrying a class selector with no user returns `SelectorWithoutUser`; a fixture with four unmatched classes returns four errors in one `Result`.
  - S4.12 `assertStyleAgreement` returns `{ ok: true }` for the token block alone against a body carrying no class — the `:root` rules raise no `SelectorWithoutUser`, per the 2026-08-06 narrowing of `X4` to class selectors.
  - S4.13 `composeMiss()` takes no argument, returns byte-identical `bodyHtml` and `stylesheet` on repeated calls, and its `bodyHtml` contains no `<form>`, no `<script>`, no `<iframe>` and no `on*` attribute (`X3`).
  - S4.14 Presentation imports `Branded` from Content and nothing else from this repository, and Composition imports only Content and Presentation — both asserted by the import-graph check S1.10 introduced and demonstrated red by a temporary import, verified and reverted before merge.

Out of scope: `composeApex` and the five Content derivations it consumes — S5. Any check of `P2`, `P3`
or `P4`: those stay Presentation's to maintain, and the Verification surface they would be checked
through does not exist — that is [`U9`](20-contract.md#u9--accessibility-has-no-verification-surface)
and it is under [*Blocked*](#blocked). Writing one here would introduce a signature the contract does
not carry, which this document may not do. The document shell, the head metadata, and anything
emitted to disk — S6.

---

### S5 — The apex composition

Delivers: The page this whole repository exists for — the manifesto, the ecosystem list grouped by
lifecycle stage, the contamination chain that shows which project escaped out of which, and the
footer — becomes real composed HTML. Every number on it is computed from the committed inventory
rather than typed, so the page cannot come to contradict the data it describes.

Touches: Content — `primarySlogan`, `apexFooterQuote`, `projectTotal`, `countByStage`,
`ecosystemTree`, `contaminationForest`, `sinceYear`. Composition — `composeApex`. CI — the existing
typecheck-and-test job.

Depends on: S4, and on owner-supplied copy — the manifesto prose, whether *Effortless Action* appears
and in which draft (`10-design.md` *Open questions* 5), and whether the page links to project source,
which turns on repository visibility (*Open questions* 4). `Idea.md` lines 540–604 are an unresolved
transcript and none of the three drafts in them may be treated as settled copy.

Acceptance:
  - S5.1 `sinceYear(inventory)` equals the minimum `year` in the inventory (`C10`), asserted over the committed inventory and over a fixture whose minimum year is not the first record.
  - S5.2 `projectTotal(inventory)` equals the number of projects in it, and `countByStage(inventory)` returns one entry per `Stage` in `stageOrder` order whose counts sum to `projectTotal` (`C12`).
  - S5.3 `ecosystemTree(inventory)` returns one group per `Stage` in `stageOrder` order including groups with no projects; within a group projects ascend by `id`; every project appears exactly once across all groups (`C11`).
  - S5.4 `contaminationForest(inventory)` roots every project carrying no `escapedFrom`, contains every project exactly once, and over the committed inventory yields at least one node at depth 2 or greater — the chain S2.7 put in the data.
  - S5.5 `composeApex(inventory, origin)` returns a `ComposedRoute` whose `bodyHtml` contains every project `name` in the committed inventory, the text of `primarySlogan`, and the text of `apexFooterQuote`.
  - S5.6 `composeApex` returns byte-identical `bodyHtml` for the same inventory and `origin` on repeated calls, so the built-output assertions in S6 can name what is on the page.
  - S5.7 Composing an inventory with one project removed changes the rendered total, that project's stage count, and the ecosystem grouping — asserted by comparing two compositions, so no figure on the page can be a typed literal (`X1`).
  - S5.8 A fixture project whose `name`, `line` and `question` each contain `<`, `>`, `&`, `"` and `'` composes to a `bodyHtml` in which none of the five reaches text position unescaped (`X5`).
  - S5.9 `assertStyleAgreement` returns `{ ok: true }` for `composeApex(inventory, origin)` over the committed inventory.
  - S5.10 `composeApex`'s `bodyHtml` contains no `<form>`, no `<iframe>` and no `on*` attribute (`X3`), and exactly one `<script type="application/ld+json">` element carrying no `</script` sequence in any case (`X6`).

Out of scope: The head metadata, the route declarations and the package — S6. Adding
`SubZeroDev.Platform.UI.LandingPage` as a dependency: nothing in this slice is emitted, so nothing in
it needs the package. Any accessibility check, for the reason S4 states. Reading `projects` from
Composition — `C14` closes that set and Composition is not in it; `composeApex` takes the `Inventory`
as a parameter and its tests supply it.

---

### S6 — The emitted document

Delivers: For the first time this repository produces actual HTML files. The landing-page package is
added at an exact version, the two routes are declared with their titles, descriptions and social
metadata, and running the build writes one document for the apex and one for the 404 page — each
carrying the whole page in the response body, the stylesheet inline and the icon embedded, and no
linked asset of any kind. The apex document carries exactly one inert `application/ld+json` script
(`X6`); the 404 document carries none. CI fails the build if anything the bundler adds breaks that.

**This is the slice that exercises the design's largest bet.** Every argument downstream assumes a
bundler hands back a self-contained document, and nothing has ever run it.

Touches: Content — `parseCommitId`. Adapter — `RoutePath`, `origin`, `apexPath`, `missPath`, the two
route declarations and the default `config`. Verification — `assertSelfContained`,
`assertContentPresent`, and the `ScriptElementPresent`, `LinkedStylesheetPresent`,
`ExternalAssetReference`, `ManifestoAbsent` and `ProjectNameAbsent` codes. Dependencies —
`subzerodev-platform-ui-landing-page` pinned at `0.3.0` exactly, with the lockfile. CI — a `build`
job.

Depends on: S5, and on owner-supplied copy — each route's `title` and `description` and the Open Graph
title and description — and on [`U6`](20-contract.md#u6--whether-a-social-image-asset-exists), which
decides whether `socialImageUrl`, `openGraph.imageUrl` and the `twitter` block are declared at all.
A slice transcribes these values; it does not invent them.

Acceptance:
  - S6.1 `package.json` names `subzerodev-platform-ui-landing-page` at `0.3.0` with no range prefix, `package-lock.json` resolves exactly that version, and a test asserts both — so a clean install resolving anything else fails.
  - S6.2 `parseCommitId` returns a `CommitId` for a forty-character lowercase hex string and `null` for a 39-character, a 41-character, an uppercase and a non-hex value; a check over the repository finds no second implementation of the forty-hex pattern (`C15`).
  - S6.3 `config.routes` has exactly two entries — the first at `apexPath` carrying `composeApex(inventory, origin)`, the second at `missPath` carrying `composeMiss()` — each taking `body` and `stylesheet` from its own `ComposedRoute` (`A4`).
  - S6.4 Each route's `metadata.canonicalUrl` and `metadata.openGraph.url` equal `origin` concatenated with that route's `path`, `metadata.openGraph.type` is `"website"`, and the origin string appears exactly once in Adapter's source (`A1`).
  - S6.5 `metadata.icons` has exactly one entry whose `href` is Presentation's `iconDataUri`, and `metadata.themeColor` is Presentation's `themeColor` — both imported; no hex literal and no `data:` literal appears anywhere in Adapter's source (`A2`, `A7`).
  - S6.6 Neither route declares `entry`, `hydrate` or `noScript`, and `config` declares no `styles`, no `publicDir` and no `allow` (`A6`).
  - S6.7 Adapter imports exactly Composition, the external package, Content's `projects`, `validateInventory`, `BuildContext` and `parseCommitId`, and Presentation's `themeColor` and `iconDataUri` — asserted by the import-graph check and demonstrated red by a temporary import of a Content derivation, verified and reverted before merge (`A3`).
  - S6.8 Run against a deliberately malformed fixture inventory, the build reports every `ContentError` rather than the first, exits non-zero, and leaves the output directory with no document in it (`A5`).
  - S6.9 Running the build emits a document for the apex and one at `404/index.html`, and `assertSelfContained` returns `{ ok: true }` for both (`V13`).
  - S6.10 `assertSelfContained` returns `ScriptElementPresent` for a document carrying a `<script>`, `LinkedStylesheetPresent` for one carrying a `<link rel="stylesheet">`, and `ExternalAssetReference` for one carrying an `https:` asset URL; a document carrying all three returns three errors in one `Result`.
  - S6.11 `assertContentPresent(apexHtml, manifestoSentences, inventory)` returns `{ ok: true }` for the emitted apex; a manifesto sentence absent from the document returns `ManifestoAbsent`, and an inventory carrying a project whose `name` is absent returns `ProjectNameAbsent` (`V3`).
  - S6.12 The emitted apex document contains its title, description, canonical URL, Open Graph fields and the icon `href` — asserted against the emitted HTML, never against `config`.
  - S6.13 Nothing imports Composition except Adapter, and no repository module under `src` imports Verification — both asserted by the import-graph check (`X2`).
  - S6.14 A `build` CI job runs the package build and every offline assertion above sequentially in one job over one working directory; it is green on this slice's head commit and demonstrated red by a temporary `LandingPageEntryRoute` declaration that emits a script element — verified and reverted before merge.

Out of scope: The build marker, the root `404.html` and the server configuration — all Artifact's, all
S7's. The browser request capture, which is the second half of the self-contained check and needs a
driver decision — S8. Any image, any deploy, any live URL. `metadata.noScript`, which
[`U5`](20-contract.md#u5--noscript-is-withdrawn-pending-an-owner-edit-to-the-brief) withdrew and which
the package would append **inside the body**, putting a false sentence in the page's prose.

---

### S7 — The publishable tree

Delivers: The emitted documents become a tree that can actually be published. Every document gains a
machine-readable stamp of the exact commit it was built from — which is what later lets a deployment
be proved rather than assumed — the 404 document is copied to the root filename hosting conventions
expect, and the container's server configuration is written beside the tree rather than into it, so
the file the server reads is never a file the server serves.

Touches: Artifact — `EmittedDocument`, `ArtifactInput`, `ArtifactReport`, `ArtifactErrorCode`,
`ArtifactError`, `missEmittedEntry`, `missRootEntry`, `healthEntry`, `serverConfigFilename`, `buildMarkerPrefix`
`buildMarkerSuffix`, `buildMarker`, `serverConfig`, `injectBuildMarker`, `finalizeArtifact`.
Verification — `readBuildMarker`, `assertEveryDocumentMarked`, `assertRootMissDocument`, and the
`MarkerAbsent`, `MarkerDuplicate`, `MarkerMismatch` and `RootMissDocumentAbsent` codes. CI — the
`build` job extended.

Depends on: S6.

Acceptance:
  - S7.1 `buildMarker(commit)` equals `buildMarkerPrefix + commit + buildMarkerSuffix` exactly, and both constants equal the literals the contract names.
  - S7.2 `injectBuildMarker(html, commit)` inserts the marker immediately before the first `</head>` and nowhere else; a document with no `</head>` returns `MarkerInsertionPointMissing`; a document already carrying a marker returns `MarkerAlreadyPresent` and gains no second one.
  - S7.3 `finalizeArtifact` validates `input.commit` before anything else: a non-forty-hex value returns `CommitIdMalformed` with `entry: null`, and no file in the tree is modified.
  - S7.4 `finalizeArtifact` over a tree containing no `.html` document returns `OutputTreeMissing` with `entry: null`; over a tree with documents but no `404/index.html` it returns `MissDocumentMissing` with `entry` equal to `missEmittedEntry`.
  - S7.5 `finalizeArtifact` copies `missEmittedEntry` to `missRootEntry` before either is marked, so the two carry the same marker at the moment the copy is asserted byte-identical; after `finalizeArtifact` succeeds, `missEmittedEntry` is absent from the finished tree and `missRootEntry` is its only surviving copy (`R2`).
  - S7.6 `ArtifactReport.markedEntries` names every `.html` document in the finished tree including the root copy, and `readBuildMarker` returns the input commit for each of them (`R1`).
  - S7.7 `serverConfig()` returns text that resolves an unknown path to `missRootEntry` with status 404, names no path the build does not emit, and sets no cookie, no application-chosen cache-control directive, and no tracking or rewrite header (`R4`) — asserted against the returned string with no container, filesystem or network involved.
  - S7.8 `ArtifactReport.serverConfigPath` is outside `outputDir`, and after `finalizeArtifact` no file named `serverConfigFilename` exists anywhere inside the output tree (`R6`).
  - S7.9 `assertEveryDocumentMarked(documents, commit)` returns `{ ok: true }` for the finished tree; a document with no marker returns `MarkerAbsent`, one carrying two returns `MarkerDuplicate`, one carrying a different valid commit returns `MarkerMismatch`, and a tree carrying all three faults returns three errors in one `Result` (`V1`).
  - S7.10 `assertRootMissDocument(documents)` returns `{ ok: true }` for the finished tree and `RootMissDocumentAbsent` for a tree with `missRootEntry` removed.
  - S7.11 `missEmittedEntry` is checked against the emitted tree rather than assumed: a test derives the package's emitted path for Adapter's `missPath` from the build output and asserts it equals `missEmittedEntry` (`R5`).
  - S7.12 Artifact imports exactly `CommitId`, `parseCommitId` and `Result` from Content and nothing else from this repository, asserted by the import-graph check and demonstrated red by a temporary import — verified and reverted before merge.
  - S7.13 The `build` job runs the package build, `finalizeArtifact` and the offline assertions sequentially in one job over one working directory; it is green on this slice's head commit and demonstrated red by a temporary change that skips the marker injection — verified and reverted before merge.
  - S7.14 Every document in the tree, taken before and after `finalizeArtifact`, differs by exactly the marker string and nothing else — asserted by removing `buildMarker(commit)` from each finished document and comparing the result byte for byte against its pre-Artifact form (`R3`).
  - S7.15 `finalizeArtifact` writes `healthEntry` (`__health.json`) into `outputDir` with the body `{"revision":"<commit>"}`, reports it as `ArtifactReport.healthEntry`, and after the run the only files added to the tree beyond the input are `missRootEntry` and `healthEntry`; a malformed commit writes nothing (`R7`).

Out of scope: Any check that a running server behaves as `serverConfig()` describes — this slice
asserts the text, and S9 asserts the behaviour. The browser request capture. The image. Anything
published, and any live URL.

---

### S8 — The browser request capture

Delivers: A real browser loads the built page and CI records every request it makes. The promise this
whole design was written around — that a visitor's browser fetches the document and nothing else —
stops being an argument about source code and becomes an observation, which is the only form of it the
brief accepts.

Touches: Verification — `assertNoAdditionalRequests`, `RequestRecord`, and the `UnexpectedRequest`
code. CI — the `build` job extended with a browser step.

Depends on: S7, **and on a decision-log entry naming the browser driver and whether it loads the
document over `file://` or a local static server.** This document has listed that choice as needing a
decision before implementation since it was first written, and it is still open. It is the first
acceptance criterion below rather than a precondition stated in prose, so the slice cannot proceed
past it by accident.

Acceptance:
  - S8.1 The browser driver and its load mechanism are recorded in `90-decisions.md` before any code is written, naming the rejected alternatives, why each was rejected, and the reversibility. An implementing agent that reaches this with no owner ruling stops and asks.
  - S8.2 Loading the emitted apex document under the chosen driver produces exactly one `RequestRecord` — the navigation document, with `initiatedByTester` true — and no other record (`V2`).
  - S8.3 Loading the emitted miss document under the same driver produces the same single record.
  - S8.4 `assertNoAdditionalRequests(records)` returns `{ ok: true }` for both captures; a capture carrying one additional record returns `UnexpectedRequest` naming that record's `url`; a capture carrying three additional records returns three errors in one `Result`.
  - S8.5 Whether a document with no declared icon triggers an automatic `/favicon.ico` request is verified against the chosen driver and recorded in `90-decisions.md` — closing [issue #17](https://github.com/The-Running-Dev/SubZeroDev.com/issues/17), and settling whether the declared icon is a `V2` requirement or a brand choice.
  - S8.6 A temporary route change that links an external stylesheet turns the capture red with `UnexpectedRequest`, and the source-level `assertSelfContained` from S6 goes red on the same change — both halves of the self-contained check demonstrated, verified and reverted before merge.

Out of scope: `P4`'s keyboard traversal and focus order, which needs the same driver and has no
Verification surface — that is `U9` and it is under *Blocked*, and picking a driver here does not
release it. `P2` and `P3`. Anything published.

---

### S9 — The container image and its in-CI gate

Delivers: The release artifact — a container image serving the built tree — is built, run and
interrogated inside CI before anything could publish it. CI checks that the image serves byte for byte
what the build emitted, that an unknown path answers with a real 404 carrying the 404 page rather than
a 200 that merely looks right, and that the image's tag is the commit it was built from. An image that
fails any of those is never pushed, so no compose stack can pull a broken one.

Touches: Verification — `assertServedBytesMatchEmitted`, `assertUnknownPathResponse`,
`assertImageIdentity`, `ServedResponse`, and the `ServedBytesMismatch`, `UnknownPathStatusWrong`,
`UnknownPathBodyWrong` and `ImageTagCommitMismatch` codes. Packaging — a container definition over
`nginx:alpine` consuming Artifact's finished tree and the emitted server configuration. CI — an
`image-gate` job.

Depends on: S7, **and on a decision-log entry naming the image build and push mechanism**, with the
registry write scoped to the publication job alone. That choice has been listed as needing a decision
before implementation since this document was first written and is still open. S8 is not a
dependency: the gate is hermetic and the capture is a different observation.

Acceptance:
  - S9.1 The image build and push mechanism is recorded in `90-decisions.md` before any code is written, naming the rejected alternatives and stating that no step in this slice writes to a registry. An implementing agent that reaches this with no owner ruling stops and asks.
  - S9.2 The image is built over `nginx:alpine` from Artifact's finished tree and the emitted `serverConfigFilename`, and is tagged with the full forty-character commit id.
  - S9.3 `assertImageIdentity(imageTag, servedMarker, commit)` returns `{ ok: true }` for the built image; a tag that is not the commit returns `ImageTagCommitMismatch`; a served marker that is a different valid commit returns `MarkerMismatch`, and it is not retryable here because the image is already built (`V10`).
  - S9.4 With the image running, `assertServedBytesMatchEmitted(served, emitted)` returns `{ ok: true }` for `/` against the emitted apex document, and returns `ServedBytesMismatch` when a single byte of the emitted document is altered (`V11`).
  - S9.5 With the image running, `assertUnknownPathResponse(response, emittedMissDocument)` returns `{ ok: true }` for a unique unknown path; a 200 carrying the miss document returns `UnknownPathStatusWrong`; a 404 carrying the miss document wrapped in any other markup returns `UnknownPathBodyWrong`, because the body must equal the emitted document rather than contain it (`V12`, container half).
  - S9.6 The served response for an unknown path carries no cookie, no application-chosen cache-control directive and no tracking or rewrite header, asserted over its headers — `R4` observed rather than argued from `serverConfig()`'s text.
  - S9.7 An `image-gate` CI job builds the image, runs it, performs S9.3–S9.6 and pushes nothing; it is green on this slice's head commit and demonstrated red by a temporary server-configuration change that answers an unknown path with 200 — verified and reverted before merge (`V9`).
  - S9.8 No step in this slice authenticates to a registry or writes to one, asserted by the absence of a registry credential from the workflow and by the job's own step list.

Out of scope: Pushing the image anywhere. The Pages preview and release deployment —
S10. Byte identity against the Pages target, which does not exist until S10. Anything about a compose
stack: S9 guarantees the image is correct and stops there; S10 owns the deployment artifact, trigger
and endpoint read-back. *Open question* 7 (TLS termination) stays foreclosed.

---

### S10 — Publication

Delivers: Preview/development publishing and release publishing become two explicit paths. Pages
publishes every main-branch commit after the shared build, with no image gate or link
gate in front of it, then is read back for marker, byte and unknown-path identity.
Separately, the release gates run; the gated image is pushed, the
Compose stack is redeployed, and the endpoint is read back before the site is called live. A preview
claim and a release claim are licensed independently by the read-back of the target each names.

Touches: Verification — `deploymentPollRetry`, `pollForCommit`, `assertDeploymentCandidateCurrent`, `ReadBackResult`, and the `PollExhausted` and
`StaleDeploymentCandidate` codes. CI —
`publish-preview` (the shared Pages workflow), and `image` (the shared container workflow) jobs. Deployment artifact — the Compose file,
redeploy trigger and endpoint read-back. Repository configuration — Pages.

Depends on: S8, S9.

Acceptance:
  - S10.1 `deploymentPollRetry` equals `{ attempts: 60, backoff: "fixed", initialDelayMs: 5000, maxDelayMs: 5000, attemptTimeoutMs: 10000 }`, asserted field by field.
  - S10.2 Against a local stub serving a document carrying the expected marker, `pollForCommit` returns `{ ok: true }` with `polls: 1`; against a stub carrying a different valid commit for two polls and the expected one on the third, `{ ok: true }` with `polls: 3`; against a stub that never carries it, `PollExhausted` after `attempts` polls.
  - S10.3 **Withdrawn 2026-12-27** with `V5`.
  - S10.4 `assertDeploymentCandidateCurrent(commit, branchHead)` returns `{ ok: true }` when the two are equal and `StaleDeploymentCandidate` when they differ (`V6`).
  - S10.5 **Withdrawn 2026-12-27** with `V5`.
  - S10.6 `publish-preview` and the release are separate jobs, and neither waits on the other. `publish-preview` depends only on the shared build, checks the branch head, deploys Pages and reads Pages back, all in one concurrency group that does not cancel in progress; it does not depend on the image gate or `link-check`. The release (`image`) checks the branch head after its gates, immediately before the push, and owns the registry push, redeploy trigger and endpoint read-back (`V6`, `V7`).
  - S10.7 The image gated in S9 is carried into `publish-release` and pushed without being rebuilt, with its digest asserted equal on both sides of the job boundary — the gated image is the pushed image (`V9`).
  - S10.8 After the Pages deploy, `pollForCommit` against the preview apex returns `{ ok: true }` for the exact commit, `assertServedBytesMatchEmitted` succeeds against the emitted apex, and `assertUnknownPathResponse` against a unique unknown path returns `{ ok: true }` (`V8`, `V11` and `V12`, Pages halves). None is a human or release gate in front of Pages publication.
  - S10.9 No preview URL is stated before S10.8 passes; no image tag is stated before the push succeeds and the tag resolves; and no live-site claim is made before the redeployed endpoint serves the exact marker and unknown-path composition (`V8`, `V14`, `V15`).
  - S10.10 A preview or release job whose commit is no longer the deployment-branch head stops before mutating its target and reports a clean stop rather than a failure, demonstrated by the shared library's branch-tip gate in the Pages workflow's deploy job and the container workflow's `Publish` job, each of which skips its target's steps rather than failing; S10.4 specifies the comparison that gate makes.
  - S10.11 The full graph is demonstrated by one workflow run: the shared build completes; `publish-preview` runs without waiting for release gates while image-gate and link-check prepare the release; the two branches complete independently and neither waits on the other, then the branch head is checked, the gated image is pushed, the Compose redeploy is triggered, and exact-marker plus unknown-path endpoint read-back licenses the live claim (`V7`, `V15`).

Out of scope: A scheduled post-deploy link re-check —
*Open question* 6. The domain, its DNS records, TLS termination and any reverse proxy or host the
deployment sits behind, which the brief's non-goals still put out of scope permanently, and which
*Open question* 7 (TLS termination) accordingly stays foreclosed rather than answered.

---

### S11 — The testimonials route

Delivers: A third, content-agnostic testimonial renderer and a `/testimonials/` route carrying
SubZeroDev's own fabricated collection, published, marked and gated on exactly the same footing as the
apex — `finalizeArtifact` walks every `.html` entry (`R1`–`R3`), the image gate reads the whole
emitted tree (`V10`–`V12`), and Pages publishes the whole build, so nothing in `S9` or `S10`'s job
graph changes for a third document. This slice is additive to the publication CI table above, not a
revision of it.

Touches: Content — `Testimonial`, `Testimonials`, `testimonials`, `validateTestimonials`,
`testimonialTotal`, the three new `ContentErrorCode` values. Presentation — `grid`, `card` added to
`PrimitiveName` and `primitives`. Composition — `composeTestimonials`. Adapter — `RoutePath`,
`testimonialsPath`, the third route, the second validation call. CI — the existing typecheck-and-test
job now covers the new modules; `build` emits a third document for the existing offline-assertion and
browser-capture steps to cover.

Depends on: S4 (primitives, `stylesheetFor`), S5 (the `Testimonials`-shaped precedent `composeApex`
set for taking data as a parameter), S6 (the route-declaration and head-metadata pattern), and on
owner-supplied copy — the eighteen testimonials themselves, and the route's title, description and
Open Graph copy. An implementing agent that reaches a testimonial or a metadata string the owner has
not supplied stops and asks, on the same footing S4 and S6 hold copy to.

Acceptance:
  - S11.1 `validateTestimonials` accepts the committed `testimonials` and returns `{ ok: true }`; rejects an empty array with `EmptyTestimonials`; rejects a fixture with an empty (or whitespace-only) `quote` with `TestimonialQuoteEmpty` naming its index; rejects one with an empty `author` with `TestimonialAuthorEmpty` naming its index; rejects a present-but-empty `role` and a present-but-empty `organization` with `TestimonialRoleEmpty` and `TestimonialOrganizationEmpty` naming their indices, while accepting both when absent and when present and non-empty; and reports **all** failures in one `Result` for a fixture carrying two bad records.
  - S11.2 `testimonialTotal(testimonials)` equals the array length, asserted over the committed collection and over a fixture; removing a record changes it (`X1`).
  - S11.3 `primitives` has exactly the ten `PrimitiveName` keys; `grid` and `card`'s `className`s match `/^[a-z][a-z0-9-]*$/` and collide with none of the existing eight; every selector in each new primitive's `rules` contains that primitive's own `className` (`S4.4`'s check, extended).
  - S11.4 Exactly one primitive's `rules` reference `--font-mono` after the two additions — still `meta` (`P7`), asserted by extending `S4.9`'s suite rather than writing a parallel one.
  - S11.5 `composeTestimonials(testimonials)` returns a `ComposedRoute` whose `bodyHtml` contains every `quote` and every `author` in the given `Testimonials`, in input order — asserted by locating each pair's string offsets and checking they ascend together.
  - S11.6 A fixture testimonial carrying `role` but not `organization`, one carrying `organization` but not `role`, and one carrying neither, each compose with the metadata line present, present, and **absent** respectively (`X8`) — no empty line, no empty element.
  - S11.7 `composeTestimonials` returns byte-identical `bodyHtml` and `stylesheet` for the same input on repeated calls, and carries no testimonial content of its own — asserted by a suite that imports only fixture data and never `src/content/testimonials.ts`, plus a check that the module source contains none of the committed authors' names. Site copy of its own it may carry, on the same footing as `composeApex`'s.
  - S11.8 A fixture testimonial whose `quote`, `author`, `role` and `organization` each contain `<`, `>`, `&`, `"` and `'` composes to a `bodyHtml` in which none of the five reaches text position unescaped (`X5`).
  - S11.9 `composeTestimonials`'s `bodyHtml` contains no `<form>`, `<iframe>`, `on*` attribute, or `<script>` element of any kind (`X3`, `X6` restated) and no `avatar`-shaped image or asset reference.
  - S11.10 `assertStyleAgreement` returns `{ ok: true }` for `composeTestimonials(testimonials)` over the committed collection (`X4`).
  - S11.11 `config.routes` has exactly three entries, in order: the apex, the testimonials route, the miss route (`A4`); `testimonialsPath === "/testimonials/"`; the testimonials route's `canonicalUrl` and `openGraph.url` equal `${origin}${testimonialsPath}` (`A1`) and its `themeColor`/`icons[].href` are Presentation's `themeColor`/`iconDataUri` by reference (`A7`).
  - S11.12 Adapter reports every `ContentError` from **either** validator on failure and produces no route when either fails, asserted by a fixture forcing `validateTestimonials` to fail while `validateInventory` succeeds, and the reverse (`A5`).
  - S11.13 The build emits `testimonials/index.html`; it exists, is non-empty, and `assertSelfContained` returns `{ ok: true }` for it (`V13`, extending `S6.9`'s suite).
  - S11.14 Loading `/testimonials/` in a real browser triggers zero requests beyond the navigation document, extending `S8`'s capture to a second route (`V2`).
  - S11.15 `tests/types/route-path.type-check.ts`'s `Equals` assertion pins `RoutePath` to the three-member union; its negative case moves from `"/blog/"` to a fourth arbitrary string, still rejected.

Out of scope: A fourth Content import, a fourth route, or any change to `S9`/`S10`'s job graph — the
existing whole-tree gates already cover a third document with no per-route wiring. `V11`'s
byte-identity read-back, which contract stays scoped to `/` (see `20-contract.md`'s `V11` entry as
restated 2026-08-08). Any accessibility check, for the reason `S4` states. A second consumer of
`composeTestimonials` — nothing in this repository provides one yet; `S11.7`'s content-agnosticism
suite is what keeps the door open for one later.

---

### S12 — The inline enhancement script

Delivers: The folded content routes gain the interactive layer the imported Claude Design prototype
specified — the view switch upgraded from a fragment write to a direct swap, a search box and stage
filter chips over the ecosystem list, and a project detail overlay — carried by one inline,
request-free script (`X10`). Everything it touches is already in the response body, so the page a
crawler and a JS-off visitor receive is byte-for-byte the page that shipped before this slice, and the
CSS-only fold remains the whole of view switching without the script.

Touches: Composition — `enhancementScript`, and `foldRoutes` emitting it into both folded bodies.
Verification — `assertSelfContained`'s script-element check widened to `X10`'s second element, and
`ScriptElementPresent`'s raising conditions with it. CI — the existing `build` job's offline
assertions and browser capture now cover a document that executes something.

Depends on: S11, and on the 2026-08-10 decision-log entry admitting `X10`. **No new dependency**: the
script is hand-written and inlined, and an implementing agent that reaches for a framework, a bundler
or a minifier stops and asks, because *Hard rules* requires a decision-log entry naming the
alternatives before one is added.

Acceptance:
  - S12.1 `enhancementScript()` returns text containing no `</script` sequence in any case, asserted over the returned string and over both folded bodies (`X10`, `P5`'s shape applied to script rather than style).
  - S12.2 The script source interpolates **no** Content value — no project name, `line`, `question`, quote, author or derived figure appears in it, asserted by a check over the module source against the committed inventory and testimonials. It reads the DOM instead, which is what keeps `X5` out of this element entirely rather than needing `X6`'s JSON-escaping exception.
  - S12.3 Each folded content-route body carries exactly two script elements — the JSON-LD block and the enhancement script — neither carrying `src`; the miss document carries none; `assertSelfContained` returns `{ ok: true }` for all three emitted documents and returns `ScriptElementPresent` for a document carrying a third (`V13`, `X10`).
  - S12.4 `assertContentPresent` still returns `{ ok: true }` for the emitted apex **with scripting never executed**, and the emitted `bodyHtml` for both content routes is byte-identical to its pre-S12 form except for the added script element — asserted by removing the element and comparing byte for byte, the same shape `S7.14` uses for the build marker (`V3`).
  - S12.5 Loading `/` and `/testimonials/` in a real browser with the script executing produces exactly one `RequestRecord` each — the navigation document — extending `S8`'s capture rather than replacing it (`V2`, `X10`).
  - S12.6 With scripting disabled, clicking the shared navigation still switches views by `:target`/`:has()` and every project, manifesto sentence and testimonial remains reachable — asserted in the same browser harness with JavaScript turned off, so the baseline is measured rather than argued.
  - S12.7 The search box and stage chips only ever hide or reveal ecosystem entries already in the DOM; a filter matching nothing leaves the empty-result sentence visible and removes no element from the document, asserted by comparing element counts before and after filtering.
  - S12.8 The detail overlay is keyboard-reachable, returns focus to the control that opened it on close, closes on `Escape`, and traps focus while open (`P4`) — asserted in the browser harness.
  - S12.9 Under `prefers-reduced-motion: reduce` the script applies no transform, translation, scale, rotation, position change or scroll behaviour, and any reveal it performs leaves content visible rather than hidden (`P3`) — asserted with the media feature emulated, and demonstrated red by a temporary unguarded transform, verified and reverted before merge.
  - S12.10 With the script's own initialisation forced to throw, the document still renders every project, manifesto sentence and testimonial and the CSS fold still switches views — so a script failure degrades to the pre-S12 page rather than to a broken one.

Out of scope: Any framework, bundler, minifier or compilation step — see *Depends on*. Rendering any
content from script, which `X10` forbids and `V3` fails. A second enhancement script. The scroll-reveal
animation as the prototype expresses it, which sets `opacity: 0` before observing and is what `S12.9`'s
second clause rules out; a reveal that only ever adds visibility is in scope. Changing `composeApex`,
`composeTestimonials` or any Content module — this slice is additive at the fold, exactly as the
2026-08-08 fold was additive at the Adapter wiring.

---

### S14 — The link gate stops caring what a link belongs to

Delivers: The one outbound link on the site that no gate has ever checked starts being checked. Today
the CI step that goes red when a project's site dies only knows how to look at project links — so the
Projects entry in the site's own navigation, which points at a code-forge account page, has been
verified exactly once, by hand, over two weeks ago. This teaches the gate to check a link that belongs
to no project, which is also what the CV route needs before it can bring eighteen more onto the site.
Nothing a visitor sees changes; a gate that was quietly narrower than its own description stops being
so.

Touches: Content — a `CheckedLink` type and a `checkedLinks` derivation, exported. Verification —
`checkLinks`'s parameter and `LinkCheckResult.target`. The live link-check test and
`vitest.link-check.config.ts`. `30-slices.md` — S3's row in the `## Landed` index, which still reads
`—` and must record this supersession.

Depends on: S3, and on nothing this amendment adds.

**`checkedLinks` lands here at one parameter and gains its second in S15.**
[`20-contract.md`](20-contract.md) states the finished signature, `(inventory, cv)`, because that is
what `V4` will mean; this slice cannot write it, because `CvData` does not exist until S15 and a
parameter typed against a type nothing validates is worse than an arity that changes once. `S15.14`
is the criterion that closes the gap, and until it lands this slice's `checkedLinks` is honestly
narrower than `V4` as written — which is the direction that fails safe, since the links it omits are
links no route yet renders.

Acceptance:
  - S14.1 `checkLinks` takes `readonly CheckedLink[]` and `LinkCheckResult.target` is a `CheckedLink`. The three S3 behaviours are asserted unchanged against the same stub server: a 2xx passes at one attempt, a 4xx fails as `LinkNotOk` at one attempt without exhausting the policy, and a refused connection retries to `linkCheckRetry.attempts` and fails as `LinkUnreachable`.
  - S14.2 A failing target's `VerificationError.detail` names its `label` and its `url`. Asserted against a fixture whose label is not a `ProjectId` — the diagnostic that used to be a typed identity is now a string, and this is what pins that it still identifies the record.
  - S14.3 `checkedLinks(inventory)` yields one entry per `ResolvedHome`, labelled by that home's `ProjectId`, plus one for `sourceUrl`. Asserted against a fixture inventory entry by entry, including a `none` home yielding no entry.
  - S14.4 `checkedLinks` does not deduplicate: a fixture inventory carrying two records whose homes resolve to the same URL yields **two** entries with different labels. Demonstrated red by deduplicating.
  - S14.5 `checkedLinks` over the committed `site/projects.json` contains `sourceUrl`. That is the assertion this slice exists for: `V4` now reaches the link it did not.
  - S14.6 The live link-check shard runs `checkLinks` over `checkedLinks(...)` rather than over `resolvedHomes(...)`, and its target count is read from the derivation rather than typed. Asserted by the shard failing when the derivation returns an empty list.
  - S14.7 `C17` has teeth: no module, test or workflow step other than the live link-check shard calls `checkLinks`, asserted over the tree by the existing import-graph helper.
  - S14.8 S3's row in the `## Landed` index names this supersession — `S3`'s criteria are written against `ResolvedHome` and three of them turn on `LinkCheckResult.target`.

Out of scope: The CV half of `checkedLinks` and `cvOutboundLinks` — S15, which is where `CvData`
exists. Following redirects, or distinguishing a redirect to a parked page from a live one — the
2026-08-05 ruling stands and `V4` still proves an address answers rather than that what answers is
still the project. A scheduled post-deploy re-check, which stays under `## Blocked`. Any change to
`linkCheckRetry`'s values.

---

### S15 — The CV and portfolio content documents

Delivers: The material that has lived on a separate subdomain and in two sibling repositories becomes
this site's own content — a CV and a technology portfolio, committed here as data, checked on every
build the same way the project list is. Nothing renders yet; what this slice buys is that the words
exist in this repository, in a shape the build refuses to accept when it is wrong.

Touches: `site/cv.json` and `site/portfolio.json`, each with a `provenance` field naming its source.
`site/sources.public.yml` — two more `at: build` entries. Content — the `CvDocument`/`CvData` and
`PortfolioDocument`/`PortfolioData` type sets, two Zod document schemas, `cvDocumentValidator` and
`portfolioDocumentValidator`, `validateCv` and `validatePortfolio`, and nine `ContentErrorCode`
members, and `cvOutboundLinks` plus `checkedLinks`'s second parameter. Adapter — two more source
declarations and the `LandingPageDataConfig` type parameter; the `compose` callback receives two
values it does not yet use. The live link-check shard, which starts passing the CV. `30-slices.md` —
S1's row in the `## Landed` index, whose `ContentErrorCode` count is about to be wrong again.

Depends on: S1, S2, S14. And on **owner-supplied copy — one string**: `cv.header.name`. The source CV
names a job title, an address and a phone line and never states whose CV it is. An implementing agent
that reaches this with no supplied name **stops and asks**; it does not take one from a git author, a
domain or a repository name.

Acceptance:
  - S15.1 `site/cv.json` and `site/portfolio.json` are committed, each carrying `"version": 1` and a non-empty `provenance` string naming its source file in the sibling repository. Asserted by decoding both documents and matching the field against the expected source path, and by a fixture with `provenance` absent failing the schema. `site/projects.json` and `site/testimonials.json` are unchanged and carry no such field.
  - S15.2 Both are declared in `site/sources.public.yml` with `at: build`, a local `path` and `cache: manual` — the same three properties `projects` and `testimonials` carry, asserted field by field.
  - S15.3 Both document validators accept the committed documents, asserted by calling each against the file's parsed contents and requiring `ok: true`. **Positive count: 2.**
  - S15.4 Each schema is `.strict()` and rejects an unknown key, and each rejects a `version` other than `1`. Asserted with a fixture per document per fault. **Negative count: 4.**
  - S15.5 `validateCv` raises `CvFieldEmpty`, `CvCollectionEmpty`, `CvUrlInvalid`, `CvYearInvalid` and `CvYearAfterBuild`, each against its own fixture, with `field` carrying the dotted path and index of the offending value and `projectId` `null`. **Negative count: 5.**
  - S15.6 `validatePortfolio` raises `PortfolioFieldEmpty`, `PortfolioCollectionEmpty`, `PortfolioTechDepthExceeded` and `PortfolioDuplicateCategory`, each against its own fixture, on the same `field`/`projectId` rule. **Negative count: 4.** A four-level technology tree is the depth fixture and a three-level one passes beside it.
  - S15.7 Each semantic validator reports **every** fault in one `Result`, not the first: a fixture carrying four independent faults yields four `ContentError`s. Demonstrated red by returning early.
  - S15.8 `CvYearInvalid` takes precedence over `CvYearAfterBuild`: a fixture year of `99999` yields one error, not two.
  - S15.9 `CvData` and `PortfolioData` are constructible only by their validators — asserted at the type level, in the style of `tests/types/`, by a raw `CvDocument` failing to satisfy `CvData` with no `@ts-expect-error` available to suppress it.
  - S15.10 Neither committed document contains an image URL, an icon-font token, or a `src` of any kind. Asserted over the raw file text, which is what stops a later edit reintroducing the shields.io badges the transcription dropped.
  - S15.11 `C14` covers four validators: nothing outside Adapter and the document-validator tests imports any of them, asserted by the existing reachability check extended to the two new names, demonstrated red by adding an import.
  - S15.12 The build still emits exactly the routes S6 declares, with the two new sources validated and unused. `A5` holds over four documents: a fixture adapter whose CV source is malformed produces no route body, stylesheet or document, asserted the way `tests/build/malformed-testimonials-adapter.config.ts` already asserts it for testimonials.
  - S15.13 S1's row in the `## Landed` index names the new `ContentErrorCode` count.
  - S15.14 `checkedLinks` takes `(inventory, cv)` and its output additionally carries one entry per URL at each of `header.links[].href`, `roles[].website`, `projects[].link` and `openSource[].link`. Asserted against a fixture CV carrying an absent `roles[].website` and an absent `openSource[].link` so both optional paths are exercised, and against the committed `site/cv.json` by count. This closes the gap `S14` states: `checkedLinks` now means what `V4` says it means.
  - S15.15 `cvOutboundLinks` is exported and returns the CV half alone, asserted against the same fixture with no inventory in scope.
  - S15.16 `checkedLinks` still does not deduplicate across the two halves: the committed CV header's Portfolio link and the inventory's `portfolio` record both appear, carrying different labels. Demonstrated red by deduplicating.

Out of scope: Rendering either document — S16 and S17. Any route declaration. The masthead. Reading
either source repository, at build time or otherwise: the brief forbids it and this slice's whole
premise is that the transcription is committed here.

---

### S16 — The `/cv/` route

Delivers: A CV lives at `subzerodev.com/cv/`, in the site's own voice and typography, with no image,
no icon font and nothing to load. A recruiter who follows a link from a commit trailer or a business
card reaches a document that reads as part of this site rather than a stop on a different one — and a
search engine reaches a machine-readable `Person` record describing the same page.

Touches: Composition — `composeCv`, an internal CV renderer, and a `Person` JSON-LD builder beside the
existing `Organization` one. Adapter — `cvPath`, the `RoutePath` union, the third route declaration
and its metadata. `tests/types/route-path.type-check.ts` — the pinned union. Verification's build
shard — a third emitted document to assert over.

Depends on: S15, and on **owner-supplied copy — four strings**: the CV route's `title` and
`description` and its Open Graph title and description. `S13` was withdrawn but
[its standing condition](#s13--the-apexs-real-title-and-description) was not: it applies here, and it
applies before this route ships rather than after — an implementing agent with no supplied copy stops
and asks.

Acceptance:
  - S16.1 `RoutePath` is exactly `"/" | "/cv/" | "/portfolio/" | "/404/"`, pinned by mutual assignability in `tests/types/route-path.type-check.ts` so adding or removing a member fails the typecheck. `cvPath` is `"/cv/"` and is written `satisfies RoutePath`.
  - S16.2 The emitted tree carries `cv/index.html`, and Artifact does **not** remove it — asserted after `finalizeArtifact`, beside the existing assertion that `404/index.html` is gone.
  - S16.3 `assertStyleAgreement` returns `{ ok: true }` for the CV route's `ComposedRoute`, and its stylesheet is the token block plus exactly the primitives its body carries and nothing else (`P6`).
  - S16.4 The CV body carries no `view` class. Asserted directly against `bodyHtml` and demonstrated red by adding one — this is the constraint `assertStyleAgreement` cannot catch, because `view`'s nav-colouring selectors carry no class.
  - S16.5 `assertSelfContained` returns `{ ok: true }` for the emitted CV document, which carries **exactly one** script element: the `Person` block. Demonstrated red by adding a second.
  - S16.6 The `Person` block parses as JSON out of the emitted document, carries `name`, `jobTitle`, `url` and `sameAs`, and carries **no** `email` and **no** `telephone`. Asserted against the emitted document rather than the module constants.
  - S16.7 A fixture CV field containing `<`, `>`, `&`, `"` and `'` is HTML-escaped in text and attribute position in the body (`X5`) and JSON-string-escaped inside the `Person` block, leaving no `</script` sequence in any case.
  - S16.8 Every `CvData` outbound URL the body renders appears in `checkedLinks` for that same document. Asserted by extracting every `href` from the body, subtracting the masthead's own entries, and requiring the remainder to be a subset of the derivation's URLs — the direction that would be a defect is a rendered link no gate checks.
  - S16.9 `composeCv` renders no project entry, no stage grouping, no contamination chain and no count from the inventory — asserted by composing against an inventory whose records carry sentinel `line` values and requiring none to appear in the body.
  - S16.10 No figure on the CV document is a literal in `src/composition/` — asserted by requiring every rendered year and period to appear in `site/cv.json` (`X1` as narrowed, `U11`).
  - S16.11 The emitted CV document carries the supplied title, meta description and Open Graph fields, its canonical URL and `og:url` are `origin` + `cvPath`, and it carries no `og:image` and no `twitter` element (`A1`, `U6`).
  - S16.12 Loading the emitted CV document in a real browser triggers zero requests beyond the navigation document (`V2`), asserted by the existing request capture extended to the new route.

Out of scope: The masthead's fifth entry and the Portfolio entry's redirection — S18. The portfolio
route — S17. Any change to `portfolio.subzerodev.com`, its repository, its deployment, or anything
fronting it. A `worksFor` link between the `Person` and the apex's `Organization`, which couples two
documents and buys nothing this brief asks for.

---

### S17 — The `/portfolio/` route

Delivers: The technology-and-category portfolio lives at `subzerodev.com/portfolio/` — eleven
technology categories as a readable tree, six project categories, and the stats strip — in this site's
typography rather than a second site's. It is the evidence half of what the apex asserts, one click
from it.

Touches: Composition — `composePortfolio` and an internal portfolio renderer, including the recursive
technology-tree walk. Adapter — `portfolioPath`, the fourth route declaration and its metadata.
Verification's build shard — a fourth emitted document.

Depends on: S15, S16 — the `RoutePath` widening lands with the CV route and this one adds a value to a
union already opened. And on **owner-supplied copy — four strings**: the route's `title`,
`description` and Open Graph pair, on `S16`'s condition.

Acceptance:
  - S17.1 `portfolioPath` is `"/portfolio/"`, written `satisfies RoutePath`, and `config.routes` is exactly four entries in the order apex, CV, portfolio, miss (`A4`) — asserted against the declared configuration, with the miss last.
  - S17.2 The emitted tree carries `portfolio/index.html` and Artifact does not remove it.
  - S17.3 The technology tree renders every node at every level, asserted against a three-level fixture by requiring each node's `name` to appear, and the renderer is one recursive function rather than one per level — asserted by a fixture that is three levels deep in one branch and one level deep in another.
  - S17.4 `assertStyleAgreement` returns `{ ok: true }` for the portfolio route, its stylesheet is the token block plus exactly its own primitives, and its body carries no `view` class — demonstrated red as `S16.4` is.
  - S17.5 `assertSelfContained` returns `{ ok: true }` and the emitted portfolio document carries **zero** script elements. Demonstrated red by adding one.
  - S17.6 Every emoji in the committed portfolio document appears in the emitted document unchanged, byte for byte, and triggers no request — asserted against the emitted HTML and against the `V2` capture.
  - S17.7 No stat value is a literal in `src/composition/`: every rendered figure appears in `site/portfolio.json` (`X1` as narrowed, `U11`).
  - S17.8 `composePortfolio` renders nothing from the inventory but the masthead — asserted on `S16.9`'s sentinel method.
  - S17.9 A fixture portfolio field containing `<`, `>`, `&`, `"` and `'` is HTML-escaped in both positions (`X5`).
  - S17.10 The emitted portfolio document carries the supplied metadata and its canonical URL and `og:url` are `origin` + `portfolioPath` (`A1`).
  - S17.11 Loading it in a real browser triggers zero additional requests (`V2`).
  - S17.12 `V11` covers three content routes: the image gate compares served bytes against the emitted document for `/`, `/cv/` and `/portfolio/`, and the Pages read-back does the same. Demonstrated red by serving a modified byte on one of the two new routes.

Out of scope: The masthead — S18. Migrating, redirecting, retiring or changing
`portfolio.subzerodev.com` in any way; the inventory's `portfolio` record and its `own` home are
untouched and `V4` keeps checking that subdomain. A search or filter affordance over the technology
tree, which would need `X10`'s script on a document this slice gives none.

---

### S18 — The masthead's five entries

Delivers: The navigation finally names everything this site has. Portfolio and CV join SubZeroDev.com,
Blog and Projects, and the two that are now this site's own routes point at this site rather than off
it — so a visitor moving between the manifesto, the CV and the portfolio never leaves, and always sees
which of the three they are reading.

Touches: Composition — `renderOutbound` and its target derivation, which gains the current-route
parameter and loses its only `homeOf(hrefById, "portfolio")` call site; the module comment in
`src/composition/header.ts` that describes the group as outbound and names Portfolio as an inventory
lookup, both of which stop being true. `composeApex`, `composeCv` and `composePortfolio` — each passes
its own path. `tests/composition/apex-navigation.test.ts`. `tests/content/inventory.test.ts`, whose
assertion that the inventory still carries the `portfolio` id was the guard against that nav link
vanishing silently and now guards only the ecosystem list.

Depends on: S16, S17.

Acceptance:
  - S18.1 The masthead renders exactly five entries in the order SubZeroDev.com, Blog, Projects, Portfolio, CV — asserted against each of the three routes that carry it.
  - S18.2 Portfolio resolves to `origin` + `portfolioPath` and CV to `origin` + `cvPath`, neither to an inventory home and neither to `portfolio.subzerodev.com`. Asserted by `href`.
  - S18.3 **Exactly one** entry carries `link-current`'s class and `aria-current="page"` on each of `/`, `/cv/` and `/portfolio/`, and it is the one whose `href` equals `origin` + that route's path. Demonstrated red by marking on a path prefix instead, which would mark SubZeroDev.com current on all three.
  - S18.4 The apex's footer repeats the same five entries with the same current marking, from the same helper — asserted by comparing the two rendered strings rather than by asserting the footer's contents separately.
  - S18.5 Blog is still found by resolving the inventory's `publishing` id and is still dropped rather than faked when that id is absent — the S3-era behaviour, asserted unchanged against a fixture inventory with no `publishing` record.
  - S18.6 `homeOf(hrefById, "portfolio")` has no call site, asserted over `src/composition/`, and `src/composition/header.ts`'s module comment no longer describes Portfolio as an inventory lookup or the group as purely outbound. Demonstrated by the comment's text, since a stale comment is what this criterion exists to catch.
  - S18.7 The inventory's `portfolio` record is unchanged, still yields a `ResolvedHome`, still appears in `checkedLinks`, and still appears in the apex's ecosystem list with its own link — asserted against the committed inventory and the emitted apex document. **No outbound link is lost by this change.**
  - S18.8 `assertStyleAgreement` returns `{ ok: true }` for all four routes after the change, and `link-current`'s rule still has a user on each of the three routes that carry the masthead.
  - S18.9 A fixture origin containing `<`, `>`, `&`, `"` and `'` is escaped in the `href` (`X5`) — the masthead's own URLs are now built from `origin` on three routes rather than one.

Out of scope: Adding the masthead to the miss route, which composes no header today and takes no
inventory. Reordering or renaming the three existing entries. Any redirect from
`portfolio.subzerodev.com` to `/portfolio/`, which is delivery configuration and is out of scope by
the brief's hosting non-goal.

---
### S19 — The link gate's exemptions become a reviewed list

Delivers: The one link on the site that the release gate cannot reach stops being skipped by a line
hidden inside the test that runs the gate. One former employer's site answers every automated request
with a refusal while remaining perfectly reachable by a person, so the gate goes red on a link that is
not broken — and the workaround, added in passing and written down nowhere, is invisible to anyone
reading the site. This moves that judgement out of the test and into the same place the list of
checked links is built, with the evidence for it recorded beside it. Nothing a visitor sees changes;
what changes is that the gate again covers exactly what it claims to, and the one address it does not
reach is one someone signed for.

Touches: Content — the `LinkCheckExemption` type, the `linkCheckExemptions` constant, and
`checkedLinks`, which performs the subtraction; the module's exported surface.
`tests/content/checked-links.test.ts`, and a `C19` test beside it.
`tests/verification/live/link-check.test.ts` — the `.filter()` and the comment naming it as an
informal skip both go.

Depends on: S14, S15.

**The subtraction belongs to `checkedLinks` and to nothing else**, which is the whole mechanism rather
than an implementation preference. [`20-contract.md`](20-contract.md) strengthens `C17` rather than
carving an exception into it: there is still exactly one enumeration of `V4`'s targets, the exemptions
are part of it, and the gate's caller passes the result unmodified. A subtraction performed anywhere
else — in `cvOutboundLinks`, in the shard, in `checkLinks` — reproduces the defect this slice exists to
remove, in a different file.

Acceptance:
  - S19.1 `linkCheckExemptions` is exported and carries exactly one member, whose `url` is `https://derivco.com` and whose `reason` records what was observed by hand and when. Asserted by value against the whole constant, so a second member added later fails this until it is justified here.
  - S19.2 `checkedLinks(inventory, cv)` omits every URL `linkCheckExemptions` names. Asserted against a fixture CV whose `roles[].website` is the exempt address and whose other links are not: the exempt URL is absent, every other target is present, and every surviving `label` is unchanged. Demonstrated red by not subtracting.
  - S19.3 Matching is by exact URL and never by host or prefix: a fixture CV carrying both `https://derivco.com` and `https://derivco.com/careers` yields exactly one entry, for the latter. This is what stops a per-address judgement becoming a standing licence over a host.
  - S19.4 `cvOutboundLinks` does **not** subtract — called against `S19.2`'s fixture it still returns the exempt URL. The two halves differ deliberately: `C19`'s liveness clause reads `cvOutboundLinks`, so a subtracting half would report every live exemption as stale. Demonstrated red by subtracting there as well, which fails `S19.6` rather than this criterion.
  - S19.5 `checkedLinks` still returns `readonly [CheckedLink, ...CheckedLink[]]` after the subtraction — asserted at the type level in the style of `tests/types/` by indexing element `0` with no narrowing check available, and at runtime by `sourceUrl` appearing in `checkedLinks` over the committed documents. Both are needed: the type is what `C19`'s `sourceUrl` clause buys, and the runtime check is what proves the clause is honoured.
  - S19.6 `C19` liveness: every `linkCheckExemptions[].url` is carried by `resolvedHomes` or `cvOutboundLinks` over the **committed** `site/projects.json` and `site/cv.json`. Demonstrated red by an exemption for an address neither document carries — the stale carve-out that would silently re-exempt a URL the day someone adds it back.
  - S19.7 `C19`'s remaining three clauses each fail their own fixture: a `reason` empty after trimming, a duplicate `url`, and an exemption naming `sourceUrl`. With `S19.6`'s stale entry, **negative count: 4.**
  - S19.8 The live link-check shard passes `checkedLinks(inventory, cv)` to `checkLinks` unmodified — no `.filter`, `.slice`, `.concat` or any other adjustment between the two calls. Asserted over the shard's own source text, because a behavioural test cannot observe a list a test assembles for itself, and that is exactly what `C17` forbids.
  - S19.9 Nothing in `src/` outside `checkedLinks` reads `linkCheckExemptions`, asserted by the existing import-graph helper and demonstrated red by importing it into the live shard. `C17`'s earlier clause (`S14.7`) — that no module, test or workflow step other than the shard calls `checkLinks` — still holds unchanged.
  - S19.10 The live shard is green over the committed documents with no local filter, run under `vitest.link-check.config.ts` and never under `npm test`. That is the assertion this slice exists for: `V4` was reported as held while a test quietly removed a target, and it is now checkable.

Out of scope: A second exemption of any kind, and exempting the CV's retired QuickSync entry in
particular — the 2026-08-21 ruling declined that outright, and a permanently-404 link is what `V4`
exists to catch rather than a case for its exemption mechanism. Any edit to `site/projects.json`,
`site/cv.json` or `site/portfolio.json`. Making the exemption set injectable or configurable:
`checkedLinks`'s signature is `(inventory, cv)` and a third parameter would be a contract change.
Following redirects, any change to `linkCheckRetry`, and the scheduled post-deploy re-check, which
stays under [`## Blocked`](#blocked).

---

### S20 — The CV and portfolio shapes stop promising less than they enforce

Delivers: The CV and the portfolio get the protection the project list has had since the first week —
the tooling itself refuses code that could render a heading with nothing beneath it, instead of
leaving that to a check somebody has to remember to run. Today the two documents' shapes say a section
may be empty while their own validator says it may not, and only the validator is enforced. This makes
the two agree, and it does it now, while nothing renders either document — once pages read from them,
the same change means touching every renderer and every fixture. Nothing a visitor sees changes.

Touches: Content — every list on `CvDocument` and `PortfolioDocument`, including the nested lists on
`CvRole`, `CvProject`, `CvOpenSource`, `CvEra` and `TechNode`; the seven `Raw` twins the contract
declares; `validateCv`'s and `validatePortfolio`'s parameters and the internal helpers that walk them;
the two Zod transforms' target type; the module's exported surface.
`tests/types/cv-portfolio.type-check.ts`. `tests/helpers/site-data.ts`, whose raw fixtures are now
`Raw`-typed.

Depends on: S15. **And it precedes `S16`**, for the reason the section preamble gives and
[`90-decisions.md`](90-decisions.md) records against the amendment: reversibility is cheap only while
nothing composes these documents.

**The brand is applied by a cast, and that is why `S20.7` is the criterion that matters.** Neither
validator can *earn* a non-empty tuple from the typechecker — each returns `value as CvData` at the
end of a run of runtime checks — so strengthening the declared shape without confirming the runtime
check covers every strengthened field would produce a type that promises what nothing verifies. The
checks already exist and already cover all seventeen positions; this slice pins that they do, one
fixture at a time, so a later field added to one half and not the other is caught.

Acceptance:
  - S20.1 Every list on `CvDocument` and `PortfolioDocument` is `readonly [T, ...T[]]`, and `TechNode.children` is that shape when present — **thirteen positions on the CV and four on the portfolio**, counting the nested lists on `CvRole`, `CvProject`, `CvOpenSource`, `CvEra` and `TechNode`. Pinned in `tests/types/` by an empty array failing assignment at each of the seventeen, each with its own `@ts-expect-error`. A count other than seventeen is a discrepancy against the contract and is reported rather than resolved.
  - S20.2 The seven `Raw` twins are declared and exported — `RawCvRole`, `RawCvProject`, `RawCvOpenSource`, `RawCvEra`, `RawCvDocument`, `RawTechNode` and `RawPortfolioDocument`. Each carries exactly the key set of the shape it twins, asserted at the type level by `keyof` equality in both directions. That is what catches a hand-copied declaration which dropped or renamed a field, which is the failure mode a second copy of a thirty-field record has.
  - S20.3 Widening holds and narrowing does not: `CvDocument` is assignable to `RawCvDocument` and `PortfolioDocument` to `RawPortfolioDocument` as plain assignments, while each reverse fails under `@ts-expect-error`. This is the whole guarantee — a validated document is usable wherever a raw one is, and never the other way round.
  - S20.4 The optional fields survive the `Omit`-based derivation: `RawCvRole.website`, `RawCvOpenSource.link` and `RawTechNode.children` are each still optional, asserted by a value omitting all three satisfying its `Raw` shape.
  - S20.5 `validateCv` takes a `RawCvDocument` and `validatePortfolio` a `RawPortfolioDocument`, each returning the same branded `Result` as before. Asserted at the type level, and by `S15.5` through `S15.8` passing with their fixtures re-typed and every expectation unchanged.
  - S20.6 The two Zod document validators are unchanged in behaviour, now decoding to the `Raw` shapes: both still accept the committed documents (**positive count: 2**) and both still reject an unknown key and a `version` other than `1` (**negative count: 4**). `S15.3` and `S15.4` pass with no change to their expectations.
  - S20.7 The declared shape and the runtime check agree position for position: a fixture with each non-empty list emptied one at a time yields `CvCollectionEmpty` or `PortfolioCollectionEmpty` naming that field's dotted path — **thirteen CV fixtures and four portfolio fixtures**, one per position `S20.1` pins. Demonstrated red by removing any one `checkCvCollection` or `checkPortfolioCollection` call, which must fail this criterion and pass every other.
  - S20.8 `S15.9`'s brand assertion holds against the new pair: a `RawCvDocument` is not a `CvData` and a `RawPortfolioDocument` is not a `PortfolioData`, in binding position and in argument position, each under `@ts-expect-error`. The brand still gates provenance; what changed is that it now also carries shape.
  - S20.9 The build still emits exactly the routes `S6` declares, with both documents validated, and `A5` still holds — a fixture adapter whose CV source is malformed produces no route body, stylesheet or document. Nothing downstream of Content changes, which is what makes this slice reversible on its own.

Out of scope: Rendering either document — S16 and S17. Any edit to `site/cv.json`,
`site/portfolio.json` or `site/sources.public.yml`, including `provenance`. Any new
`ContentErrorCode`: the runtime checks this slice pins already exist and it adds none. Narrowing
`Inventory` or `Testimonials`, which already carry their non-empty tuple. The parameterised
`CvRole<"raw" | "checked">` form, declined on 2026-08-21 for readability and not reopened here.

---

## Outstanding

**Three slices, `S21` to `S23`, appended 2026-12-19** for the amendment that moves the CV and
portfolio to `portfolio.subzerodev.com` and takes the masthead from the shared package
([`90-decisions.md`](90-decisions.md), 2026-12-19). They run in number order. `S21` goes first because
it carries the amendment's least-proven mechanism, a document that is required to trigger exactly one
request, and because neither route can be withdrawn until something answers its path. `S23` also
waits on something outside this repository: the masthead package's first published release
(`U12`). `S24` was added 2026-12-21 for a gap `S23` left, and `S25` the same day for the masthead audit the
package released in 0.0.4. `S26` and `S27` were added the same day for the owner's ask that the apex's
header and spacing match the Journal's; `S26` changes no contract surface but the primitive set, and
`S27` carries its own contract amendments ([`90-decisions.md`](90-decisions.md), 2026-12-21). `S28` followed the
same day, for the owner's ask that the apex's type match the Journal's. `S29` to `S31` were appended
2026-12-21 for the investor introduction at `/investors/`, and run in number order with one piece of
work in `Data` between the first two. `S32` followed on 2026-12-22. `S33` to `S35` were appended
2026-12-22 for the presentation package the owner chose that day; they wait on the package's own
slices in `SubZeroDev.Platform.UI.Presentation`. `S36` to `S39` were appended 2026-12-25. `S36` and `S37`
record work that had already merged without a slice, the React app and the Contact form. `S38` and `S39`
are what that work left to do, and `S38` comes before `S33`. The next allocated slice is `S40`.

**`S14` and `S15` were appended here on 2026-08-21 and retired to [`## Landed`](#landed) the same
day.** Both had already merged — [#90](https://github.com/The-Running-Dev/SubZeroDev.com/pull/90) and
[#92](https://github.com/The-Running-Dev/SubZeroDev.com/pull/92) — while this section still described
them in future tense, which is the drift `/reconcile` adjudicated on 2026-08-21 and
[`90-decisions.md`](90-decisions.md) carries. Their bodies moved unedited and their supersession rows
are in the index above.

**`S16` through `S20` were retired to [`## Landed`](#landed) on 2026-08-24 — the same drift shape a
second time.** All five had merged —
[#115](https://github.com/The-Running-Dev/SubZeroDev.com/pull/115) through
[#119](https://github.com/The-Running-Dev/SubZeroDev.com/pull/119) — while this section still carried
them as specification, through three days and one reconciliation pass that read this document while it
was wrong. Their bodies moved unedited, headings demoted to `###` as the landed set's rule requires,
and their supersession rows are in the index above.

**`S13` was allocated here and withdrawn on 2026-08-21.** Its heading follows, struck, with its anchor
unchanged — three places cite it. Nothing under this section's own rule applies to it: it carries no
live criteria and `/track` has nothing to sync for it.

## ~~S13 — The apex's real title and description~~

**Withdrawn 2026-08-21, on the owner's ruling. The placeholder copy stays, and nothing carries a
replacement.** The heading is retained struck, with its anchor unchanged, because three places cite
it: `S6`'s row in the [`## Landed`](#landed) index, [`S16`](#s16--the-cv-route)'s `Depends on`, and
[`20-contract.md`](20-contract.md)'s route-metadata section. Deleting the section outright would
orphan all three, which is the reason the released `U5` entry under [`## Blocked`](#blocked) is struck
rather than removed.

**What is knowingly retained.** Six strings stay exactly as they are, live on both published targets —
`site/landing.config.ts`'s apex `title`, `description`, `openGraph.title` and `openGraph.description`,
and `src/composition/apex.ts`'s organisation name and description. Each reads *replace before
publication*, so that is what a search result, a shared link, a browser tab and the machine-readable
`Organization` summary say and will keep saying. The two `PLACEHOLDER COPY` comments guarding them
stay too, and now describe a settled state rather than a pending one. This is recorded rather than
dropped **so it is not rediscovered later as a defect**;
[`90-decisions.md`](90-decisions.md)'s entry of 2026-08-21 is the carrier and names what the
2026-08-20 allocation weighed and why that ruling is reversed.

**One thing survived the withdrawal, and only one: the standing copy condition.** An implementing
agent with no owner-supplied copy stops and asks rather than writing brand voice. It was written here
because `S13` is where it first bit; it binds [`S16`](#s16--the-cv-route) and
[`S17`](#s17--the-portfolio-route), which each need four strings before they ship, and
[`20-contract.md`](20-contract.md) cites it for the same reason. Its home stays this entry, so there
is one copy of it rather than three.

`S13.1` through `S13.8` are retired. They are never reused and never renumbered, and no file outside
`design/` ever cited one — verified over the tree on 2026-08-21, which is why the criteria bodies go
here where the fourteen landed slices' bodies stayed.

---

## S21 — Old CV and portfolio links land on the Portfolio site

Delivers: Anyone following an old link to this site's CV or portfolio arrives on the Portfolio site,
which is now the only place that material lives, instead of reading a copy here that nothing keeps
current. A browser that does not follow redirects shows one plain link to the same place.

Touches: Content — `RedirectDocument` in `src/content/types.ts`, `redirectDocuments` in
`src/content/links.ts`, exported from `src/content/index.ts`; `checkedLinks` in
`src/content/checked-links.ts` gains the two targets. Artifact — `redirectDocumentFor` in a new
`src/artifact/redirect.ts`, exported from `src/artifact/index.ts`; `finalizeArtifact` in
`src/artifact/finalize.ts` writes the two documents. Adapter — `site/landing.config.ts` loses `cvPath`,
`portfolioPath`, both route declarations and their placeholder metadata, and `RoutePath` narrows to two
members. Verification — `assertRedirectOnly` in `src/verification/request-capture.ts` and
`RedirectNotFollowed` in `src/verification/types.ts`. Tests — `tests/types/route-path.type-check.ts`,
`tests/build/adapter-config.test.ts`, `tests/build/emitted-document.test.ts`,
`tests/build/request-capture.test.ts`, `tests/artifact/finalize.test.ts`,
`tests/content/checked-links.test.ts`, `tests/content/import-graph.test.ts`,
`tests/image-gate/gate.test.ts`, `tests/publish/preview-read-back.test.ts`, and new tests for
`redirectDocumentFor` and `assertRedirectOnly`. `design/20-contract.md` — the three scaffolds this
slice implements (`RedirectDocument` and `redirectDocuments`, `redirectDocumentFor`,
`assertRedirectOnly`) become pointers, on the rule the contract states for its scaffolds.

Depends on: none.

Acceptance:
  - S21.1 `redirectDocuments` is exported from Content with exactly two entries, in the order `/cv/` then `/portfolio/`, and both `target`s equal `https://portfolio.subzerodev.com/` exactly. A type-level test pins `RedirectDocument["path"]` to `"/cv/" | "/portfolio/"` by mutual assignability, and `redirectDocuments`'s type to a two-element tuple. Each target passes the same module-load validation `sourceUrl` passes, and a fixture target that is not an absolute `https:` URL throws at that check.
  - S21.2 `redirectDocumentFor(entry)` returns a complete HTML document whose head carries `<meta http-equiv="refresh">` with a delay of `0` and `url=` set to the entry's target, `<link rel="canonical">` with `href` set to the target, `<meta name="robots" content="noindex">` and a `<title>`, and whose body carries **exactly one** `<a>` element, whose `href` is the target. The `<title>` text and the link text are each exactly the target address. Asserted against both `redirectDocuments` entries.
  - S21.3 `redirectDocumentFor`'s output contains no `<script`, no `<style`, no `<link rel="stylesheet"`, no `src=` attribute and no masthead markup, in any case. `assertSelfContained` returns `{ ok: true, value: null }` for each output.
  - S21.4 A fixture `RedirectDocument` whose target carries `&`, `"`, `'`, `<` and `>` yields output in which none of those characters appears unescaped in the refresh, the canonical link, the title or the body link (`X5`'s rule applied to the one interpolated value). Two calls with the same entry return identical strings.
  - S21.5 `RoutePath` is exactly `"/" | "/404/"`, pinned by mutual assignability in `tests/types/route-path.type-check.ts` with no `@ts-expect-error` available. `site/landing.config.ts` exports neither `cvPath` nor `portfolioPath`, and `config.routes` has exactly two entries, `apexPath` then `missPath` (`A4`).
  - S21.6 The package's raw emitted tree, read before `finalizeArtifact` runs, contains neither `cv/index.html` nor `portfolio/index.html`. After `finalizeArtifact`, `cv/index.html` and `portfolio/index.html` each equal `redirectDocumentFor` of the matching entry with the build marker injected exactly once (`R8`, `R1`).
  - S21.7 `finalizeArtifact` writes the two redirect documents after the miss copy and **before** the marker pass, as `20-contract.md` § *Artifact* orders it. Demonstrated red by moving the write after the marker pass, which leaves both documents unmarked and fails `S21.6`.
  - S21.8 `R2`'s removal still removes `404/index.html` and its emptied directory, and touches neither `cv/` nor `portfolio/`. Asserted over the finished tree.
  - S21.9 `assertRedirectOnly(records, target)` matches the contract's signature and returns `{ ok: true, value: null }` for a capture holding the navigation document plus exactly one navigation to `target`. It returns `RedirectNotFollowed` for a capture with no navigation to `target`, `UnexpectedRequest` for any other record, and **both** for a capture that has an extra record and no navigation to `target`. Each case is a unit fixture.
  - S21.10 The browser capture (`V2`) loads `/cv/` and `/portfolio/` from the finished tree over the local static server. Each records exactly one further request, a navigation to `https://portfolio.subzerodev.com/`, which the capture stops without sending, so the test makes no request to that host. Each passes `assertRedirectOnly`. The apex and miss captures still pass `assertNoAdditionalRequests` unchanged.
  - S21.11 The image gate (`V11`, image half) requests `/cv/` and `/portfolio/` from the running image and requires a `200` and bytes identical to the emitted `cv/index.html` and `portfolio/index.html`. The Pages read-back (`V11`, Pages half) asserts the same of both paths. The rows that named them as the CV and portfolio routes are relabelled as redirect documents.
  - S21.12 `checkedLinks` carries one `CheckedLink` per `redirectDocuments` entry, labelled with that entry's path, without deduplicating against the inventory's `portfolio` home. Every `href` in either emitted redirect document is a member of `checkedLinks` (the `C17` subset direction, asserted over the emitted documents).
  - S21.13 The import graph test asserts that Artifact imports exactly `CommitId`, `parseCommitId`, `Result`, `RedirectDocument` and `redirectDocuments` from Content and nothing else from the repository (`V16`), and that Adapter imports neither `redirectDocuments` nor `redirectDocumentFor`.
  - S21.14 The three scaffolds in `20-contract.md` that this slice implements are replaced by pointers to the files that now declare them, in this slice's pull request. `node tools/check-design-counts.mjs` reports no stale counting phrase.

Out of scope: Deleting `site/cv.json`, `site/portfolio.json`, their validators, composers, error codes
or `cvOutboundLinks`. They stay declared and validated, unused by any route, until `S22`. The
masthead's CV and Portfolio entries, which keep pointing at `/cv/` and `/portfolio/` and now pass
through the redirects. A server-side `301`, which `90-decisions.md` rejects. Pointing `/cv/` at a page
inside the Portfolio site, which is a one-line Content change the owner ruled against on 2026-12-19.
Anything in the Portfolio, Journal or `Data` repositories.

---

## S22 — The site stops carrying its own CV and portfolio

Delivers: The second and third copies of the owner's CV are gone from this site, so the copy in the
`Data` repository is the only CV anyone has to keep current. Visitors see no change: nothing on the
site has rendered this material since the redirects went in.

Touches: Content — `src/content/types.ts`, `src/content/errors.ts`, `src/content/documents.ts`,
`src/content/validate.ts`, `src/content/checked-links.ts` and `src/content/index.ts` lose every CV and
portfolio shape, validator, error code and `cvOutboundLinks`; `checkedLinks` takes `inventory` alone;
`linkCheckExemptions` loses its one member. Composition — `src/composition/cv.ts` and
`src/composition/portfolio.ts` are deleted and `src/composition/index.ts` loses their exports. Adapter —
`site/landing.config.ts` declares two sources. `site/sources.public.yml`. `site/cv.json` and
`site/portfolio.json` are deleted. Tests — `tests/content/cv.test.ts`, `tests/content/portfolio.test.ts`,
`tests/composition/cv.test.ts`, `tests/composition/portfolio.test.ts`,
`tests/types/cv-portfolio.type-check.ts`, `tests/build/malformed-cv.test.ts` and its fixture are
deleted; `tests/helpers/site-data.ts`, `tests/content/checked-links.test.ts`,
`tests/content/documents.test.ts`, `tests/content/validate.test.ts`,
`tests/content/import-graph.test.ts` and `tests/build/adapter-config.test.ts` are narrowed.

Depends on: S21.

Acceptance:
  - S22.1 `site/cv.json` and `site/portfolio.json` do not exist, and `site/sources.public.yml` declares exactly two sources, the projects and testimonials documents. Adapter declares exactly `projectsDocumentValidator(context)` and `testimonialsDocumentValidator` against them, and the `compose` callback receives exactly `projects` and `testimonials`.
  - S22.2 `ContentErrorCode` has exactly nineteen members, and none is `CvFieldEmpty`, `CvCollectionEmpty`, `CvUrlInvalid`, `CvYearInvalid`, `CvYearAfterBuild`, `PortfolioFieldEmpty`, `PortfolioCollectionEmpty`, `PortfolioTechDepthExceeded` or `PortfolioDuplicateCategory`. Asserted by a type-level equality over the union, not by counting.
  - S22.3 No file under `src/` or `site/` names `CvData`, `PortfolioData`, `CvDocument`, `PortfolioDocument`, `TechNode`, `cvDocumentValidator`, `portfolioDocumentValidator`, `validateCv`, `validatePortfolio`, `cvOutboundLinks`, `composeCv` or `composePortfolio`. Asserted by a test searching the tree for each name, so a survivor fails by name.
  - S22.4 `checkedLinks(inventory)` takes one parameter and returns exactly `sourceUrl`, one entry per `ResolvedHome` and one per `redirectDocuments` target, less `linkCheckExemptions`, asserted against a fixture inventory. `linkCheckExemptions` is empty, because `https://derivco.com` is no longer carried by anything `C19`'s liveness clause names. The `C19` test passes over the empty set and still fails a fixture exemption whose `url` nothing carries.
  - S22.5 `src/composition/index.ts` exports exactly `composeApex` and `composeMiss` among its functions. No emitted document carries a `Person` JSON-LD block, and the apex still carries exactly one `Organization` block (`X6`).
  - S22.6 The import graph test asserts `C14` as the contract now states it: nothing imports `projectsDocumentValidator` or `testimonialsDocumentValidator` except Adapter and the tests that exercise them, by reachability and not by naming. Adapter's Content imports are exactly the six names `A3` lists.
  - S22.7 The emitted apex document, the miss document and both redirect documents are byte-identical, with the build marker stripped, between this slice's base and its head. Checked once, by building both and comparing; the command and its output go in the pull request.
  - S22.8 A malformed `site/projects.json` still fails the build with every error reported (`A5`), so removing the CV's build-refusal test removes no coverage of the loader's refusal.
  - S22.9 `node tools/check-design-counts.mjs` reports no stale counting phrase, and every test file this slice deletes is named in its pull request.

Out of scope: The masthead, including its CV and Portfolio entries and `ownRoutePaths`, which `S23`
replaces whole. Removing `link-current` from `PrimitiveName`, which the contract retains. Any change to
the inventory's `portfolio` record. Anything in the `Data` or Portfolio repositories, including
reconciling the three CVs: this slice deletes this site's copy and compares it with nothing.

---

## S23 — The masthead matches the Journal and the Portfolio site

Delivers: The top of this site looks and reads like the top of the Journal and the Portfolio site,
because all three render the same shared masthead. This site keeps its own name, slogan and section
tabs, and the row of sibling sites marks this one as the current one.

Touches: `package.json` and `package-lock.json` — `subzerodev-platform-ui-masthead` pinned to an exact
version. Composition — `src/composition/apex.ts` gains `apexMastheadInput` and calls `renderMasthead`
with it, renders the footer's outbound row from the preset's `ecosystem` plus `sourceUrl`, and the
apex's section headings carry `pageHeadingClass`; `src/composition/header.ts` is deleted with
`homeOf`, `renderOutbound`, `renderHeader` and `ownRoutePaths`. Content — `checkedLinks` reads the
preset's `ecosystem` list. Tests — `tests/composition/apex-navigation.test.ts` and
`tests/composition/apex.test.ts` are rewritten against the package's output;
`tests/content/inventory.test.ts` loses the assertion that guarded the masthead's Blog lookup;
`tests/content/checked-links.test.ts` and `tests/content/import-graph.test.ts` gain the package edge.
`design/20-contract.md` § `U12` — the scaffold becomes a pointer to the package's published exports.

Depends on: S22, and the first published release of `subzerodev-platform-ui-masthead`, which is built
in its own repository and is not a slice of this one.

Acceptance:
  - S23.1 **The slice's first act is a check, not code.** The published release's exports are compared with the `U12` scaffold and its eight numbered obligations. Each of the eight is reported by number in the pull request, with what verified it. Any difference stops the slice: per `U12`, *"a published surface that differs from it is a contract amendment for this site rather than something an implementing slice reconciles quietly."*
  - S23.2 `package.json` pins `subzerodev-platform-ui-masthead` to an exact version, with no range operator. `npm ci` on a clean checkout installs that version and nothing else for it. `package-lock.json` carries no `react` or `react-dom` entry, which shows the React wrapper's export path brought no React into this build (`U12`, obligation 7).
  - S23.3 The emitted apex carries exactly one masthead, from `renderMasthead` called with `brand: { text: "SubZeroDev", href: "./" }`, a meta line whose year is `sinceYear(inventory)`, `primarySlogan`, the four section tabs as `localNav` in section order, the preset's `ecosystem` with `current: true` on the entries whose `href` has `origin` as its origin and on no other, the preset's `ecosystemLabel` as `labels.ecosystem`, and the preset's `darkTheme` with `spaceInlineInset` set to `"0"` as `theme` — the value `apexMastheadInput(inventory, origin)` returns (`X12`). Asserted by comparing the apex body's leading markup with the package's output for the same input. A fixture inventory with a different earliest year changes the meta line, which shows the year is derived and not typed (`X1`). **Superseded in part 2026-12-21 by [`S27`](#s27--the-apex-has-a-light-theme-and-a-text-size-control):** the value now also carries `slots.asideHtml` and `extraCss` (`S27.8`), and the body opens with the enhancement script, then the masthead (`S27.10`).
  - S23.4 In the masthead's ecosystem row exactly one entry carries `aria-current="page"`, and it is the entry whose `href` has this site's origin. The footer's outbound row carries the preset's entries in order, each through `link`, the same entry marked current through `link-current` and `aria-current="page"` and no other, then a `Projects` link to `sourceUrl`; it carries no class with the package's prefix. A fixture `origin` that matches no preset entry makes the assertion fail, which shows the flag is computed rather than assumed.
  - S23.5 Every class in the masthead HTML and the ecosystem row begins with the package's fixed prefix, and no primitive's `className` does (`X12`). `assertStyleAgreement` returns `{ ok: true }` for the apex (`X4`). The apex's stylesheet is `stylesheetFor(body)` followed by the package's `css` verbatim (`P6`), and it contains no `</style` sequence in any case (`P5`). **Superseded in part 2026-12-21 by [`S27`](#s27--the-apex-has-a-light-theme-and-a-text-size-control):** the classes this site adds inside the masthead through the aside slot, `reading-controls` and `reading-controls-size`, do not begin with the prefix (`S27.8`).
  - S23.6 A brand and a slogan carrying `<`, `>`, `&`, `"` and `'`, passed through the package, reach the masthead HTML with none of them unescaped (`X5`). The test is written so that a package release that stopped escaping fails it.
  - S23.7 The emitted apex still passes `assertSelfContained`, its browser capture still records no request beyond the navigation document (`V2`), and every manifesto sentence and project name still appears with scripting never executed (`V3`). The miss document and both redirect documents carry no masthead markup.
  - S23.8 `checkedLinks(inventory)` carries one `CheckedLink` per entry of the preset's `ecosystem` list, labelled with the entry's `label`, read from the same export the masthead is rendered from. Every `href` in the emitted masthead and footer rows that is an HTTP address is a member of `checkedLinks` or of `linkCheckExemptions` (`C17`, subset direction).
  - S23.9 The import graph test asserts that Composition imports exactly `renderMasthead`, `defineTheme`, `pageHeadingClass` and the package's types from the core entry point and exactly `ecosystem`, `ecosystemLabel` and `darkTheme` from the preset entry point (`X2`), that nothing imports the React wrapper's entry point, that Content imports exactly `ecosystem` from the preset entry point, and that Adapter imports nothing from the package (`A3`). **Superseded in part 2026-12-21 by [`S27`](#s27--the-apex-has-a-light-theme-and-a-text-size-control):** the preset entry point also supplies `lightTheme` (`S27.8`).
  - S23.10 `src/composition/header.ts` does not exist, and no file under `src/` names `homeOf`, `renderOutbound`, `renderHeader` or `ownRoutePaths`. The inventory's `publishing` record still appears in the apex's ecosystem list, which is the apex's own grouping of projects and not the masthead row.
  - S23.11 The `U12` scaffold in `20-contract.md` is replaced by a pointer to the pinned release's exports, in this slice's pull request. The pull request states that `P2`–`P4` are not checked over the package's output by any gate (`U9`), so contrast, motion and keyboard order are reviewed by hand on this bump.
  - S23.12 `apexMastheadInput` sets no `extraCss` and no `slots` (`X12`, owner's ruling of 2026-12-20). Asserted on the value it returns, not inferred from the output. Added 2026-12-20. **Superseded in part 2026-12-21 by [`S27`](#s27--the-apex-has-a-light-theme-and-a-text-size-control):** withdrawn: `apexMastheadInput` sets `extraCss` and `slots.asideHtml`, each a fixed constant, and no other slot (`S27.8`).
  - S23.13 A test in the `typecheck-and-test` stage asserts `renderMasthead(apexMastheadInput(inventory, origin))` is `ok: true` over the committed inventory, Adapter's origin and the pinned package, and on failure its message lists every error's `code` and `path` (`X13`). Verified by a fixture preset carrying two entries at this site's origin, which turns it red with `current-not-unique`. `composeApex` throws on an error result, and a test asserts the thrown message names the same codes and paths. Added 2026-12-20.

Out of scope: Changing the package. A defect in its output is fixed by a package release and a pin
bump, never by a local patch, because a local patch is a fourth copy. Adopting the package in the
Journal or the Portfolio site. Giving the miss route or the redirect documents a masthead. Removing
`link-current` from `PrimitiveName`. Building the `P2`–`P4` Verification surface, which stays under
[`## Blocked`](#blocked) as `U9`.

---

## S24 — The apex has its own h1

Delivers: A screen-reader user or a search engine reading the apex finds one top-level heading,
"Well… Why not?", with the four sections beneath it, where before the page had none.

Touches: Composition — `src/composition/apex.ts` writes one `h1` after the masthead, and the
contamination entries' names become `h3` so the outline no longer jumps from `h2` to `h4`.
Presentation — the `entry` primitive carries a rule giving that `h3` the size the `h4` had.
Tests — `tests/composition/apex-navigation.test.ts`.

Depends on: S23.

Acceptance:
  - S24.1 The emitted apex has exactly one `h1`, it is non-empty, it is outside the masthead's markup, and its text is `primarySlogan`. The masthead's own markup carries no heading element, because the package's brand is a link and the page owns its heading level.
  - S24.2 No heading level in the apex is skipped: every heading is at most one level deeper than the one before it, the first being the `h1`.
  - S24.3 The miss document keeps its single `h1`.
  - S24.4 Removing the `h1` from `composeApex` turns S24.1 and S24.2 red. Verified once by doing it.

Out of scope: A package option that renders the brand as a heading. The accessibility audit over the
built page, which is `U9`'s and stays under [`## Blocked`](#blocked).

**Amended 2026-12-21 by [`S26`](#s26--the-apexs-header-and-spacing-match-the-journal).** The `h1` is
kept, with the same text and position, and is made visually hidden, so the slogan is painted once, in
the masthead. `S24.1` to `S24.4` hold unchanged; what this slice's decision entry said about the
slogan appearing twice is what changed.

---

## S25 — The masthead's contrast, motion and keyboard order are checked on every build

Delivers: A reader using a keyboard, a reduced-motion setting or a low-vision display gets a masthead
that a browser has checked on every build, where before a masthead release was checked by someone
remembering to look.

Touches: Tests — `tests/build/masthead-audit.test.ts` (new, in the build shard), and the pin and import
checks in `tests/content/dependency.test.ts` and `tests/content/import-graph.test.ts`. Dependencies —
the masthead package's pin moves to 0.0.4, the first release with the `audit` entry point, and
`axe-core` is added as an exact-pinned dev dependency, the package's optional peer
([`90-decisions.md`](90-decisions.md), 2026-12-21). No file under `src/` changes.

Depends on: S23, S24.

Acceptance:
  - S25.1 `package.json` pins `subzerodev-platform-ui-masthead` at exactly 0.0.4 and `axe-core` at exactly the version the package's own tests run against, and the lockfile resolves both exactly.
  - S25.2 On the built apex, served the way the other browser tests in the build shard serve it, `auditMasthead(page)` returns `ok: true`. No `themes` option is passed, because this site ships one theme and does not respond to `prefers-color-scheme`. **Superseded in part 2026-12-21 by [`S27`](#s27--the-apex-has-a-light-theme-and-a-text-size-control):** the test runs the audit over both themes, each applied by setting `data-theme` (`S27.5`).
  - S25.3 The passing report shows the checks ran over something: `h1Count` is 1, `links` is above zero, and `contrastIncomplete` is zero, so no masthead element needs a hand review of contrast.
  - S25.4 The gate can fail on this page: with a low-contrast rule injected over the masthead the result carries `contrast`, and with a `transform` transition injected on its links it carries `motion`. Removing the apex's `h1` turns S25.2 red with `h1-count`; verified once by doing it.
  - S25.5 Nothing in `src` or Adapter imports the package's `audit` entry point.
  - S25.6 `U12`'s hand review on each pin bump is retired, and `U9` is narrowed to the page body, in `20-contract.md`, in this slice's pull request.

Out of scope: Checks over the page body outside the masthead, and `P2`(b) anywhere, which stay `U9`'s
under [`## Blocked`](#blocked) (owner's choice, 2026-12-21). A `VerificationErrorCode` or a function
in Verification's public surface for the audit: it is the package's code, called from a test. Adding
the audit to the Journal or the Portfolio site.

---

## S26 — The apex's header and spacing match the Journal

Delivers: A reader moving between the apex and the Journal sees the same masthead in the same place
— flush to the same narrow gutter, with no band of space above it — and the same distance from the
masthead to the page's heading. The slogan "Well… Why not?" is shown once, under the brand, and each
section shows its name once, as its heading. Before, the apex sat in a centred column about four
times further in than the Journal, with extra space above the masthead, the slogan repeated as a
large heading and every section name repeated as an `01 / …` label.

Touches: Presentation — `src/presentation/primitives.ts`: `page` drops its column width, its top
padding and its rules for a bare `header` and for `h2` sizing, and pads its inline sides with the
preset's gutter; a thirteenth primitive, `visually-hidden`. `src/presentation/stylesheet.ts`: the
token block's root rule sets the root font size to `112.5%`. Composition — `src/composition/apex.ts`:
the `h1` carries `visually-hidden`, and the sections lose their index labels;
`src/composition/enhancement.ts` loses the heading-above-label reorder that only those labels needed.
Contract — `PrimitiveName` closed at thirteen, and the token block's root rule, in `20-contract.md`.
Tests — the composition, presentation and build-shard tests that name either.

Depends on: S24, S25.

Acceptance:
  - S26.1 The apex's `h1` carries the `visually-hidden` class and nothing else changes about it: `S24.1` to `S24.3` hold. In a browser its box is at most 1px each way, it is not `display: none`, `visibility: hidden` or `aria-hidden`, and `auditMasthead` still reports `h1Count` 1.
  - S26.2 No section of the apex carries an `NN / Name` index label: each `view` section's first child is its `h2`. The enhancement script no longer moves a heading above a label.
  - S26.3 In a browser, every section `h2`'s computed `font-size`, `font-family` and `line-height` are the ones the package's `pageHeadingClass` rule gives it; no rule of this site's sets them.
  - S26.4 In a browser at 1640px and 390px wide, the masthead's brand, its rule's left end and the visible section's `h2` all start at the same x, which is `1.618rem` of the root font size; the rule's right end is the same distance from the viewport's right edge; and the masthead's top edge is at y 0.
  - S26.5 The root font size is `112.5%`, 18px at the browser default, the Journal's size; the token block's root rule sets it and nothing else does. The token block's `body` rule zeroes the body's margin.
  - S26.6 In a browser at 1640px and 390px wide, the distance from the bottom of the masthead's rule to the top of the visible section's `h2` box, and from the bottom of that `h2` box to the top of the next visible block, are each within 4px of the Journal home page's distances from its masthead rule to its `h1` and from that `h1` to its next block, measured the same way. The Journal's figures and the apex's at both widths are in the pull request; the build-shard test asserts the apex's against the Journal's figures recorded there, with the same tolerance.
  - S26.7 The `page` primitive has no selector whose subject is a bare `header` element, and none of its rules outranks the package's own rule for an element inside `.mh-masthead`: in a browser, the meta line's and the slogan's computed top margins are the package's `.25rem`, and the section `h2`'s is the package's `--mh-space-gap`.
  - S26.8 `PrimitiveName` has thirteen members, and `assertStyleAgreement` returns `{ ok: true }` for the apex and the miss document; the miss document's `h1` is still visible.

Out of scope: The light theme and the text-size control, which are [`S27`](#s27--the-apex-has-a-light-theme-and-a-text-size-control).
The manifesto's alternating left-and-right lines. The body font: the Journal sets Verdana for prose
and this site sets `--font-sans`; only the headings, through the package's token, now match. Any
change to the masthead package or to `X12`: the inset stays `"0"` and the page pads its own sides.
**The body-font and manifesto-line exclusions were lifted the same day by [`S28`](#s28--the-apexs-type-matches-the-journals)**, on the owner's ask that the apex look as much like the Journal as it can; the layout of the alternating lines is unchanged.

---

## S27 — The apex has a light theme and a text-size control

Delivers: A reader on the apex can switch between dark and light and between small, standard and
large text with the same two controls the Journal has, in the same corner of the masthead, and the
choice is kept on their next visit to the apex. A reader with scripting off gets the dark page at
standard size and no controls that do nothing.

Touches: Contract — `X12` admits `slots.asideHtml`, carrying the two controls, and `extraCss`,
carrying the controls' styling, the preset's `lightTheme` colours under `:root[data-theme="light"]` and
the Journal's look for the local navigation row, and names the two classes the slot adds; `X2` admits
`lightTheme`; `X10`'s one script moves to the start of the body, restores the two stored preferences
onto the root element before the page paints, and reveals and wires the controls once the document has
been parsed; the token block gains the light rule and the two non-default text sizes; `view`'s five
nav-colouring rules gain `font-weight: 700`; `10-design.md`'s "no colour modes and no interactive
controls" sentence goes; `S23.3`, `S23.5`, `S23.9`, `S23.12` and `S25.2` carry supersession notes.
`PrimitiveName` stays at thirteen. Presentation — `src/presentation/palette.ts` (`lightPalette`),
`stylesheet.ts`, `primitives.ts`. Composition — `src/composition/reading-controls.ts` (new), `apex.ts`,
`enhancement.ts`. Tests — the composition, presentation and build-shard tests that name any of these.

Depends on: S26.

Acceptance:
  - S27.1 With scripting never executed, the apex is dark, its root font size is `112.5%`, and both controls carry the `hidden` attribute.
  - S27.2 The theme control is a `button` whose accessible name states the current theme and whose `aria-pressed` is true in dark; pressing it sets `data-theme` on the root element to the other theme and stores the choice under `szd-theme`. After a reload, the stored theme is on the root element before the first paint: the first screenshot taken after navigation already shows the stored background.
  - S27.3 The text-size control is a `button` whose accessible name states the current size and the next; pressing it cycles standard, large, small, and sets the root font size to `112.5%`, `125%` and `100%` respectively through a root attribute, and stores the choice under `szd-text-size`, which is restored before the first paint as in `S27.2`.
  - S27.4 The light palette's five colours are the preset `lightTheme`'s; `palette.ts` is still the only file with a six-digit hex literal; text, muted text and link colours each reach at least 4.5:1 against the light background, computed in a test.
  - S27.5 `auditMasthead` returns `ok: true` over both themes, each applied by setting `data-theme`.
  - S27.6 The enhancement script still initiates no request (`S12.5`'s capture still sees one), the apex still carries exactly two script elements, and an exception in it leaves the dark, standard page.
  - S27.7 Neither control animates position under `prefers-reduced-motion: reduce`, and both are reached by Tab, in masthead order, with a visible focus outline.
  - S27.8 `apexMastheadInput` sets `slots.asideHtml` and `extraCss`, each equal to the constant exported by `src/composition/reading-controls.ts`, and no other slot. The slot's markup carries no `src`, no event-handler attribute and no `script` element; the CSS contains no `url(`, no `@import` and no `</style` in any case. Every class in the masthead's markup begins with the package's prefix or is `reading-controls` or `reading-controls-size`, and no primitive's `className` is any of these. `renderMasthead` over that input returns `ok: true` (`X13`). Composition imports `lightTheme` from the preset entry point and nothing further (`X2`).
  - S27.9 In a browser, the local navigation row's links compute to the monospace face, `text-transform: uppercase` and a `letter-spacing` of `0.1em`, as the Journal's do, in light as well as dark; the current section's link is weight 700.
  - S27.10 The enhancement script is the first element of the apex body and the structured-data block the last. Loaded with scripting executed, the behaviours that existed before this slice (`S12`'s stage filtering and detail overlay, and the tab switch) still work: the existing `tests/build/enhancement.test.ts` passes unmodified apart from any selector that named the body's last element.
  - S27.11 In dark, the masthead's rule computes to a light grey within 20 per channel of the Journal's `rgb(190, 195, 201)`, and in light it is not the page's rule colour: the rule is the page text colour mixed toward the background, not the `--rule` token, which stays the quiet divider elsewhere.

Out of scope: Following `prefers-color-scheme` when nothing is stored; the Journal starts dark
regardless, and so does this site. Sharing the choice with the Journal, which is another origin. The
Journal's focus-mode control, which has no use on a page without side columns.


---

## S28 — The apex's type matches the Journal's

Delivers: A reader moving between the apex and the Journal sees the same typeface, the same prose
size and spacing, the same weight and tightness in page headings, and the same centred footer, so the
two read as one site. The apex's own components (the manifesto's alternating lines, the stage
filter chips, the testimonial cards) keep their layout, which has no Journal counterpart.

Touches: Presentation — `src/presentation/stylesheet.ts`: `--font-sans` becomes `Verdana, Geneva,
sans-serif`. `src/presentation/primitives.ts`: `page`'s line height `1.65`, `h2` at weight 800 and
`-0.025em`, `h3` and `h4` adjusted, the footer a centred column with its quote at `1rem` and its
links at `--step--1`, and an `entry`'s text other than its meta line muted. Composition —
`src/composition/enhancement.ts`: the manifesto lines at `1rem` on `1.65` in normal weight, and the
stage filter's search box in `--font-sans`. `src/composition/reading-controls.ts`: the size button at
the Journal's size. Contract — the `--font-sans` ruling of 2026-08-07 is superseded in
`90-decisions.md`; `20-contract.md` describes the token as a stack of locally-resolved faces, which
still holds. Tests — the build-shard test for this slice.

Depends on: S26, S27.

On 2026-12-22, the apex footer was updated to mirror the masthead's horizontal layout and rule.
The quote starts at the left, its links sit at the right when they fit, and the rule sits above
the row. The Effortless Action closing uses the full width of its section.

Acceptance:
  - S28.1 In a browser, prose, section headings and the footer quote compute to `Verdana, Geneva, sans-serif`, the Journal's face; no webfont is referenced (`P1`).
  - S28.2 A project entry's description computes to 18px on a 29.7px line, weight 400, in the muted text colour `rgb(154, 152, 159)` in dark — the Journal's prose, measured on its home page 2026-12-21.
  - S28.3 A section `h2` computes to weight 800 and a letter-spacing of `-0.025em`, as the Journal's page heading does; its size, face and line height are still the package's (`S26.3`).
  - S28.4 At 1640px and 390px, the footer box is wider than 80% of the viewport. The footer rule matches the masthead rule's width and colour, and the manifesto's closing spans its section.
  - S28.5 The text-size button is within 1.5px of the Journal's 44.7 by 45.6px at both widths.
  - S28.6 The test is demonstrated red, at both widths, by reverting `--font-sans` to the Inter stack (S28.1) and by removing the `h2` letter-spacing (S28.3); S28.2, S28.4 and S28.5 are not individually demonstrated.

Out of scope: The manifesto's alternating layout, the stage filter chips and the testimonial cards, which have no Journal counterpart. The Journal's own search box and its blog-list layout. Self-hosting any face (`P1`).

---

## S29 — A pitch deck can be checked before anyone publishes it

Delivers: The owner can write the investor deck in `Data` and have a mistake refused before it is
public: a missing heading, a link to somewhere unapproved, a section linking to one that does not exist,
a document too large for the page to accept.
`Data` and this site cannot disagree about what counts as a valid deck, because they run the same file.

Touches: Content — `src/content/pitch-deck.ts` (new): the types, `validatePitchDeck` and `readPitchDeck`, as
`20-contract.md` § *The pitch deck* writes them; that scaffold becomes a pointer. Tests —
`tests/content/pitch-deck.test.ts` and a fixture deck using every layout, status and optional field, whose
text is visibly not the real deck's.

Depends on: this amendment, approved.

Acceptance:
  - S29.1 The fixture deck returns `ok: true`, and its value is deep-equal to the input.
  - S29.2 For every rule in § *The pitch deck*'s list there is at least one fixture that breaks only that rule and is rejected with the path of the fault. The test states how many are accepted and how many rejected.
  - S29.3 A document with three separate faults reports three, and a document at `schemaVersion` 2 reports one.
  - S29.4 `null`, an array, a string, a number, a 100-level nested object and an object with a throwing getter each return `ok: false` and throw nothing.
  - S29.5 `javascript:`, `data:`, `http:`, protocol-relative, credentialed and ported addresses, `https://subzerodev.com.example.org/`, `https://github.com/someone-else/` and a fragment naming no section are each rejected.
  - S29.6 The file has no import (`C20`). Both functions' own source, compiled by `tsx` as the build compiles it and evaluated in a context with only the limit and the `__name` helper declared, accepts the fixture and rejects one broken deck; without the helper it fails, which is what shows the helper is needed.
  - S29.7 The emitted site is byte-identical before and after this slice for one commit value.
  - S29.8 `readPitchDeck` accepts a valid deck of exactly `pitchDeckMaxBytes` bytes and rejects the same deck one byte longer. `validatePitchDeck` accepts both, which is what shows that the shape rules do not do this job (`C23`).
  - S29.9 Two decks filled with multi-byte characters repeat S29.8's pair. The rejected one has fewer characters than the limit, so counting characters would have accepted it.
  - S29.10 `readPitchDeck` rejects a byte-order mark, a malformed UTF-8 sequence, truncated JSON and no bytes at all, each with one fault, and throws nothing.
  - S29.11 1, 24, 25 and 40 sections are accepted and 0 and 41 are rejected; a list other than `sections` with 24 entries is accepted and with 25 rejected, for every such list; section ids of 1 and 64 characters are accepted and of 0 and 65 rejected.
  - S29.12 An escaped lone high surrogate, a lone low surrogate and two misordered pairs are each rejected by both `readPitchDeck` and `validatePitchDeck`, at the path of the string; an emoji, other supplementary characters, and a string of 1,200 of them, are accepted.
  - S29.13 Each of these is rejected without throwing and without running a getter: a field inherited from a prototype, content on a custom prototype, a class instance, a non-enumerable or symbol-keyed unknown property, an accessor that throws, one that returns a valid value and one whose value changes between reads, a named or symbol property on a list, a hole, a sparse list, a list subclass and a list with a forged prototype. An ordinary parsed document, the fixture, a null-prototype document, a frozen one and one made or parsed in another realm are accepted.
  - S29.14 `readPitchDeck` judges the view it is given: a `Uint8Array` or `Buffer` at the limit is accepted and one byte more is not; an oversized array with `length`, `byteLength`, `buffer` or `byteOffset` written onto it is rejected; an object, array or other typed array carrying `Symbol.toStringTag: "Uint8Array"` is rejected; every other element type, a view and a buffer are rejected; a sliced view with a nonzero offset is judged on the slice; an array from another realm is accepted.
  - S29.15 The canonical address form is pinned by cases: `https://subzerodev.com/` is accepted, `HTTPS://subzerodev.com/` and the default port written out are rejected, and so are a backslash authority, user information and a protocol-relative address.

Out of scope: Any page, fetch or change to `Data`. The real deck's text, in any file.

### In `Data`, between `S29` and `S30`

This is not a slice of this repository and allocates no slice number. It is what `S30` waits for, and it
has three parts in this order. **Nothing from the deck is pushed to `Data`, on any branch, before the
first part is complete**: the repository is public, so a pushed branch is already publication.

**1. The owner approves the exact text, privately.** The candidate file is written, checked and
corrected in the private notes, with the register that ties each claim to its evidence, and neither that
register nor anything quoted from it goes into either public repository. The candidate is run through the
converter and `readPitchDeck` there. The approval names the SHA-256 of the resulting JSON, and it covers
all of the following. An item is met when the register names its evidence; an item that cannot be met is
settled by changing the text, not by a note.

  - E1 Each of the sixteen sections of the approved narrative is present, in its order. Combining or leaving out a section is the owner's decision, recorded in the register with its reason.
  - E2 Each of the ten commercial opportunities listed in the register can be found by a reader and told apart from the others. Grouping or leaving one out is recorded the same way.
  - E3 Every product's status is the one whose condition in [`10-design.md`](10-design.md) § *Pitch deck* is true on the day of approval, checked then rather than copied from an earlier document.
  - E4 Every link to evidence, a demonstration or a download has been opened, signed out, on the day of approval, and shows what the sentence beside it says it shows.
  - E5 What exists, what would extend it and what is only being explored are told apart in the words and by the status, and no sentence lets one be read as another.
  - E6 The professional and commercial record matches the published CV, or the difference is resolved in one of them. Former employers and customers are named only as the owner has approved.
  - E7 The founder's name, the description of the founder and where an interested reader is sent are approved. This settles `U14`, or records that the default stands.
  - E8 Nothing confidential about how a product is built appears: no private repository, internal address, unpublished design or security detail.
  - E9 There is no revenue, customer count, price, valuation, funding request, investment term, forecast or claim of profitability, and no measurement that was not measured. Possible ways to earn are described as possibilities.

**These lists are editorial.** The numbers sixteen and ten, the sections' names and the opportunities'
names are in no schema, validator, fixture, id or source file in either repository. A later deck with
nine sections is as valid as this one.

**2. The approved file is published.** `Data` fetches the validator file at `S29`'s merged commit and
its digest, the way it does the Portfolio site's. `config/pitch-deck/pitchDeck.yml` is added,
byte for byte as approved. The release and the pull-request check both run `readPitchDeck` on the bytes
of the built JSON file, before the Pages upload, and a failure stops the upload.

  - E10 Three rejected fixtures prove that gate can fail: a wrong shape, a deck that is valid in shape and one byte over the limit, and one over the limit in bytes while under it in characters.
  - E11 The pull request states the approved digest, and its check shows the built JSON has that digest. The pull request says nothing else about the approval or the register.
  - E12 Every absolute address in the deck is requested by `Data`'s own check before release.
  - E13 The Portfolio documents, their validators and their gates are unchanged, and those files are byte-identical in the built output.

**3. What is served is checked.** Once `Data` has deployed, `L1` to `L9` in
[`20-contract.md`](20-contract.md) § *The pitch deck* are run against the real address. That is the first
thing `S30` does (`S30.12`), and the pin is not committed until it passes.

---

## S30 — The investor introduction is at `/investors/`

Delivers: Someone given the link `https://subzerodev.com/investors/` reads the whole introduction, on a
phone or a desktop, with scripting on or off, and can be sent to one section of it. It looks like the
rest of the site, and each capability says plainly whether it is available, a preview, in development,
proposed or a concept.

Touches: Tooling — `tools/fetch-pitch-deck.mjs`, `tools/check-live-deck.mjs`, `site/pitch-deck.pin.json`,
`site/sources.public.yml`, `.gitignore`, `package.json`'s scripts, and a fetch step in the `build` and
`link-check` jobs of `.github/workflows/ci.yml`. Content — the pin's parser, the baseline validator,
`pitchDeckUrl`, `checkedLinks`' second argument. Presentation — the
`deck` primitive. Composition — `renderPitchDeck`, `composeInvestors`, `investorsMastheadInput`, and the
theme and text-size part of the apex's script split out so both documents use one copy. Adapter — the
third route and source, and reading the pin. Verification and its tests, `assertDeckContent`, the image
gate and both read-backs, which gain the route. `U14`, if the owner has named a contact by then.

Depends on: S29, and all three parts of § *In `Data`, between `S29` and `S30`*.

Acceptance:
  - S30.1 `npm run fetch-pitch-deck` writes the baseline for the pinned commit. A wrong digest, an unknown commit, an invalid deck, and a deck valid in shape but one byte over the limit each exit non-zero, and so does stopping the tool partway. Each leaves an earlier baseline byte for byte as it was, and leaves none where there was none.
  - S30.2 `npm run build` makes no network request, shown by running it with the network refused, and builds only from the pinned baseline (`A8`). Each of these is run as a real build, and each failure emits no document and names `npm run fetch-pitch-deck`:
    1. A matching pin and baseline: succeeds.
    2. No baseline: fails.
    3. The pin moved and the older baseline still there: fails, naming both commits.
    4. The pinned commit with a different digest, in the pin or in the baseline: fails.
    5. A baseline edited by hand, one whose JSON was parsed and written out again, one cut short, and one with an extra key: each fails.
    6. The pin moved, then a fetch that fails, then a build: fails.
    7. A successful fetch, then a build with the network refused: succeeds, and a second build gives the same bytes.
  - S30.3 `/investors/` with scripting never executed carries every authored field of the baseline: the section list's labels, headings, lead paragraphs, points, steps, item titles, text and points, status words, closing paragraphs, and every link's label and address, with sections and fields in the document's order (`V3`, `assertDeckContent`). The deck's title and description are the page's. For each kind of field, a test removes it from the rendered page and the check fails; swapping two sections fails too. No request but the navigation is made in this slice.
  - S30.4 There is one `h1`, no heading level is skipped, and following each link in the section list reaches that section.
  - S30.5 At 390px and 1640px wide, and at 390px with large text, nothing scrolls sideways and no text is cut off, in both themes. Screenshots of both widths and both themes are given to the owner before the pull request is opened.
  - S30.6 Every status is readable as a word with colour removed. Text and links meet `P2`'s contrast against both themes, computed in a test. Every link and control is reached by Tab in reading order, and nothing moves under `reduce`.
  - S30.7 `auditMasthead` returns `ok: true` on `/investors/` in both themes, and its masthead starts at the same place as the apex's.
  - S30.8 `C22` holds: a test takes every heading and sentence in the fetched baseline and finds none in a tracked file under `src`, `site` or `tests`.
  - S30.9 The apex, the miss document and both redirect documents are byte-identical before and after this slice for one commit value, apart from what the split script requires, which the pull request names.
  - S30.10 The image gate and the Pages read-back compare `/investors/` byte for byte (`V11`), and an unknown path below it, such as `/investors/nothing/`, is a 404.
  - S30.11 `checkLinks` covers every absolute address in the baseline deck and `pitchDeckUrl`, read through the baseline's validator, so an older baseline fails that job as well.
  - S30.12 `npm run check-live-deck` passes `L1` to `L9` for the commit and digest being pinned, before the pin is committed, and its output is in the pull request. Against a local stand-in it fails for a redirect, a missing cross-origin permission, a document over the limit, an invalid deck and a different digest.
  - S30.13 The pull request states this slice's limits, in the words below or plainer.

**What this slice is and is not, once released.** It is public: anyone with the address can read it, and
so can a search engine. It has no live read, so a change in `Data` does not show here until the pin is
moved and released, and that includes a correction or a withdrawal. **It is not ready to send to
anyone**: that waits for `S31.7` (`V19`).

Out of scope: The live read, which is `S31`. A link to `/investors/` from the apex, which the owner has
not asked for. Print styling, a PDF and images. **Merging this slice publishes the page**, since the
release follows `main` with no approval in between. *(Amended 2026-12-21: this line also listed a
slide-by-slide mode as out of scope. The owner's clarification makes the deck the primary view, which is
`S32`, built in the same pull request, so the page this slice releases is the deck.)*

---

## S31 — A wording change in `Data` reaches the page on its own

Delivers: The owner corrects a sentence in `Data`, and the next visitor to `/investors/` reads the
corrected one with nothing released here. A visitor whose browser cannot get the current version still
reads the whole deck, with one line saying it is the saved copy.

Touches: Composition — the live half of `X15`'s script, and `X16`. Verification —
`assertDeckRequestOnly` and `DeckNotRequested`. Tests — browser tests that answer `pitchDeckUrl`
themselves. A reply the browser tool answers arrives whole, so the tests for size and time use a local
server that sends pieces, reached by serving a copy of the built page with that one address replaced.

Depends on: S30.

Acceptance:
  - S31.1 With the live document equal to the baseline, exactly one request is made (`V17`) and the deck region's markup is unchanged.
  - S31.2 With a different valid deck served, and no file of the site changed, the page shows it, and the closing line shows its digest. `assertDeckContent` passes over the page for the document served, which covers every field S30.3 lists and their order. `V18` holds.
  - S31.3 A 404, a 500, a refused connection, a redirect, a missing cross-origin header, no reply within eight seconds, truncated JSON, `{}`, a deck at version 2 and a deck with one unapproved link each leave every section as the baseline had it, change the closing line to say so, and cause no second request.
  - S31.4 A live deck whose text contains `<img src=x onerror=…>` and a closing script tag shows both as text, and no request or script results.
  - S31.5 Loaded at `/investors/#<id>`, and with a link in that section focused, a live change to another section leaves the same slide in view and the same link focused, and the stage's controls, slide picker and position are the same elements as before (`S32.6`). If the section is gone, the position stays inside the new list, focus moves to that slide's heading and nothing throws.
  - S31.6 The request carries no cookie and no referrer, and asks for revalidation. A second load, with the first's reply stored, makes one request that names the stored copy and shows the same deck after a `304`.
  - S31.7 **The whole path is seen working against the real addresses**, after this slice is released. The owner approves one small change of wording, on `E1` to `E9`'s terms, and it is published in `Data` and nowhere else. The slice is done when the following are recorded in a comment on its pull request, each as observed:
    1. `Data`'s commit and the JSON's digest, before and after, and `L1` to `L9` for the second.
    2. This site's commit and build marker, before and after: the same. No build, deployment or restart of this site happened in between.
    3. A browser that had opened the page before the change, returning to it in the ordinary way, shows the new wording and the new digest. The time from `Data`'s deployment to that is written down; it is an observation, not a promise.
    4. The same page with scripting off still shows the previous wording in full, which is the baseline's.
    5. Both publication targets serve `/investors/` byte for byte alike and as built (`V11`), and both show the change.
    6. In that browser, `/investors/` made one request beyond the navigation, and the apex, an unknown path and both redirect documents made none to `Data`.
  - S31.8 A valid reply of exactly the limit is shown. One byte more, a much longer one, and one that never ends are each refused, with the connection closed by the page. So is each of them with no `Content-Length`, and with one that states a permitted size. A compressed reply that is under the limit as sent and over it once expanded is refused too.
  - S31.9 A reply that starts at once and then stops, and one that keeps sending a byte at a time, are each ended at eight seconds from the request.
  - S31.10 Every case in S31.8 and S31.9 that is refused leaves every section as the baseline had it, changes the closing line to say so, and causes no second request.

**`S31.7` was recorded as passed on 2026-12-22**, on
[#165](https://github.com/The-Running-Dev/SubZeroDev.com/pull/165).

**Until `S31.7` is recorded, the page is not ready to send to anyone** (`V19`). A passing build and
passing tests do not change that.

Out of scope: Telling the owner when live reads are failing. Refreshing a page that is already open.
Moving the pin automatically: a withdrawal needs it moved by pull request
([`10-design.md`](10-design.md) § *Something in the deck has to be withdrawn*). Making a published change
appear sooner than GitHub's own network allows.

---

## S32 — The investor introduction is a deck

Delivers: A visitor to `/investors/` with scripting on sees a presentation, not a page: one section at a
time on a widescreen stage, each drawn as its own diagram, with compact controls, a slide picker, full
screen and a view of each slide's detail. On a phone, in a zoomed window or with larger text the same
slides reflow and scroll inside themselves. Reading it as a document, and the page without scripting,
are the secondary view and are unchanged in content.

Touches: Content — `DeckVisual` and the section's optional `visual` in the validator (`S29`'s file),
which `Data` pins. Composition — `renderPitchDeck` (`data-visual`, `data-n`, marked lead and closing
paragraphs) and the stage half of `X15`'s script. Presentation — the `deck` primitive. Tests. In `Data`,
one `visual` per section of the deck's YAML, and a new pin here when `Data` has published it.

Depends on: S30. In `Data`: the validator's new commit merged here and pinned there before the deck's
`visual` fields are published.

Acceptance:
  - S32.1 The validator accepts every `DeckVisual` name and a section with none, and rejects an unknown name, a name that is not a string and an empty one, each at `sections[n].visual`.
  - S32.2 `X14`'s markup carries `data-visual` and `data-n`, the visual being the section's own, else the temporary table's for its id, else the layout's default, and `assertDeckContent` still accepts the page.
  - S32.3 `V20`: every section of the baseline fits the widescreen stage at 1280x720 and 1920x1080 in both themes without scrolling or clipping, and the stage reflows and scrolls to its end at 390x844, 844x390, a window of half the size and with large text, with nothing off the side.
  - S32.4 `X17`'s navigation, address, history, focus and full-screen behaviour, each by a browser test, including a refused full screen and the canonical address left alone on arrival.
  - S32.5 Details shows every field of the section in view and a change of slide closes it.
  - S32.6 A replacement of the sections while a slide is selected keeps the slide, the controls and the focused control, and a replacement that drops the slide keeps the position inside the new list.
  - S32.7 With scripting off the page is the stacked document with every section, the section list and no controls.
  - S32.9 Nothing a slide shows spills out of its own box (`V20`), no text is under 14px, and axe `color-contrast` finds nothing on any slide in either theme.
  - S32.10 A slide shows its items' text and the deck's last closing paragraph as its caption; no label, arrow or number is made from an item's position (the paths slide has no "VS", the track record no "PATENT", the consultancy no arrows, shared technology no staircase, lanes no counters).
  - S32.11 `X17`'s keyboard and focus: Tab and Shift+Tab stay on the stage and the page under it is inert; the stage's theme and text-size buttons work; Previous and Next keep the focus at the ends; leaving restores the position and the focus; a malformed fragment opens the introduction.
  - S32.12 While the temporary table stands, every section of the baseline is drawn as the composition the table names, by a browser test; the table is removed in the pull request that moves the pin to a Data deck carrying `visual`.
  - S32.8 A picture of every slide at each size in `S32.3` is given to the owner before the pull request is merged, and the pull request says which parts of the owner's brief for the visuals are not yet built.

Out of scope: Imagery and screenshots (`P8`'s no-image rule stands), speaker notes, slide transitions,
printing, any wording written for slides, and a reusable component.

---

## S33 — The deck is drawn by the presentation package

Delivers: `/investors/` shows the same deck through `SubZeroDev.Platform.UI.Presentation`'s templates
instead of this site's own drawings. Every authored field is on its slide at the widescreen size; Details
goes, because there is nothing left for it to show. The site's masthead, with its menu, text size and
theme, stays above the slides, and the slide controls stay at the bottom. Text size makes the type larger
or smaller and leaves the arrangement alone. Navigation, the address, history, focus, full screen, the
live read and the saved copy behave as before. Nothing else on the site changes. The header, the menu,
the text-size behaviour and the removal of Details were put on the existing drawings on 2026-12-22,
ahead of this slice; the slice keeps them.

**Amended 2026-12-25, because this slice was written before the React app.** The deck now lives inside a
page that React puts up and takes down, and the app's router owns the address. The package's stage was
specified for a page that is loaded once and writes the address itself, so it needs two things it does
not have, and they come first.

Touches: Composition — `renderPitchDeck` becomes a call to the package's `compose` and `renderSlides`,
imported by the build and by the app's bundle alike (`V18`); the stage half of `X15`'s script becomes the
package's stage with this site's words. Presentation — the `deck` primitive's drawing rules (about 1,180
lines) are removed and the package's stylesheet, with its SubZeroDev preset, joins the site's one
stylesheet (`P6`). A new pinned package dependency (decision-log entry). Tests:
`tests/build/investors-deck.test.ts` keeps every check that remains this site's and drops the ones the
package now owns (`R10` there).

Depends on: `S38`; the package's S1–S4 and S7 merged and a version published (owner's go-ahead), pinned
here to an exact version. **Before the package's S4, an amendment to its contract**, so that its stage
accepts a signal that ends everything it started, and a function that changes the address in place of
`history.pushState` (`N6`). (The package's `mountStage`; 2026-12-25.)

Acceptance:
  - S33.1 `X14` as amended: the region is the package's output for the baseline, under one `h1`, every field in the deck's order, `assertDeckContent` passing over it, and the section list and closing line kept.
  - S33.2 `V20` as amended: at 1280x720 and 1920x1080, both themes, in full screen every slide shows every authored field without scrolling, clipping or text under 14px; single column at 390x844, 844x390 and 640x360; a picture of every slide given to the owner before merge.
  - S33.3 `X17` holds, each behaviour by a browser test against the built page, including the address staying `#<id>`.
  - S33.4 `V17`, `V18` and `X16` hold unchanged: one request, the page's script and the build produce the same markup, any failure leaves the baseline with the saved-copy line.
  - S33.5 The miss document and both redirect documents are byte-identical before and after. The other five pages change only in the stylesheet and the app script's name, which all six share. (Reworded 2026-12-25: it asked for the apex byte for byte, which one shared stylesheet makes impossible.)
  - S33.6 No section id, deck word or address is in a tracked file of this site or of the package (`C22`, package `R1`).
  - S33.7 The pull request lists what was removed and which tests moved to the package, by name.
  - S33.8 With slides showing, the masthead (`X17`) is above them with the apex's menu row, `For Investors` marked; its links, text-size and theme controls work; the slide controls are Previous, the picker, the position, Next, Full screen and Read as a page, and no Details, Theme or Text size; full screen shows only slides and controls.
  - S33.9 At small, standard and large text each slide keeps the same columns and order, the type is visibly smaller or larger in that order, including headings, and a slide that no longer fits scrolls to its end above the controls.
  - S33.10 Leaving `/investors/` by the menu and coming back shows the deck working, with no control twice, nothing left behind on the other pages, and no listener, observer or request of the first visit still running (`N6`).
  - S33.11 Each change of slide is one entry in the history, made by the app's router: Back and Forward go slide by slide within the deck and then to the page before it, in one document.
  - S33.12 With slides showing, at 1280x720 and 390x844, the meta line and slogan are shown and the masthead is as tall as on the apex, presenting, after *Read as a page* and after going to another page by the menu. (Amended 2026-12-27.)
  - S33.13 The layout corrections of #177, #179, #180 and #181 hold: one top inset for every slide's heading, cards as tall as their content, compact spacing, and the heading sizes the current tests assert (package `R18`). (Added 2026-12-25.)

## S34 — A PDF of the deck

Delivers: a reader can save the deck as a PDF, one widescreen page per slide, with working links, and the
file names the version it came from. The reader's own print gives the same for whatever version is on
screen, live or saved copy.

Touches: Composition — the package's print stylesheet; one control, *Save as PDF*, that opens the
browser's print. App — a build-time PDF of the pinned baseline beside `/investors/` (`A6`, `V11` as
amended). Tests.

**Amended 2026-12-25 for the React app.** The six pages share one stylesheet (`P6`), so the print rules
are on every page and must reach only the deck. The file is printed from the built page once the app is
running and once without it, since both have to give the same pages. The link to it is a plain download
that the router leaves alone.

Depends on: S33; the package's S5.

Acceptance:
  - S34.1 Printing `/investors/` with scripting on or off gives one 1280x720 page per slide, backgrounds included, nothing clipped, compared page by page with the slide pictures.
  - S34.2 The build-time PDF has every authored string as text and every absolute address as a link, names the baseline digest on every page, and is under 1 MB.
  - S34.3 It is passed through the package's `stampPdf`, is byte-identical across two builds of one commit, and the image and Pages read-back compare it (`V11`).
  - S34.4 Loading the page still makes only `V17`'s one request; the PDF is fetched only when a reader follows its link.
  - S34.5 No link to it is shown before `S31.7` is recorded as passed (`V19`).
  - S34.6 Printing any of the other five pages gives what it gave before this slice.
  - S34.7 `X18`: the file's name and document information carry the baseline's full digest; when a live read shows a different digest the download link is withdrawn and the line is shown; when the live read fails the link stays; *Save as PDF* stays in all three. (Added 2026-12-25.)
  - S34.8 Printing `/investors/` leaves out the masthead, the menu, the footer, the section list and the controls, by this site's own print rules. (Added 2026-12-25.)

## S35 — An editable PowerPoint file of the deck

Delivers: a reader can download the deck as a PowerPoint file with native, editable text and shapes,
live links and the version it came from. It is offered only while the page shows that same version.

Touches: App — a build-time `.pptx` of the pinned baseline from the package's `…/pptx` beside
`/investors/` (`A6`, `V11`), made by the build and never part of the app's script, which only carries the
link and the digest it compares (amended 2026-12-25). Composition — one control, *Download PowerPoint*, shown only while the shown
digest equals the file's (`X18`). Tests. A decision-log entry for `pptxgenjs` as a build dependency.

Depends on: S34; the package's S6.

Acceptance:
  - S35.1 The file has one slide per slide, every authored string as text, every absolute address as a hyperlink, no picture element, and the full digest in its properties (package `R12`, `R13`).
  - S35.2 LibreOffice Impress renders every slide with its text inside its frames, in CI.
  - S35.3 Two builds of one commit give the same bytes; the read-back compares it (`V11`).
  - S35.4 When a live read shows a different digest, the PowerPoint link is withdrawn with the PDF's and the line `X18` names is shown; when the live read fails, both stay (the saved copy is their version). The file's name carries the full digest.
  - S35.5 The owner opens it in PowerPoint on Windows and the pull request records the result.
  - S35.6 No link to it is shown before `S31.7` is recorded as passed (`V19`).
  - S35.7 Nothing of PptxGenJS is in the app's script (added 2026-12-25).

Out of scope for S33–S35: a PowerPoint file made in the reader's browser for a newer live version (it
needs PptxGenJS in the page or a second request, both amendments of their own), speaker notes,
transitions, and any wording written for slides.

---

## S36 — Every section has its own address, and the menu never reloads the page

**Written after the fact, 2026-12-25.** Merged on 2026-12-23 as
[#182](https://github.com/The-Running-Dev/SubZeroDev.com/pull/182). The criteria say what that work has to
keep true, and name the check that holds each.

Delivers: a visitor can open, share or bookmark any part of the site by its own address, and going from
one to another is immediate, with the masthead, the theme and the text size staying put. Old bookmarks
still arrive. A reader or a crawler without scripting gets every page in full.

Touches: App, new. Composition — the sections and the deck offered as content without the document around
them. Artifact — unchanged. CI — the image gate and both read-backs cover every page.

Depends on: S23, S27, S31, S32.

Acceptance:
  - S36.1 Each of `N1`'s six pages answers 200 at its own address and, with scripting off, shows exactly one `h1`; an unknown address answers 404. (`tools/check-app.mjs`)
  - S36.2 Going through all six by the menu, at a desktop and a phone width, loads one document, keeps the same masthead element and the chosen theme, and marks the page in view in the menu. Back and Forward cross pages. (`tools/check-app.mjs`)
  - S36.3 The filter, the detail view, the crossover stories and the slides work after arriving by the menu, and Back from a slide returns to the one before. (`tools/check-app.mjs`)
  - S36.4 `/#echo-system` arrives at `/ecosystem/`. (`tools/check-app.mjs`; the other old fragments are not tested)
  - S36.5 The same build works under a path, opened directly and by the menu. (`tools/check-app.mjs`)
  - S36.6 The image and Pages serve each page byte for byte as built, and the release endpoint serves each with the commit's marker. (`tests/image-gate/`, `tests/publish/`)

Out of scope: moving the older checks onto the new pages, which is `S38`.

## S37 — The Contact form reaches the owner

**Written after the fact, 2026-12-25.** Merged on 2026-12-23 and 2026-12-24 as
[#183](https://github.com/The-Running-Dev/SubZeroDev.com/pull/183) to
[#186](https://github.com/The-Running-Dev/SubZeroDev.com/pull/186). `S37.8`, the last criterion, was met
on 2026-12-25.

Delivers: someone who wants to hire, employ or just write to the owner fills in a short form, and the
message is in the owner's inbox, ready to answer by replying.

Touches: Contact, new: the form, the Worker, its deploy script and its settings. CI — the Worker's step in
the deploy job.

Depends on: S36. Outside this repository: the Turnstile widget, the verified sender and inbox, and the
settings [`worker/README.md`](../worker/README.md) names.

Acceptance:
  - S37.1 The form starts on Consulting, shows each problem beside its field without moving anything, and puts focus on the first. (`tools/check-app.mjs`)
  - S37.2 While a message is being sent every control is locked. After a failure everything typed is still there and a second try works; after success the page says so and the form is empty. (`tools/check-app.mjs`, the service stubbed)
  - S37.3 The request carries exactly the known fields and the token, whatever else Turnstile adds to the form. (`tools/check-app.mjs`)
  - S37.4 The Worker refuses a wrong origin and a rate-limited visitor before it asks Turnstile anything, and names each invalid field without sending. (`tests/contact/worker.test.ts`)
  - S37.5 The mail keeps line breaks, escapes the visitor's text and leaves out an empty link; a mail service that refuses gives a failure and never a success. (`tests/contact/worker.test.ts`)
  - S37.6 On an address that is not the release's the form says it is a preview and sends nothing. (`tools/check-app.mjs`)
  - S37.7 The release goes on only after both hosts report the Worker ready with that commit. (the deploy job; both reported `e197ac9` when read on 2026-12-25)
  - S37.8 A message sent from the live page arrives, and a reply to it goes to the address the sender gave (`V22`). Nothing of the message or the inbox is recorded. **Confirmed by the owner on 2026-12-25**, from the live page.
  - S37.9 Whenever the spam check is visible, solved or not, there is space between it and Send; when it is not, it takes no room. (`tools/check-app.mjs`; added 2026-12-25)

Out of scope: an automatic reply, attachments, a second inbox, keeping a copy, and anything that watches
the form between releases.

## S38 — The checks run on the pages that are published

Delivers: a green build means what it says again. Today several of the strongest checks (that every
sentence and project is in the HTML, that nothing unexpected is requested, that the deck's live read
survives every kind of bad reply) run on a second site, built the old way, that nobody visits. After this
slice they run on the real one, and the second one is gone.

Touches: Tests — the files that ask for `legacyDistDir`, and `tests/build/global-setup.ts`. Verification —
one capture assertion for `V21`, and `assertSelfContained` brought to `N4`. Composition — `composeApex`,
`composeInvestors` and the not-in-the-app halves of the two scripts go. Adapter — goes; `origin` moves to
App. `package.json` — the landing-page package goes. `AGENTS.md` § *Project identity*, which still says the
site takes its UI from that package. App — the heading levels.

Depends on: S36, S37.

Acceptance:
  - S38.1 `V21` holds for every page of the published tree in a browser: `/contact/` on both kinds of origin, the miss document, and both redirects by `assertRedirectOnly`. One added request fails it.
  - S38.2 `V3`, `V13` and `X4` hold over the published tree: every manifesto sentence, project name and deck field on its own page with scripting off; exactly `N4`'s scripts; every class with a rule and every rule with a user.
  - S38.3 Every case of `S31.1` to `S31.6` and `S31.8` to `S31.10`, and `V18`'s full comparison, pass against `/investors/` as published. Two more: leaving the page before the reply arrives ends the request and changes nothing, and coming back reads once more.
  - S38.4 The Pages read-back compares the app's script byte for byte, as the image gate does.
  - S38.5 The import check reads `.tsx`, knows App and Contact, and fails on a planted import in `src/app/build.tsx`.
  - S38.6 No page skips a heading level, by a browser check over all six.
  - S38.7 Every test that asked for `legacyDistDir` is moved or removed, and the pull request lists which, by name, with the reason for each removal. Nothing in the repository imports the landing-page package, and the published tree is byte-identical before and after but for `S38.6`'s headings and what follows from them.

Out of scope: accessibility checks over the page body (`U9`), and any change a visitor would notice other
than the heading levels, which look the same.

## S39 — Contact says when it cannot work

Delivers: a visitor whose browser runs no script reads, on the Contact page, that the form needs it,
instead of pressing a button that does nothing.

Touches: App — one line in the served form, removed once the form can work. Tests.

Depends on: S36. The wording follows [`U15`](20-contract.md#u15--what-contact-shows-without-scripting).

Acceptance:
  - S39.1 With scripting off, `/contact/` shows one line saying the form needs JavaScript, beside the unavailable Send button. There is no `<noscript>` element.
  - S39.2 With scripting on, the line is gone once the app is running, on both kinds of origin, and nothing on the page moves when it goes.
  - S39.3 If the app's script is blocked, the line stays.

Out of scope: making the form work without scripting; publishing an address.

---

## S40 — In the Wild shows each project that has its own site

Delivers: a menu page where each project with a site of its own has a subheading, a short description,
a link to the site and a picture of it, grouped by kind.

Touches: App — the route, the build and the pictures it copies. Composition — the page. Content
documents — `site/live-projects.json`. A hand-run tool that retakes the pictures.

Depends on: S36.

Acceptance:
  - S40.1 `/in-the-wild/` is in the menu after The Echo System and meets `N1`–`N3` and `N7`.
  - S40.2 It meets `N9`, and a test fails when a project with its own site is left off.
  - S40.3 The old `/#…` section bookmarks still arrive at their pages (`N8`).
  - S40.4 It filters and switches group as The Echo System does (`N9`), and the app check drives it.
  - S40.5 Its heading is followed by the line `site/live-projects.json` gives, and each group reads alphabetically.
  - S40.6 It also lists the other published sites `site/live-projects.json` names (`N9`).

Out of scope: a page per project; retaking pictures automatically.

---

## S41 — Consulting says what the consultancy offers

Delivers: one menu entry, `/consulting/`, leading to a section of its own pages that says what the
consultancy does, how an engagement works, what experience is behind it and where to get in touch.

Touches: App — the routes, the second menu row (`N11`), metadata, relative paths at depth and
in-content navigation (`N10`). Composition — the pages (`X19`). Content — the new outbound addresses
(`C17`). Verification — the app script's address at any depth.

Depends on: S40.

Acceptance:
  - S41.1 The menu gains one entry, between Testimonials and For Investors, marked on every page of the section. A second row lists Overview, Services, Engagement Models, Case Studies and Engineering in Practice, marks the subsection shown, and works by keyboard, with Back and Forward, on direct load and reload, at the apex and under a path, and with scripting off (`N1`, `N7`, `N11`).
  - S41.2 The Overview gives the headline, the positioning, that it is founder-led, who it works with (directly and through agencies), how it works, a link to each subsection and a link to Contact, without repeating the subsections.
  - S41.3 Services lists eight areas, each with its own page (`X19`): architecture and modernization; custom software and product development; DevOps and platform engineering; technical leadership and fractional architecture; AI-assisted and agentic engineering; desktop applications and software distribution; systems integration and business automation; advanced stateful and simulation systems.
  - S41.4 Engagement Models says, for technical assessment, project delivery, embedded senior engineering and ongoing technical partnership, what it involves, when to use it and what is delivered, and that each is scoped and quoted individually.
  - S41.5 Case Studies links to Derivco, Ensemble Video and NetAssure, each on its own page in the owner's words.
  - S41.6 Engineering in Practice says, for each example, what was built, what it shows, why it matters, its maturity and where to inspect it.
  - S41.7 Links between pages of this site load no new document, and Contact opens with Consulting selected (`N10`).
  - S41.8 Each page of the section has its own title, description and canonical address.
  - S41.9 No page states a price or rate, or a statement about past work beyond what the owner has approved.
  - S41.10 At 390px and 1440px, in both themes and at each reading size, no page of the section scrolls sideways.

Out of scope: a consulting subdomain; subsections in the masthead; prices; a second form; changes to the
masthead package or the Contact service.

---

## S42 — The four sections share one tab design

Delivers: The Echo System, In the Wild, Contamination and Consulting choose between their subdivisions
with the same large tabs, under the section's title, and the two project pages keep search and count
beneath them.

Touches: Presentation — the `section-tabs` primitive and the toolbar. Composition — the two project
pages and the stories. The enhancement script. App — Consulting's title and tabs. Tests.

Depends on: S41.

Acceptance:
  - S42.1 The four sections' tabs have the same computed style, selected and not, in both themes, with equal widths in one row at 1440px and a visible keyboard focus, and their titles look the same (`N12`).
  - S42.2 At 320, 390, 759, 760 and 1440px and at each text size, every tab is at least 44px tall, no word is broken and no page scrolls sideways. At 390px there are two columns at the small and default sizes.
  - S42.3 The order is title, introduction, tabs, then search and count, then content, with one `h1` per page. Search and count are on the two project pages only, beside one another where they fit. Without scripting no tab that needs it is shown (`N12`).
  - S42.4 With scripting at 390px the story tabs are the only controls; fragments, related links, Back, Forward (the fragmentless first story included) and resizing all show the selected story.
  - S42.5 Leaving a section and coming back repeats no control and starts no request.
  - S42.6 `S12.7`–`S12.10`, `S40.4` and `S41.1` still hold.

Out of scope: the masthead, project data, Consulting's words, routes, and any other page.

---

## S43 — Smaller titles and tabs, and tabs on Testimonials

Delivers: page headings and tabs that take less of the screen, and Testimonials chosen by who is
speaking, as the project pages are chosen.

Touches: Content — a `group` on each testimonial. Composition — the testimonials section. The
enhancement script. Presentation and App's styles. Tests.

Depends on: S42.

Acceptance:
  - S43.1 A page heading is 27px at 1440px and 22.5px at 390px at the default text size. A tab is at least 36px tall, and at least 44px on a touch screen.
  - S43.2 `/testimonials/` has the tabs All, Clients, Colleagues, Famous Names and Things and Creatures, with search and a live count (`N12`). Every quote is on the page, unfiltered, without scripting.
  - S43.3 A testimonial without a known group stops the build.

Out of scope: the quotes' words; the masthead.

---

## S44 — One set of text sizes on every page

Delivers: pages whose text reads at the same sizes from one to the next.

Touches: Presentation, App and the enhancement script's styles. Tests.

Depends on: S43.

Acceptance:
  - S44.1 Every piece of text in a page's body is at one of four sizes: 1.5, 1.1, 1 or 0.85rem, at each text size (`N12`); on `/investors/` nothing goes under 14px. (Amended 2026-12-27.)

Out of scope: the masthead, the footer and the deck.

---

## S45 — An application document is accepted or refused as a whole

Delivers: one definition of an application page's content, checked before anything is drawn from it,
and the three reading depths taken from that one document.

Touches: Content — the document's types, validator and projection. Tests — two made-up samples.

Depends on: nothing.

Acceptance:
  - S45.1 Two made-up documents for different companies and roles are accepted (`AP5`). (`tests/content/application.test.ts`)
  - S45.2 A document that breaks `AP2`, `AP3` or `AP4` is refused, and the fault names where. (same)
  - S45.3 The full depth is the document's sections; a shorter depth is the blocks its view names (`AP1`). (same)

Out of scope: any page or route; real candidate content; the `Data` producer and the pinned fetch.

---

## S46 — An application reads at three depths

Delivers: an overview, an evidence view and a full dossier for one application, each with its own
address, inside the site's masthead and theme.

Touches: App — the three routes and their build. Tools — the sample preview. Tests.

Depends on: S45.

Acceptance:
  - S46.1 Each depth has one `h1`, marks itself current, and draws the blocks `AP1` gives it with their caveats. (`tests/content/application-page.test.tsx`)
  - S46.2 A release build with no document publishes no application page.
  - S46.3 Both themes at 390px and 1280px have no sideways scroll and no axe violation. (checked by hand on 2026-12-26)

Out of scope: real candidate content, the `Data` fetch, diagrams and screenshots.

---

## S47 — A shorter depth can have its own written text

Delivers: an application whose owner wrote each reading depth separately shows each as written.

Touches: Content — the view and block shapes. App — lists, diagrams, links. Tools — private preview input.

Depends on: S46.

Acceptance:
  - S47.1 A view has either picked blocks or its own sections, and is refused with neither or both.
  - S47.2 A link or bold in text is drawn as an element; anything else stays text. Inline links obey AP2.
  - S47.3 Independently written sections enforce the same block validation as the full dossier; diagram source permits tabs and line breaks, not other controls.
  - S47.4 A private application preview is isolated from ordinary and release artifacts. Successful replacement removes retired routes; failed validation leaves the last successful private tree intact. (`tests/build/application-pages.test.ts`)

Out of scope: drawing diagrams; real content in this repository; the `Data` fetch.

---

## S48 — An application's diagrams are drawn

Delivers: each Mermaid diagram as a picture, with its source as the text equivalent.

Touches: Tools — a build-time renderer. App — the diagram block. Tests.

Depends on: S47.

Acceptance:
  - S48.1 A diagram shows as an image with its caption, and loading the page makes no request for it.
  - S48.2 A source that cannot be drawn fails the build and names the block.

Out of scope: a dark drawing of each diagram; real content in this repository; the `Data` fetch.

---

## Blocked

Nothing below is a slice. Each names what is missing and the condition that releases it. No slice
number is allocated until the contract can carry the work.

### Accessibility has no Verification surface — [`U9`](20-contract.md#u9--accessibility-has-no-verification-surface)

`P2` (greyscale legibility), `P3` (`prefers-reduced-motion`) and `P4` (focus order and keyboard
reachability) are invariants with nothing callable behind them. No `VerificationErrorCode` names any
of them and no function in *Public signatures* checks one, so a slice asserting them would have to
introduce a signature the contract does not carry — which this document may not do.

All three are `00-brief.md` *Definition of done* bullets, so this is a gap between the brief and the
contract rather than a deferral. `U9` states what would settle each; the shared fork is whether the
check is static over `StylesheetText` or a computed-style check in a browser, and the design's own
precedent for `V2` and `V13` — *"Source inspection cannot prove runtime behaviour… Both are
required"* — makes that a decision rather than an implementer's choice.

**`S12` narrowed this and did not release it.** `S12.8` and `S12.9` landed real browser assertions in
`tests/build/enhancement.test.ts`: the detail overlay is keyboard-reachable, returns focus to its
trigger, closes on `Escape` and traps focus while open; and with `prefers-reduced-motion: reduce`
emulated, nothing transforms, translates, scales, rotates, moves or scrolls. What that settles is
`P3` and `P4` **as they bind `X10`'s script**, which is the scope `X10` itself names. It leaves the
primitive set unchecked, leaves `P2` with no check of any kind, and adds no `VerificationErrorCode`
and no function to *Public signatures*. The gap is smaller than it was and is the same gap — with one
item struck off the list of what is missing, since the browser harness `P4` needed now exists.

**`S25` narrowed it again on 2026-12-21, to the page body.** Over the masthead, `P2`(a), `P3` and `P4`
are checked on the built apex by the masthead package's `auditMasthead`. Everything outside the
masthead, and `P2`(b) anywhere, is still unchecked, and that is what this entry now holds.

**Not blocked by this:** anything that emits or serves a document. `P2`–`P4` stay Presentation's to
maintain, and S4 ships them maintained and unchecked, which S4's *Out of scope* states plainly.
Choosing a browser driver in S8 does not release this — S8 buys a driver, not a surface, and `S12`
spending that driver on two of the three does not either.

### A scheduled post-deploy link re-check — `10-design.md` *Open question* 6

Undecided. It is the only way a dead outbound link is noticed after deploy, it costs a workflow, and
it is the sole thing that would make this repository observe the others — adjacent to a brief
non-goal without obviously being inside it. S3 checks links before deployment and nothing checks them
after, which is the honest limit of the chosen release boundary.

### Where the compose stack terminates TLS — `10-design.md` *Open question* 7

Foreclosed, not merely undecided. `00-brief.md`'s non-goal — as amended 2026-08-07 — still excludes
TLS by name: *"an agent may not decide what terminates TLS in front of this site, or configure the
thing that does."* Naming a TLS mechanism (a reverse proxy, a certificate source) answers a question
the brief has closed twice, so this is blocked on the owner striking that clause rather than on any
missing design work.

**The 2026-08-07 amendment does not release it, and that is the point of how it was drawn.** It moved
the boundary to the deployment artifact: *Open question* 8 (the compose file) is answered and now
rests on the brief rather than in tension with it — `design/90-decisions.md`, 2026-08-07 — while what
fronts that file with TLS stays out. The compose file's existence and its ingress are separable, and
S9 and S10 need neither.

### ~~An owner edit to the brief~~ — [`U5`](20-contract.md#u5--noscript-is-withdrawn-pending-an-owner-edit-to-the-brief)

**Released 2026-08-07. The edit was made.** The brief's *Definition of done* no longer requires
`<noscript>` content and now states why the element has no role on a document that needs no scripting.
S6 therefore ships a document that satisfies the bullet rather than one that deliberately does not,
and nothing here blocks. `20-contract.md`'s `U5` was closed against that edit on 2026-08-07; its
heading is retained unchanged because three documents cite the anchor.

The same edit closed `U10`, whose motion clause the brief now carries in `P3`'s narrowed wording. It
had no entry in this section.

**A third of this shape opened on 2026-08-21 and closed on 2026-12-19 without a brief edit:**
[`U11`](20-contract.md#u11--x1s-derivation-clause-is-narrowed-to-the-apex-pending-an-owner-edit-to-the-brief)
narrowed `X1`'s derivation clause to the apex while `/cv/` and `/portfolio/` carried authored figures.
The 2026-12-19 amendment withdrew those routes, so `X1` applies to every route again and agrees with
the brief as written. The tree still serves the narrowed form until [`S22`](#s22--the-site-stops-carrying-its-own-cv-and-portfolio)
removes the two documents; nothing here is pending on the owner.

## The publication CI

**Since 2026-12-23 the `deploy` job deploys and checks the Contact Worker before it triggers the site's
redeploy** (`W9`), and stops there if the Worker does not answer for the commit. Preview publication has
no Worker step.

The job graph below is derived from [`10-design.md`](10-design.md)'s ordering invariant `V7` and its
*Concurrency and ordering* section. It is recorded here so the shape is not re-derived per slice; it is
not itself a slice, and it allocates no number.

```
typecheck-and-test ──┬──► build ──┬──────────────────► publish-preview
                     │            └──┬──► image
                     └──► link-check ┘
```

`publish-preview` and `image` each call a reusable workflow of the shared GitHub Actions library:
`publish-preview` its Pages workflow, which deploys `build`'s tree unbuilt; `image` its container
workflow, whose `Build` job builds and gates the image, `Publish` job checks the branch head and pushes, and `Deploy` job triggers the redeploy and
reads the endpoint back. This graph named `image-gate` and `publish-release` as jobs of this
repository until 2026-10-16, after `ci.yml` had already folded both into `image`.

`publish-preview` is a leaf. It joins nothing downstream — the
two branches never converge, on the 2026-08-08 ruling recorded in
[`90-decisions.md`](90-decisions.md).

**`link-check` hangs off `typecheck-and-test`, not off `build`.** It runs over `resolvedHomes` of the
validated inventory and never reads the emitted tree, so it needs the content gate and not the
artifact. This graph drew it under `build`, and omitted `typecheck-and-test` altogether, until
2026-08-20; `.github/workflows/ci.yml` is the canonical statement and has read this way since S3.

| Job | Discharges | Runs on | Delivered by |
|---|---|---|---|
| `typecheck-and-test` — the content gate, the derivations, and every offline unit assertion | `C1`–`C15`, `P1`, `P5`–`P7`, `X1`, `X3`–`X10` | push + all PRs | S1, and every slice since |
| `build` — emit, `finalizeArtifact`, offline assertions, browser capture | `A5`, `R1`–`R3`, `R5`, `R6`, `V1`, `V2`, `V3`, `V13`, `V16`, `X4` | push + all PRs | S6, S7, S8, S12 |
| `image` — build, run and gate the image before any push; then branch-head check, push of the gated image, redeploy trigger, endpoint read-back | `V10`, `V11` (image half), `V12` (container half); then `V6`, `V8` (site half), `V9`, `V14`, `V15` | push + all PRs (gate); main push (the rest) | S9, S10 |
| `link-check` — **already implemented** | `V4` | push + same-repo PRs | S3 |
| `publish-preview` — branch-head check, Pages deploy, Pages read-back, in one concurrency group; no release gate precedes publication | `V6`, `V8` (preview half), `V11` (Pages half), `V12` (Pages half) | main push | S10 |

Three constraints follow from the design rather than from preference. A slice that re-decides any of
them fails silently:

1. **Publication is two jobs, and each checks the branch head immediately before moving its
   target.** This read "`publish` is one job" until 2026-08-07, on the design's holding that two
   publication targets are not two critical sections. Preview publication depends only on `build`; it
   does not wait on the image gate or `link-check`. An interleaving across runs is therefore reachable:
   `A`'s preview, `B`'s preview, then `A`'s release. **The release's branch-head check, immediately
   before the push, is what makes that safe**, stopping `A`'s release cleanly because `A` is no longer
   head. The two jobs shared one concurrency group
   until 2026-10-16; they now share none, and nothing orders a preview publish against a release
   publish — see [`10-design.md`](10-design.md) § *Concurrency and ordering*.
2. **The preview's group does not cancel in progress.** Cancelling mid-publish produces the torn
   state the critical section exists to prevent. The design's mechanism for stopping a superseded
   run is the branch-head check — a clean stop — not cancellation. The release holds no group, so it
   cannot be cancelled mid-publish by one; what it gives up instead is ordering between its redeploy
   and its read-back.
3. **The gated image is carried, never rebuilt.** The gate precedes the push and the push follows the
   branch-head check, so the image crosses a job boundary. Rebuilding breaks *the gated image is the
   pushed image*; a staging tag would be a registry write before the branch-head check, which the
   design forbids. That leaves saving and reloading it, with the digest asserted across the boundary.

**All four choices this section named are made, and each is logged.** `U7` settled the base image and
file server on 2026-08-06; `U3`, the attestation mechanism, is withdrawn. The two this document carried as
first acceptance criteria were answered the same day and are recorded in
[`90-decisions.md`](90-decisions.md): the browser driver for `V2` is **Playwright driving Chromium
headless over a local static HTTP server rather than `file://`** (`S8.1`), and the image build and push
mechanism is **GHCR, tagged with the full commit id, with the registry write scoped to
the release's push alone** (`S9.1`; today `image`'s `Publish` job). Making the decision a slice's own first criterion rather than a
warning in prose is what got both answered before either slice wrote code; that is the shape a future
mechanism choice should take.
---

## Next

**As of 2026-12-25:** `S38` and `S39` can start now, in either order, and `S33` to `S35` follow `S38`
and the presentation package. `S36` to `S39` have no tracker items yet. What follows is this section as it stood before.

**`/track`, in a fresh session.** This pass appended [`S21`](#s21--old-cv-and-portfolio-links-land-on-the-portfolio-site),
[`S22`](#s22--the-site-stops-carrying-its-own-cv-and-portfolio) and
[`S23`](#s23--the-masthead-matches-the-journal-and-the-portfolio-site) under
[`## Outstanding`](#outstanding), and none has a tracker item yet. Once they do, the `## Open` entry in
[`90-decisions.md`](90-decisions.md) that staged this work has a carrier and comes out.

**`S21` and `S22` could be built first; `S23` waited.** It waited on the masthead package's first published
release, which belongs to `SubZeroDev.Platform.UI.Masthead` and is planned there, not here. Release 0.0.2
was published on 2026-12-21, and `S23` adopts it.

**Removal is not ordered behind the Portfolio site.** `S21` and `S22` may land before
`portfolio.subzerodev.com` serves the CV from the `Data` repository, on the owner's ruling recorded in
[`90-decisions.md`](90-decisions.md), 2026-12-19. That is an accepted risk, not an omission.

**What remains under [`## Blocked`](#blocked):** `U9`'s Verification surface for `P2`–`P4` over the
page body (`S25` covered the masthead),
the scheduled post-deploy link re-check (*Open question* 6), and the foreclosed TLS question.

## S49 — An application is published from `Data`

Delivers: a real application page on the release site, from a document `Data` publishes.

Touches: Tools — the fetch and the build's input. CI. Brief — the named exception.

Depends on: S48.

Acceptance:
  - S49.1 The build draws exactly the documents the pin names, and fails on a missing or different one. (`tests/tooling/applications-pin.test.ts`)
  - S49.2 The fetch is the only networked step, and refuses another digest, a missing file or a malformed pin.
  - S49.3 A released application page is marked `noindex, nofollow`, and no other page or file of the release names it. (`tests/build/application-unlisted.test.ts`)
  - S49.4 Every diagram has its picture and its text, and the built pages read back against the document: each picture's words, sizes and arrows against its source, and the same content after hydration. (`tools/verify-application-preview.ts`, `tests/build/drawing-check.test.ts`)
  - S49.5 A pinned document, released or private, is a regular file whose slug is its name. (`tests/tooling/applications-pin.test.ts`, `tests/build/application-pages.test.ts`)

Out of scope: a menu link or listing; a PDF of a page.

## S50 — Contact can offer three more ways to get in touch, each off until it is turned on

Delivers: `/contact/` can show a chat, a WhatsApp and a booking link above the form, and the Consulting
Overview the booking link, from one file that has all three off.

Touches: Content — the document, its validator, `checkedLinks`. App — the build and the Contact page.
Composition — the Consulting Overview. Presentation — the styles.

Depends on: S41.

Acceptance:
  - S50.1 `site/contact-channels.json` is accepted or refused as a whole, with fixtures both ways. (`tests/content/contact-channels.test.ts`)
  - S50.2 A phone number is refused as the WhatsApp contact, written plainly or dressed as a name (`C24`).
  - S50.3 The link gate covers each channel that is on, and never the chat widget's own address (`C17`).
  - S50.4 The booking link is one event at a known provider, and is on `/contact/` and the Consulting Overview alone (`X19`).
  - S50.5 With a channel off, its address is nowhere in the published tree and nothing of it is on a page; with all of them off, `/contact/` is the page it was. (`tests/build/contact-channels.test.ts`)
  - S50.6 With all of them on, no page requests anything more when it loads, the links work with scripting off, and the form still sends (`W11`).

Out of scope: payments, prices, availability, an embedded calendar, a chat on every page.

## S51 — The chat opens inside the page

Delivers: a reader on the release site chats without leaving the page, and keeps the conversation while
moving around the site.

Touches: App — the panel. Presentation — its styles.

Depends on: S50.

Acceptance:
  - S51.1 Opening it creates one sandboxed frame in the page's theme, and adds no script of the chat's to the page (`W12`).
  - S51.2 It opens, hides and returns the focus by keyboard alone (`W13`).
  - S51.3 The frame, its conversation and the unread count survive navigation (`W13`).
  - S51.4 A reload in the same tab continues the conversation, and nothing is stored before the chat is opened (`W13`).
  - S51.5 A message from the page, from another frame or in another shape changes nothing (`W12`).
  - S51.6 A chat that does not load says so and offers another way.
  - S51.7 On another origin, and on a modified click, the link opens a new tab.
  - S51.8 At 1440px, 390px and 320px, in both themes, it fits the window, nothing scrolls sideways and `axe-core` finds nothing.

Out of scope: Chatwoot's deployment, which is `SubZeroDev.Infra`'s; the inside of the chat, which is Chatwoot's.

## S52 — Each channel is turned on once it is proven

Delivers: the channels the owner wants, live, each after its own check.

Touches: `site/contact-channels.json`, one channel at a time.

Depends on: S50, S51, and an account for each channel, which the owner makes.

Acceptance (the owner's checks, `V24`; steps in [`docs/contact-channels.md`](../docs/contact-channels.md)):
  - S52.1 Chat: a message from the live site reaches the owner's phone, locked and unlocked; the reply shows on the page; and a reply after the visitor has left arrives by email.
  - S52.2 WhatsApp: from an account and device that do not know the owner, neither the link, the profile nor a conversation shows the number.
  - S52.3 Booking: a booking from another time zone lands in the calendar at the right hour, a busy hour is not offered, and moving and cancelling work.
  - S52.4 After each, a message sent with the form still arrives.

## S53 — The chat is offered from every page

Delivers: a reader on any page of the release site can start a chat from a button in the bottom corner.

Touches: App — the button. Presentation — its styles.

Depends on: S51, and the chat turned on (S52).

Acceptance:
  - S53.1 At desktop and phone widths every page, `/investors/` included, shows the button, it rests on no link, button or field at the top or the end of the page, and nothing is asked of the chat until it is pressed (`W12`, `W13`).

Out of scope: the Journal and Portfolio sites.
