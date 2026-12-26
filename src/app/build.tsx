import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import { renderMasthead } from "subzerodev-platform-ui-masthead";
import type { Validator } from "subzerodev-data-json";
import { build } from "vite";
import { finalizeArtifact } from "../artifact";
import { apexMastheadInput, renderApexSections } from "../composition/apex";
import { renderConsulting } from "../composition/consulting";
import { enhancementScript } from "../composition/enhancement";
import { escapeHtml } from "../composition/escape-html";
import { investorsContent } from "../composition/investors";
import { organizationJsonLd } from "../composition/json-ld";
import { liveProjectImage, liveProjects, renderLiveProjects } from "../composition/live-projects";
import type { LiveProjectGroups, LiveProjectOverrides, LiveProjectSites } from "../composition/live-projects";
import { composeMiss } from "../composition/miss";
import { footerRuleCss } from "../composition/reading-controls";
import { readingPreferenceSetup } from "../composition/reading-preferences-script";
import {
  apexFooterQuote,
  parseCommitId,
  parsePitchDeckPin,
  pitchDeckBaselineValidator,
  projectsDocumentValidator,
  sourceUrl,
  testimonialsDocumentValidator,
} from "../content";
import type { Year } from "../content";
import { iconDataUri, stylesheetFor, themeColor } from "../presentation";
import { contactStyles } from "../presentation/contact";
import type { BodyHtml } from "../presentation";
import { App } from "./app";
import { origin } from "./origin";
import { routes } from "./routes";
import type { PageId } from "./routes";
import type { ContactConfig, SiteData, SitePage } from "./site-data";

async function loadJson(path: string): Promise<unknown> {
  return JSON.parse(await readFile(path, "utf8"));
}

async function loadDocument<T>(path: string, validate: Validator<T>): Promise<T> {
  const result = validate(await loadJson(path));
  if (!result.ok) throw new Error(`${path}: ${result.message}`);
  return result.value;
}

function renderDocument(page: SitePage, canonical: string, css: string, body: string, script?: string) {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = escapeHtml(canonical);
  const runtime = script ? `<script type="module" src="${script}"></script>` : "";
  const preferences = script ? `<script>(function () { var root = document.documentElement; ${readingPreferenceSetup} })();</script>` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">` +
    `<meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>` +
    `<meta name="description" content="${description}"><link rel="canonical" href="${url}">` +
    `<meta property="og:type" content="website"><meta property="og:title" content="${title}">` +
    `<meta property="og:description" content="${description}"><meta property="og:url" content="${url}">` +
    `<meta name="theme-color" content="${themeColor}"><link rel="icon" href="${iconDataUri}">` +
    preferences +
    `<style>${css}</style></head><body>${body}${runtime}</body></html>`;
}

// Composition writes the pages under `/consulting/`; each must have a route and each route a page.
function consultingPages(inventory: Parameters<typeof renderConsulting>[0]) {
  const pages = renderConsulting(inventory);
  const section = routes.filter((route) => route.path.startsWith("/consulting/"));
  const unmatched = Object.keys(pages).find((path) => !section.some((route) => route.path === path));
  if (unmatched) throw new Error(`consulting: no route for ${unmatched}.`);
  return Object.fromEntries(section.map(({ id, path }) => {
    const page = pages[path];
    if (!page) throw new Error(`consulting: no page for ${path}.`);
    return [id, page];
  })) as Record<Extract<PageId, "consulting" | `consulting-${string}` | `service-${string}` | `case-${string}`>, SitePage>;
}

