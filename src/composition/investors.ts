// Composition — the investors deck region and its script (contract's `X14`, `X15`).
//
// The region is exactly `renderPitchDeck`'s output for the baseline. The script is a function App's
// bundle carries and runs on `/investors/`; the validator, the renderer and the stage it calls are
// imported by that bundle.

import { pageHeadingClass } from "subzerodev-platform-ui-masthead";

import {
  pitchDeckMaxBytes,
  pitchDeckUrl,
} from "../content";
import type { PitchDeckBaseline } from "../content";
import { primitives } from "../presentation";
import { renderPitchDeck } from "./pitch-deck";
import type { DeckClasses } from "./pitch-deck";

// The live read (S31, X15, X16). The one request the page makes: a GET for the deck `Data` serves, read
// as a stream, counted as it arrives and ended at eight seconds. It carries the validator and the
// renderer as the source text of the functions the build calls, so the two cannot disagree.
const liveReadScript = `
    // ---- The live read ---------------------------------------------------
    //
    // One request, never a second. Anything short of a whole, valid, in-limit document leaves the
    // sections as the build wrote them and says so on the closing line.
    function wireLive() {
      var deck = (scope || doc).querySelector(".deck");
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
      if (lifecycle) lifecycle.signal.addEventListener("abort", function () {
        clearTimeout(timer);
        controller.abort();
      }, { once: true });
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
          if (lifecycle && lifecycle.signal.aborted) return;
          var sha = hex(digest);
          if (sha === baselineSha) return;
          var result = readPitchDeck(bytes);
          if (!result.ok) throw new Error("invalid");
          replaceRegion(renderPitchDeck(result.value, { sha256: sha, state: "live" }, liveClasses));
        })
        .catch(function () {
          clearTimeout(timer);
          if (lifecycle && lifecycle.signal.aborted) return;
          try { markSaved(); } catch (ignored) {}
        });
    }
`;

// The words on the stage's controls, which the presentation package does not own.
const stageWords = {
  previous: "Previous",
  next: "Next",
  fullScreen: "Full screen",
  exitFullScreen: "Exit full screen",
  present: "Present as slides",
  read: "Read as a page",
  position: "{index} of {count}",
  slide: "Slide {index} of {count}: {label}",
  refused: "The browser refused full screen.",
  unavailable: "Full screen is not available in this browser.",
  exitFailed: "Full screen could not be left.",
};

// X15 — the page's script: opens the stage and makes the one live request. `mountStage`,
// `readPitchDeck` and `renderPitchDeck` are names the app's bundle imports beside it.
function investorsScript(baseline: PitchDeckBaseline, classes: DeckClasses): string {
  // JSON, with the angle brackets written as escapes so no value can end the element.
  const literal = (value: unknown): string => JSON.stringify(value).replaceAll("<", "\\u003c");
  return `(function (scope, lifecycle) {
  "use strict";
  try {
    var doc = document;
    var root = doc.documentElement;
    var listenerOptions = lifecycle ? { signal: lifecycle.signal } : undefined;



    var pitchDeckMaxBytes = ${String(pitchDeckMaxBytes)};
    var liveDeckUrl = ${literal(pitchDeckUrl)};
    var baselineSha = ${literal(baseline.sha256)};
    var liveClasses = ${literal(classes)};

    // The stage is the presentation package's (S33): it sits under the masthead, moves between the
    // slides and writes the address through the app's router. This page gives it its words.
    function wireStage() {
      var deck = (scope || doc).querySelector(".deck");
      if (!deck) return;
      mountStage(deck, {
        words: ${literal(stageWords)},
        below: ".mh-masthead",
        signal: lifecycle ? lifecycle.signal : undefined,
        navigate: lifecycle ? lifecycle.navigateHash : undefined,
      });
      if (scope) scope.addEventListener("routefragment", function () {
        deck.dispatchEvent(new CustomEvent("deck:navigated"));
      }, listenerOptions);
      wireSpacing(deck);
    }

    // The slide shown gets the roomier spacing only if it still fits with it.
    function wireSpacing(deck) {
      function space() {
        var marked = deck.querySelectorAll(":scope > section[data-roomy]");
        for (var i = 0; i < marked.length; i++) marked[i].removeAttribute("data-roomy");
        var slide = deck.querySelector(":scope > section[data-current]");
        if (!slide || !deck.hasAttribute("data-fit")) return;
        slide.setAttribute("data-roomy", "");
        if (slide.scrollHeight > slide.clientHeight) slide.removeAttribute("data-roomy");
      }
      var changes = new MutationObserver(space);
      changes.observe(deck, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-current", "data-fit"] });
      changes.observe(root, { attributes: true, attributeFilter: ["data-text-size"] });
      var sized = new ResizeObserver(space);
      sized.observe(deck);
      if (lifecycle) lifecycle.signal.addEventListener("abort", function () {
        changes.disconnect();
        sized.disconnect();
      });
      space();
    }
${liveReadScript}
    wireStage();
    wireLive();
  } catch (err) {
    /* additive only: a failure leaves the server-rendered page as it was. */
  }
})`;
}

export function investorsContent(baseline: PitchDeckBaseline) {
  const classes: DeckClasses = {
    deck: primitives.deck.className,
    meta: primitives.meta.className,
    link: primitives.link.className,
    heading: pageHeadingClass,
  };
  return {
    region: renderPitchDeck(baseline.deck, { sha256: baseline.sha256, state: "baseline" }, classes),
    script: investorsScript(baseline, classes),
  };
}
