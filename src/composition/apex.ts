// Composition — the apex route (contract's `composeApex`).
//
// Deterministic and total on `Inventory`: every count and grouping is
// a Content derivation rather than a typed literal (X1), so removing a
// project from the inventory changes the total, its stage's count and the
// ecosystem grouping the next call produces. The manifesto and footer quote
// are the exception `10-design.md`'s *Copy* section names — authored prose
// living here rather than modelled as data — and every interpolated Content
// string is escaped before it reaches text position (X5). Every class
// referenced below is read from `primitives`, exactly as `composeMiss` does,
// so `stylesheetFor`'s output can never drift from what this body uses.

import { defineTheme, pageHeadingClass, renderMasthead } from "subzerodev-platform-ui-masthead";
import type { MastheadInput } from "subzerodev-platform-ui-masthead";
import {
  darkTheme,
  ecosystem,
  ecosystemLabel,
} from "subzerodev-platform-ui-masthead/presets/subzerodev";

import {
  apexFooterQuote,
  countByStage,
  ecosystemTree,
  primarySlogan,
  projectTotal,
  resolvedHomes,
  sinceYear,
  sourceUrl,
} from "../content";
import type {
  AbsoluteUrl,
  Inventory,
  Project,
  ProjectId,
  Testimonials,
} from "../content";
import { primitives, stylesheetFor } from "../presentation";
import type { BodyHtml, StylesheetText } from "../presentation";
import { renderContaminationStories } from "./contamination";
import { enhancementScript } from "./enhancement";
import { escapeHtml } from "./escape-html";
import { organizationJsonLd } from "./json-ld";
import { footerRuleCss, mastheadExtraCss, readingControlsHtml } from "./reading-controls";
import { renderTestimonials, testimonialsHeading } from "./testimonials";
import type { ComposedRoute } from "./types";

// X10 — one inline, src-free, request-free enhancement script, in addition
// to the ld+json block (X6). Built once: `enhancementScript()` is pure.
const ENHANCEMENT_SCRIPT_TAG = `<script>${enhancementScript()}</script>`;

// PLACEHOLDER COPY: the Organization block's `name` and `description` are
// placeholders, started on the owner's explicit instruction ahead of final
// copy — the same precedent as S6's route titles and descriptions
// (design/90-decisions.md, 2026-08-06). Replace before publication.
const organizationName = "SubZeroDev (placeholder name — replace before publication)";
const organizationDescription =
  "Placeholder description for the SubZeroDev organisation — replace before publication.";

// A section's anchor and its heading, in one place. The masthead's local nav
// links to the same headings, and a second copy of the heading text is a
// promise the nav and the h2 will drift. `navLabel` is the one deliberate
// exception: the testimonials section's own heading is the long joke
// sentence, and the nav needs a short tab-shaped label distinct from it,
// exactly as the imported prototype (`SubZeroDev Landing.dc.html`) gives it a
// "Testimonials" tab pointing at a different heading string. The prototype's
// `NN / Name` index line under each heading went on 2026-12-21 (S26.2): it
// painted the section's name a second time.
type Section = {
  readonly anchor: string;
  readonly heading: string;
  readonly navLabel?: string;
};

const manifestoSection: Section = {
  anchor: "effortless-action",
  heading: "Effortless Action",
};

const ecosystemSection: Section = {
  anchor: "echo-system",
  heading: "The Echo System",
};

const contaminationSection: Section = {
  anchor: "contamination",
  heading: "Contamination",
};

const testimonialsSection: Section = {
  anchor: "testimonials",
  heading: testimonialsHeading,
  navLabel: "Testimonials",
};

const sections: readonly Section[] = [
  manifestoSection,
  ecosystemSection,
  contaminationSection,
  testimonialsSection,
];

const manifestoParagraphs: readonly string[] = [
  "SubZeroDev was always meant to be a business.",
  "It took building a few things to find out what kind.",
  "Today we run a software engineering consultancy alongside our own product studio.",
  "There was no master plan.",
  "No product roadmap.",
  "We built things because they were useful, interesting, or both.",
  "One problem became a solution.",
  "One solution became infrastructure.",
  "Infrastructure became a platform.",
  "Some things became products.",
  "Others escaped and became entirely different things.",
  "Before SubZeroDev, I helped move Derivco's delivery pipelines into version-controlled YAML. Shared templates helped standardize delivery across about 430 projects in the division.",
  "A question about Jones in the Fast Lane became GodComplex. Studio gives authors a place to write campaigns, GodComplex runs their rules, and Adventures lets you play them in a browser.",
  "AgentKit puts the rules for working with coding agents in the repository itself, alongside the code. The work starts with a written design and ends with review and test evidence.",
  "That carries into the consultancy. We help teams design new systems, modernize existing ones, and improve how they ship. We stay close to the implementation so we can see whether the design holds up.",
  "We don't force ideas to fit the business.",
  "We let the business follow the ideas.",
  "We do the next interesting thing well. Then we see what happened.",
];

