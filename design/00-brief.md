# Brief — SubZeroDev.com

> Written by me, not by a model. A model may interrogate it (`/brief-check`) but not author it.

> **Provenance, 2026-08-05.** Transcribed from decisions I gave in session, from
> [`Idea.md`](../Idea.md), and from facts a model verified against the live sites rather than
> asserted. **The wording throughout is a model's; the decisions and the source material are mine.**
> Rewrite the prose in my own voice before treating this as authored. This notice comes out when I
> have.

> **Amended 2026-12-19**, on decisions I gave in session: the CV and portfolio leave this site for
> `portfolio.subzerodev.com`, `/cv/` and `/portfolio/` become redirect documents, and the masthead
> comes from one shared package. The wording of each amended clause is a model's, as above.

> **Amended 2026-12-20**, on decisions I gave in session: the masthead package is general-purpose
> rather than SubZeroDev's own, and the ecosystem link row and the shared look come from its SubZeroDev
> preset. The wording is a model's, as above.

> **Amended 2026-12-21**, on decisions I gave in session: this site gains one investor introduction at
> `/investors/`, its content belongs to the `Data` repository and is read from there as JSON, and that
> page alone may make one request after it loads. The wording is a model's, as above.

> **Amended 2026-12-22**, on decisions I gave in session after the presentation evaluation: the deck is
> drawn by a reusable presentation package of its own repository, every field is on its slide, and the
> page offers the deck as a PDF and a PowerPoint file. The wording is a model's, as above.

> **Amended 2026-12-25**, to record what I shipped on 2026-12-23 and 2026-12-24 (pull requests 182 to
> 186): the site is one React app whose sections are pages of their own, and the Contact form sends me
> an email. The wording is a model's, as above.

> **Amended 2026-12-25**, on decisions I gave in session: this site gains an In the Wild page, which
> lists the projects that have a site of their own with a picture of each. The wording is a model's, as
> above.

> **Amended 2026-12-25**, on decisions I gave in session: this site gains a Consulting page at
> `/consulting/`, on this site and not on a subdomain of its own. The wording is a model's, as above.

> **Amended 2026-12-26**, on decisions I gave in session: this site's container also serves my podcast, a
> feed and MP3 files, on a hostname of its own. The wording is a model's, as above.

> **Amended 2026-12-27**, on decisions I gave in session: a release waits for no approval, and project
> statuses are no longer attested per commit. The wording is a model's, as above.

> **Amended 2026-12-27**, on decisions I gave in session: `/contact/` may also offer a live chat on a
> Chatwoot I host, a WhatsApp link that never carries my number, and a link to book a consultation. Each
> stays off until I turn it on. The wording is a model's, as above.

> **Amended 2026-12-30**, on decisions I gave in session: the podcast's hostname also has a front page, at
> its root, shipped in this site's image. The wording is a model's, as above.

> **Amended 2026-12-30**, on decisions I gave in session: JobHunter's private pages and downloads are
> served through this site by a request-time handler. The public site stays static. The wording is a
> model's, as above.

## Problem

[`Idea.md`](../Idea.md) sets out a company philosophy, a voice, a lifecycle, a genre system and a name
with a joke buried in it. **No page anywhere expresses any of it.**

Twelve project subdomains serve live sites, and each speaks in its own genre — the engine as
documentary, the platform as a status page, the blog as a journal. Nothing speaks as the company.
There is no page that says what SubZeroDev is, why any of it exists, or how one project became the
next. The apex is where that belongs and it is empty.

A visitor who arrives at the apex — from a business card, a commit trailer, a search result, my own
address bar — finds nothing, and has no route to the work.

## Who it is for

Four audiences, deliberately unranked:

- developers evaluating the projects
- recruiters and hiring managers assessing me through the work
- prospective clients
- me, as a personal index across the subdomains

