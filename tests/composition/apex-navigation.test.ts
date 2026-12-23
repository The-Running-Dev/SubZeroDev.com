// The apex's navigation since S23: the masthead is the shared package's output, and the footer's
// outbound row is this site's markup over the same flagged preset list (X12). These cases use a
// fixture Inventory rather than `projects` (C14); the committed-inventory half lives in
// tests/composition/masthead-input.test.ts and tests/content/inventory.test.ts.

import { renderMasthead } from "subzerodev-platform-ui-masthead";
import {
  darkTheme,
  ecosystem,
  ecosystemLabel,
} from "subzerodev-platform-ui-masthead/presets/subzerodev";
import { describe, expect, it } from "vitest";

import { apexMastheadInput, composeApex } from "../../src/composition";
import { footerRuleCss } from "../../src/composition/reading-controls";
import { checkedLinks, primarySlogan, sinceYear, sourceUrl } from "../../src/content";
import type { Inventory, Project, Testimonials } from "../../src/content";
import { primitives, stylesheetFor } from "../../src/presentation";
import type { BodyHtml } from "../../src/presentation";
import { assertStyleAgreement } from "../../src/verification";
import { fixtureDeck } from "../content/pitch-deck-fixture";
import { makeProject, makeTestimonial, pid, TEST_ORIGIN, url, yr } from "../content/fixtures";

const publishing = makeProject({
  id: pid("publishing"),
  name: "Publishing",
  stage: "Reusable",
  home: { kind: "own", url: url("https://blog.example.test") },
});

const inventory = (...ps: readonly [Project, ...Project[]]): Inventory => ps;
const full: Inventory = inventory(publishing, makeProject({ id: pid("portfolio"), name: "Portfolio" }));
const testimonials: Testimonials = [makeTestimonial()];

function mastheadOf(input: ReturnType<typeof apexMastheadInput>): { html: string; css: string } {
  const result = renderMasthead(input);
  if (!result.ok) throw new Error(result.errors.map((e) => `${e.code} at ${e.path}`).join("; "));
  return result.value;
}

const { bodyHtml, stylesheet } = composeApex(full, testimonials, TEST_ORIGIN);
const masthead = mastheadOf(apexMastheadInput(full, TEST_ORIGIN));

describe("S23.3 — the apex carries exactly one masthead, from renderMasthead over apexMastheadInput", () => {
  it("the body opens with the package's output for the same input", () => {
// The one script comes first (S27.2), then the page.
    expect(bodyHtml.startsWith("<script>")).toBe(true);
    expect(bodyHtml).toContain(`</script><div class="${primitives.page.className}"><div class="${primitives.stack.className}">${masthead.html}`);
    expect(bodyHtml.split('<header class="mh-masthead"').length - 1).toBe(1);
  });

  it("the input is this site's four values plus the preset's list, label and dark theme", () => {
    const input = apexMastheadInput(full, TEST_ORIGIN);
    expect(input.brand).toEqual({ text: "SubZeroDev", href: "./" });
    expect(input.meta).toBe(`Professional uncertainty since ${sinceYear(full)}.`);
    expect(input.slogan).toBe(primarySlogan);
    expect(input.localNav?.map((l) => l.href)).toEqual([
      "#effortless-action",
      "#echo-system",
      "#contamination",
      "#testimonials",
      "./investors/",
    ]);
    expect(input.labels).toEqual({ ecosystem: ecosystemLabel });
    // The preset's dark theme, with no inline inset (X12, 2026-12-21): every other token is the preset's.
    expect(input.theme?.tokens).toEqual({ ...darkTheme.tokens, spaceInlineInset: "0" });
    expect(input.ecosystem?.map((e) => e.href)).toEqual(ecosystem.map((e) => e.href));
  });

  it("the meta year is derived: an earlier project changes it (X1)", () => {
    const earlier = inventory(makeProject({ id: pid("old"), year: yr(1999) }), publishing);
    expect(apexMastheadInput(earlier, TEST_ORIGIN).meta).toContain("since 1999");
    expect(apexMastheadInput(full, TEST_ORIGIN).meta).not.toContain("since 1999");
    expect(composeApex(earlier, testimonials, TEST_ORIGIN).bodyHtml).toContain("since 1999.");
  });
});

