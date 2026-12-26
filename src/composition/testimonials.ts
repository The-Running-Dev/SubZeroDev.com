// Composition — the testimonials section, rendered inline on the apex page
// rather than as its own route (design/90-decisions.md — "testimonials folds
// into the apex").
//
// Deterministic and content-agnostic: renders every entry, grouped by who is speaking and in input
// order within a group (X8), and knows nothing about who is being quoted — it takes the data as a
// parameter exactly as `renderApexSections` takes `Inventory` (C14), and carries no
// testimonial content of its own — the heading below is this site's words,
// not any quoted person's.

import { escapeHtml } from "./escape-html";
import { primitives } from "../presentation";
import { testimonialGroups } from "../content";
import type { Testimonial, Testimonials } from "../content";

const heading = "You Can Absolutely 1,000% Believe Something Written on a Page of Internet.";

function renderAttribution(testimonial: Testimonial): string {
  const lines = [
    `<p class="${primitives.meta.className}">${escapeHtml(testimonial.author)}</p>`,
    ...(testimonial.role !== undefined
      ? [`<p class="${primitives.meta.className}">${escapeHtml(testimonial.role)}</p>`]
      : []),
    ...(testimonial.organization !== undefined
      ? [`<p class="${primitives.meta.className}">${escapeHtml(testimonial.organization)}</p>`]
      : []),
    ...(testimonial.url !== undefined
      ? [
          `<p class="${primitives.meta.className}"><a class="${primitives.link.className}" href="${escapeHtml(testimonial.url)}">Source</a></p>`,
        ]
      : []),
  ];
  return `<figcaption>${lines.join("")}</figcaption>`;
}

function renderCard(testimonial: Testimonial): string {
  return [
    `<figure class="${primitives.card.className}">`,
    `<blockquote><p>${escapeHtml(testimonial.quote)}</p></blockquote>`,
    renderAttribution(testimonial),
    `</figure>`,
  ].join("");
}

// Renders the section's contents only — the `<div class="stack" id="...">`
// wrapper is `apex.ts`'s `openSection`, on the same footing every other
// section on the page uses, so the nav's fragment link and this section's id
// stay one fact rather than two. The `data-ecosystem-*` hooks are what the enhancement script
// filters by, as on the two project pages (N12).
export function renderTestimonials(testimonials: Testimonials): string {
  const sections = testimonialGroups.flatMap((group) => {
    const entries = testimonials.filter((testimonial) => testimonial.group === group);
    return entries.length ? [[
      `<div class="${primitives.stack.className}" data-ecosystem-stage="${group}">`,
      `<h2>${group} (${entries.length})</h2>`,
      `<div data-testimonials-grid>${entries.map(renderCard).join("")}</div>`,
      `</div>`,
    ].join("")] : [];
  });

  return [
    `<div class="${primitives["section-tabs"].className}" data-ecosystem-tabs role="group" aria-label="Filter by group" hidden></div>`,
    `<div data-ecosystem-toolbar>`,
    `<p data-ecosystem-count>${testimonials.length} ${testimonials.length === 1 ? "testimonial" : "testimonials"}.</p>`,
    `</div>`,
    ...sections,
  ].join("");
}

export const testimonialsHeading = heading;