A manifesto serves all four without compromise, because the manifesto *is* the evidence — which is
not true of a project index, where each audience wants a different framing. A fifth audience,
prospective investors and commercial partners, has its own page at `/investors/` (amended 2026-12-21);
the apex is not written for them and does not change for them. Single author. Expert.
Traffic is assumed negligible and is not designed for.

## Non-goals

The binding list. Out of scope for every agent, permanently, until this file changes.

- **The Contact form sends one email to me and does nothing else** (amended 2026-12-25; it was a
  preview that sent nothing until 2026-12-23). A visitor picks a topic, writes a message and presses
  Send, and the message reaches my inbox with their address to reply to. The site keeps no copy of it.
  There is no subscribe box or newsletter. On the Pages preview the same form sends nothing and says so.
- **Three other ways to reach me, and nothing beyond a way in** (amended 2026-12-27). `/contact/` may
  offer a live chat, WhatsApp and a booking link, each off until I turn it on. The chat runs on a
  Chatwoot I host on my own server, opens only when a visitor asks for it, shows honestly when I am away,
  and never opens by itself or answers as a machine pretending to be me. **My phone number appears
  nowhere**, in no page, address, file or setting of this site. Booking is a link to one event at a
  booking service; payments, prices and my availability stay off this site. The form is always there
  whatever else is on.
- **No analytics, no cookie banner, no consent surface, and no third-party script but one** (amended
  2026-12-25). The one is Cloudflare Turnstile, the spam check in front of the Contact form. It loads
  only where the form can send, and only once a visitor has opened `/contact/`. The chat adds no script to
  any page (amended 2026-12-27): it is a separate document from my own server, in a sandboxed frame that
  is created only when a visitor opens it.
- **The React app loads one same-origin JavaScript bundle.** The app's routes are prerendered and
  use inline styles and icons. Additional load-triggered requests are limited to the cases below.
  User-initiated navigation through an outbound link is excluded.

  **One exception, scoped to two documents** (amended 2026-12-19): the redirect documents at `/cv/` and
  `/portfolio/` each trigger exactly one load-triggered request, a navigation to that document's own
  target on `portfolio.subzerodev.com`, and nothing else. Every other document on this site is bound by
  the clause above as written, except as the next paragraph says.

  **A second exception, scoped to one document and one address** (amended 2026-12-21): `/investors/`
  makes one request after it loads, a read of the published pitch-deck JSON from the `Data` repository's
  GitHub Pages address, and nothing else. It sends no credentials, does not retry and does not poll, and
  it is limited in both size and time. The page is complete before that request is made and stays
  complete if it fails.

  **A third exception, scoped to one page** (amended 2026-12-25): on the release site, `/contact/` asks
  this site's own contact address whether it is ready, then loads Turnstile, which makes the requests
  its check needs. Nothing the visitor typed is sent until they press Send. On any other address,
  including the Pages preview, `/contact/` makes neither request.

  **A fourth exception, scoped to one page** (amended 2026-12-25): `/in-the-wild/` loads its own
  pictures, image files served by this site from its own address, and only when that page is viewed.
  They are committed here, taken by hand from each project's site. The build reads no network for them.

  **The contact channels are not an exception** (amended 2026-12-27): none of them requests anything
  when a page loads.
- **No content derived from sibling repositories.** The project list is hand-authored here. No
  build-time read of another repo's tree, no API call, no git dependency, no network in the build.
  The ecosystem link row from the masthead package's SubZeroDev preset, admitted under the next
  clause, is one exception (amended 2026-12-19; the preset named 2026-12-20). The other is the pitch
  deck at `/investors/` (amended 2026-12-21), whose words, order and links belong to the `Data`
  repository. The copy of it inside the built page is fetched in a step before the build, from one exact
  `Data` commit and checked against a recorded digest. The build reads no network and checks that copy
  against the same record again, so it cannot publish a stale or altered one.