describe("the masthead carries no inline inset of its own (X12)", () => {
  it("the emitted stylesheet sets the inset to 0 and the preset's other tokens unchanged", () => {
    expect(stylesheet).toContain("--mh-space-inline-inset: 0");
    expect(stylesheet).toContain(`--mh-space-gutter: ${darkTheme.tokens.spaceGutter}`);
    expect(stylesheet).not.toContain(`--mh-space-inline-inset: ${darkTheme.tokens.spaceInlineInset}`);
  });
});

describe("S27 / X12 — the masthead carries this site's row styling and the two reading controls", () => {
  it("passes extraCss and the aside slot alone", () => {
    const input = apexMastheadInput(full, TEST_ORIGIN);
    expect(input.extraCss).toContain(".mh-local .mh-link");
    expect(Object.keys(input.slots ?? {})).toEqual(["asideHtml"]);
    expect(input.slots?.asideHtml?.match(/<button [^>]* hidden>/g)).toHaveLength(2);
  });
});

describe("S23.4 — exactly one ecosystem entry is current, in the masthead and the footer", () => {
  const mastheadRow = bodyHtml.match(/<nav class="mh-ecosystem".*?<\/nav>/s)![0];
  const footer = bodyHtml.slice(bodyHtml.indexOf("<footer"));

  it("the masthead row carries one aria-current, on the entry at this origin", () => {
    expect([...mastheadRow.matchAll(/aria-current="page"/g)]).toHaveLength(1);
    expect(mastheadRow).toContain(`href="${TEST_ORIGIN}/" aria-current="page"`);
  });

  it("the footer row carries the preset's entries in order, one current, then Projects", () => {
    const links = [...footer.matchAll(/<a class="([^"]*)" href="([^"]*)"( aria-current="page")?>([^<]*)<\/a>/g)];
    const outbound = links.slice(-(ecosystem.length + 1));
    expect(outbound.map((m) => m[4])).toEqual([...ecosystem.map((e) => e.label), "Projects"]);
    expect(outbound.map((m) => m[2])).toEqual([...ecosystem.map((e) => e.href), sourceUrl]);
    const current = outbound.filter((m) => m[3] !== undefined);
    expect(current).toHaveLength(1);
    expect(current[0]![1]).toBe(`${primitives.link.className} ${primitives["link-current"].className}`);
    expect(footer).not.toContain('class="mh-');
  });

  it("an origin matching no preset entry flags nothing, which the assertions above would reject", () => {
    const other = apexMastheadInput(full, "https://elsewhere.example.test");
    expect(other.ecosystem?.some((e) => e.current === true)).toBe(false);
    const { bodyHtml: html } = composeApex(full, testimonials, "https://elsewhere.example.test");
    expect(html).not.toContain('aria-current="page"');
  });
});

describe("S23.5 — class prefix, style agreement and stylesheet shape", () => {
  it("every class in the masthead begins with mh-, and no primitive's does", () => {
    const classes = [...masthead.html.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1]!.split(/\s+/));
    expect(classes.length).toBeGreaterThan(0);
    for (const c of classes) expect(c.startsWith("mh-") || c.startsWith("reading-controls")).toBe(true);
    for (const p of Object.values(primitives)) expect(p.className.startsWith("mh-") || p.className.startsWith("reading-controls")).toBe(false);
  });

  it("assertStyleAgreement is ok for the apex (X4)", () => {
    expect(assertStyleAgreement(bodyHtml, stylesheet)).toEqual({ ok: true, value: null });
  });

  it("keeps the masthead's package CSS and the footer rule below the primitive styles", () => {
    expect(stylesheet).toBe(`${stylesheetFor(bodyHtml as BodyHtml)}\n\n${masthead.css}\n\n${footerRuleCss}`);
    expect(stylesheet.toLowerCase()).not.toContain("</style");
  });

  it("the section headings carry the package's page-heading class", () => {
    expect([...bodyHtml.matchAll(/<h2 class="mh-page-heading">/g)]).toHaveLength(4);
    expect(bodyHtml).not.toMatch(/<h2>/);
  });
});

