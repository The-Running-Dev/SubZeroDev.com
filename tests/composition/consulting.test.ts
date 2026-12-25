import { describe, expect, it } from "vitest";

import { menu, routes, sectionNav } from "../../src/app/routes";
import { renderConsulting } from "../../src/composition/consulting";
import type { BuildContext, CommitId, Inventory, Year } from "../../src/content";
import { checkedLinks, patentUrl, pipelineTemplatesUrl, validateInventory } from "../../src/content";
import { fixtureDeck } from "../content/pitch-deck-fixture";
import { projects } from "../helpers/site-data";

const context: BuildContext = { commit: "0".repeat(40) as CommitId, utcYear: new Date().getUTCFullYear() as Year };
const validated = validateInventory(projects, context);
if (!validated.ok) throw new Error("committed inventory failed to validate");
const inventory = validated.value;
const pages = renderConsulting(inventory);
const html = (path: string): string => pages[path]!.html;
const all = Object.values(pages).map((page) => page.html).join("");
const headings = (path: string, level: number): string[] =>
  [...html(path).matchAll(new RegExp(`<h${level}[^>]*>(.*?)</h${level}>`, "g"))].map((match) => match[1]!.replace(/<[^>]*>/g, ""));

const services = [
  "Software architecture and modernization", "Custom software and product development",
  "DevOps and platform engineering", "Technical leadership and fractional architecture",
  "AI-assisted and agentic engineering", "Desktop applications and software distribution",
  "Systems integration and business automation", "Advanced stateful and simulation systems",
];

describe("S41 — the pages under /consulting/", () => {
  it("S41.1 is one menu entry, with every page of the section routed and no other page unrouted", () => {
    expect(menu).toHaveLength(8);
    expect(menu.filter((route) => route.path.startsWith("/consulting/")).map((route) => route.path)).toEqual(["/consulting/"]);
    expect(Object.keys(pages).sort()).toEqual(routes.map((route) => route.path as string).filter((path) => path.startsWith("/consulting/")).sort());
    expect(sectionNav("consulting").map((route) => route.path)).toEqual([
      "/consulting/", "/consulting/services/", "/consulting/engagements/", "/consulting/case-studies/", "/consulting/engineering/",
    ]);
  });

  it("gives every page one h1 and its own title and description", () => {
    for (const path of Object.keys(pages)) expect(headings(path, 1), path).toHaveLength(1);
    expect(new Set(Object.values(pages).map((page) => page.title)).size).toBe(Object.keys(pages).length);
    for (const page of Object.values(pages)) expect(page.description.length).toBeGreaterThan(20);
  });

  it("S41.2 keeps the Overview an introduction that leads to the other subsections", () => {
    expect(headings("/consulting/", 1)).toEqual(["Architecture. Engineering. Delivery."]);
    expect(headings("/consulting/", 2)).toEqual(["Who we work with", "How we work", "Explore"]);
    expect(html("/consulting/")).toContain("under your brand");
    for (const path of ["services", "engagements", "case-studies", "engineering"]) {
      expect(html("/consulting/")).toContain(`data-route="/consulting/${path}/"`);
    }
    for (const name of [...services, "Technical assessment", "Inventive Group", "MemoryKit"]) expect(html("/consulting/")).not.toContain(name);
  });

  it("S41.3 lists eight services and gives each its own page", () => {
    expect(headings("/consulting/services/", 2)).toEqual(services);
    const details = Object.keys(pages).filter((path) => /^\/consulting\/services\/.+/.test(path));
    expect(details).toHaveLength(8);
    for (const path of details) {
      expect(services).toContain(headings(path, 1)[0]);
      expect(headings(path, 2)).toEqual(expect.arrayContaining(["Problems it addresses", "Representative work and deliverables"]));
      expect(html(path)).toContain('data-route="/contact/"');
    }
  });

  it("S41.4 explains the four engagement models", () => {
    expect(headings("/consulting/engagements/", 2)).toEqual(["Technical assessment", "Project delivery", "Embedded senior engineering", "Ongoing technical partnership"]);
    expect(html("/consulting/engagements/").match(/Use it when:/g)).toHaveLength(4);
    expect(html("/consulting/engagements/").match(/What you get:/g)).toHaveLength(4);
    expect(html("/consulting/engagements/")).toContain("scoped and quoted individually");
  });

  it("S41.5 carries the three case studies, linked from the landing page", () => {
    for (const slug of ["derivco", "ensemble-video", "netassure"]) {
      expect(html("/consulting/case-studies/")).toContain(`data-route="/consulting/case-studies/${slug}/"`);
      expect(html(`/consulting/case-studies/${slug}/`)).toContain("not client engagements undertaken by SubZeroDev");
    }
    for (const text of ["430 projects, eight teams and approximately 60 engineers", "initiated and championed"]) expect(html("/consulting/case-studies/derivco/")).toContain(text);
    for (const text of ["Syracuse University", "around 30 minutes", "one-click updater", patentUrl]) expect(html("/consulting/case-studies/ensemble-video/")).toContain(text);
    for (const text of ["Zabbix", "Salesforce", "TypeORM", "AWS Lambda", "Octopus Deploy"]) expect(html("/consulting/case-studies/netassure/")).toContain(text);
  });

  it("S41.6 says for each example what was built, what it shows, its maturity and where to inspect it", () => {
    const page = html("/consulting/engineering/");
    expect(headings("/consulting/engineering/", 2)).toHaveLength(7);
    for (const label of ["Built:", "Shows:", "Why it matters to you:", "Maturity:", "Inspect:"]) expect(page.split(label), label).toHaveLength(8);
  });

  it("S41.7 marks every link to another page of this site, relative to the page's own depth", () => {
    for (const [path, page] of Object.entries(pages)) {
      for (const [, href, rest] of page.html.matchAll(/<a [^>]*href="([^"]*)"([^>]*)>/g)) {
        const route = /data-route="([^"]*)"/.exec(rest!)?.[1];
        if (href!.startsWith("https://")) {
          expect(route).toBeUndefined();
          continue;
        }
        expect(new URL(href!, `https://example.test/base${path}`).pathname).toBe(`/base${route}`);
        expect(routes.map((entry) => entry.path as string)).toContain(route);
      }
    }
  });

  it("S41.9 states no price or rate", () => {
    expect(all).not.toMatch(/[$€£]\s?\d|\bper hour\b|\bhourly\b|\bday rate\b|\/hour/i);
  });

  it("C17 every outbound link it renders is one the link gate checks", () => {
    const checked = new Set(checkedLinks(inventory, fixtureDeck()).map((link) => link.url as string));
    const outbound = [...all.matchAll(/href="(https:\/\/[^"]*)"/g)].map((match) => match[1]!.replaceAll("&amp;", "&"));
    expect(outbound).toContain(pipelineTemplatesUrl);
    expect(outbound.filter((url) => !checked.has(url))).toEqual([]);
  });

  it("X19 refuses an inventory that lacks a project it cites", () => {
    const without = inventory.filter((project) => project.id !== "agentkit") as unknown as Inventory;
    expect(() => renderConsulting(without)).toThrow('"agentkit"');
  });
});