- **No new cross-repo contract.** Projects do not publish a manifest for this site to consume.

  **One exception, named rather than general** (amended 2026-12-19): the shared masthead package, the
  single source of the masthead that this site, the Journal and the Portfolio site all render. It is a
  versioned package pinned to an exact version and consumed at build time only, the way this site
  already consumes the landing-page package. It is general-purpose (amended 2026-12-20): its core
  owns the masthead's markup and its structural styles and knows nothing about SubZeroDev, and a
  SubZeroDev preset in the same package carries the ecosystem link row and the theme values the three
  sites share. This site renders the masthead with that preset and supplies its own brand, meta line,
  slogan and section tabs. The ecosystem link row is therefore the one piece of rendered content this
  site takes from another repository. The project list, every page's copy and every derived figure stay hand-authored or
  derived here, and *no content derived from sibling repositories* still binds them.

  **A second exception, also named** (amended 2026-12-21): the pitch-deck document. `Data` publishes one
  JSON document for this site's `/investors/` page, and both repositories check it with the same
  validator, which this repository owns. It covers that one document and that one page. It is not a
  general way for this site to take content from `Data`. A reusable deck component was deferred until
  the first implementation existed (amended 2026-12-22): that implementation is now extracted into
  `SubZeroDev.Platform.UI.Presentation`, which draws the deck at `/investors/` and makes its PDF and
  PowerPoint file. Like the masthead package it is versioned, pinned to an exact version and consumed at
  build time; its stylesheet and slide controller are inlined into the page, and it holds no content of
  its own. The deck's words still come only from `Data`.

  **A third exception, also named** (amended 2026-12-26): application documents. `Data` publishes them
  for the pages at `/applications/`, and `site/applications.pin.json` names each one's exact commit and
  digest. They are fetched in a step before the build and checked again by it, as the pitch deck is.

  **A fourth exception, also named** (amended 2026-12-30): JobHunter's private application packages. The
  private handler named below asks JobHunter for them when a request arrives. Nothing from JobHunter is
  read by the build or committed here.
- **This site does not replace, restate or duplicate any project's own site.** It routes to them.
  That includes the CV and the portfolio, which live on `portfolio.subzerodev.com` (amended
  2026-12-19; they were routes of this site from 2026-08-21). A JobHunter private application package,
  including the CV tailored for one employer, is not that CV or portfolio (amended 2026-12-30).
- **No blog, no changelog route, no documentation.** Those live where they already live.
- **Not the interactive excuse generator.** A 404 route is in scope; the generator named in
  `Idea.md`'s company story is a product in its own right and gets its own repository.
- **Domain, DNS, TLS and the configuration of anything this site is placed behind are out of scope.**
  Settled outside this design and outside every slice under it. No agent touches them and no
  acceptance criterion requires changing them. That covers the domain and its DNS records, TLS
  termination, and any reverse proxy or host the deployment sits behind — an agent may not decide
  what terminates TLS in front of this site, or configure the thing that does.

  **The deployment artifact this repository publishes is in scope and is this repository's to own**:
  the Compose file that runs the published image, the CI step that triggers its redeploy, and the
  endpoint that redeploy is verified against. The boundary is the artifact — this repository declares
  what it ships, how it is redeployed, and **the one network its container shares with the stack's
  tunnel connector, declared by its own Compose file for those two alone** (amended 2026-12-12: it was
  an already-existing network attached to by name, until Infra moved every stack off the shared
  `proxy-net`). It declares nothing else about that network: not what terminates TLS in front of it,
  and not the configuration of the thing that does. Nothing else joins it, so the old clause about
  what else is on the network no longer has anything to cover. Declaring a network is not
  configuring what fronts this site — the sentence above still binds, and Q7 stays foreclosed.

  **One thing in front of the site is this repository's too, named rather than general** (amended
  2026-12-25): the Contact Worker, a Cloudflare Worker that answers `/api/contact` on the apex and on
  `www` and no other path. This repository owns its code, its two routes and the CI step that deploys
  it. The zone, its DNS, its TLS, the Turnstile widget and the verified mail addresses are set up by me
  and stay out of scope.

  **A second thing in front of the site, also named** (amended 2026-12-30): the private handler, which
  serves JobHunter's private pages and downloads. It asks JobHunter on every request whether access is
  allowed, and serves nothing if access is denied or JobHunter is unavailable. Private responses forbid
  browser and CDN storage. It keeps no copy of a package, and private package files are never in this
  repository, the public build or the image. This repository owns its code, its routes and the CI step
  that deploys it. The zone, its DNS and its TLS stay out of scope.

  **The podcast's files are served by this site's container** (amended 2026-12-26), on
  `podcasts.subzerodev.com` and on no other hostname, each show under a path of its own (the blog's is
  `/blog`). This repository owns that nginx server, the
  read-only mount of the folder it serves and the tunnel route to it. It does not own the files: they are
  published into the folder from `SubZeroDev.Workflows`, which also owns the account that may write them.

  Observable behaviour of a deployed target may still be verified, including its response to an
  unknown path.

