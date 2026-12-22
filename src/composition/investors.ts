// Composition — the investors route (contract's `composeInvestors`, `X14`, `X15`).
//
// The body is, in order: one inline script, the masthead, and one deck region that is exactly
// `renderPitchDeck`'s output for the baseline. The page has no copy of its own beyond the words
// `renderPitchDeck` lists. It carries no JSON-LD and no local navigation row.

import { pageHeadingClass, renderMasthead } from "subzerodev-platform-ui-masthead";
import type { MastheadInput } from "subzerodev-platform-ui-masthead";

import {
  pitchDeckMaxBytes,
  pitchDeckUrl,
  primarySlogan,
  readPitchDeck,
  sinceYear,
  validatePitchDeck,
} from "../content";
import type { Inventory, PitchDeckBaseline } from "../content";
import { primitives, stylesheetFor } from "../presentation";
import type { BodyHtml, StylesheetText } from "../presentation";
import { apexMastheadInput } from "./apex";
import { investorsMastheadExtraCss } from "./reading-controls";
import { renderPitchDeck } from "./pitch-deck";
import type { DeckClasses } from "./pitch-deck";
import { readingPreferencesScript } from "./reading-preferences-script";
import type { ComposedRoute } from "./types";

// The live read (S31, X15, X16). The one request the page makes: a GET for the deck `Data` serves, read
// as a stream, counted as it arrives and ended at eight seconds. It carries the validator and the
// renderer as the source text of the functions the build calls, so the two cannot disagree.
const liveReadScript = `
    // ---- The live read ---------------------------------------------------
    //
    // One request, never a second. Anything short of a whole, valid, in-limit document leaves the
    // sections as the build wrote them and says so on the closing line.
    function wireLive() {
      var deck = doc.querySelector(".deck");
      if (!deck) return;

      function markSaved() {
        deck.setAttribute("data-state", "saved-copy");
        var meta = deck.querySelector(":scope > p");
        if (meta && meta.textContent.indexOf("saved copy") === -1) meta.textContent += " · saved copy";
      }

      function hex(buffer) {
        var bytes = new Uint8Array(buffer);
        var out = "";
        for (var i = 0; i < bytes.length; i++) out += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
        return out;
      }

      function join(chunks, total) {
        var all = new Uint8Array(total);
        var at = 0;
        for (var i = 0; i < chunks.length; i++) {
          all.set(chunks[i], at);
          at += chunks[i].byteLength;
        }
        return all;
      }

      function isControl(node) {
        var part = node.getAttribute && node.getAttribute("data-part");
        return part === "controls" || part === "status";
      }

      // Where the keyboard focus was, as a section's id and the link's place in it.
      function noteFocus() {
        var node = doc.activeElement;
        if (!node || node === doc.body || !deck.contains(node)) return null;
        while (node && node.parentElement !== deck) node = node.parentElement;
        if (!node || node.tagName !== "SECTION") return null;
        var active = doc.activeElement;
        var links = Array.prototype.slice.call(node.querySelectorAll("a"));
        return { id: node.id, link: links.indexOf(active) };
      }

      function restoreFocus(noted) {
        if (!noted) return;
        var section = doc.getElementById(noted.id);
        if (section && section.parentElement === deck && noted.link !== -1) {
          var links = section.querySelectorAll("a");
          if (links[noted.link]) {
            links[noted.link].focus({ preventScroll: true });
            return;
          }
        }
        var inView = deck.querySelector(":scope > section[data-current]") || deck.querySelector(":scope > section");
        var heading = inView && inView.querySelector("h1, h2");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        }
      }

      // Replaces the section list, the sections and the closing line, in one step, and leaves the
      // stage's own controls where they are. The stage is told so afterwards.
      function replaceRegion(html) {
        var template = doc.createElement("template");
        template.innerHTML = html;
        var fresh = template.content.firstElementChild;
        if (!fresh) throw new Error("no region");
        var noted = noteFocus();
        var bar = null;
        var children = Array.prototype.slice.call(deck.children);
        for (var i = 0; i < children.length; i++) {
          if (isControl(children[i])) {
            if (!bar) bar = children[i];
          } else {
            deck.removeChild(children[i]);
          }
        }
        var pieces = Array.prototype.slice.call(fresh.children);
        var before = null;
        // Presenting, the controls are the stage's last children (enter() appends them), so the new
        // pieces go in front of them; reading, the bar leads and the pieces follow it.
        if (bar && deck.getAttribute("data-mode") === "present") before = bar;
        else if (bar && deck.firstChild === bar) before = bar.nextSibling;
        else if (bar) before = bar;
        for (var j = 0; j < pieces.length; j++) deck.insertBefore(pieces[j], before);
        deck.setAttribute("data-state", fresh.getAttribute("data-state") || "live");
        deck.dispatchEvent(new CustomEvent("deck:replaced"));
        restoreFocus(noted);
      }

      function readBody(response, controller) {
        var reader = response.body && response.body.getReader ? response.body.getReader() : null;
        if (!reader) return Promise.reject(new Error("no body"));
        var chunks = [];
        var total = 0;
        function step() {
          return reader.read().then(function (part) {
            if (part.done) return join(chunks, total);
            total += part.value.byteLength;
            if (total > pitchDeckMaxBytes) {
              controller.abort();
              try { reader.cancel().catch(function () {}); } catch (ignored) {}
              throw new Error("too long");
            }
            chunks.push(part.value);
            return step();
          });
        }
        return step();
      }

      if (!window.fetch || !window.AbortController || !window.crypto || !window.crypto.subtle || !window.CustomEvent) {
        markSaved();
        return;
      }
      var controller = new AbortController();
      var timer = setTimeout(function () { controller.abort(); }, 8000);
      var bytes = null;
      fetch(liveDeckUrl, {
        method: "GET",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
        cache: "no-cache",
        signal: controller.signal,
      })
        .then(function (response) {
          if (response.status !== 200) throw new Error("status");
          return readBody(response, controller);
        })
        .then(function (read) {
          clearTimeout(timer);
          bytes = read;
          return crypto.subtle.digest("SHA-256", bytes);
        })
        .then(function (digest) {
          var sha = hex(digest);
          if (sha === baselineSha) return;
          var result = readPitchDeck(bytes);
          if (!result.ok) throw new Error("invalid");
          replaceRegion(renderPitchDeck(result.value, { sha256: sha, state: "live" }, liveClasses));
        })
        .catch(function () {
          clearTimeout(timer);
          try { markSaved(); } catch (ignored) {}
        });
    }
`;

