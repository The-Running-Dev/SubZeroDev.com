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
import { deckMastheadCss, footerRuleCss } from "../composition/reading-controls";
import { readingPreferenceSetup } from "../composition/reading-preferences-script";
import {
  apexFooterQuote,
  contactChannelsValidator,
  parseCommitId,
  parsePitchDeckPin,
  pitchDeckBaselineValidator,
  projectsDocumentValidator,
  sourceUrl,
  testimonialsDocumentValidator,
} from "../content";
import type { Year } from "../content";
import { applicationDepths } from "../content/application";
import type { Application } from "../content/application";
import { applicationPath } from "./application";
import type { ApplicationDiagrams } from "./application";
import { iconDataUri, stylesheetFor, themeColor } from "../presentation";
import { deckCss } from "../presentation/deck";
import { channelStyles, contactStyles } from "../presentation/contact";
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

function renderDocument(page: SitePage, canonical: string, css: string, body: string, script?: string, head = "") {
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
    head +
    `<style>${css}</style></head><body>${body}${runtime}</body></html>`;
}

// Composition writes the pages under `/consulting/`; each must have a route and each route a page.
function consultingPages(...input: Parameters<typeof renderConsulting>) {
  const pages = renderConsulting(...input);
  const section = routes.filter((route) => route.path.startsWith("/consulting/"));
  const unmatched = Object.keys(pages).find((path) => !section.some((route) => route.path === path));
  if (unmatched) throw new Error(`consulting: no route for ${unmatched}.`);
  return Object.fromEntries(section.map(({ id, path }) => {
    const page = pages[path];
    if (!page) throw new Error(`consulting: no page for ${path}.`);
    return [id, page];
  })) as Record<Extract<PageId, "consulting" | `consulting-${string}` | `service-${string}` | `case-${string}`>, SitePage>;
}

