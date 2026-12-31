import { describe, expect, it } from "vitest";

import { menu, routes, sectionNav } from "../../src/app/routes";
import { renderConsulting } from "../../src/composition/consulting";
import type { BuildContext, CommitId, Inventory, Year } from "../../src/content";
import { checkedLinks, patentUrl, pipelineTemplatesUrl, resolvedHomes, validateInventory } from "../../src/content";
import { fixtureDeck } from "../content/pitch-deck-fixture";
import { channelsOff, channelsOn } from "../helpers/channels";
import { projects } from "../helpers/site-data";

const context: BuildContext = { commit: "0".repeat(40) as CommitId, utcYear: new Date().getUTCFullYear() as Year };
const validated = validateInventory(projects, context);
if (!validated.ok) throw new Error("committed inventory failed to validate");
const inventory = validated.value;
const pages = renderConsulting(inventory);
const html = (path: string): string => pages[path]!.html;
const all = Object.values(pages).map((page) => (page.intro ?? "") + page.html).join("");
const headings = (path: string, level: number): string[] =>
  [...html(path).matchAll(new RegExp(`<h${level}[^>]*>(.*?)</h${level}>`, "g"))].map((match) => match[1]!.replace(/<[^>]*>/g, ""));

const services = [
  "Software Architecture and Modernization", "Custom Software and Product Development",
  "DevOps and Platform Engineering", "Technical Leadership and Fractional Architecture",
  "AI-Assisted and Agentic Engineering", "Desktop Applications and Software Distribution",
  "Systems Integration and Business Automation", "Advanced Stateful and Simulation Systems",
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
    expect(headings("/consulting/", 2)).toEqual(["Who We Work With", "How We Work", "Explore"]);
    expect(html("/consulting/")).toContain("under your brand");
    expect(pages["/consulting/"]!.intro).toContain(">Discuss a Project</a>");
    expect(html("/consulting/")).not.toContain("Discuss a Project");
    for (const path of ["services", "engagements", "case-studies", "engineering"]) {
      expect(html("/consulting/")).toContain(`data-route="/consulting/${path}/"`);
    }
    for (const name of [...services, "Technical Assessment", "Inventive Group", "MemoryKit"]) expect(html("/consulting/")).not.toContain(name);
  });

  it("S41.3 lists eight services and gives each its own page", () => {
    expect(headings("/consulting/services/", 2)).toEqual(services);
    const details = Object.keys(pages).filter((path) => /^\/consulting\/services\/.+/.test(path));
    expect(details).toHaveLength(8);
    for (const path of details) {
      expect(services).toContain(headings(path, 1)[0]);
      expect(headings(path, 2)).toEqual(expect.arrayContaining(["Problems It Addresses", "Representative Work and Deliverables"]));
      expect(html(path)).toContain('data-route="/contact/"');
    }
  });

  it("S41.4 explains the four engagement models", () => {
    expect(headings("/consulting/engagements/", 2)).toEqual(["Technical Assessment", "Project Delivery", "Embedded Senior Engineering", "Ongoing Technical Partnership"]);
    expect(html("/consulting/engagements/").match(/Use it when:/g)).toHaveLength(4);
    expect(html("/consulting/engagements/").match(/Typical deliverables:/g)).toHaveLength(4);
    expect(html("/consulting/engagements/")).toContain("scoped and quoted individually");
  });

  it("S41.5 carries the three case studies, linked from the landing page", () => {
    for (const slug of ["derivco", "ensemble-video", "netassure"]) {
      expect(html("/consulting/case-studies/")).toContain(`data-route="/consulting/case-studies/${slug}/"`);
      expect(html(`/consulting/case-studies/${slug}/`)).toContain("not client engagements undertaken by SubZeroDev");
    }
    for (const text of ["across 430 projects, eight teams and approximately 60 engineers", "initiated and championed", "Working alongside other engineers"]) expect(html("/consulting/case-studies/derivco/")).toContain(text);
    for (const text of ["Syracuse University", "around 30 minutes", "one-click updater", patentUrl]) expect(html("/consulting/case-studies/ensemble-video/")).toContain(text);
    for (const text of ["Zabbix", "Salesforce", "TypeORM", "AWS Lambda", "Octopus Deploy"]) expect(html("/consulting/case-studies/netassure/")).toContain(text);
  });

  it("S41.5 ties Ensemble Video's years to the Symphony Video position, wherever they are shown", () => {
    for (const path of ["/consulting/case-studies/", "/consulting/case-studies/ensemble-video/"]) {
      expect(html(path)).toContain("Director of Software Engineering, 2007–2013");
      expect(html(path).split("2007–2013")).toHaveLength(2);
    }
  });

  it("S41.3 lists the plan's representative work", () => {
    for (const [slug, items] of [
      ["devops", ["Engineering environment provisioning", "Build infrastructure assessment and optimization"]],
      ["ai-engineering", ["Local and hosted inference evaluation"]],
      ["desktop", ["Package management"]],
      ["technical-leadership", ["Technical decision facilitation"]],
      ["integration", ["Developer and operations automation"]],
    ] as const) {
      for (const item of items) expect(html(`/consulting/services/${slug}/`), slug).toContain(`<li>${item}</li>`);
    }
  });

  it("S41.2/S41.4 promises direct work only where implementation is in scope", () => {
    expect(html("/consulting/")).toContain("When implementation is in scope, we work directly on the software rather than stopping at recommendations.");
    expect(all).not.toContain("do not stop at recommendations");
    expect(html("/consulting/engagements/")).toContain("Implementation can be scoped separately.");
  });

  it("S41.5 gives the owner's confirmed Derivco figure without a qualifier", () => {
    expect(all).toContain("430 projects,");
    expect(all).not.toContain("approximately 430");
  });

  it("S41.4 keeps deliverables, availability and capacity to what is agreed", () => {
    const page = html("/consulting/engagements/");
    expect(page).toContain("Deliverables, responsibilities, access requirements, availability and support arrangements are agreed individually for each engagement.");
    for (const item of ["Software implemented and verified against agreed acceptance criteria", "Agreed operational and technical documentation", "Continued engineering, review and advisory work within the agreed capacity"]) {
      expect(page).toContain(`<li>${item}</li>`);
    }
  });

  it("S41.2 uses coding agents only where the client has agreed", () => {
    expect(html("/consulting/")).toContain("Where appropriate and agreed with the client, coding agents assist with implementation");
  });

  it("S41.6 says licensing is not yet enforced wherever licensing is evidence", () => {
    for (const path of ["/consulting/services/desktop/", "/consulting/engineering/"]) {
      expect(html(path), path).toContain("Licensing is not yet enforced in first-party applications.");
    }
  });

  it("S41.6 claims no more maturity, and no less caution, than the inventory's line for a cited project", () => {
    const lines = new Map(resolvedHomes(inventory).map((home) => [home.url as string, inventory.find((project) => project.id === home.projectId)!.line]));
    const entries = html("/consulting/engineering/").split("<h2>").slice(1);
    for (const entry of entries) {
      const name = entry.slice(0, entry.indexOf("</h2>"));
      const maturity = /Maturity:<\/strong> (.*?)<\/p>/.exec(entry)![1]!;
      const cited = [...(/Inspect:<\/strong>(.*?)<\/p>/.exec(entry)![1]!).matchAll(/href="([^"]*)"/g)].flatMap((match) => lines.get(match[1]!) ?? []);
      if (cited.some((line) => /\bpreview\b/i.test(line))) expect(maturity, name).toMatch(/preview/i);
      if (/preview/i.test(maturity)) expect(cited.some((line) => /\bpreview\b/i.test(line)), name).toBe(true);
      if (/\breleas/i.test(maturity)) expect(cited.some((line) => /\breleas/i.test(line)), name).toBe(true);
    }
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
    const checked = new Set(checkedLinks(inventory, fixtureDeck(), channelsOff, {}).map((link) => link.url as string));
    const outbound = [...all.matchAll(/href="(https:\/\/[^"]*)"/g)].map((match) => match[1]!.replaceAll("&amp;", "&"));
    expect(outbound).toContain(pipelineTemplatesUrl);
    expect(outbound.filter((url) => !checked.has(url))).toEqual([]);
  });

  it("S50.4 offers the booking page on the Overview alone, and only while that channel is on", () => {
    expect(all).not.toContain("Book a Consultation");
    const { url } = channelsOn.booking!;
    const booked = renderConsulting(inventory, url);
    expect(Object.entries(booked).filter(([, page]) => page.intro?.includes(url) || page.html.includes(url)).map(([path]) => path)).toEqual(["/consulting/"]);
    expect(booked["/consulting/"]!.intro!.replace(` <a class="link" href="${url}">Book a Consultation</a>`, "")).toBe(pages["/consulting/"]!.intro);
    expect(booked["/consulting/"]!.html).toBe(html("/consulting/"));
    expect(checkedLinks(inventory, fixtureDeck(), channelsOn, {}).map((link) => link.url)).toContain(url);
  });

  it("X19 refuses an inventory that lacks a project it cites", () => {
    const without = inventory.filter((project) => project.id !== "agentkit") as unknown as Inventory;
    expect(() => renderConsulting(without)).toThrow('"agentkit"');
  });
});
