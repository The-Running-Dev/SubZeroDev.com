// S23.1 — U12's obligations, checked over the pinned package's own output. Obligations 2, 4 and 6
// (escaping, prefix, preset list) are asserted beside the apex in apex-navigation.test.ts; 7 is in
// tests/content/dependency.test.ts and import-graph.test.ts; 8 is what the exact pin is for.

import { renderMasthead } from "subzerodev-platform-ui-masthead";
import {
  darkTheme,
  ecosystem,
  ecosystemLabel,
} from "subzerodev-platform-ui-masthead/presets/subzerodev";
import { describe, expect, it } from "vitest";

const input = {
  brand: { text: "SubZeroDev", href: "./" },
  meta: "Meta.",
  slogan: "Slogan.",
  localNav: [{ href: "#a", label: "A" }],
  ecosystem: ecosystem.map((e, i) => (i === 0 ? { ...e, current: true } : e)),
  labels: { ecosystem: ecosystemLabel },
  theme: darkTheme,
};

function render(): { html: string; css: string } {
  const result = renderMasthead(input);
  if (!result.ok) throw new Error(result.errors.map((e) => `${e.code} at ${e.path}`).join("; "));
  return result.value;
}

describe("U12 obligation 1 — pure, total and deterministic", () => {
  it("the same input yields the same bytes", () => {
    expect(render()).toEqual(render());
  });

  it("a hostile input returns errors rather than throwing", () => {
    const result = renderMasthead({ brand: { text: "", href: "javascript:alert(1)" } });
    expect(result.ok).toBe(false);
  });
});

describe("U12 obligation 3 — nothing fetches or executes", () => {
  it("the HTML carries no script, style, link, img or iframe element, no src and no event handler", () => {
    const { html } = render();
    expect(html).not.toMatch(/<(script|style|link|img|iframe)\b/i);
    expect(html).not.toMatch(/\ssrc=/i);
    expect(html).not.toMatch(/\son[a-z]+=/i);
  });

  it("the CSS loads nothing: no @import, @font-face or url(, and no </style", () => {
    const { css } = render();
    expect(css).not.toMatch(/@import|@font-face|url\(|<\/style/i);
  });
});

describe("U12 obligation 5 — motion only under prefers-reduced-motion: no-preference", () => {
  it("every transition or animation sits inside that media query", () => {
    const { css } = render();
    const outside = css.replace(/@media \(prefers-reduced-motion:\s*no-preference\)\s*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
    expect(outside).not.toMatch(/transition|animation/);
  });
});

describe("U12 obligation 6 — the preset's ecosystem list", () => {
  it("hrefs are absolute https, no two equal, and no entry is flagged current", () => {
    for (const entry of ecosystem) {
      expect(entry.href.startsWith("https://")).toBe(true);
      expect("current" in entry && entry.current).toBeFalsy();
    }
    expect(new Set(ecosystem.map((e) => e.href)).size).toBe(ecosystem.length);
  });
});