## Definition of done

- The release site is deployed and serves the page, verified by polling its endpoint until the
  response carries the exact commit's build marker and then reading that response — never inferred
  from a merged pull request or a published image.
- **There are two publication targets and they serve identical bytes.** GitHub Pages is the
  preview/development publication, deployed every commit; a container image is the release. Pages is read back
  after publication to verify its marker, bytes and unknown-path behaviour, but that verification does not turn it into a release. Byte
  identity between the targets is asserted rather than assumed, because a preview serving different
  bytes from the release proves nothing about the release. The release is gated in CI before it is
  published, and no image tag is announced until the push succeeds and the tag resolves.
- The runtime-request non-goal above is asserted with a browser network log against the built output
  rather than by source inspection.
- Every outbound project link resolves, asserted by a networked CI verification step that is
  separate from the network-free build and goes red when one stops.
- **Every status shown against a project is true when I author it** (amended 2026-12-27). Merging to
  `main` is my statement that it is, and no step between the merge and the release asks a person to
  confirm it. The site does not claim to observe later changes to other sites.
- Every page carries its own title, meta description, canonical URL, Open Graph and X/Twitter
  metadata and an icon set — asserted against the built HTML. It carries no `<noscript>` content: that element renders
  precisely when scripting is off, and on a document that needs no scripting there is no fallback for
  it to describe.
- **JobHunter's private pages and downloads are served only when JobHunter allows the request**
  (amended 2026-12-30). A revoked link, a denied request and an unreachable JobHunter each serve nothing;
  responses forbid browser and CDN storage; and the public build holds no private package file. Private
  pages are not part of either publication's built files and are not indexed, so the rules here about
  identical bytes and per-page metadata do not cover them.
- A 404 route exists, is on-voice, and is served for an unknown path at the apex.
- **`/cv/` and `/portfolio/` are static redirect documents, not content routes** (amended
  2026-12-19). Each sends a visitor on to `https://portfolio.subzerodev.com/` — the site, not a page
  within it, on the owner's ruling of 2026-12-19 — without scripting, carries a plain link to the same address for a browser that does not follow the
  redirect, and is served with identical bytes by both publication targets. Neither carries any CV or
  portfolio content.
- **The masthead matches the Journal's and the Portfolio site's** (amended 2026-12-19). It is
  rendered by the shared masthead package at the exact pinned version, with its SubZeroDev preset's
  ecosystem row and theme (amended 2026-12-20), carries the brand
  `SubZeroDev`, and uses this site's eight menu pages as its local navigation row (amended 2026-12-25). The page-level
  headings follow the same shared style. The legibility, motion and keyboard requirements below
  apply to the masthead as they apply to the rest of the page.
