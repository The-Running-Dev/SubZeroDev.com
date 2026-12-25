// Composition — the inline enhancement script (contract's `X10`, `X9`).
//
// Not part of Composition's public surface (the contract closes that to
// `composeApex` and `composeMiss`) — imported by `apex.ts` alone.
//
// The returned string is plain, hand-written vanilla JavaScript with no
// import, no template compilation and no build step (S12's *Depends on*
// forbids a framework, a bundler or a minifier). It knows nothing about
// Content: every project, sentence and testimonial it touches is read from
// the DOM the response body already carries, never interpolated, so this
// module imports nothing from Content and the string below names no project,
// no quote and no author (S12.2). It is wrapped in its own `try`/`catch` so a
// defect in it degrades to the plain server-rendered page rather than to a
// broken one (S12.10), and it never writes a literal class attribute into
// markup it builds — every element it creates is styled with inline `style`
// properties drawn from the token custom properties already declared on
// `:root`, so nothing here is visible to `stylesheetFor` or
// `assertStyleAgreement`'s class scan (both read the same raw body text this
// script travels inside of).
//
// The script runs at the top of the body: it sets the stored theme and text size at once and does
// the rest when the document has been parsed (S27).
//
// The remaining behaviours enhance the markup already in the DOM. The prototype's nav shows exactly
// one section at a time by toggling a `view` state; this site does the same,
// but in CSS — Presentation's `view` primitive hides `.view` and shows
// `#<anchor>.view:target` (`X9`). So the nav's four links stay plain
// same-document anchors, nothing here intercepts their click, and the switch
// holds with this script absent or broken. All four sections are in the
// response body either way, which is what `V3` asserts:
//   - the manifesto's lines are numbered and alternated left/right, and its
//     closing statement is pulled into a ruled block, as the prototype lays
//     them out;
//   - search, stage chips and page controls show a compact subset of the
//     projects already under `#echo-system`. Search and the multi-select
//     chips match against the whole inventory before pagination;
//   - ecosystem entries open their detail overlay. Each entry is given
//     `role="button"` and a tab stop so the overlay stays keyboard-reachable;
//   - the overlay itself is the prototype's: index line and a `×` close
//     control on one row, then the name, the line, the question behind a rule,
//     and a "Visit home" link — every string of it read from the entry's own
//     already-rendered markup.
//
// The prototype's scroll reveal is deliberately absent: S12's *Out of scope*
// rules it out by name, because it sets `opacity: 0` before observing and
// `S12.9`'s second clause requires a reveal to only ever add visibility.
import { readingPreferencesScript } from "./reading-preferences-script";

