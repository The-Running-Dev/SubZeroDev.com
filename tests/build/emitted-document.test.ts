// S38.2 and S38.6 — the published documents, read from `site/dist` after `npm run build`: `V3`, `V13`,
// `X4`, the head's metadata, the redirects and the miss document, and no skipped heading level.

import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import type { Browser } from "playwright";
import { ecosystem } from "subzerodev-platform-ui-masthead/presets/subzerodev";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { origin } from "../../src/app/origin";
import { missRootEntry, redirectDocumentFor } from "../../src/artifact";
import { footerRuleCss } from "../../src/composition/reading-controls";
import { apexFooterQuote, checkedLinks, redirectDocuments, sourceUrl, validateInventory, validateTestimonials } from "../../src/content";
import { applicationDepths } from "../../src/content/application";
import { iconDataUri, primitives, stylesheetFor } from "../../src/presentation";
import type { BodyHtml, StylesheetText } from "../../src/presentation";
import { assertContentPresent, assertDeckContent, assertSelfContained, assertStyleAgreement } from "../../src/verification";
import { context } from "../content/fixtures";
import { fetchedBaseline } from "../helpers/fetched-baseline";
import { channels, projects, testimonials, sites } from "../helpers/site-data";
import { observeDeck } from "./deck-observer";
import { appScript, bodyOf, document as read, pageFile, pages, stylesheetOf } from "./published";
import { startStaticServer } from "./static-server";
import type { StaticServer } from "./static-server";

const html = Object.fromEntries(pages.map((page) => [page.path, page.html])) as Record<string, string>;
const missHtml = read(missRootEntry);
const redirectHtml = { "/cv/": read("cv/index.html"), "/portfolio/": read("portfolio/index.html") } as const;

let server: StaticServer;
let browser: Browser;
beforeAll(async () => {
  server = await startStaticServer((await import("./published")).distDir);
  browser = await chromium.launch();
});
afterAll(async () => {
  await browser.close();
  await server.close();
});

// The escaped form the served document carries (X5). React writes an apostrophe as `&#x27;`, but the
// section bodies are Composition's strings, which write `&#39;`.
const escaped = (value: string): string =>
  value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

// Duplicated from src/composition/apex.ts, which exports no list of them. A drift between the two is a
// red build naming the missing sentence.
const manifestoSentences = [
  "SubZeroDev was always meant to be a business.",
  "It took building a few things to find out what kind.",
  "Today we run a software engineering consultancy alongside our own product studio.",
  "There was no master plan.",
  "No product roadmap.",
  "We built things because they were useful, interesting, or both.",
  "One problem became a solution.",
  "One solution became infrastructure.",
  "Infrastructure became a platform.",
  "Some things became products.",
  "Others escaped and became entirely different things.",
  "Shared templates helped standardize delivery across about 430 projects in the division.",
  "A question about Jones in the Fast Lane became GodComplex.",
  "AgentKit puts the rules for working with coding agents in the repository itself, alongside the code.",
  "We help teams design new systems, modernize existing ones, and improve how they ship.",
  "We don't force ideas to fit the business.",
  "We let the business follow the ideas.",
  "We do the next interesting thing well. Then we see what happened.",
] as const;

describe("V3 — every page carries its own content with scripting never executed", () => {
  const inventory = validateInventory(projects, context);
  if (!inventory.ok) throw new Error("committed inventory failed to validate");

  it("/ carries the manifesto and /ecosystem/ every project name", () => {
    for (const sentence of manifestoSentences) expect(html["/"]).toContain(sentence);
    // The one sentence only has to satisfy the function's non-empty list; the names are what is asked.
    expect(assertContentPresent(html["/ecosystem/"]!, ["The Echo System"], inventory.value)).toEqual({ ok: true, value: null });
  });

  it("/testimonials/ carries every quote and author", () => {
    const validated = validateTestimonials(testimonials);
    if (!validated.ok) throw new Error("committed testimonials failed to validate");
    for (const t of validated.value) {
      expect(html["/testimonials/"]).toContain(escaped(t.quote));
      expect(html["/testimonials/"]).toContain(escaped(t.author));
    }
  });

  it("/investors/ carries every field of the deck, in order", async () => {
    const page = await browser.newPage({ javaScriptEnabled: false });
    try {
      await page.goto(`${server.url}/investors/`);
      const result = assertDeckContent(await observeDeck(page), fetchedBaseline().deck);
      expect(result.ok ? [] : result.errors).toEqual([]);
    } finally {
      await page.close();
    }
  });
});