- **The site is eight menu pages under one menu** (amended 2026-12-25): Effortless Action at `/`, The Echo
  System at `/ecosystem/`, In the Wild at `/in-the-wild/`, Contamination at `/contamination/`, Testimonials at `/testimonials/`, Consulting
  at `/consulting/`, For Investors at `/investors/` and Contact at `/contact/`. Each has its own address that can be opened,
  shared, bookmarked and indexed directly, and each arrives with its content already in the HTML. Going
  from one to another keeps the masthead in place and loads no new document. A bookmark to one of the
  old sections of the single apex document (`/#echo-system` and the like) still arrives at its page.
- **`/consulting/` says what the consultancy offers** (amended 2026-12-25): a short overview, and
  under it pages for the services, the engagement models, the case studies and the engineering in
  practice, reached from a second row of links. It is one entry in the menu, and every page under it has
  its own address. It covers both the direct and the agency route and where to get in touch. Previous
  employment is kept apart from independent SubZeroDev work, and neither is presented as a SubZeroDev
  client engagement or as adoption by anyone else. It publishes no price. A statement about my past work
  appears only once I have approved it. Its words are written in this repository.
- **`/in-the-wild/` lists every project that has a site of its own** (amended 2026-12-25), grouped by
  kind: each under its own subheading, with a short line, a link to its site and a picture of that
  site. It also lists other published sites I name, whether or not the project list holds them.
- **Testimonials is a fixed collection on a page of its own** (amended 2026-12-25; it was a section of
  the single apex document from 2026-08-10). The quotes are
  fabricated, save where one is genuinely citable and carries its citation. The section is presented
  with the same corporate seriousness as the rest of the site and names nothing on it as fictional,
  satirical or fake. Its quotes are grouped by who is speaking, with the same tabs, search and count as
  the project pages (amended 2026-12-26).