// Opens a top-level section: the anchor the nav targets and the heading, both
// from the one `Section` record. The heading's size, face and line height are
// the package's page-heading rule's (S26.3), the same as the Journal's.
function openSection(section: Section): string {
  return [
    `<div class="${primitives.stack.className} ${primitives.view.className}" id="${section.anchor}">`,
    `<h2 class="${pageHeadingClass}">${section.heading}</h2>`,
  ].join("");
}

function renderManifesto(): string {
  return [
    openSection(manifestoSection),
    ...manifestoParagraphs.map((paragraph) => `<p>${paragraph}</p>`),
    `<p><em>Effortless Action.</em></p>`,
    `</div>`,
  ].join("");
}

function renderProjectName(project: Project, hrefById: ReadonlyMap<ProjectId, AbsoluteUrl>): string {
  const href = hrefById.get(project.id);
  return href !== undefined
    ? `<a class="${primitives.link.className}" href="${escapeHtml(href)}">${escapeHtml(project.name)}</a>`
    : escapeHtml(project.name);
}

function renderProjectEntry(project: Project, hrefById: ReadonlyMap<ProjectId, AbsoluteUrl>): string {
  const edge =
    project.escapedFrom !== undefined
      ? ` · escaped from ${escapeHtml(project.escapedFrom)}`
      : "";
  const question =
    project.question !== undefined
      ? `<p><em>${escapeHtml(project.question)}</em></p>`
      : "";

  return [
    `<div class="${primitives.entry.className}">`,
    `<h4>${renderProjectName(project, hrefById)}</h4>`,
    `<p class="${primitives.meta.className}">${escapeHtml(project.id)} · ${project.year} · ${escapeHtml(project.stage)}${edge}</p>`,
    `<p>${escapeHtml(project.line)}</p>`,
    question,
    `</div>`,
  ].join("");
}

function renderEcosystem(inventory: Inventory, hrefById: ReadonlyMap<ProjectId, AbsoluteUrl>): string {
  const groups = ecosystemTree(inventory);
  const counts = countByStage(inventory);
  const byStage = new Map(counts.map((c) => [c.stage, c.count] as const));

  const groupHtml = groups.filter((group) => group.projects.length > 0).map((group) => {
    const count = byStage.get(group.stage) ?? 0;
    const body = `<div data-ecosystem-grid>${group.projects.map((p) => renderProjectEntry(p, hrefById)).join("")}</div>`;

    return [
      `<div class="${primitives.stack.className}" data-ecosystem-stage="${escapeHtml(group.stage)}">`,
      `<h3>${escapeHtml(group.stage)} (${count})</h3>`,
      body,
      `</div>`,
    ].join("");
  });

  return [
    openSection(ecosystemSection),
    `<p>Play a game, try a desktop preview, or explore the tools and infrastructure behind the work.</p>`,
    `<div data-ecosystem-toolbar>`,
    `<p class="${primitives.meta.className}" data-ecosystem-count>${projectTotal(inventory)} projects.</p>`,
    `<nav data-ecosystem-pages aria-label="Project pages" hidden>`,
    `<button data-ecosystem-step="previous" type="button">Previous</button>`,
    `<button data-ecosystem-step="next" type="button">Next</button>`,
    `</nav>`,
    `</div>`,
    ...groupHtml,
    `</div>`,
  ].join("");
}

function renderContamination(): string {
  return [openSection(contaminationSection), renderContaminationStories(), `</div>`].join("");
}

function renderTestimonialsSection(testimonials: Testimonials): string {
  return [openSection(testimonialsSection), renderTestimonials(testimonials), `</div>`].join("");
}

export function renderApexSections(inventory: Inventory, testimonials: Testimonials) {
  const hrefById = new Map(resolvedHomes(inventory).map((home) => [home.projectId, home.url] as const));
  return {
    "effortless-action": renderManifesto(),
    "echo-system": renderEcosystem(inventory, hrefById),
    contamination: renderContamination(),
    testimonials: renderTestimonialsSection(testimonials),
  };
}

// The preset's dark theme with no inline inset (X12, owner's ruling of 2026-12-21): the page already
// pads its own column, so the masthead's own inline padding would double it. Every other token is
// the preset's. A theme built from a consumer-supplied value is outside the package's guarantees,
// so the value is the constant "0" and nothing derived from content.
const apexThemeResult = defineTheme({ ...darkTheme.tokens, spaceInlineInset: "0" });
if (!apexThemeResult.ok) {
  throw new Error(
    `The apex masthead theme is invalid: ${apexThemeResult.errors.map((e) => `${e.code} at ${e.path}`).join("; ")}`,
  );
}
const apexTheme = apexThemeResult.value;

// Flags the preset entry that is this site, by origin: a filter, not a lookup that can fail. A
// preset with no entry at this origin yields a row with nothing current (X12 turns that red); one
// with two is the package's `current-not-unique` error (X13 turns that red first). Total: the
// comparison is on strings, so a malformed `origin` flags nothing rather than throwing.
function originOf(href: string): string {
  return new URL(href).origin;
}