export async function buildApp(output: string, rawCommit: string, contact: ContactConfig = { mode: "demo" }) {
  const commit = parseCommitId(rawCommit);
  if (!commit) throw new Error("GITHUB_SHA must be a forty-character lowercase commit id.");
  const pin = parsePitchDeckPin(await loadJson("site/pitch-deck.pin.json"));
  if (!pin) throw new Error("Invalid pitch deck pin.");
  const [inventory, testimonials, baseline] = await Promise.all([
    loadDocument("site/projects.json", projectsDocumentValidator({ commit, utcYear: new Date().getUTCFullYear() as Year })),
    loadDocument("site/testimonials.json", testimonialsDocumentValidator),
    loadDocument("site/generated/pitch-deck.baseline.json", pitchDeckBaselineValidator(pin)),
  ]);

  const rendered = renderApexSections(inventory, testimonials);
  const sections = Object.fromEntries(Object.entries(rendered).map(([id, html]) => [
    id, html.replace("<h2 ", "<h1 ").replace("</h2>", "</h1>"),
  ])) as Record<keyof typeof rendered, string>;
  const deck = investorsContent(baseline);
  const { intro, groups, overrides, sites } = await loadJson("site/live-projects.json") as { intro: string; groups: LiveProjectGroups; overrides: LiveProjectOverrides; sites: LiveProjectSites };
  const liveProjectsHtml = renderLiveProjects(inventory, groups, overrides, intro, sites);
  const masthead = apexMastheadInput(inventory, origin, true);
  const shell = renderMasthead(masthead);
  if (!shell.ok) throw new Error("The shared site masthead failed validation.");

  const site: SiteData = {
    origin,
    masthead: { brand: masthead.brand, meta: masthead.meta!, slogan: masthead.slogan!, ecosystem: masthead.ecosystem!, labels: masthead.labels! },
    footerQuote: apexFooterQuote,
    projectsUrl: sourceUrl,
    contact,
    pages: {
      "effortless-action": { title: "SubZeroDev | Effortless Action", description: "An engineering consultancy and product studio.", html: sections["effortless-action"] },
      "echo-system": { title: "SubZeroDev | The Echo System", description: "Explore the games, desktop apps, developer tools, and infrastructure in the SubZeroDev ecosystem.", html: sections["echo-system"] },
      "live-projects": { title: "SubZeroDev | In the Wild", description: "The SubZeroDev projects that have a site of their own.", html: liveProjectsHtml },
      contamination: { title: "SubZeroDev | Contamination", description: "Follow the crossovers between SubZeroDev projects.", html: sections.contamination },
      testimonials: { title: "SubZeroDev | Testimonials", description: "An entirely absurd collection of SubZeroDev testimonials.", html: sections.testimonials },
      ...consultingPages(inventory),
      investors: { title: baseline.deck.title, description: baseline.deck.description, html: deck.region },
      contact: { title: "Get in Touch | SubZeroDev", description: "Get in touch about consulting, a job opportunity, or a personal message.", html: "" },
    },
  };

  const prerendered = routes.map((route) => ({
    route,
    body: renderToString(<StaticRouter location={route.path}><App site={site} /></StaticRouter>),
  }));
  const coreCss = stylesheetFor(prerendered.map(({ body }) => body).join("") as BodyHtml);
  const routeCss = `.app-content > .view { display: flex; }
.app-content > .view > h1.mh-page-heading {
  max-width: 56ch;
  font-size: var(--mh-size-page-heading);
  line-height: 1.2;
  letter-spacing: -0.025em;
}
.section-nav { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; padding-bottom: 0.75rem; border-bottom: 1px solid var(--rule); font-family: var(--font-mono); font-size: var(--step--1); }
.section-nav a[aria-current] { font-weight: 700; text-decoration: none; }
.mh-masthead .mh-local .mh-link[aria-current="true"] { color: var(--mh-color-text); font-weight: 700; text-decoration: none; }
[data-live-grid] { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr)); gap: 3.5rem 1.5rem; }
#live-projects [data-ecosystem-stage]:not([hidden]) ~ [data-ecosystem-stage] { margin-top: 2rem; }
[data-live-project] { display: flex; flex-direction: column; gap: 0.5rem; min-width: 0; overflow-wrap: anywhere; }
[data-live-project][hidden] { display: none; }
[data-live-project] > * { margin: 0; }
[data-live-project] > img { width: 100%; height: auto; border: 1px solid var(--rule); }`;
  const css = [coreCss, shell.value.css, footerRuleCss, contactStyles, routeCss].join("\n\n");
  const virtualModule = "virtual:subzerodev-site";
  const moduleId = `\0${virtualModule}`;

  const bundle = await build({
    configFile: false,
    mode: "production",
    publicDir: false,
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    build: {
      write: false,
      rolldownOptions: {
        input: resolve("src/app/client.tsx"),
        output: { entryFileNames: "assets/app-[hash].js", codeSplitting: false },
      },
    },
    plugins: [{
      name: "subzerodev-app-data",
      resolveId: (id) => id === virtualModule ? moduleId : undefined,
      load: (id) => id === moduleId ? [
        `import { readPitchDeck } from '/src/content/pitch-deck.ts';`,
        `import { renderPitchDeck } from '/src/composition/pitch-deck.ts';`,
        `export const site = ${JSON.stringify(site)};`,
        `export const enhancements = { apex: ${enhancementScript()}, investors: ${deck.script} };`,
      ].join("\n") : undefined,
    }],
  });
  if (Array.isArray(bundle) || !("output" in bundle)) throw new Error("Expected a single application bundle.");
  const entry = bundle.output.find((file) => file.type === "chunk" && file.isEntry);
  if (entry?.type !== "chunk") throw new Error("Application entry script is missing.");

  const outputDir = join(output, "site", "dist");
  const write = async (name: string, content: string | Uint8Array) => {
    const path = join(outputDir, name);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content);
  };
  for (const file of bundle.output) await write(file.fileName, file.type === "asset" ? file.source : file.code);
  for (const { id } of liveProjects(inventory, groups, overrides, sites).flatMap((group) => group.projects)) {
    await write(liveProjectImage(id), await readFile(`site/${liveProjectImage(id)}`));
  }
  for (const { route, body } of prerendered) {
    const organization = route.path === "/"
      ? `<script type="application/ld+json">${organizationJsonLd("SubZeroDev", site.pages[route.id].description, origin)}</script>` : "";
    await write(`${route.path.slice(1)}index.html`, renderDocument(
      site.pages[route.id], `${origin}${route.path}`, css, `<div id="app">${body}</div>${organization}`,
      `${route.path === "/" ? "." : route.path.split("/").filter(Boolean).map(() => "..").join("/")}/${entry.fileName}`,
    ));
  }
  const miss = composeMiss();
  await write("404/index.html", renderDocument(
    { title: "404 | SubZeroDev", description: "This page does not exist.", html: miss.bodyHtml },
    `${origin}/404/`, miss.stylesheet, miss.bodyHtml,
  ));
  const finalized = await finalizeArtifact({ outputDir, serverConfigDir: join(output, "site", "server"), commit });
  if (!finalized.ok) throw new Error(JSON.stringify(finalized.errors));
  await copyFile("Dockerfile", join(output, "Dockerfile"));
}