describe("V13 / N4 — each page carries exactly its scripts and loads nothing else by element", () => {
  const scriptsOf = (document: string): string[] =>
    [...document.matchAll(/<script\b([^>]*)>/g)].map((m) => m[1]!.trim());

  it.each(pages.map((p) => [p.path, p.html] as const))("%s", (path, document) => {
    // `/in-the-wild/` alone may load its own pictures (`N9`).
    const contained = assertSelfContained(document);
    const faults = contained.ok ? [] : contained.errors;
    const ownPicture = /^\.\.\/live-projects\/[\w-]+\.jpg$/;
    const isOwnPicture = (observed: unknown): boolean => path === "/in-the-wild/" && ownPicture.test(String(observed));
    expect(faults.filter((fault) => !isOwnPicture(fault.observed))).toEqual([]);
    const up = path === "/" ? "." : path.split("/").filter(Boolean).map(() => "..").join("/");
    const module = `type="module" src="${up}/${appScript()}"`;
    expect(scriptsOf(document)).toEqual(path === "/" ? ["", 'type="application/ld+json"', module] : ["", module]);
  });

  it("the miss document and the redirects carry no script, and the redirects no style or nav either", () => {
    expect(assertSelfContained(missHtml)).toEqual({ ok: true, value: null });
    expect(missHtml).not.toMatch(/<script/i);
    for (const redirect of redirectDocuments) {
      expect(assertSelfContained(redirectHtml[redirect.path])).toEqual({ ok: true, value: null });
      expect(redirectHtml[redirect.path]).not.toMatch(/<script|<style|rel="stylesheet"|\bsrc=|<header|<nav/i);
    }
  });
});

describe("X4 — the published bodies and their shared stylesheet agree", () => {
  const pins = JSON.parse(readFileSync("site/applications.pin.json", "utf8")) as Record<string, unknown>;
  const applicationPages = Object.keys(pins).flatMap((slug) => applicationDepths.map((depth) => {
    const path = `/applications/${slug}/${depth === "overview" ? "" : `${depth}/`}`;
    return { path, html: read(pageFile(path)) };
  }));
  const apexBody = pages.map((p) => bodyOf(p.html)).join("");
  const applicationBody = applicationPages.map((p) => bodyOf(p.html)).join("");
  const allBody = (apexBody + applicationBody) as BodyHtml;
  // Shared primitives are selected from both site and application bodies at build time.
  // Application-only styles are appended separately, so only primitive users from those
  // bodies belong in the shared stylesheet's class/selector agreement check.
  const primitiveNames = new Set<string>(Object.values(primitives).map((p) => p.className));
  const applicationPrimitiveUsers = [...applicationBody.matchAll(/(?:^|\s)class="([^"]*)"/g)]
    .flatMap((match) => match[1]!.split(/\s+/)).filter((name) => primitiveNames.has(name));
  const sharedBody = (apexBody + `<div class="${[...new Set(applicationPrimitiveUsers)].join(" ")}"></div>`) as BodyHtml;

  it("every apex page carries the same stylesheet and every pinned application includes it", () => {
    const style = stylesheetOf(html["/"]!);
    expect(new Set(pages.map((p) => stylesheetOf(p.html))).size).toBe(1);
    for (const page of applicationPages) {
      expect(stylesheetOf(page.html).startsWith(`${style}\n\n`), page.path).toBe(true);
    }
  });

  it("keeps the footer rule below all referenced primitive styles", () => {
    const style = stylesheetOf(html["/"]!);
    expect(style.startsWith(stylesheetFor(allBody))).toBe(true);
    expect(style.indexOf(footerRuleCss)).toBeGreaterThanOrEqual(stylesheetFor(allBody).length);
    expect(style.toLowerCase()).not.toContain("</style");
  });

  it("every shared class has a rule and every shared rule a user", () => {
    const result = assertStyleAgreement(sharedBody, stylesheetOf(html["/"]!) as StylesheetText);
    expect(result.ok ? [] : result.errors).toEqual([]);
  });

  it("the miss document's own stylesheet agrees with its body", () => {
    const result = assertStyleAgreement(bodyOf(missHtml) as BodyHtml, stylesheetOf(missHtml) as StylesheetText);
    expect(result.ok ? [] : result.errors).toEqual([]);
  });
});

describe("S38.6 — no page skips a heading level", () => {
  it.each(pages.map((p) => p.path))("%s, as served and as the app leaves it", async (path) => {
    for (const javaScriptEnabled of [false, true]) {
      const page = await browser.newPage({ javaScriptEnabled });
      try {
        await page.route((url) => url.origin !== server.url, (route) => route.abort());
        await page.goto(`${server.url}${path}`, { waitUntil: "load" });
        const levels = (await page.evaluate(
          `[...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((h) => Number(h.tagName[1]))`,
        )) as number[];
        expect(levels.filter((level) => level === 1)).toHaveLength(1);
        levels.reduce((previous, level) => {
          expect(level, `${path}: ${levels.join(",")}`).toBeLessThanOrEqual(previous + 1);
          return level;
        }, 0);
      } finally {
        await page.close();
      }
    }
  });
});

