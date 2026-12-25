// Composition — the `/in-the-wild/` page: the projects that have a site of their own, grouped by
// kind. The grouping is `site/live-projects.json`; an inventory project's address is the inventory's, and so is every
// name and line the file does not override for this page. A site that is not an inventory project is
// written out in the file's `sites`.
import { pageHeadingClass } from "subzerodev-platform-ui-masthead";
import type { Inventory } from "../content";
import { primitives } from "../presentation";
import { escapeHtml } from "./escape-html";

export type LiveProjectGroups = readonly { readonly name: string; readonly projects: readonly string[] }[];

export type LiveProjectOverrides = Readonly<Record<string, { readonly name?: string; readonly line?: string }>>;

export type LiveProjectSites = Readonly<Record<string, { readonly name: string; readonly line: string; readonly url: string }>>;

export function liveProjectImage(id: string): string {
  return `live-projects/${id}.jpg`;
}

// The ids the groups name, sorted within each group by the name shown, each resolved against the inventory or `sites`. An id neither
// holds, one both hold, an inventory project without a home of its own, an id listed twice, or an
// override or site no group lists ends the build.
export function liveProjects(inventory: Inventory, groups: LiveProjectGroups, overrides: LiveProjectOverrides = {}, sites: LiveProjectSites = {}) {
  const seen = new Set<string>();
  const resolved = groups.map(({ name, projects }) => ({
    name,
    projects: projects.map((id) => {
      if (seen.has(id)) throw new Error(`live-projects: "${id}" is listed twice.`);
      seen.add(id);
      const project = inventory.find((candidate) => candidate.id === id);
      const site = Object.hasOwn(sites, id) ? sites[id] : undefined;
      if (site) {
        if (project) throw new Error(`live-projects: "${id}" is both a site and an inventory project.`);
        if (overrides[id]) throw new Error(`live-projects: "${id}" is a site; write its name and line there.`);
        return { id, ...site };
      }
      if (project?.home.kind !== "own") throw new Error(`live-projects: "${id}" has no site of its own in the inventory.`);
      const { name = project.name, line = project.line } = overrides[id] ?? {};
      return { id: project.id as string, name, line, url: project.home.url };
    }).sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" })),
  }));
  const unused = [...Object.keys(overrides), ...Object.keys(sites)].find((id) => !seen.has(id));
  if (unused !== undefined) throw new Error(`live-projects: "${unused}" is described but not listed.`);
  return resolved;
}

export function renderLiveProjects(inventory: Inventory, groups: LiveProjectGroups, overrides: LiveProjectOverrides, intro: string, sites: LiveProjectSites = {}): string {
  const resolved = liveProjects(inventory, groups, overrides, sites);
  const total = resolved.reduce((sum, group) => sum + group.projects.length, 0);
  // The `data-ecosystem-*` hooks are what the enhancement script filters and pages by.
  const sections = resolved.map((group) => [
    `<div class="${primitives.stack.className}" data-ecosystem-stage="${escapeHtml(group.name)}">`,
    `<h2>${escapeHtml(group.name)} (${group.projects.length})</h2>`,
    `<div data-live-grid>`,
    ...group.projects.map((project) => [
      `<article data-live-project>`,
      // Relative to the page's own address, so the same HTML works at the apex and under Pages (N7).
      `<img src="../${liveProjectImage(project.id)}" alt="Screenshot of ${escapeHtml(project.name)}" width="640" height="400" loading="lazy">`,
      `<h3>${escapeHtml(project.name)}</h3>`,
      `<p>${escapeHtml(project.line)}</p>`,
      `<p><a class="${primitives.link.className}" href="${escapeHtml(project.url)}">${escapeHtml(new URL(project.url).host)}</a></p>`,
      `</article>`,
    ].join("")),
    `</div>`,
    `</div>`,
  ].join(""));

  return [
    `<div class="${primitives.stack.className} ${primitives.view.className}" id="live-projects">`,
    `<h1 class="${pageHeadingClass}">In the Wild</h1>`,
    `<p>${escapeHtml(intro)}</p>`,
    `<div data-ecosystem-toolbar>`,
    `<p class="${primitives.meta.className}" data-ecosystem-count>${total} projects.</p>`,
    `<nav data-ecosystem-pages aria-label="Project pages" hidden>`,
    `<button data-ecosystem-step="previous" type="button">Previous</button>`,
    `<button data-ecosystem-step="next" type="button">Next</button>`,
    `</nav>`,
    `</div>`,
    ...sections,
    `</div>`,
  ].join("");
}
