import { describe, expect, it } from "vitest";

import { redirectDocumentFor } from "../../src/artifact";
import { redirectDocuments } from "../../src/content";
import type { AbsoluteUrl, RedirectDocument } from "../../src/content";
import { assertSelfContained } from "../../src/verification";

const TARGET = "https://portfolio.subzerodev.com/";

describe("S21.2 — redirectDocumentFor returns a complete redirect document", () => {
  it.each(redirectDocuments.map((r) => [r.path, r] as const))("%s", (_path, redirect) => {
    const html = redirectDocumentFor(redirect);
    expect(html).toContain(`<meta http-equiv="refresh" content="0; url=${TARGET}">`);
    expect(html).toContain(`<link rel="canonical" href="${TARGET}">`);
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain(`<title>${TARGET}</title>`);
    expect(html.match(/<a\b/g) ?? []).toHaveLength(1);
    expect(html).toContain(`<a href="${TARGET}">${TARGET}</a>`);
  });
});

describe("S21.3 — the output is self-contained and carries nothing but the redirect", () => {
  it.each(redirectDocuments.map((r) => [r.path, r] as const))("%s", (_path, redirect) => {
    const html = redirectDocumentFor(redirect);
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/<style/i);
    expect(html).not.toMatch(/<link rel="stylesheet"/i);
    expect(html).not.toMatch(/\bsrc=/i);
    expect(html).not.toMatch(/<header|<nav|masthead/i);
    expect(assertSelfContained(html)).toEqual({ ok: true, value: null });
  });
});

describe("S21.4 — the one interpolated value is escaped and the output is deterministic", () => {
  const hostile: RedirectDocument = {
    path: "/cv/",
    target: `https://example.com/?a=1&b="2"&c='3'<4>5` as AbsoluteUrl,
  };

  it("leaves none of & \" ' < > unescaped in the refresh, the canonical link, the title or the body link", () => {
    const html = redirectDocumentFor(hostile);
    const escaped = "https://example.com/?a=1&amp;b=&quot;2&quot;&amp;c=&#39;3&#39;&lt;4&gt;5";
    expect(html).toContain(`content="0; url=${escaped}"`);
    expect(html).toContain(`<link rel="canonical" href="${escaped}">`);
    expect(html).toContain(`<title>${escaped}</title>`);
    expect(html).toContain(`<a href="${escaped}">${escaped}</a>`);
    // Strip every legitimate occurrence: what is left must carry no raw character.
    const rest = html.split(escaped).join("");
    expect(rest).not.toContain("?a=1");
    expect(rest).not.toContain("<4>");
  });

  it("returns identical strings for the same entry", () => {
    expect(redirectDocumentFor(hostile)).toBe(redirectDocumentFor(hostile));
  });
});
