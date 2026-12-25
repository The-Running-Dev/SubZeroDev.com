// The apex's four sections as Composition writes them, in one string, for tests that assert over all of them.

import { renderMasthead } from "subzerodev-platform-ui-masthead";

import { apexMastheadInput, renderApexSections } from "../../src/composition";
import type { Inventory, Testimonials } from "../../src/content";
import { primitives, stylesheetFor } from "../../src/presentation";
import type { BodyHtml, StylesheetText } from "../../src/presentation";

export const apexBody = (inventory: Inventory, testimonials: Testimonials): BodyHtml =>
  Object.values(renderApexSections(inventory, testimonials)).join("") as BodyHtml;

/**
 * The sections inside the page frame and under a masthead, with the stylesheet for the two, for
 * style-agreement checks. The published pages themselves are checked in tests/build.
 */
export function apexWithStylesheet(inventory: Inventory, testimonials: Testimonials, origin: string) {
  const masthead = renderMasthead(apexMastheadInput(inventory, origin));
  if (!masthead.ok) throw new Error("the masthead input is invalid");
  const bodyHtml = `<div class="${primitives.page.className}">${masthead.value.html}${apexBody(inventory, testimonials)}</div>` as BodyHtml;
  return { bodyHtml, stylesheet: `${stylesheetFor(bodyHtml)}\n\n${masthead.value.css}` as StylesheetText };
}
