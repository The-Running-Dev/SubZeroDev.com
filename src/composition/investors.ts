// Composition — the investors route (contract's `composeInvestors`, `X14`, `X15`).
//
// The body is, in order: one inline script, the masthead, and one deck region that is exactly
// `renderPitchDeck`'s output for the baseline. The page has no copy of its own beyond the words
// `renderPitchDeck` lists. It carries no JSON-LD and no local navigation row.

import { pageHeadingClass, renderMasthead } from "subzerodev-platform-ui-masthead";
import type { MastheadInput } from "subzerodev-platform-ui-masthead";

import { primarySlogan, sinceYear } from "../content";
import type { Inventory, PitchDeckBaseline } from "../content";
import { primitives, stylesheetFor } from "../presentation";
import type { BodyHtml, StylesheetText } from "../presentation";
import { apexMastheadInput } from "./apex";
import { investorsMastheadExtraCss } from "./reading-controls";
import { renderPitchDeck } from "./pitch-deck";
import { readingPreferencesScript } from "./reading-preferences-script";
import type { ComposedRoute } from "./types";

// X15 — the one script: restores the stored theme and size before paint, and wires the same two
// controls once the document has been parsed. It knows nothing of the deck.
const investorsScript = `(function () {
  "use strict";
  try {
    var doc = document;
    var root = doc.documentElement;

${readingPreferencesScript}

    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", wireControls);
    else wireControls();
  } catch (err) {
    /* additive only: a failure leaves the server-rendered page as it was. */
  }
})();`;

// The apex's values with the brand pointing up to the apex and no local navigation row (X14). It is
// built from the apex's own input so the two mastheads cannot drift, and `X12`'s limits bind it too.
export function investorsMastheadInput(inventory: Inventory, origin: string): MastheadInput {
  const { localNav: _omitted, ...apex } = apexMastheadInput(inventory, origin);
  return {
    ...apex,
    brand: { text: "SubZeroDev", href: "../" },
    extraCss: investorsMastheadExtraCss,
    meta: `Professional uncertainty since ${sinceYear(inventory)}.`,
    slogan: primarySlogan,
  };
}

export function composeInvestors(
  baseline: PitchDeckBaseline,
  inventory: Inventory,
  origin: string,
): ComposedRoute {
  const masthead = renderMasthead(investorsMastheadInput(inventory, origin));
  if (!masthead.ok) {
    // A backstop, not a path: the masthead input is validated in the test stage, before any build.
    throw new Error(
      `The investors masthead input is invalid: ${masthead.errors.map((e) => `${e.code} at ${e.path}`).join("; ")}`,
    );
  }

  const region = renderPitchDeck(
    baseline.deck,
    { sha256: baseline.sha256, state: "baseline" },
    {
      deck: primitives.deck.className,
      meta: primitives.meta.className,
      link: primitives.link.className,
      heading: pageHeadingClass,
    },
  );

  const bodyHtml = [
    `<script>${investorsScript}</script>`,
    `<div class="${primitives.page.className}">`,
    `<div class="${primitives.stack.className}">`,
    masthead.value.html,
    region,
    `</div>`,
    `</div>`,
  ].join("") as BodyHtml;

  return {
    bodyHtml,
    stylesheet: `${stylesheetFor(bodyHtml)}\n\n${masthead.value.css}` as StylesheetText,
  };
}