describe("S23.4 / S23.8 — the masthead and footer mark this site once and link the preset's list", () => {
  const rows = (document: string) => ({
    masthead: /<nav class="mh-ecosystem".*?<\/nav>/s.exec(document)![0],
    footer: /<nav aria-label="Footer links">.*?<\/nav>/s.exec(document)?.[0],
  });

  it.each(pages.map((p) => [p.path, p.html] as const))("%s", (path, document) => {
    const { masthead, footer } = rows(document);
    expect([...masthead.matchAll(/aria-current="page"/g)]).toHaveLength(1);
    // Its own row marks the section once, as the page itself only on the section's own page.
    const local = /<nav class="mh-local".*?<\/nav>/s.exec(document)![0];
    const below = path.split("/").filter(Boolean).length > 1;
    expect([...local.matchAll(/aria-current="([^"]*)"/g)].map((m) => m[1])).toEqual([below ? "true" : "page"]);
    if (path === "/investors/" || path === "/contact/") {
      expect(footer).toBeUndefined();
      return;
    }
    expect([...footer!.matchAll(/aria-current="page"/g)]).toHaveLength(1);
    const labels = [...footer!.matchAll(/<a [^>]*>([^<]*)<\/a>/g)].map((m) => m[1]);
    expect(labels).toEqual([...ecosystem.map((e) => e.label), "Projects", "Get in Touch"]);
    expect(footer).toContain(`href="${sourceUrl}"`);
    expect(footer).not.toContain('class="mh-');
  });
});

describe("S23.8 — every HTTP address in the masthead and footer rows is checked (C17, subset direction)", () => {
  it("is a member of checkedLinks", () => {
    const inventory = validateInventory(projects, context);
    if (!inventory.ok) throw new Error("committed inventory failed to validate");
    const checked = new Set<string>(checkedLinks(inventory.value, fetchedBaseline().deck, channels, sites).map((link) => link.url));
    const hrefs = pages.flatMap((p) => {
      const rows = [/<nav class="mh-ecosystem".*?<\/nav>/s.exec(p.html)![0], /<nav aria-label="Footer links">.*?<\/nav>/s.exec(p.html)?.[0] ?? ""];
      return rows.flatMap((row) => [...row.matchAll(/href="(https?:[^"]*)"/g)].map((m) => m[1]!));
    });
    expect(hrefs).toContain(sourceUrl);
    expect(hrefs.filter((href) => !checked.has(href))).toEqual([]);
  });
});

describe("X3 / X6 — the footer quote, the Organization block and no on* attribute", () => {
  it("every page with a footer carries the footer quote", () => {
    for (const p of pages.filter((page) => page.html.includes('aria-label="Footer links"'))) {
      // React writes the footer, and writes an apostrophe as `&#x27;`.
      expect(p.html).toContain(apexFooterQuote.replaceAll("'", "&#x27;"));
    }
  });

  it.each(pages.map((p) => [p.path, p.html] as const))("%s has no on* attribute and no iframe", (_path, document) => {
    const body = bodyOf(document).replace(/<script\b[\s\S]*?<\/script>/g, "");
    expect(body).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i);
    expect(body).not.toMatch(/<iframe/i);
  });

  it("the ld+json block on / holds a valid Organization object naming the origin", () => {
    const match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html["/"]!)!;
    expect(match[1]!.toLowerCase()).not.toContain("</script");
    expect(JSON.parse(match[1]!)).toMatchObject({ "@context": "https://schema.org", "@type": "Organization", url: origin });
  });
});

describe("the redirect documents are exactly Artifact's, marked (R8)", () => {
  it.each(redirectDocuments.map((r) => [r.path, r] as const))("%s", (_path, redirect) => {
    const document = redirectHtml[redirect.path];
    const marker = document.slice(document.indexOf("<!-- build-commit:"), document.indexOf("-->") + 3);
    expect(document.split("<!-- build-commit:")).toHaveLength(2);
    expect(document.replace(marker, "")).toBe(redirectDocumentFor(redirect));
  });

  it("the two are byte-identical", () => {
    expect(redirectHtml["/cv/"]).toBe(redirectHtml["/portfolio/"]);
  });
});

describe("A1 / U6 — each page's title, description, canonical address, Open Graph fields and icon", () => {
  it.each(pages.map((p) => [p.path, p.html] as const))("%s", (path, document) => {
    const title = /<title>([^<]+)<\/title>/.exec(document)![1]!;
    const description = /<meta name="description" content="([^"]+)">/.exec(document)![1]!;
    expect(document).toContain(`<link rel="canonical" href="${origin}${path}">`);
    expect(document).toContain(`<meta property="og:type" content="website">`);
    expect(document).toContain(`<meta property="og:title" content="${title}">`);
    expect(document).toContain(`<meta property="og:description" content="${description}">`);
    expect(document).toContain(`<meta property="og:url" content="${origin}${path}">`);
    expect(document).toContain(`href="${iconDataUri}"`);
    expect(document).not.toMatch(/og:image|twitter:/);
  });
});
