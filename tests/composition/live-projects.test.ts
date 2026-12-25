import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { liveProjectImage, liveProjects, renderLiveProjects } from "../../src/composition/live-projects";
import type { LiveProjectGroups } from "../../src/composition/live-projects";
import type { BuildContext, CommitId, Inventory, Testimonials, Year } from "../../src/content";
import { validateInventory } from "../../src/content";
import { projects } from "../helpers/site-data";

const root = resolve(import.meta.dirname, "../..");
const { groups } = JSON.parse(readFileSync(resolve(root, "site/live-projects.json"), "utf8")) as { groups: LiveProjectGroups };
const context: BuildContext = {
  commit: "0".repeat(40) as CommitId,
  utcYear: new Date().getUTCFullYear() as Year,
};
const validated = validateInventory(projects, context);
if (!validated.ok) throw new Error("committed inventory failed to validate");
const inventory = validated.value;
const listed = liveProjects(inventory, groups).flatMap((group) => group.projects);

describe("Live Projects", () => {
  it("lists every inventory project whose home is a subzerodev.com site, once", () => {
    const own = inventory.filter(
      (project) => project.home.kind === "own" && new URL(project.home.url).host.endsWith(".subzerodev.com"),
    );
    expect(listed.map((project) => project.id).sort()).toEqual(own.map((project) => project.id).sort());
  });

  it("has a committed JPEG for every project listed", () => {
    for (const { id } of listed) {
      const bytes = readFileSync(resolve(root, "site", liveProjectImage(id)));
      expect([bytes[0], bytes[1]], id).toEqual([0xff, 0xd8]);
    }
  });

  it("writes one h1, an h2 per group and an h3 per project", () => {
    const html = renderLiveProjects(inventory, groups);
    expect(html.match(/<h1 /g)).toHaveLength(1);
    expect(html.match(/<h2>/g)).toHaveLength(groups.length);
    expect(html.match(/<h3>/g)).toHaveLength(listed.length);
  });

  it("refuses a project the inventory does not hold, and one listed twice", () => {
    expect(() => liveProjects(inventory, [{ name: "x", projects: ["no-such-project"] }])).toThrow("no site of its own");
    expect(() => liveProjects(inventory, [{ name: "x", projects: ["adventures", "adventures"] }])).toThrow("listed twice");
  });
});