describe("S23.6 — hostile brand and slogan arrive escaped through the package (X5)", () => {
  it("none of < > & \" ' reaches the masthead HTML unescaped", () => {
    const hostile = `<b>&"'`;
    const html = mastheadOf({ brand: { text: hostile, href: "./" }, slogan: hostile }).html;
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;b&gt;&amp;");
    expect(html).not.toMatch(/>[^<]*["'][^<]*</);
  });
});

describe("every in-page anchor resolves to a section that exists in the same document", () => {
  const anchors = [...bodyHtml.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]!);

  it("emits the four main anchors and the crossover links, all with real targets", () => {
    expect(anchors).toEqual([
      "effortless-action", "echo-system", "contamination", "testimonials",
      "contamination-journal", "contamination-game-engine", "contamination-desktop",
      "contamination-publishing", "contamination-desktop", "contamination-game-engine",
    ]);
    for (const a of anchors) {
      expect(bodyHtml).toContain(`id="${a}"`);
      expect(bodyHtml).not.toMatch(new RegExp(`id="${a}"[^>]*\\shidden`));
    }
  });

  it.each(["Effortless Action", "The Echo System", "Contamination"])(
    "%s is both a heading and a tab",
    (heading) => {
      expect(bodyHtml).toContain(`>${heading}</h2>`);
      expect(bodyHtml).toContain(`>${heading}</a>`);
    },
  );

  it("the testimonials tab is a short label, distinct from its own heading", () => {
    expect(bodyHtml).toContain(`href="#testimonials">Testimonials</a>`);
    expect(bodyHtml).toContain(
      "You Can Absolutely 1,000% Believe Something Written on a Page of Internet.</h2>",
    );
  });
});

describe("S23.10 — the old header machinery is gone", () => {
  it("emits no bar-class header nav", () => {
    expect(bodyHtml).not.toContain(`<nav class="${primitives.bar.className}"`);
  });
});

describe("S23.8 — every HTTP address in the masthead and footer rows is checked (C17, subset direction)", () => {
  it("is a member of checkedLinks", () => {
    const checked = new Set<string>(checkedLinks(full, fixtureDeck()).map((l) => l.url));
    const rows = [
      bodyHtml.match(/<nav class="mh-ecosystem".*?<\/nav>/s)![0],
      bodyHtml.slice(bodyHtml.indexOf("<footer")),
    ];
    for (const row of rows) {
      for (const [, href] of row.matchAll(/href="(https?:[^"]*)"/g)) {
        // The footer also links project homes from the inventory fixture; only the row's own
        // entries are asserted here, which are the preset's list and `sourceUrl`.
        if (ecosystem.some((e) => e.href === href) || href === sourceUrl) {
          expect(checked.has(href!)).toBe(true);
        }
      }
    }
    expect(checked.has(sourceUrl)).toBe(true);
  });
});

describe("S24 — the apex has exactly one h1", () => {
  const headings = [...bodyHtml.matchAll(/<h([1-6])[\s>][^]*?<\/h\1>/g)];

  it("has exactly one non-empty h1, outside the masthead, carrying the slogan", () => {
    const h1s = headings.filter((m) => m[1] === "1");
    expect(h1s).toHaveLength(1);
    // Visually hidden since S26.1; the element, its text and its position are S24's.
    expect(h1s[0]![0]).toBe(`<h1 class="visually-hidden">${primarySlogan}</h1>`);
    expect(masthead.html).not.toMatch(/<h[1-6][\s>]/);
  });

  it("does not skip a heading level", () => {
    const levels = headings.map((m) => Number(m[1]));
    levels.reduce((prev, level) => {
      expect(level).toBeLessThanOrEqual(prev + 1);
      return level;
    }, 0);
  });
});

describe("S26 — the apex paints each name once", () => {
  it("S26.1 — the h1 carries the visually-hidden primitive's class and no other", () => {
    const h1 = bodyHtml.match(/<h1([^>]*)>/)!;
    expect(h1[1]).toBe(' class="visually-hidden"');
  });

  it("S26.2 — every view section opens with its h2 and carries no NN / Name label", () => {
    const sections = [...bodyHtml.matchAll(/<div class="stack view" id="([^"]+)">(<[^>]+>)/g)];
    expect(sections.map((m) => m[1])).toEqual([
      "effortless-action",
      "echo-system",
      "contamination",
      "testimonials",
    ]);
    for (const [, , firstChild] of sections) {
      expect(firstChild).toMatch(/^<h2[\s>]/);
    }
    expect(bodyHtml).not.toMatch(/>\s*0[1-9] \/ /);
  });
});
