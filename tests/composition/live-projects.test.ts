import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { liveProjectImage, liveProjects, renderLiveProjects } from "../../src/composition/live-projects";
import type { LiveProjectGroups, LiveProjectOverrides, LiveProjectSites } from "../../src/composition/live-projects";
import type { BuildContext, CommitId, Inventory, Testimonials, Year } from "../../src/content";
import { validateInventory } from "../../src/content";
import { projects } from "../helpers/site-data";

const root = resolve(import.meta.dirname, "../..");
const { intro, groups, overrides, sites } = JSON.parse(readFileSync(resolve(root, "site/live-projects.json"), "utf8")) as {
  intro: string;
  groups: LiveProjectGroups;
  overrides: LiveProjectOverrides;
  sites: LiveProjectSites;
};
const context: BuildContext = {
  commit: "0".repeat(40) as CommitId,
  utcYear: new Date().getUTCFullYear() as Year,
};
const validated = validateInventory(projects, context);
if (!validated.ok) throw new Error("committed inventory failed to validate");
const inventory = validated.value;
const listed = liveProjects(inventory, groups, overrides, sites).flatMap((group) => group.projects);

describe("In the Wild", () => {
  it("lists every inventory project whose home is a subzerodev.com site, once", () => {
    const own = inventory.filter(
      (project) => project.home.kind === "own" && new URL(project.home.url).host.endsWith(".subzerodev.com"),
    );
    expect(listed.filter((project) => !Object.hasOwn(sites, project.id) && new URL(project.url).host.endsWith(".subzerodev.com")).map((project) => project.id).sort())
      .toEqual(own.map((project) => project.id).sort());
  });

  it("has a committed JPEG for every project listed", () => {
    for (const { id } of listed) {
      const bytes = readFileSync(resolve(root, "site", liveProjectImage(id)));
      expect([bytes[0], bytes[1]], id).toEqual([0xff, 0xd8]);
    }
  });

  it("writes one h1, an h2 per group and an h3 per project", () => {
    const html = renderLiveProjects(inventory, groups, overrides, intro, sites);
    expect(html.match(/<h1 /g)).toHaveLength(1);
    expect(html).toContain('<h1 class="mh-page-heading">In the Wild</h1><p>Games, developer tools, ');
    expect(html.match(/<h2>/g)).toHaveLength(groups.length);
    expect(html.match(/data-ecosystem-stage=/g)).toHaveLength(groups.length);
    expect(html.match(/<h3>/g)).toHaveLength(listed.length);
  });

  it("sorts each group by the name shown, ignoring case, and keeps the group order", () => {
    const sorted = liveProjects(inventory, groups, overrides, sites);
    expect(sorted.map((group) => group.name)).toEqual(groups.map((group) => group.name));
    for (const group of sorted) {
      const names = group.projects.map((project) => project.name.toLowerCase());
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en")));
    }
    const [pair] = liveProjects(inventory, [{ name: "x", projects: ["suntrap", "adventures"] }], { suntrap: { name: "b" }, adventures: { name: "C" } });
    expect(pair?.projects.map((project) => project.name)).toEqual(["b", "C"]);
  });

  it("shows the page's own name or line where one is given, and the inventory's otherwise", () => {
    const [first] = liveProjects(inventory, [{ name: "x", projects: ["adventures"] }], { adventures: { name: "Short" } });
    const source = inventory.find((project) => project.id === "adventures");
    expect(first?.projects[0]).toMatchObject({ name: "Short", line: source?.line });
  });

  it("lists a site that is not an inventory project, and refuses one that is, or that no group lists", () => {
    const site = { name: "n", line: "l", url: "https://example.test/" };
    const [group] = liveProjects(inventory, [{ name: "x", projects: ["only-here"] }], {}, { "only-here": site });
    expect(group?.projects[0]).toEqual({ id: "only-here", ...site });
    expect(() => liveProjects(inventory, [{ name: "x", projects: ["adventures"] }], {}, { adventures: site })).toThrow("both a site");
    expect(() => liveProjects(inventory, [], {}, { "only-here": site })).toThrow("not listed");
  });

  it("refuses an override for a project no group lists", () => {
    expect(() => liveProjects(inventory, [], { adventures: { name: "x" } })).toThrow("not listed");
  });

  it("refuses a project the inventory does not hold, and one listed twice", () => {
    expect(() => liveProjects(inventory, [{ name: "x", projects: ["no-such-project"] }])).toThrow("no site of its own");
    expect(() => liveProjects(inventory, [{ name: "x", projects: ["adventures", "adventures"] }])).toThrow("listed twice");
  });
});