- **`/investors/` serves the investor introduction** (amended 2026-12-21). Its content is owned by the
  `Data` repository and none of it is written in this one. **It is a deck first** (amended 2026-12-21,
  on the owner's clarification that the scrolling document was only the fallback): with scripting on it
  opens as slides, one section to a widescreen stage, with the controls, slide picker and full screen.
  From 2026-12-22 each slide is drawn by one of the presentation package's templates and shows every
  field of its section, so there is no separate detail view, and the page offers the deck as a PDF and
  as an editable PowerPoint file, each naming the version it came from. The scrolling document is the secondary
  view and what a reader without scripting gets. It reads in full with scripting off. An
  approved change published by `Data` appears on the page without this site being rebuilt, and when that
  document cannot be read, or fails validation, the page keeps the last approved copy it was built with
  and says so. Every capability it names carries a stated status, and it states no revenue, customer
  count, valuation or funding figure. I approve its exact wording before any of it reaches a public
  repository, branches included. It is ready to send to anyone only after a wording change published in
  `Data` has been seen on the live page.
- **`/contact/` sends a message that arrives** (amended 2026-12-25). The page says a message was sent
  only when the mail service has accepted it. Anything else keeps what the visitor wrote and says it
  could not be confirmed. The address messages go to appears nowhere in the site or the repository. It
  is done when a message sent from the live page has reached my inbox and a reply to it goes to the
  sender. A visitor without scripting cannot send, and the page tells them so.
- The page is legible in greyscale, **moves** nothing under `prefers-reduced-motion: reduce`, and is
  keyboard-traversable in visual order. Moves means no transform, translation, scale, rotation,
  position change or scroll behaviour, animated or transitioned. A transition of a non-positional
  property — a colour change on hover or focus — is not motion and is permitted. The preference
  addresses vestibular motion rather than change as such.
- No count, project total or figure anywhere on the page is a typed literal. The pitch deck's figures
  are the exception (amended 2026-12-21): they are statements about my career, authored and approved in
  `Data`.

## Environment

Static pages, and two small services beside them (amended 2026-12-30; one from 2026-12-25). The pages have no server-side
runtime, no persisted state and no application concurrency. The release is
delivered by a container, and that container is a **delivery wrapper, not a runtime**: it serves a
read-only tree, executes nothing per request, holds no state, and adds nothing to the bytes it serves.
A static file server inside it is not an application. It serves one folder that is not in the image,
the podcast's, read-only and on the podcast's own hostname (amended 2026-12-26). **Two things compute a
response** (amended 2026-12-30): the Contact Worker, for `/api/contact` alone, and the private handler,
for JobHunter's private pages and downloads alone. Neither holds any state.
CI workflow runs may overlap and must be ordered around publication.

**Hosting** (amended 2026-12-30). The public site requires static artifact hosting. Private application
links require a deployable request-time handler that can reach JobHunter.

The pages are one React app, prerendered at build time and taken over by React in the browser. This
repository builds it itself (amended 2026-12-25). `SubZeroDev.Platform.UI.LandingPage`, which built the
site until 2026-12-23, builds nothing that is published; only some tests still use it.

Single author, single deployment target, hand-authored content committed to this repository — the
pitch deck excepted, whose content is committed to `Data` (amended 2026-12-21).

Domain, DNS and hosting are settled outside this work — see *Non-goals*. The design assumes only that
a built static artifact can be published and then read back at a known address.

**Verified 2026-08-05**, and relevant because the project inventory asserts things about them: twelve
project subdomains serve live sites. `schemas.subzerodev.com` does not exist despite being referenced
in the ecosystem's docs. Lucifer Chronicles is a series on `blog.subzerodev.com` rather than a site of
its own. Ogre's Kitchen has no repository and no subdomain.

## Lifespan

Maintained for years. It is the apex of the namespace and the front door to everything else, so it
outlives any individual project on it. That justifies running the full pipeline.

## Source material

[`Idea.md`](../Idea.md) is the brand document: philosophy, method, principles, personality, writing
style, visual identity, the genre system, slogans, footer quotes, the Running Man reference, and the
manifesto. It is input to the design, not itself a design.

Four things about it are settled here rather than there:

1. **SubZeroDev's own genre is "no genre" — the plain document.** `Idea.md` assigns a genre to seven
   products and leaves the apex blank. The apex is the parent voice unstyled: typography, whitespace,
   the words. Every child takes a genre from it; it takes none.
2. **The ecosystem list keeps every entry and labels each with a true status.** `Idea.md`'s list is
   aspirational, and the house rule is that nothing may be funnier than it is true. Labels resolve
   that without pruning the characterful names.
3. **`Idea.md` lines 540–604 are an unresolved chat transcript**, not specification. They contain
   three competing drafts of an *Effortless Action* section. None is chosen. Nothing may treat any of
   them as settled copy.
4. **The testimonials section is a bounded exception to item 2's house rule, not a repeal of it.**
   `Idea.md` § *Company Personality* and § *Writing Style* ("Never exaggerate. Reality already did.")
   describe the voice everywhere else on the site, and item 2 holds everywhere else. Testimonials is
   the one section built the opposite way on purpose: its quotes are fabricated, most of them
   adversarial to SubZeroDev, and the page never says so. The joke depends on the page never breaking
   character — no "fake", "satire", "not real" or "for entertainment" label anywhere on it. Whether it
   is a section or a page of its own, as it is again since 2026-12-23, the exception is unchanged and
   scoped to it alone; the ecosystem list and everything else on the site still answer to item 2 as
   written.

   **The exception is that no fabricated quote is labelled, not that every quote is fabricated**
   (2026-08-20). Where a quote is a real line from a real SubZeroDev repository, it is used as itself
   and carries its citation — item 2's house rule reaches that far even here, because a checkable
   quote about a SubZeroDev repository is exactly the kind of thing that rule exists to prefer. The
   unlabelled character of the section is untouched: a fabricated quote is never marked as one, and
   never acquires a citation it cannot have.