// The masthead input (X12): this site's four values plus the preset's list, label and dark theme.
// `extraCss` and `slots` carry the Journal's row styling and reading controls (S27). Exported so X13's test validates exactly the value the page is
// rendered from. The package receives only the derived meta line, never an `Inventory` (X1).
export function apexMastheadInput(inventory: Inventory, origin: string, contactPreview = false): MastheadInput {
  const here = origin.replace(/\/+$/, "");
  return {
    brand: { text: "SubZeroDev", href: "./" },
    meta: `Professional uncertainty since ${sinceYear(inventory)}.`,
    slogan: primarySlogan,
    localNav: [
      ...sections.map((s) => ({ href: `#${s.anchor}`, label: s.navLabel ?? s.heading })),
      { href: "./investors/", label: "For Investors" },
      ...(contactPreview ? [{ href: "./contact/", label: "Contact" }] : []),
    ],
    ecosystem: ecosystem.map((entry) =>
      originOf(entry.href) === here ? { ...entry, current: true } : entry,
    ),
    labels: { ecosystem: ecosystemLabel },
    theme: apexTheme,
    extraCss: mastheadExtraCss,
    slots: { asideHtml: readingControlsHtml },
  };
}

export function subpageMastheadInput(
  inventory: Inventory,
  origin: string,
  currentHref: "./investors/" | "./contact/",
  contactPreview: boolean,
): MastheadInput {
  const apex = apexMastheadInput(inventory, origin, contactPreview);
  return {
    ...apex,
    brand: { ...apex.brand, href: "../" },
    localNav: (apex.localNav ?? []).map((link) =>
      link.href === currentHref
        ? { ...link, href: "./", current: true }
        : { ...link, href: `../${link.href.replace(/^\.\//, "")}` },
    ),
  };
}

// The footer's outbound row is this site's markup over the same flagged list the masthead is
// rendered from, then a Projects link to `sourceUrl`; it carries no class of the package's.
function renderFooterOutbound(input: MastheadInput, contactPreview: boolean): string {
  const link = (href: string, label: string, current: boolean): string => {
    const classAttr = current
      ? `${primitives.link.className} ${primitives["link-current"].className}`
      : primitives.link.className;
    const currentAttr = current ? ` aria-current="page"` : "";
    return `<a class="${classAttr}" href="${escapeHtml(href)}"${currentAttr}>${escapeHtml(label)}</a>`;
  };
  const entries = (input.ecosystem ?? []).map((e) => link(e.href, e.label, e.current === true));
  return [
    ...entries,
    link(sourceUrl, "Projects", false),
    ...(contactPreview ? [link("./contact/", "Get in Touch", false)] : []),
  ].join("");
}

export function composeApex(
  inventory: Inventory,
  testimonials: Testimonials,
  origin: string,
  contactPreview = false,
): ComposedRoute {
  const mastheadInput = apexMastheadInput(inventory, origin, contactPreview);
  const masthead = renderMasthead(mastheadInput);
  if (!masthead.ok) {
    // A backstop, not a path: X13 runs this same call in the test stage, before any build.
    throw new Error(
      `The apex masthead input is invalid: ${masthead.errors.map((e) => `${e.code} at ${e.path}`).join("; ")}`,
    );
  }

  const bodyHtml = [
    // First in the body, so the stored theme and size are set before anything paints (S27.2).
    ENHANCEMENT_SCRIPT_TAG,
    `<div class="${primitives.page.className}">`,
    `<div class="${primitives.stack.className}">`,
    // The package's masthead closes with its own rule.
    masthead.value.html,
    // The page's one `h1` (S24). The package's brand is a link, not a heading, so the page
    // owns its level; the sections below it are `h2`. Visually hidden (S26.1): the masthead
    // already paints the same text as its slogan.
    `<h1 class="${primitives["visually-hidden"].className}">${primarySlogan}</h1>`,
    // The four sections are siblings of the outer stack, in their own
    // order — the masthead's tab order — rather than sharing a `row`. Which one
    // is shown is Presentation's `view` primitive, in CSS (`X9`); this
    // composition writes the class and states nothing about the outcome.
    // The `row` went on 2026-08-10, in the two-day window between the fold's
    // removal (#77) and the tab switch's restoration (#79), when every section
    // was visible at once and the row put 02 beside 01 and 03 — out of order,
    // with a column of void next to the ecosystem.
    ...Object.values(renderApexSections(inventory, testimonials)),
    `<hr class="${primitives.rule.className}" />`,
    `<footer>`,
    `<div class="${primitives.bar.className}">`,
    `<p>${apexFooterQuote}</p>`,
    `<nav aria-label="Footer links">${renderFooterOutbound(mastheadInput, contactPreview)}</nav>`,
    `</div>`,
    `</footer>`,
    `</div>`,
    `</div>`,
    `<script type="application/ld+json">${organizationJsonLd(organizationName, organizationDescription, origin)}</script>`,
  ].join("") as BodyHtml;

  return {
    bodyHtml,
    stylesheet: `${stylesheetFor(bodyHtml)}\n\n${masthead.value.css}\n\n${footerRuleCss}` as StylesheetText,
  };
}
