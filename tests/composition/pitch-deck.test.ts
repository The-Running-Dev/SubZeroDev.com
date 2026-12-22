// S30 — renderPitchDeck, composeInvestors and investorsMastheadInput over the fixture deck (C22), with
// scripting never executed. The page-level reading in a browser is tests/build/investors-page.test.ts.

import { renderMasthead } from "subzerodev-platform-ui-masthead";
import { describe, expect, it } from "vitest";

import { composeInvestors, investorsMastheadInput, renderPitchDeck } from "../../src/composition";
import { escapeHtml } from "../../src/composition/escape-html";
import type { PitchDeck, PitchDeckBaseline } from "../../src/content";
import { primitives } from "../../src/presentation";
import { assertStyleAgreement } from "../../src/verification";
import { makeProject, pid, TEST_ORIGIN } from "../content/fixtures";
import { fixtureDeck } from "../content/pitch-deck-fixture";
import { fixtureCommit, sha256Of } from "../helpers/deck-baseline";
import { validateInventory } from "../../src/content";
import { context } from "../content/fixtures";

const classes = { deck: "deck", meta: "meta", link: "link", heading: "mh-page-heading" };
const shown = { sha256: "0123456789abcdef".repeat(4), state: "baseline" } as const;
const render = (deck: PitchDeck = fixtureDeck()) => renderPitchDeck(deck, shown, classes);

const inventory = (() => {
  const result = validateInventory([makeProject({ id: pid("only") })], context);
  if (!result.ok) throw new Error("fixture inventory did not validate");
  return result.value;
})();
const baseline: PitchDeckBaseline = {
  commit: fixtureCommit,
  sha256: shown.sha256,
  deck: fixtureDeck(),
};