// X15 — the one script: restores the stored theme and size before paint, wires the same two controls
// once the document has been parsed, opens the stage, and (from S31) makes the one live request.
// The validator and the renderer in it are the source of the functions the build calls.
function investorsScript(baseline: PitchDeckBaseline, classes: DeckClasses): string {
  const carried = [validatePitchDeck, readPitchDeck, renderPitchDeck].map((fn) => fn.toString());
  for (const source of carried) {
    if (/<\/script|<!--/i.test(source)) {
      throw new Error("A function the investors page carries contains a sequence that would end its script element.");
    }
  }
  // JSON, with the angle brackets written as escapes so no value can end the element.
  const literal = (value: unknown): string => JSON.stringify(value).replaceAll("<", "\\u003c");
  return `(function () {
  "use strict";
  try {
    var doc = document;
    var root = doc.documentElement;

${readingPreferencesScript}

    // The functions below are the build's own, as source text; \`tsx\` names them with a helper.
    var __name = function (f) { return f; };
    var pitchDeckMaxBytes = ${String(pitchDeckMaxBytes)};
    var liveDeckUrl = ${literal(pitchDeckUrl)};
    var baselineSha = ${literal(baseline.sha256)};
    var liveClasses = ${literal(classes)};
    ${carried.join("\n    ")}

    // ---- The stage -------------------------------------------------------
    //
    // One section at a time over the same markup, with the controls made here: a reader
    // without scripting sees the ordinary scrolling page and nothing else. The controls
    // sit beside the sections, never inside one, so a later swap of the sections for a
    // live document leaves the position, the controls and the focus where they were.
    function wireStage() {
      var deck = doc.querySelector(".deck");
      if (!deck) return;
      var presenting = false;
      var currentId = "";
      var lastIndex = 0;
      var bar = doc.createElement("div");
      bar.setAttribute("data-part", "controls");
      var status = doc.createElement("div");
      status.setAttribute("data-part", "status");
      status.setAttribute("role", "status");
      function say(text) {
        status.textContent = text;
        if (text) setTimeout(function () { if (status.textContent === text) status.textContent = ""; }, 4000);
      }
      function sections() {
        return Array.prototype.slice.call(deck.querySelectorAll(":scope > section"));
      }
      function button(label, handler) {
        var b = doc.createElement("button");
        b.type = "button";
        b.textContent = label;
        b.addEventListener("click", handler);
        return b;
      }
      function indexOfId(id) {
        var list = sections();
        for (var i = 0; i < list.length; i++) if (list[i].id === id) return i;
        return -1;
      }
      function indexFromHash() {
        var id = window.location.hash.slice(1);
        try {
          id = decodeURIComponent(id);
        } catch (malformed) {
          // A fragment that is not valid percent-encoding names no slide; it must not stop the page.
        }
        var found = indexOfId(id);
        return found === -1 ? 0 : found;
      }
      function labelOf(index) {
        var links = deck.querySelectorAll(":scope > nav a");
        if (links[index]) return links[index].textContent;
        var heading = sections()[index].querySelector("h1, h2");
        return heading ? heading.textContent : "";
      }

      var position = doc.createElement("span");
      position.setAttribute("data-position", "");
      var progress = doc.createElement("ol");
      progress.setAttribute("data-part", "progress");
      // Previous and Next are never "disabled": a disabled button drops the focus a keyboard user is on.
      // At an end they say so (aria-disabled) and do nothing.
      var previous = button("Previous", function () {
        if (indexOfId(currentId) > 0) show(indexOfId(currentId) - 1, { url: true });
      });
      var following = button("Next", function () {
        if (indexOfId(currentId) < sections().length - 1) show(indexOfId(currentId) + 1, { url: true });
      });
      var details = button("Details", function () {
        var open = !deck.hasAttribute("data-detail");
        if (open) deck.setAttribute("data-detail", "");
        else deck.removeAttribute("data-detail");
        details.setAttribute("aria-expanded", open ? "true" : "false");
        var list = sections();
        if (list[indexOfId(currentId)]) list[indexOfId(currentId)].scrollTop = 0;
      });
      details.setAttribute("aria-expanded", "false");
      var full = button("Full screen", function () {
        try {
          if (doc.fullscreenElement) {
            var left = doc.exitFullscreen();
            if (left && left.catch) left.catch(function () { say("Full screen could not be left."); });
          } else if (deck.requestFullscreen) {
            var asked = deck.requestFullscreen();
            if (asked && asked.catch) asked.catch(function () { say("The browser refused full screen."); });
          } else {
            say("Full screen is not available in this browser.");
          }
        } catch (refused) {
          say("Full screen is not available in this browser.");
        }
      });
      // The masthead's theme and text-size controls sit under the stage while it is shown, so the stage
      // carries its own two buttons that press them, and takes its wording from them.
      var proxies = [];
      function proxy(kind, word) {
        var original = doc.querySelector('[data-control="' + kind + '"]');
        if (!original) return null;
        var b = button(word, function () { original.click(); });
        function mirror() {
          b.setAttribute("aria-label", original.getAttribute("aria-label") || word);
          b.title = original.getAttribute("title") || word;
          if (original.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", original.getAttribute("aria-pressed"));
          b.hidden = original.hasAttribute("hidden");
        }
        mirror();
        if (window.MutationObserver) {
          new MutationObserver(mirror).observe(original, { attributes: true });
        }
        proxies.push(b);
        return b;
      }
      var themeProxy = proxy("theme", "Theme");
      var sizeProxy = proxy("size", "Text size");
      var start = button("Present as slides", function () { enter(indexFromHash(), true); });
      var exit = button("Read as a page", function () { leave(); });

      function paintFullscreen() {
        full.textContent = doc.fullscreenElement ? "Exit full screen" : "Full screen";
      }
      doc.addEventListener("fullscreenchange", paintFullscreen);

      function buildProgress() {
        progress.textContent = "";
        var list = sections();
        for (var i = 0; i < list.length; i++) {
          var item = doc.createElement("li");
          var dot = doc.createElement("button");
          dot.type = "button";
          dot.setAttribute("aria-label", "Slide " + (i + 1) + " of " + list.length + ": " + labelOf(i));
          dot.title = labelOf(i);
          dot.addEventListener("click", (function (n) {
            return function () { show(n, { url: true, focus: true }); };
          })(i));
          item.appendChild(dot);
          progress.appendChild(item);
        }
      }

      function writeUrl(index, list) {
        var wanted = index === 0 ? "" : "#" + list[index].id;
        if ((window.location.hash || "") === wanted) return;
        try {
          history.pushState(null, "", window.location.pathname + window.location.search + wanted);
        } catch (refused) {}
      }

      function show(index, how) {
        var list = sections();
        if (list.length === 0) return;
        index = Math.max(0, Math.min(list.length - 1, index));
        for (var i = 0; i < list.length; i++) {
          if (i === index) list[i].setAttribute("data-current", "");
          else list[i].removeAttribute("data-current");
        }
        var changed = currentId !== list[index].id;
        currentId = list[index].id;
        lastIndex = index;
        if (changed) {
          deck.removeAttribute("data-detail");
          details.setAttribute("aria-expanded", "false");
        }
        position.textContent = index + 1 + " of " + list.length;
        previous.setAttribute("aria-disabled", index === 0 ? "true" : "false");
        following.setAttribute("aria-disabled", index === list.length - 1 ? "true" : "false");
        var dots = progress.querySelectorAll("button");
        for (var d = 0; d < dots.length; d++) {
          if (d === index) dots[d].setAttribute("aria-current", "step");
          else dots[d].removeAttribute("aria-current");
        }
        list[index].scrollTop = 0;
        if (how && how.url) writeUrl(index, list);
        if (how && how.focus) {
          var heading = list[index].querySelector("h1, h2");
          if (heading) {
            heading.setAttribute("tabindex", "-1");
            heading.focus({ preventScroll: true });
          }
        }
      }

      // While the stage covers the page, nothing under it can take the focus. Everything beside the deck
      // and beside its ancestors is made inert, and only what this script made inert is restored.
      var inerted = [];
      function setUnder(on) {
        if (on) {
          for (var node = deck; node && node !== doc.body && node.parentElement; node = node.parentElement) {
            var siblings = node.parentElement.children;
            for (var k = 0; k < siblings.length; k++) {
              var other = siblings[k];
              if (other !== node && !other.hasAttribute("inert") && other.tagName !== "SCRIPT") {
                other.setAttribute("inert", "");
                inerted.push(other);
              }
            }
          }
        } else {
          while (inerted.length) inerted.pop().removeAttribute("inert");
        }
      }

      function enter(index, focus) {
        presenting = true;
        setUnder(true);
        root.style.overflow = "hidden";
        deck.setAttribute("data-mode", "present");
        bar.textContent = "";
        bar.appendChild(previous);
        bar.appendChild(progress);
        bar.appendChild(position);
        bar.appendChild(following);
        bar.appendChild(details);
        if (themeProxy) bar.appendChild(themeProxy);
        if (sizeProxy) bar.appendChild(sizeProxy);
        bar.appendChild(full);
        bar.appendChild(exit);
        deck.appendChild(bar);
        deck.appendChild(status);
        buildProgress();
        paintFullscreen();
        fit();
        show(index, { focus: focus });
      }

      function leave() {
        var id = currentId;
        presenting = false;
        setUnder(false);
        root.style.overflow = "";
        deck.removeAttribute("data-mode");
        deck.removeAttribute("data-detail");
        deck.removeAttribute("data-fit");
        var list = sections();
        for (var i = 0; i < list.length; i++) list[i].removeAttribute("data-current");
        bar.textContent = "";
        bar.appendChild(start);
        deck.insertBefore(bar, deck.firstChild);
        status.textContent = "";
        try {
          if (doc.fullscreenElement) doc.exitFullscreen();
        } catch (refused) {}
        var target = id ? doc.getElementById(id) : null;
        start.focus({ preventScroll: true });
        if (target) target.scrollIntoView();
      }

      // The widescreen stage needs room, and standard text: with larger text, a small window or a
      // portrait screen the section reflows to the window and scrolls inside it instead.
      function fit() {
        var wide = window.innerWidth >= 720 && window.innerHeight >= 480 && window.innerWidth / window.innerHeight >= 1.3;
        var standard = root.getAttribute("data-text-size") !== "large";
        if (presenting && wide && standard) deck.setAttribute("data-fit", "");
        else deck.removeAttribute("data-fit");
      }
      window.addEventListener("resize", fit);
      if (window.MutationObserver) {
        new MutationObserver(fit).observe(root, { attributes: true, attributeFilter: ["data-text-size"] });
      }

      window.addEventListener("hashchange", function () {
        if (!presenting) return;
        show(indexFromHash(), { focus: true });
      });

      doc.addEventListener("keydown", function (event) {
        if (!presenting || event.defaultPrevented) return;
        if (event.ctrlKey || event.altKey || event.metaKey) return;
        if (event.key === "Escape") {
          if (deck.hasAttribute("data-detail")) details.click();
          else leave();
          return;
        }
        var tag = event.target && event.target.tagName;
        if (tag === "A" || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
        if (event.target && event.target.isContentEditable) return;
        var index = indexOfId(currentId);
        var key = event.key;
        if (key === "ArrowRight" || key === "PageDown") show(index + 1, { url: true });
        else if (key === "ArrowLeft" || key === "PageUp") show(index - 1, { url: true });
        else if (key === "Home") show(0, { url: true });
        else if (key === "End") show(sections().length - 1, { url: true });
        else return;
        event.preventDefault();
      });

      // A live document replaces the sections, not the controls. The position follows the section's
      // id where it still exists, and stays at the same place in the list where it does not.
      deck.addEventListener("deck:replaced", function () {
        if (!presenting) return;
        var index = indexOfId(currentId);
        var list = sections();
        var keep = index === -1 ? Math.min(list.length - 1, lastIndex) : index;
        buildProgress();
        show(keep, {});
      });

      bar.appendChild(start);
      deck.insertBefore(bar, deck.firstChild);
      // The page opens as slides; the address names the slide, or the introduction when it names none.
      enter(indexFromHash(), false);
    }
${liveReadScript}
    if (doc.readyState === "loading") {
      doc.addEventListener("DOMContentLoaded", function () {
        wireControls();
        wireStage();
        wireLive();
      });
    } else {
      wireControls();
      wireStage();
      wireLive();
    }
  } catch (err) {
    /* additive only: a failure leaves the server-rendered page as it was. */
  }
})();`;
}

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

  const classes: DeckClasses = {
    deck: primitives.deck.className,
    meta: primitives.meta.className,
    link: primitives.link.className,
    heading: pageHeadingClass,
  };
  const region = renderPitchDeck(baseline.deck, { sha256: baseline.sha256, state: "baseline" }, classes);

  const bodyHtml = [
    `<script>${investorsScript(baseline, classes)}</script>`,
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