export function enhancementScript(routed = false): string {
  return `(function (scope, lifecycle) {
  "use strict";
  try {
    var doc = document;
    var root = doc.documentElement;

${routed ? "" : readingPreferencesScript}

    function enhance() {
    try {
    ${routed ? "" : "wireControls();"}
    var page = scope || doc.querySelector(".page");
    if (!page) return;

    // The prototype's own token spellings, reached through the custom
    // properties Presentation already declares on ':root' rather than as hex
    // literals — S4.2 keeps one colour to one spelling.
    var META =
      "margin:0;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;" +
      "font-size:0.8rem;color:var(--fg-muted);letter-spacing:0.1em;" +
      "line-height:1.4;text-transform:uppercase;";

    // ---- keep a tab switch at the top of the document -------------------
    //
    // The switch itself is Presentation's, in CSS, so it works with this
    // script absent. What the CSS cannot do is stop the browser scrolling
    // the newly targeted section under the masthead — a tab is a view
    // change, not a jump to a place further down. Resetting on hashchange
    // covers the tab buttons and the back/forward that pairs with them.
    if (!scope) window.addEventListener("hashchange", function () {
      if (window.location.hash.indexOf("#contamination-") !== 0) window.scrollTo(0, 0);
    });

    function directChildren(node, tag) {
      var out = [];
      var kids = node.children;
      for (var i = 0; i < kids.length; i++) {
        if (kids[i].tagName === tag) out.push(kids[i]);
      }
      return out;
    }

    // ---- the manifesto's numbered, alternating lines --------------------

    (function layOutManifesto() {
      var section = doc.getElementById("effortless-action");
      if (!section) return;
      // Every paragraph the server rendered here is the manifesto's; the
      // section opens with its h2 and has no index label (S26.2).
      var paragraphs = directChildren(section, "P");
      if (paragraphs.length < 3) return;

      var closing = paragraphs.slice(-2);
      var lines = paragraphs.slice(0, -2);

      var list = doc.createElement("div");
      list.style.cssText =
        "display:flex;flex-direction:column;gap:clamp(0.45rem,1vw,0.7rem);" +
        "padding-right:clamp(1.5rem,8vw,7rem);";
      section.insertBefore(list, lines[0]);

      lines.forEach(function (paragraph, index) {
        var toTheLeft = index % 2 === 0;
        var row = doc.createElement("div");
        row.style.cssText =
          "display:flex;align-items:baseline;justify-content:flex-start;" +
          "gap:clamp(0.7rem,1.8vw,1.3rem);flex-direction:" +
          (toTheLeft ? "row" : "row-reverse") + ";";

        var ordinal = index + 1;
        var num = doc.createElement("span");
        num.textContent = ordinal < 10 ? "0" + ordinal : String(ordinal);
        num.style.cssText =
          "flex:none;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;" +
          "font-size:0.72rem;letter-spacing:0.1em;color:var(--rule);";

        paragraph.style.cssText =
          "margin:0;font-size:1rem;line-height:1.65;" +
          "text-align:" +
          (toTheLeft ? "left;" : "right;color:var(--fg-muted);");

        row.appendChild(num);
        row.appendChild(paragraph);
        list.appendChild(row);
      });

      var block = doc.createElement("div");
      block.style.cssText =
        "display:flex;flex-direction:column;gap:0.5rem;" +
        "margin-top:clamp(1rem,2.2vw,1.6rem);padding-top:clamp(0.9rem,1.8vw,1.3rem);" +
        "border-top:1px solid var(--rule);";
      section.insertBefore(block, closing[0]);

      closing[0].style.cssText =
        "margin:0;font-size:clamp(1.3rem,1.9vw,1.75rem);" +
        "line-height:1.15;letter-spacing:-0.025em;font-weight:700;";
      closing[1].style.cssText = META + "color:var(--link);";
      block.appendChild(closing[0]);
      block.appendChild(closing[1]);
    })();

    // ---- the detail overlay ---------------------------------------------

    var overlay = null;
    var lastTrigger = null;

    function focusableIn(node) {
      return node.querySelectorAll('button, [href], input, [tabindex]:not([tabindex="-1"])');
    }

    function onKeydown(event) {
      if (!overlay) return;
      if (event.key === "Escape") {
        closeOverlay();
        return;
      }
      if (event.key !== "Tab") return;
      var focusable = focusableIn(overlay);
      if (focusable.length === 0) return;
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function closeOverlay() {
      if (!overlay) return;
      var node = overlay;
      overlay = null;
      doc.removeEventListener("keydown", onKeydown, true);
      node.remove();
      if (lastTrigger) lastTrigger.focus();
    }
    if (lifecycle) lifecycle.signal.addEventListener("abort", closeOverlay, { once: true });

    // Every string below is lifted from the entry's own rendered markup —
    // nothing here is interpolated from Content.
    function fieldsFrom(entry) {
      var paragraphs = directChildren(entry, "P");
      var heading = entry.querySelector("h4");
      var anchor = heading ? heading.querySelector("a") : null;
      return {
        metaLine: paragraphs[0] ? paragraphs[0].textContent : "",
        name: heading ? heading.textContent : "",
        line: paragraphs[1] ? paragraphs[1].textContent : "",
        question: paragraphs[2] ? paragraphs[2].textContent : "",
        href: anchor ? anchor.getAttribute("href") : null,
      };
    }

    function openOverlay(entry, trigger) {
      closeOverlay();
      lastTrigger = trigger;
      var field = fieldsFrom(entry);

      var backdrop = doc.createElement("div");
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.style.cssText =
        "position:fixed;inset:0;background:rgba(10,10,12,0.72);display:flex;" +
        "align-items:center;justify-content:center;padding:1.25rem;z-index:50;";

      var panel = doc.createElement("div");
      panel.style.cssText =
        "width:min(100%,620px);max-height:84vh;overflow:auto;background:var(--bg);" +
        "border:1px solid var(--rule);border-radius:0.5rem;" +
        "padding:clamp(1.25rem,3vw,2rem);display:flex;flex-direction:column;gap:0.75rem;";

      var topRow = doc.createElement("div");
      topRow.style.cssText =
        "display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;";

      var metaLine = doc.createElement("p");
      metaLine.textContent = field.metaLine;
      metaLine.style.cssText = META;

      var closeButton = doc.createElement("button");
      closeButton.type = "button";
      closeButton.textContent = "\\u00D7";
      closeButton.setAttribute("aria-label", "Close");
      closeButton.style.cssText =
        "appearance:none;background:none;border:1px solid var(--rule);" +
        "border-radius:0.35rem;color:var(--fg-muted);cursor:pointer;" +
        "padding:0.15rem 0.5rem;font-family:ui-monospace,monospace;" +
        "font-size:0.9rem;line-height:1.4;";
      closeButton.addEventListener("click", closeOverlay);

      topRow.appendChild(metaLine);
      topRow.appendChild(closeButton);
      panel.appendChild(topRow);

      var title = doc.createElement("h3");
      title.textContent = field.name;
      title.style.cssText =
        "margin:0;font-size:clamp(1.3rem,2.4vw,1.75rem);line-height:1.15;" +
        "letter-spacing:-0.02em;font-weight:700;";
      panel.appendChild(title);

      if (field.line) {
        var lineParagraph = doc.createElement("p");
        lineParagraph.textContent = field.line;
        lineParagraph.style.cssText = "margin:0;";
        panel.appendChild(lineParagraph);
      }

      if (field.question) {
        var questionParagraph = doc.createElement("p");
        var emphasis = doc.createElement("em");
        emphasis.textContent = field.question;
        questionParagraph.appendChild(emphasis);
        questionParagraph.style.cssText =
          "margin:0;padding-left:0.9rem;border-left:1px solid var(--rule);color:var(--fg-muted);";
        panel.appendChild(questionParagraph);
      }

      if (field.href) {
        var footer = doc.createElement("div");
        footer.style.cssText =
          "display:flex;gap:1.2rem;flex-wrap:wrap;margin-top:0.4rem;" +
          "padding-top:0.9rem;border-top:1px solid var(--rule);" +
          "font-family:ui-monospace,SFMono-Regular,Consolas,monospace;" +
          "font-size:0.8rem;letter-spacing:0.1em;text-transform:uppercase;" +
          "color:var(--fg-muted);";
        var homeLink = doc.createElement("a");
        homeLink.setAttribute("href", field.href);
        homeLink.setAttribute("rel", "noreferrer");
        homeLink.textContent = "Visit home";
        homeLink.style.color = "var(--link)";
        footer.appendChild(homeLink);
        panel.appendChild(footer);
      }

      backdrop.appendChild(panel);
      backdrop.addEventListener("click", function (event) {
        if (event.target === backdrop) closeOverlay();
      });

      doc.body.appendChild(backdrop);
      overlay = backdrop;
      doc.addEventListener("keydown", onKeydown, true);
      closeButton.focus();
    }

    // The prototype binds its detail handler to the whole entry rather than
    // to a button. A bare div is not keyboard-reachable, so the tab stop and
    // the Enter/Space handling below are what keep P4 and S12.8 satisfied.
    function makeOpener(element, entry) {
      element.setAttribute("role", "button");
      element.setAttribute("tabindex", "0");
      element.style.cursor = "pointer";
      element.addEventListener("click", function (event) {
        // A project's own home link stays a link.
        var target = event.target;
        if (target && typeof target.closest === "function" && target.closest("a")) return;
        openOverlay(entry, element);
      });
      element.addEventListener("keydown", function (event) {
        if (event.key !== "Enter" && event.key !== " ") return;
        if (event.target !== element) return;
        event.preventDefault();
        openOverlay(entry, element);
      });
    }

    var ecosystemEntries = doc.querySelectorAll("#echo-system .entry");
    for (var e = 0; e < ecosystemEntries.length; e++) {
      makeOpener(ecosystemEntries[e], ecosystemEntries[e]);
    }

    // Both the desktop navigation and narrow-screen accordion use the same panels.
    (function initContamination() {
      var stories = doc.querySelector("[data-contamination-stories]");
      if (!stories) return;
      var choices = stories.querySelector("[data-contamination-choices]");
      var panels = stories.querySelectorAll("[data-contamination-panel]");
      if (!choices || !panels.length) return;
      var wide = window.matchMedia("(min-width: 760px)");
      var links = choices.querySelectorAll("a");

      function openStory(hash) {
        var panel = Array.from(panels).find(function (item) { return "#" + item.id === hash; });
        if (!panel) return null;
        panel.parentElement.open = true;
        links.forEach(function (link) {
          if (link.hash === hash) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
        return panel;
      }

      function syncStory() {
        var hash = window.location.hash;
        if (hash === "#contamination") openStory("#" + panels[0].id);
        else openStory(hash);
      }

      stories.addEventListener("click", function (event) {
        var link = event.target.closest("[data-contamination-choices] a, [data-contamination-related]");
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (link.hash !== window.location.hash) {
          if (lifecycle) lifecycle.navigateHash(link.hash);
          else window.history.pushState(null, "", link.hash);
        }
        var panel = openStory(link.hash);
        if (!panel || !link.hasAttribute("data-contamination-related")) return;
        var focusTarget = wide.matches
          ? panel.querySelector("h3")
          : panel.parentElement.querySelector("summary");
        if (focusTarget) focusTarget.focus();
      });

      panels.forEach(function (panel) {
        panel.parentElement.addEventListener("toggle", function () {
          if (panel.parentElement.open) openStory("#" + panel.id);
        });
      });
      wide.addEventListener("change", function () {
        if (wide.matches && !stories.querySelector("details[open]")) {
          openStory("#" + panels[0].id);
        }
      }, lifecycle ? { signal: lifecycle.signal } : undefined);
      if (scope) scope.addEventListener("routefragment", syncStory);
      window.addEventListener("hashchange", syncStory, lifecycle ? { signal: lifecycle.signal } : undefined);
      openStory(window.location.hash) || openStory("#" + panels[0].id);
      choices.hidden = false;
      stories.setAttribute("data-contamination-enhanced", "");
    })();

    // ---- the search box and chips of the ecosystem and In the Wild --------

    var ecosystem = doc.getElementById("echo-system");
    if (ecosystem) initFilter(ecosystem, ".entry", "stage");
    var inTheWild = doc.getElementById("live-projects");
    if (inTheWild) initFilter(inTheWild, "[data-live-project]", "group");

    function initFilter(root, itemSelector, chipKind) {
      var listen = lifecycle ? { signal: lifecycle.signal } : undefined;
      var groups = root.querySelectorAll("[data-ecosystem-stage]");
      var toolbar = root.querySelector("[data-ecosystem-toolbar]");
      var pager = root.querySelector("[data-ecosystem-pages]");
      var countLine = root.querySelector("[data-ecosystem-count]");
      if (groups.length === 0 || !toolbar || !pager || !countLine) return;
      var previous = pager.querySelector('[data-ecosystem-step="previous"]');
      var next = pager.querySelector('[data-ecosystem-step="next"]');
      if (!previous || !next) return;

      var entries = [];
      var stages = [];
      groups.forEach(function (group) {
        var stageName = group.getAttribute("data-ecosystem-stage");
        stages.push(stageName);
        group.querySelectorAll(itemSelector).forEach(function (entry) {
          entries.push({ el: entry, group: group, stage: stageName, text: entry.textContent.toLowerCase() });
        });
      });
      if (entries.length === 0) return;

      var pageSize = 6;
      var pageIndex = 0;
      countLine.setAttribute("role", "status");

      var controls = doc.createElement("div");
      controls.style.cssText =
        "display:flex;flex-direction:column;gap:0.6rem;margin:0.5rem 0 0.2rem;";

      var searchInput = doc.createElement("input");
      searchInput.type = "search";
      searchInput.placeholder = "Filter projects\\u2026";
      searchInput.setAttribute("aria-label", "Filter projects");
      searchInput.style.cssText =
        "width:100%;background:transparent;border:1px solid var(--rule);" +
        "border-radius:0.4rem;padding:0.55rem 0.7rem;color:var(--fg);" +
        "font-family:var(--font-sans);font-size:0.85rem;";
      controls.appendChild(searchInput);

      var chipsWrap = doc.createElement("div");
      chipsWrap.style.cssText = "display:flex;flex-wrap:wrap;gap:0.4rem;";
      controls.appendChild(chipsWrap);

      // Multi-select, as the prototype's own stages array is.
      var activeStages = [];
      var chips = [];

      function styleChip(chip, active) {
        chip.style.cssText =
          "appearance:none;cursor:pointer;border-radius:999px;padding:0.25rem 0.7rem;" +
          "font-family:ui-monospace,SFMono-Regular,Consolas,monospace;" +
          "font-size:0.72rem;letter-spacing:0.1em;text-transform:uppercase;" +
          (active
            ? "border:1px solid var(--link);background:var(--link);color:var(--bg);"
            : "border:1px solid var(--rule);background:transparent;color:var(--fg-muted);");
      }

      stages.forEach(function (stage) {
        var chip = doc.createElement("button");
        chip.type = "button";
        chip.textContent = stage;
        chip.setAttribute("aria-pressed", "false");
        styleChip(chip, false);
        chip.addEventListener("click", function () {
          var at = activeStages.indexOf(stage);
          if (at === -1) activeStages.push(stage);
          else activeStages.splice(at, 1);
          chips.forEach(function (item) {
            var pressed = activeStages.indexOf(item.stage) !== -1;
            item.chip.setAttribute("aria-pressed", pressed ? "true" : "false");
            styleChip(item.chip, pressed);
          });
          resetPage();
        }, listen);
        chips.push({ stage: stage, chip: chip });
        chipsWrap.appendChild(chip);
      });

      root.insertBefore(controls, toolbar);

      var emptyMessage = doc.createElement("p");
      emptyMessage.textContent = "No projects match. Try a different search or " + chipKind + ".";
      emptyMessage.hidden = true;
      emptyMessage.style.cssText = "margin:1rem 0 0;color:var(--fg-muted);";
      root.insertBefore(emptyMessage, groups[0]);

      // Where each page starts among the matches, and where the last one ends.
      function wholeGroupPages(matches) {
        var bounds = [0];
        var first = 0;
        for (var i = 1; i <= matches.length; i++) {
          if (i < matches.length && matches[i].group === matches[first].group) continue;
          var open = bounds[bounds.length - 1];
          if (i - open > pageSize && first > open) bounds.push(first);
          first = i;
        }
        bounds.push(matches.length);
        return bounds;
      }

      function renderPage() {
        var query = searchInput.value.trim().toLowerCase();
        var matches = entries.filter(function (item) {
          return item.text.indexOf(query) !== -1 &&
            (activeStages.length === 0 || activeStages.indexOf(item.stage) !== -1);
        });
        var start = pageIndex * pageSize;
        var end = Math.min(start + pageSize, matches.length);
        // In the Wild never splits a group: each page holds whole groups up to
        // the page size, and a larger group has a page to itself.
        if (chipKind === "group") {
          var bounds = wholeGroupPages(matches);
          start = bounds[pageIndex] || 0;
          end = bounds[pageIndex + 1] || matches.length;
        }
        var visible = new Set(matches.slice(start, end));
        var visibleGroups = new Set();
        visible.forEach(function (item) {
          visibleGroups.add(item.group);
        });
        entries.forEach(function (item) {
          item.el.hidden = !visible.has(item);
        });
        groups.forEach(function (group) {
          group.hidden = !visibleGroups.has(group);
        });
        emptyMessage.hidden = matches.length > 0;
        pager.hidden = start === 0 && end === matches.length;
        previous.setAttribute("aria-disabled", String(pageIndex === 0));
        next.setAttribute("aria-disabled", String(end >= matches.length));
        var range = pager.hidden ? "" : (start + 1) + "\\u2013" + end + " of ";
        countLine.textContent = range + matches.length + (matches.length === 1 ? " project" : " projects");
      }

      function resetPage() {
        pageIndex = 0;
        renderPage();
      }

      previous.addEventListener("click", function () {
        if (previous.getAttribute("aria-disabled") === "true") return;
        pageIndex--;
        renderPage();
      }, listen);
      next.addEventListener("click", function () {
        if (next.getAttribute("aria-disabled") === "true") return;
        pageIndex++;
        renderPage();
      }, listen);
      searchInput.addEventListener("input", resetPage, listen);
      root.setAttribute("data-ecosystem-enhanced", "");
      renderPage();
    }
    } catch (err) {
      /* additive only — a failure here must leave the server-rendered page
         exactly as it was before this script ran. */
    }
    }

    if (!scope && doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", enhance);
    else enhance();
  } catch (err) {
    /* additive only, as above */
  }
})${routed ? "" : "();"}`;
}