describe("S30.4 / X14 — the deck region's structure", () => {
  const html = render();

  it("has exactly one h1, the first section's heading, and every other section heading is an h2", () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html).toMatch(/<h1 class="mh-page-heading">Fixture heading<\/h1>/);
    expect(html.match(/<h2 class="mh-page-heading">/g)).toHaveLength(fixtureDeck().sections.length - 1);
  });

  it("skips no heading level: item titles sit one level under their section's heading", () => {
    const levels = [...html.matchAll(/<h([1-6])[ >]/g)].map((m) => Number(m[1]));
    let previous = 0;
    for (const level of levels) {
      expect(level - previous).toBeLessThanOrEqual(1);
      previous = level;
    }
  });

  it("opens with a section list that links to every section, in order", () => {
    const nav = html.match(/<nav aria-label="Sections"><ol>(.*?)<\/ol><\/nav>/s)![1]!;
    const hrefs = [...nav.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(fixtureDeck().sections.map((s) => s.id));
    for (const id of hrefs) expect(html).toContain(`<section id="${id}" `);
  });

  it("writes each section's fields in the order the types declare them", () => {
    const section = html.match(/<section id="plain-statement".*?<\/section>/s)![0];
    const order = ["Placeholder lead.", "First point.", "Step one", "Placeholder closing.", "To the cards"].map((t) => section.indexOf(t));
    expect(order.every((n) => n > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("gives every status as a word, in the element that carries its value", () => {
    for (const [value, word] of [
      ["available", "Available"],
      ["preview", "Preview"],
      ["in-development", "In development"],
      ["proposed", "Proposed"],
      ["concept", "Concept"],
    ]) {
      expect(html).toContain(`<span data-status="${value}">${word}</span>`);
    }
  });

  it("ends with one closing line: the review date and the first twelve digits of the digest", () => {
    expect(html).toContain(`<p class="meta">Reviewed 2000-02-29 · version 0123456789ab</p>`);
    expect(html.match(/Reviewed /g)).toHaveLength(1);
    expect(renderPitchDeck(fixtureDeck(), { ...shown, state: "saved-copy" }, classes)).toContain("version 0123456789ab · saved copy");
  });

  it("marks outbound links and not the section's own fragments", () => {
    expect(html).toContain(`href="https://subzerodev.com/" rel="noreferrer"`);
    expect(html).toContain(`href="#card-list">To the cards`);
    expect(html).not.toContain(`href="#card-list" rel`);
  });

  it("is deterministic", () => {
    expect(render()).toBe(render());
  });
});

describe("S32 / X14 — each section says which drawing it is and where it stands", () => {
  const sectionTags = (html: string): string[] => [...html.matchAll(/<section [^>]*>/g)].map((m) => m[0]);

  it("writes data-visual from the steps or the layout for an id the temporary map does not know, and data-n as two digits", () => {
    const deck = fixtureDeck() as unknown as { sections: { id: string; layout: string; steps?: unknown }[] };
    deck.sections.forEach((section, i) => { section.id = `unmapped-${i}`; });
    const tags = sectionTags(render(deck as unknown as PitchDeck));
    expect(tags).toHaveLength(deck.sections.length);
    const implied: Record<string, string> = { title: "hero", statement: "credentials", cards: "grid", columns: "groups", close: "invitation" };
    deck.sections.forEach((section, i) => {
      expect(tags[i]).toContain(`data-visual="${section.steps === undefined ? implied[section.layout] : "workflow"}"`);
      expect(tags[i]).toContain(`data-n="${String(i + 1).padStart(2, "0")}"`);
    });
  });

  it("TEMPORARY: names the approved deck's drawings by section id until Data carries the field", () => {
    const named: Record<string, string> = {
      "introduction": "hero", "opportunity": "paths", "founder": "credentials", "commercial-track-record": "proof",
      "consultancy": "groups", "product-studio": "families", "shared-technology": "layers", "godcomplex": "workflow",
      "interactive-experiences": "channels", "ai-assisted-creation": "workflow", "games": "showcase",
      "desktop-and-developer-tools": "grid", "emerging-opportunities": "concepts", "commercial-pathways": "lanes",
      "invitation": "invitation",
    };
    const ids = Object.keys(named);
    const deck = fixtureDeck() as unknown as { sections: { id: string }[] };
    expect(deck.sections.length).toBeLessThanOrEqual(ids.length);
    deck.sections.forEach((section, i) => { section.id = ids[i]!; });
    const tags = sectionTags(render(deck as unknown as PitchDeck));
    deck.sections.forEach((section, i) => {
      expect(tags[i], section.id).toContain(`data-visual="${named[section.id]}"`);
    });
  });

  it("writes the section's own visual when it names one, before the map", () => {
    const deck = fixtureDeck() as unknown as { sections: { id: string; visual?: string }[] };
    deck.sections[1]!.visual = "grid";
    const second = fixtureDeck().sections[1]!.id;
    expect(deck.sections[1]!.id).toBe(second);
    expect(sectionTags(render(deck as unknown as PitchDeck))[1]).toContain('data-visual="grid"');
  });

  it("marks lead and closing paragraphs and leaves their order alone", () => {
    const html = render();
    expect(html).toContain('<p data-part="lead">');
    expect(html).toContain('<p data-part="closing">');
    expect(html.indexOf('data-part="lead"')).toBeLessThan(html.indexOf('data-part="closing"'));
  });
});

describe("S30 / X5 — every value from the deck is HTML-escaped, in text and in attributes", () => {
  const hostile = `<img src=x onerror=alert(1)> & "quoted" 'single'`;
  const base = fixtureDeck();
  const hostileDeck = {
    ...base,
    sections: base.sections.map((s) => ({ ...s, heading: hostile + s.heading })),
  } as unknown as PitchDeck;
  const html = render(hostileDeck);

  it("writes none of the five characters raw", () => {
    expect(html).not.toContain("<img");
    expect(html).toContain(escapeHtml(hostile));
    expect(html).not.toContain(`onerror=alert(1)>`);
  });

  it("the renderer's own escaping equals escapeHtml over the five characters X5 names", () => {
    for (const ch of ["&", "<", ">", '"', "'"]) {
      const sections = fixtureDeck().sections.map((s, i) => (i === 1 ? { ...s, heading: `a${ch}b` } : s));
      const out = render({ ...fixtureDeck(), sections } as unknown as PitchDeck);
      expect(out).toContain(`a${escapeHtml(ch)}b`);
    }
  });
});

describe("S30 / X14, X15, X12 — composeInvestors", () => {
  const composed = composeInvestors(baseline, inventory, TEST_ORIGIN);
  const body = composed.bodyHtml;

  it("is, in order, the script, the masthead and one deck region that is renderPitchDeck's output", () => {
    const region = renderPitchDeck(baseline.deck, { sha256: baseline.sha256, state: "baseline" }, {
      deck: primitives.deck.className,
      meta: primitives.meta.className,
      link: primitives.link.className,
      heading: "mh-page-heading",
    });
    expect(body.startsWith("<script>")).toBe(true);
    const script = body.indexOf("</script>");
    const masthead = body.indexOf("mh-masthead");
    const at = body.indexOf(region);
    expect(script).toBeGreaterThan(0);
    expect(masthead).toBeGreaterThan(script);
    expect(at).toBeGreaterThan(masthead);
    expect(body.match(/data-state="baseline"/g)).toHaveLength(1);
  });

  it("carries exactly one script element, inline and first, with no src and no closing sequence inside it", () => {
    expect(body.match(/<script/g)).toHaveLength(1);
    expect(body.match(/<\/script>/g)).toHaveLength(1);
    const script = body.slice("<script>".length, body.indexOf("</script>"));
    expect(script).not.toMatch(/<\/script/i);
    expect(body).not.toMatch(/<script[^>]* src=/);
    expect(body).not.toContain("application/ld+json");
  });

  it("the script restores the stored theme and size and wires the same two controls, and makes the one live request", () => {
    const script = body.slice("<script>".length, body.indexOf("</script>"));
    expect(script).toContain('"szd-theme"');
    expect(script).toContain('"szd-text-size"');
    expect(script).toContain('[data-control="theme"]');
    expect(script).toContain('[data-control="size"]');
    expect(script.match(/fetch\(/g)).toHaveLength(1);
    expect(script).not.toMatch(/XMLHttpRequest|sendBeacon|WebSocket|import\(|EventSource/);
  });

  it("has one h1 and the apex's reading controls, and no local navigation row", () => {
    expect(body.match(/<h1[ >]/g)).toHaveLength(1);
    expect(body).toContain('data-control="theme"');
    expect(body).not.toContain("mh-local");
    expect(body).toContain('href="../"');
  });

  it("passes the apex's values to the masthead, with the brand up and no row, and the package accepts it", () => {
    const input = investorsMastheadInput(inventory, TEST_ORIGIN);
    expect(input.brand).toEqual({ text: "SubZeroDev", href: "../" });
    expect(input.localNav).toBeUndefined();
    expect(renderMasthead(input).ok).toBe(true);
  });

  it("every class in the page has a rule, and every selector a user (X4)", () => {
    const result = assertStyleAgreement(body, composed.stylesheet);
    expect(result.ok ? [] : result.errors).toEqual([]);
  });

  it("is deterministic and carries the deck's digest and nothing else of the baseline", () => {
    expect(composeInvestors(baseline, inventory, TEST_ORIGIN)).toEqual(composed);
    expect(body).toContain("version 0123456789ab");
    expect(sha256Of("x")).toHaveLength(64);
  });
});
