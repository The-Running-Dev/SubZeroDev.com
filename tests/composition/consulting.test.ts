import { describe, expect, it } from "vitest";

import { renderConsulting } from "../../src/composition/consulting";
import type { BuildContext, CommitId, Inventory, Year } from "../../src/content";
import { checkedLinks, pipelineTemplatesUrl, validateInventory } from "../../src/content";
import { fixtureDeck } from "../content/pitch-deck-fixture";
import { projects } from "../helpers/site-data";

const context: BuildContext = { commit: "0".repeat(40) as CommitId, utcYear: new Date().getUTCFullYear() as Year };
const validated = validateInventory(projects, context);
if (!validated.ok) throw new Error("committed inventory failed to validate");
const inventory = validated.value;
const html = renderConsulting(inventory);
const headings = (level: number): string[] => [...html.matchAll(new RegExp(`<h${level}[^>]*>([^<]*)</h${level}>`, "g"))].map((match) => match[1]!);

describe("S41 — the Consulting page", () => {
  it("has one h1 and the sections in order", () => {
    expect(headings(1)).toEqual(["Architecture. Engineering. Delivery."]);
    expect(headings(2)).toEqual([
      "Who we work with", "What we do", "How engagements work", "Commercial experience",
      "Engineering in practice", "How we work", "Let's discuss what you're building.",
    ]);
  });

  it("S41.2–S41.4 names the eight service areas, the four engagement models and both routes in", () => {
    expect(headings(3)).toEqual(expect.arrayContaining([
      "Software architecture and modernization", "Custom software and product development",
      "DevOps and platform engineering", "Technical leadership and fractional architecture",
      "AI-assisted and agentic engineering", "Desktop applications and software distribution",
      "Systems integration and business automation", "Advanced stateful and simulation systems",
      "Technical assessment", "Project delivery", "Embedded senior engineering", "Ongoing technical partnership",
      "Organizations that need engineering help", "Agencies and consultancies that need senior capacity",
    ]));
    expect(html).toContain("under their own brand");
  });

  it("S41.5 marks every link to another page of this site for in-app navigation, and only those", () => {
    const links = [...html.matchAll(/<a [^>]*href="([^"]*)"([^>]*)>/g)].map((match) => ({ href: match[1]!, rest: match[2]! }));
    for (const { href, rest } of links) {
      const route = /data-route="([^"]*)"/.exec(rest)?.[1];
      if (href.startsWith("https://")) expect(route).toBeUndefined();
      else expect(href).toBe(`..${route}`);
    }
    expect(links.filter((link) => link.href === "../contact/")).toHaveLength(2);
  });

  it("S41.7 states no price or rate", () => {
    expect(html).not.toMatch(/[$€£]\s?\d|\bper hour\b|\bhourly\b|\bday rate\b|\/hour/i);
  });

  it("C17 every outbound link it renders is one the link gate checks", () => {
    const checked = new Set(checkedLinks(inventory, fixtureDeck()).map((link) => link.url as string));
    const outbound = [...html.matchAll(/href="(https:\/\/[^"]*)"/g)].map((match) => match[1]!.replaceAll("&amp;", "&"));
    expect(outbound).toContain(pipelineTemplatesUrl);
    expect(outbound.filter((url) => !checked.has(url))).toEqual([]);
  });

  it("X19 refuses an inventory that lacks a project it cites", () => {
    const without = inventory.filter((project) => project.id !== "agentkit") as unknown as Inventory;
    expect(() => renderConsulting(without)).toThrow('"agentkit"');
  });
});
