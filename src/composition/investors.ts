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

    // ---- Present mode ----------------------------------------------------
    //
    // One section at a time over the same markup. The controls are made here, so a
    // reader without scripting sees the ordinary scrolling page and nothing else.
    function wirePresent() {
      var deck = doc.querySelector(".deck");
      if (!deck) return;
      var sections = Array.prototype.slice.call(deck.querySelectorAll(":scope > section"));
      if (sections.length === 0) return;
      var bar = doc.createElement("div");
      bar.setAttribute("data-part", "controls");
      function button(label, handler) {
        var b = doc.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click", handler);
        return b;
      }
      var position = doc.createElement("span");
      position.setAttribute("data-position", "");
      position.setAttribute("aria-live", "polite");
      var current = 0;
      var presenting = false;
      function show(index) {
        current = Math.max(0, Math.min(sections.length - 1, index));
        for (var i = 0; i < sections.length; i++) {
          if (i === current) sections[i].setAttribute("data-current", "");
          else sections[i].removeAttribute("data-current");
        }
        position.textContent = current + 1 + " of " + sections.length;
        previous.disabled = current === 0;
        following.disabled = current === sections.length - 1;
        try {
          history.replaceState(null, "", "#" + sections[current].id);
        } catch (refused) {}
        deck.scrollTop = 0;
      }
      function indexFromHash() {
        var id = window.location.hash.slice(1);
        for (var i = 0; i < sections.length; i++) if (sections[i].id === id) return i;
        return 0;
      }
      var previous = button("Previous", function () { show(current - 1); });
      var following = button("Next", function () { show(current + 1); });
      var full = button("Full screen", function () {
        try {
          if (doc.fullscreenElement) doc.exitFullscreen();
          else if (deck.requestFullscreen) deck.requestFullscreen();
        } catch (refused) {}
      });
      var start = button("Present as slides", function () { enter(indexFromHash()); });
      var exit = button("Read as a page", function () { leave(); });
      function enter(index, quiet) {
        presenting = true;
        deck.setAttribute("data-mode", "present");
        bar.textContent = "";
        bar.appendChild(previous);
        bar.appendChild(position);
        bar.appendChild(following);
        bar.appendChild(full);
        bar.appendChild(exit);
        deck.appendChild(bar);
        show(index);
        if (!quiet) following.focus();
      }
      function leave() {
        var id = sections[current].id;
        presenting = false;
        deck.removeAttribute("data-mode");
        for (var i = 0; i < sections.length; i++) sections[i].removeAttribute("data-current");
        bar.textContent = "";
        bar.appendChild(start);
        deck.insertBefore(bar, deck.firstChild);
        try {
          if (doc.fullscreenElement) doc.exitFullscreen();
        } catch (refused) {}
        var target = doc.getElementById(id);
        if (target) target.scrollIntoView();
        start.focus();
      }
      doc.addEventListener("keydown", function (event) {
        if (!presenting) return;
        var tag = event.target && event.target.tagName;
        if (event.key === "Escape") {
          leave();
          return;
        }
        if (tag === "A" || tag === "INPUT" || tag === "TEXTAREA") return;
        if (event.key === "ArrowRight" || event.key === "PageDown") {
          event.preventDefault();
          show(current + 1);
        } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
          event.preventDefault();
          show(current - 1);
        } else if (event.key === "Home") {
          event.preventDefault();
          show(0);
        } else if (event.key === "End") {
          event.preventDefault();
          show(sections.length - 1);
        }
      });
      bar.appendChild(start);
      deck.insertBefore(bar, deck.firstChild);
      // The page opens as slides; "Read as a page" gives the ordinary scrolling document.
      enter(indexFromHash(), true);
    }

    if (doc.readyState === "loading") {
      doc.addEventListener("DOMContentLoaded", function () {
        wireControls();
        wirePresent();
      });
    } else {
      wireControls();
      wirePresent();
    }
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
