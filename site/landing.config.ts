// Adapter — the module the package CLI loads (contract's Adapter section;
// S6, widened by S15). It is the only importer of Composition and of
// `themeColor`/`iconDataUri` from Presentation. Imports exactly:
// Composition, the external package, Content's two document validators,
// `BuildContext`, `Inventory`, `Testimonials` and `parseCommitId`, and
// Presentation's `themeColor` and `iconDataUri`. From S30 also Content's
// `pitchDeckBaselineValidator`, `parsePitchDeckPin` and the types
// `PitchDeckBaseline` and `PitchDeckPin` (A3), and the deck's pin file.
//
// Adapter declares the two build-time JSON sources and hands each its
// validator; the package's loader is what invokes them, once per document,
// before `compose` runs. So Adapter no longer *calls* `validateInventory` or
// `validateTestimonials` itself — `src/content/documents.ts` holds those call
// sites, inside the validators declared here. `A3`, `A5` and `C14` in
// `design/20-contract.md` describe that arrangement as it now stands;
// `/reconcile` brought them to it on 2026-08-20.
//
// PLACEHOLDER COPY: the apex route's `title`, `description`
// and Open Graph fields below are deliberate placeholders. Leave them
// unchanged.

import { defineLandingPage, defineLandingPageData } from "subzerodev-platform-ui-landing-page";
import type { LandingPageConfig } from "subzerodev-platform-ui-landing-page";

import { composeApex, composeContact, composeInvestors, composeMiss } from "../src/composition";
import {
  parseCommitId,
  parsePitchDeckPin,
  pitchDeckBaselineValidator,
  projectsDocumentValidator,
  testimonialsDocumentValidator,
} from "../src/content";
import type { BuildContext, Inventory, PitchDeckBaseline, Testimonials } from "../src/content";
import { iconDataUri, themeColor } from "../src/presentation";
import pinFile from "./pitch-deck.pin.json";

export const origin = "https://subzerodev.com" as const;

// RoutePath (contract § Route, A4) — narrows config.routes' path to the
// values this Adapter declares, so an undeclared route path fails typecheck
// rather than relying on review (issue #52). `satisfies` checks membership without
// widening past the exact literal each constant carries per the contract's
// own signatures (design/20-contract.md § Public signatures § Adapter — cited
// by section, never by line: line numbers rot on every amendment).
export type RoutePath = "/" | "/investors/" | "/404/";
export const apexPath = "/" as const satisfies RoutePath;
export const investorsPath = "/investors/" as const satisfies RoutePath;
export const missPath = "/404/" as const satisfies RoutePath;
const contactPreviewPath = "/contact/" as const;
const contactPreview = process.env.SUBZERODEV_CONTACT_PREVIEW === "1";

function buildContext(): BuildContext {
  const rawCommit = process.env.GITHUB_SHA ?? "";
  const commit = parseCommitId(rawCommit);
  if (commit === null) {
    console.error(
      `GITHUB_SHA ("${rawCommit}") is not a forty-character lowercase hex commit id; refusing to build.`,
    );
    process.exit(1);
  }
  return { commit, utcYear: new Date().getUTCFullYear() as BuildContext["utcYear"] };
}

// The deck's pin (A8): read once, like the commit, and refused the same way when malformed. The
// baseline validator cannot judge the baseline without it.
const pitchDeckPin = parsePitchDeckPin(pinFile);
if (pitchDeckPin === null) {
  console.error(
    "site/pitch-deck.pin.json is not exactly a forty-character lowercase hex commit and a 64-digit lowercase hex sha256; refusing to build.",
  );
  process.exit(1);
}

const context = buildContext();
// /cv/ and /portfolio/ are not routes: they are redirect documents that
// Artifact writes after the build (R8), so Adapter declares no source for
// either page's content.
function compose({
  projects,
  testimonials,
  pitchDeck,
}: {
  projects: Inventory;
  testimonials: Testimonials;
  pitchDeck: PitchDeckBaseline;
}): LandingPageConfig {
  const apex = composeApex(projects, testimonials, origin, contactPreview);
  const investors = composeInvestors(pitchDeck, projects, origin, contactPreview);
  const miss = composeMiss();
  const contact = contactPreview ? composeContact(projects, origin) : undefined;
  return defineLandingPage({
  routes: [
    {
      path: apexPath,
      body: apex.bodyHtml,
      stylesheet: apex.stylesheet,
      metadata: {
        title: "SubZeroDev (placeholder title — replace before publication)",
        description:
          "Placeholder description for the SubZeroDev apex — replace before publication.",
        canonicalUrl: `${origin}${apexPath}`,
        openGraph: {
          title: "SubZeroDev (placeholder Open Graph title — replace before publication)",
          description:
            "Placeholder Open Graph description for the SubZeroDev apex — replace before publication.",
          type: "website",
          url: `${origin}${apexPath}`,
        },
        themeColor,
        icons: [{ rel: "icon", href: iconDataUri }],
      },
    },
    {
      // A4: the title, the description and the Open Graph pair are the baseline deck's; every other
      // metadata rule is the apex's.
      path: investorsPath,
      body: investors.bodyHtml,
      stylesheet: investors.stylesheet,
      metadata: {
        title: pitchDeck.deck.title,
        description: pitchDeck.deck.description,
        canonicalUrl: `${origin}${investorsPath}`,
        openGraph: {
          title: pitchDeck.deck.title,
          description: pitchDeck.deck.description,
          type: "website",
          url: `${origin}${investorsPath}`,
        },
        themeColor,
        icons: [{ rel: "icon", href: iconDataUri }],
      },
    },
    ...(contact
      ? [{
          path: contactPreviewPath,
          body: contact.bodyHtml,
          stylesheet: contact.stylesheet,
          metadata: {
            title: "Get in Touch | SubZeroDev",
            description: "Get in touch about consulting, a job opportunity, or a personal message.",
            canonicalUrl: `${origin}${contactPreviewPath}`,
            themeColor,
            icons: [{ rel: "icon" as const, href: iconDataUri }],
          },
        }]
      : []),
    {
      path: missPath,
      body: miss.bodyHtml,
      stylesheet: miss.stylesheet,
      metadata: {
        title: "404 — Nothing Is Missing | SubZeroDev",
        description: "This page was never built. There was nothing here to begin with.",
        canonicalUrl: `${origin}${missPath}`,
        openGraph: {
          title: "404 — Nothing Is Missing | SubZeroDev",
          description: "This page was never built. There was nothing here to begin with.",
          type: "website",
          url: `${origin}${missPath}`,
        },
        themeColor,
        icons: [{ rel: "icon", href: iconDataUri }],
      },
    },
  ],
  });
}

export default defineLandingPageData(
  {
    projects: { id: "projects", validate: projectsDocumentValidator(context) },
    testimonials: { id: "testimonials", validate: testimonialsDocumentValidator },
    pitchDeck: { id: "pitchDeck", validate: pitchDeckBaselineValidator(pitchDeckPin) },
  },
  compose,
);
