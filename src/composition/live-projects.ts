// Composition — the `/live-projects/` page: the projects that have a site of their own, grouped by
// kind. The grouping is `site/live-projects.json`; every name, line and address is the inventory's.
import { pageHeadingClass } from "subzerodev-platform-ui-masthead";

import type { Inventory, ProjectId } from "../content";
import { primitives } from "../presentation";
import { escapeHtml } from "./escape-html";

export type LiveProjectGroups = readonly { readonly name: string; readonly projects: readonly string[] }[];

export function liveProjectImage(id: ProjectId): string {
  return `live-projects/${id}.jpg`;
}

// The ids the groups name, in page order, each resolved against the inventory. An id the inventory
// does not hold, holds without a home of its own, or that is listed twice ends the build.
export function liveProjects(inventory: Inventory, groups: LiveProjectGroups) {
  const seen = new Set<string>();
  return groups.map(({ name, projects }) => ({
    name,
    projects: projects.map((id) => {
      const project = inventory.find((candidate) => candidate.id === id);
      if (project?.home.kind !== "own") throw new Error(`live-projects: "${id}" has no site of its own in the inventory.`);
      if (seen.has(id)) throw new Error(`live-projects: "${id}" is listed twice.`);
      seen.add(id);
      return { id: project.id, name: project.name, line: project.line, url: project.home.url };
    }),
  }));
}

export function renderLiveProjects(inventory: Inventory, groups: LiveProjectGroups): string {
  const sections = liveProjects(inventory, groups).map((group) => [
    `<h2>${escapeHtml(group.name)}</h2>`,
    `<div data-live-grid>`,
    ...group.projects.map((project) => [
      `<article data-live-project>`,
      `<h3>${escapeHtml(project.name)}</h3>`,
      `<p>${escapeHtml(project.line)}</p>`,
      `<p><a class="${primitives.link.className}" href="${escapeHtml(project.url)}">${escapeHtml(new URL(project.url).host)}</a></p>`,
      // Relative to the page's own address, so the same HTML works at the apex and under Pages (N7).
      `<img src="../${liveProjectImage(project.id)}" alt="Screenshot of ${escapeHtml(project.name)}" width="640" height="400" loading="lazy">`,
      `</article>`,
    ].join("")),
    `</div>`,
  ].join(""));

  return [
    `<div class="${primitives.stack.className} ${primitives.view.className}" id="live-projects">`,
    `<h1 class="${pageHeadingClass}">Live Projects</h1>`,
    ...sections,
    `</div>`,
  ].join("");
}