export async function buildApp(output: string, rawCommit: string, contact: ContactConfig = { mode: "demo" }, applications: readonly Application[] = [], diagrams: readonly ApplicationDiagrams[] = []) {
  const commit = parseCommitId(rawCommit);
  if (!commit) throw new Error("GITHUB_SHA must be a forty-character lowercase commit id.");
  const slugs = new Set<string>();
  for (const application of applications) {
    if (slugs.has(application.slug)) throw new Error(`Duplicate application slug: ${application.slug}`);
    slugs.add(application.slug);
  }
  const pin = parsePitchDeckPin(await loadJson("site/pitch-deck.pin.json"));
  if (!pin) throw new Error("Invalid pitch deck pin.");
  const [inventory, testimonials, baseline, channels] = await Promise.all([
    loadDocument("site/projects.json", projectsDocumentValidator({ commit, utcYear: new Date().getUTCFullYear() as Year })),
    loadDocument("site/testimonials.json", testimonialsDocumentValidator),
    loadDocument("site/generated/pitch-deck.baseline.json", pitchDeckBaselineValidator(pin)),
    loadDocument("site/contact-channels.json", contactChannelsValidator),
  ]);
  // The chat's frame is kept apart from this site only by having another origin (`W12`).
  if (channels.chat && [origin, origin.replace("//", "//www."), ...(contact.mode === "cloudflare" ? contact.origins : [])].includes(channels.chat.origin)) {
    throw new Error("site/contact-channels.json: the chat cannot run on this site's own origin.");
  }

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
    channels,
    pages: {
      "effortless-action": { title: "SubZeroDev | Effortless Action", description: "An engineering consultancy and product studio.", html: sections["effortless-action"] },
      "echo-system": { title: "SubZeroDev | The Echo System", description: "Explore the games, desktop apps, developer tools, and infrastructure in the SubZeroDev ecosystem.", html: sections["echo-system"] },
      "live-projects": { title: "SubZeroDev | In the Wild", description: "The SubZeroDev projects that have a site of their own.", html: liveProjectsHtml },
      contamination: { title: "SubZeroDev | Contamination", description: "Follow the crossovers between SubZeroDev projects.", html: sections.contamination },
      testimonials: { title: "SubZeroDev | Testimonials", description: "An entirely absurd collection of SubZeroDev testimonials.", html: sections.testimonials },
      ...consultingPages(inventory, channels.booking?.url),
      investors: { title: baseline.deck.title, description: baseline.deck.description, html: deck.region },
      contact: { title: "Get in Touch | SubZeroDev", description: "Get in touch about consulting, a job opportunity, or a personal message.", html: "" },
    },
  };

  const prerendered = routes.map((route) => ({
    route,
    body: renderToString(<StaticRouter location={route.path}><App site={site} /></StaticRouter>),
  }));
  const applicationPages = applications.flatMap((application, index) => applicationDepths.map((depth) => {
    const path = applicationPath(application, depth);
    return { application, path, drawn: diagrams[index] ?? {}, body: renderToString(<StaticRouter location={path}><App site={site} application={application} diagrams={diagrams[index] ?? {}} /></StaticRouter>) };
  }));
  const coreCss = stylesheetFor([...prerendered, ...applicationPages].map(({ body }) => body).join("") as BodyHtml);
  const routeCss = `.app-content > .view { display: flex; }
.app-content > .view > h1.mh-page-heading, .page p.mh-page-heading {
  max-width: 56ch;
  font-size: clamp(1.25rem, 3vw, 1.5rem);
  line-height: 1.2;
  letter-spacing: -0.025em;
}
.page p.mh-page-heading { font-weight: 800; }
.app-content > .view :is(h2, h3) { font-size: 1.1rem; font-weight: 700; }
.mh-masthead .mh-local .mh-link[aria-current="true"] { color: var(--mh-color-text); font-weight: 700; text-decoration: none; }
/* A section's introduction, between its title and its tabs (N12). */
[data-section-intro] { display: grid; gap: 0.3rem; }
[data-section-intro] > p:last-child { display: flex; flex-wrap: wrap; column-gap: 1.5rem; }
[data-live-grid] { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 18rem), 1fr)); gap: 3.5rem 1.5rem; }
#live-projects [data-ecosystem-stage]:not([hidden]) ~ [data-ecosystem-stage] { margin-top: 2rem; }
[data-live-project] { display: flex; flex-direction: column; gap: 0.5rem; min-width: 0; overflow-wrap: anywhere; }
[data-live-project][hidden] { display: none; }
[data-live-project] > * { margin: 0; }
[data-live-project] > img { width: 100%; height: auto; border: 1px solid var(--rule); }`;
  const css = [coreCss, deckCss, shell.value.css, footerRuleCss, deckMastheadCss, contactStyles, ...(channels.chat || channels.whatsapp || channels.booking ? [channelStyles] : []), routeCss].join("\n\n");
  const applicationCss = `.application { display: flex; flex-direction: column; gap: var(--space-2); }
.application > * { max-width: 920px; }
.application p, .application h1, .application h2, .application h3 { margin: 0; }
.application section, .application-block, .application-list > li { display: flex; flex-direction: column; gap: 0.6rem; }
.application section { gap: var(--space-1); border-top: 1px solid var(--rule); padding-top: var(--space-2); }
.application p { max-width: 42rem; line-height: 1.6; }
.application h2 { font-size: var(--step-2); line-height: 1.25; }
.application h3 { font-size: var(--step-1); }
.application header { display: flex; flex-direction: column; gap: 0.75rem; }
.application > header > h1.mh-page-heading { max-width: 100%; overflow-wrap: break-word; }
.application-links { display: flex; flex-wrap: wrap; gap: 1.25rem; }
.application .section-tabs > a { padding-block: 0.5rem; }
.application .section-tabs small { display: block; font-size: var(--step--1); font-weight: 400; }
.application-section-head { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: 0.5rem 1rem; }
.application-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-1); }
.application-note { font-size: var(--step--1); color: var(--fg-muted); }
.application .application-caveat { color: var(--fg-muted); }
.application-note time { white-space: nowrap; }
.application-metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: 1rem; margin: 0; }
.application-metrics dd { margin: 0; }
.application-value { font-size: var(--step-3); font-weight: 800; order: -1; }
.application-table { border-collapse: collapse; width: 100%; max-width: 42rem; }
.application-table caption { text-align: left; font-weight: 700; padding-bottom: 0.5rem; }
.application-table th, .application-table td { text-align: left; border-bottom: 1px solid var(--rule); padding: 0.4rem 0.5rem 0.4rem 0; }
.application summary { cursor: pointer; }
.application-bullets { margin: 0; padding-left: 1.25rem; max-width: 42rem; line-height: 1.6; display: flex; flex-direction: column; gap: 0.35rem; }
.application-diagram { display: flex; flex-direction: column; gap: 0.5rem; min-width: 0; }
.application-diagram figure { margin: 0; display: flex; flex-direction: column; gap: 0.4rem; min-width: 0; }
.application-diagram-frame { overflow-x: auto; background: #fff; border: 1px solid var(--rule); border-radius: 0.4rem; padding: 0.75rem; }
.application-diagram img { display: block; max-width: 100%; height: auto; margin: 0 auto; }
.application-diagram pre { overflow-x: auto; max-width: 100%; font-size: var(--step--1); }
.application-block, .application section { min-width: 0; }
.application-table { display: block; overflow-x: auto; }
.application-block p, .application-block li, .application-block td { overflow-wrap: anywhere; }
.application h4, .application h5, .application h6 { margin: 0; font-size: var(--step-0); line-height: 1.4; }
.application-optional { min-width: 0; }
.application-optional summary > h2, .application-optional summary > h3, .application-optional summary > h4, .application-optional summary > h5, .application-optional summary > h6 { display: inline; }
.application-optional-content { display: flex; flex-direction: column; gap: var(--space-1); padding-top: var(--space-1); min-width: 0; }`;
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
        `import { mountStage } from 'subzerodev-platform-ui-presentation';`,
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
  for (const { application, path, body, drawn } of applicationPages) {
    // Unlisted, not private: anyone with the address can read it.
    const json = (id: string, value: unknown) => `<script type="application/json" id="${id}">${JSON.stringify(value).replace(/</g, "\\u003c")}</script>`;
    const data = json("application", application) + json("application-diagrams", drawn);
    await write(`${path.slice(1)}index.html`, renderDocument(
      { title: application.title, description: application.description, html: "" }, `${origin}${path}`,
      `${css}\n\n${applicationCss}`, `<div id="app">${body}</div>${data}`,
      `${path.split("/").filter(Boolean).map(() => "..").join("/")}/${entry.fileName}`,
      `<meta name="robots" content="noindex, nofollow">`,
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
