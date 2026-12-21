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

    function wirePresent() {
      var deck = doc.querySelector(".deck");
      if (!deck) return;
      var secs = [].slice.call(deck.children).filter(function (e) { return e.tagName === "SECTION"; });
      if (secs.length < 2) return;
      var bar = doc.createElement("div");
      bar.setAttribute("data-part", "controls");
      var pos = null;
      var index = 0;
      var presenting = false;

      function button(label, handler) {
        var b = doc.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click", handler);
        return b;
      }
      function show(i) {
        index = Math.max(0, Math.min(secs.length - 1, i));
        for (var k = 0; k < secs.length; k++) {
          if (k === index) secs[k].setAttribute("data-current", "");
          else secs[k].removeAttribute("data-current");
        }
        if (pos) pos.textContent = (index + 1) + " of " + secs.length;
        var p = bar.querySelector("[data-go=prev]");
        var n = bar.querySelector("[data-go=next]");
        if (p) p.disabled = index === 0;
        if (n) n.disabled = index === secs.length - 1;
        if (secs[index].id && window.history && history.replaceState) {
          history.replaceState(null, "", "#" + secs[index].id);
        }
        deck.scrollTop = 0;
      }
      function fullscreen() {
        try {
          if (doc.fullscreenElement) {
            var x = doc.exitFullscreen();
            if (x && x.catch) x.catch(function () {});
          } else {
            var r = deck.requestFullscreen();
            if (r && r.catch) r.catch(function () {});
          }
        } catch (e) { /* ignored */ }
      }
      function buildBar(mode) {
        while (bar.firstChild) bar.removeChild(bar.firstChild);
        pos = null;
        if (mode === "reading") {
          var present = button("Present as slides", function () { enter(index, false); });
          present.setAttribute("data-go", "present");
          bar.appendChild(present);
          return;
        }
        var prev = button("Previous", function () { show(index - 1); });
        prev.setAttribute("data-go", "prev");
        pos = doc.createElement("span");
        pos.setAttribute("data-position", "");
        pos.setAttribute("aria-live", "polite");
        var next = button("Next", function () { show(index + 1); });
        next.setAttribute("data-go", "next");
        bar.appendChild(prev);
        bar.appendChild(pos);
        bar.appendChild(next);
        bar.appendChild(button("Full screen", fullscreen));
        bar.appendChild(button("Read as a page", leave));
      }
      function enter(i, quiet) {
        presenting = true;
        deck.setAttribute("data-mode", "present");
        buildBar("present");
        deck.appendChild(bar);
        show(i);
        if (!quiet) {
          var n = bar.querySelector("[data-go=next]");
          if (n) n.focus();
        }
      }
      function leave() {
        presenting = false;
        deck.removeAttribute("data-mode");
        for (var k = 0; k < secs.length; k++) secs[k].removeAttribute("data-current");
        buildBar("reading");
        deck.insertBefore(bar, deck.firstChild);
        try {
          if (doc.fullscreenElement) {
            var x = doc.exitFullscreen();
            if (x && x.catch) x.catch(function () {});
          }
        } catch (e) { /* ignored */ }
        var cur = secs[index];
        if (cur && cur.scrollIntoView) cur.scrollIntoView();
        var present = bar.querySelector("[data-go=present]");
        if (present) present.focus();
      }
      function indexFromHash() {
        var id = "";
        try { id = decodeURIComponent((window.location.hash || "").slice(1)); } catch (e) { id = ""; }
        for (var k = 0; k < secs.length; k++) if (secs[k].id === id) return k;
        return 0;
      }
      doc.addEventListener("keydown", function (e) {
        if (!presenting) return;
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.key === "Escape") { leave(); return; }
        var t = e.target && e.target.tagName;
        if (t === "A" || t === "INPUT" || t === "TEXTAREA") return;
        if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); show(index + 1); }
        else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); show(index - 1); }
        else if (e.key === "Home") { e.preventDefault(); show(0); }
        else if (e.key === "End") { e.preventDefault(); show(secs.length - 1); }
      });
      buildBar("reading");
      deck.insertBefore(bar, deck.firstChild);
      enter(indexFromHash(), true);
    }

    function wireAll() {
      wireControls();
      try { wirePresent(); } catch (err) { /* additive only */ }
    }
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", wireAll);
    else wireAll();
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
