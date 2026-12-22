// S2.1–S2.7 — the committed JSON inventory, read through the shared test
// helper. Production validation belongs to the Adapter's document validator.

import { describe, expect, it } from "vitest";

import { composeApex } from "../../src/composition";
import {
  contaminationForest,
  primarySlogan,
  sinceYear,
  apexFooterQuote,
  validateInventory,
} from "../../src/content";
import type { BuildContext, CommitId, Inventory, Testimonials, Year } from "../../src/content";
import { assertStyleAgreement } from "../../src/verification";
import { makeTestimonial, TEST_ORIGIN } from "./fixtures";
import { projects } from "../helpers/site-data";

const testimonials: Testimonials = [makeTestimonial()];

const context: BuildContext = {
  commit: "0".repeat(40) as CommitId,
  utcYear: new Date().getUTCFullYear() as Year,
};

describe("S2.1 — the committed inventory validates", () => {
  it("validateInventory(projects, context) returns ok: true", () => {
    const result = validateInventory(projects, context);
    if (!result.ok) {
      throw new Error(
        `inventory failed to validate: ${result.errors.map((e) => `${e.code} (${e.projectId ?? "-"}.${e.field ?? "-"})`).join(", ")}`,
      );
    }
    expect(result.ok).toBe(true);
  });
});

describe("The Echo System's public inventory", () => {
  it.each([
    ["SubZeroDev.GameEngine (GodComplex: Consequences)", "https://github.com/The-Running-Dev/SubZeroDev.GameEngine"],
    ["SubZeroDev.Adventures", "https://adventures.subzerodev.com/"],
    ["SubZeroDev.Journal", "https://blog.subzerodev.com/"],
    ["SubZeroDev.FileManager", "https://github.com/AbsoluteZeroDev/SubZeroDev.FileManager.Releases"],
    ["SubZeroDev.GitService", "https://github.com/The-Running-Dev/SubZeroDev.GitService"],
    ["Docs-Template", "https://github.com/The-Running-Dev/Docs-Template"],
    ["Project Air", "https://projectair.subzerodev.com"],
    ["Ogre in the Slow Lane", "https://ogrelife.subzerodev.com"],
  ])("%s uses its catalogue name and public home", (name, url) => {
    expect(projects.filter((project) => project.name === name).map((project) => project.home))
      .toEqual([{ kind: "own", url }]);
  });

  it("omits superseded and unbuilt entries", () => {
    const ids = projects.map((project) => project.id);
    for (const id of ["blog-mcp", "container-manager", "review-agent", "ogres-kitchen"]) {
      expect(ids).not.toContain(id);
    }
  });

  it("gives every card a distinct public destination", () => {
    const ownUrls: string[] = [];
    for (const project of projects) {
      expect(project.home.kind).toBe("own");
      if (project.home.kind !== "own") continue;
      expect(new URL(project.home.url).host).not.toBe("schemas.subzerodev.com");
      ownUrls.push(project.home.url);
    }
    expect(new Set(ownUrls).size).toBe(projects.length);
  });
});

// The committed-inventory cases for S5.1, S5.4, S5.5 and S5.9 — `projects`
// may be imported only here and at Verification's inventory assertion (C14).
const committed: Inventory = (() => {
  const result = validateInventory(projects, context);
  if (!result.ok) throw new Error("committed inventory failed to validate");
  return result.value;
})();

describe("S5.1 — sinceYear over the committed inventory", () => {
  it("equals the minimum year in the committed inventory", () => {
    const min = Math.min(...projects.map((p) => p.year));
    expect(sinceYear(committed)).toBe(min);
  });

  it("equals 2026 — mirrored as a literal in SubZeroDev.Blog's Navbar and Test-DocumentationArtifact.ps1; this pin exists so a year change here is caught on the side where it originates", () => {
    expect(sinceYear(committed)).toBe(2026);
  });
});

describe("S5.4 — contaminationForest over the committed inventory", () => {
  it("contains every project exactly once", () => {
    const forest = contaminationForest(committed);
    const ids: string[] = [];
    const walk = (nodes: typeof forest) => {
      for (const node of nodes) {
        ids.push(node.project.id);
        walk(node.escapes);
      }
    };
    walk(forest);
    expect(ids.sort()).toEqual(committed.map((p) => p.id).slice().sort());
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("renders the recorded ancestry", () => {
    const forest = contaminationForest(committed);
    const parents = new Map<string, string>();
    const walk = (nodes: typeof forest) => {
      for (const node of nodes) {
        for (const child of node.escapes) parents.set(child.project.id, node.project.id);
        walk(node.escapes);
      }
    };
    walk(forest);
    expect(parents.get("data-json-provider")).toBe("documentation");
    expect(parents.get("suntrap")).toBe("game-engine");
  });
});
const ESCAPE_SOURCE = /[<>&"']/g;
const ESCAPE_TABLE: Record<string, string> = {
  "<": "&lt;",
  ">": "&gt;",
  "&": "&amp;",
  '"': "&quot;",
  "'": "&#39;",
};
const htmlEscape = (s: string): string => s.replace(ESCAPE_SOURCE, (c) => ESCAPE_TABLE[c]!);

describe("S5.5 — composeApex(inventory)'s bodyHtml over the committed inventory", () => {
  const { bodyHtml } = composeApex(committed, testimonials, TEST_ORIGIN);

  it.each(projects.map((p) => p.name))("contains project name %s (escaped where X5 requires it)", (name) => {
    expect(bodyHtml).toContain(htmlEscape(name));
  });

  it("contains the text of primarySlogan", () => {
    expect(bodyHtml).toContain(primarySlogan);
  });

  it("contains the text of apexFooterQuote", () => {
    expect(bodyHtml).toContain(apexFooterQuote);
  });
});

// Since S23 the masthead's ecosystem row is the package's preset, not a lookup of inventory ids.
// What the `publishing` and `portfolio` ids still guard is the ecosystem *list's* own links to the
// two subdomains, which the apex renders from the inventory (S18.7, 90-decisions.md 2026-08-21), so
// a renamed record drops that link silently and this goes red instead.
describe("the committed inventory still resolves the ids the apex's ecosystem list relies on", () => {
  it.each(["publishing", "portfolio"])("a project with id %s exists and has a resolvable home", (id) => {
    const project = projects.find((p) => p.id === id);
    expect(project, `no project carries the id "${id}"`).toBeDefined();
    expect(project?.home.kind, `project "${id}" must have a home a link can point at`).not.toBe(
      "none",
    );
  });

  it("composeApex over the committed inventory renders the masthead's three preset entries and the footer's Projects link", () => {
    const { bodyHtml } = composeApex(committed, testimonials, TEST_ORIGIN);
    for (const label of ["SubZeroDev.com", "Journal", "Portfolio", "Projects"]) {
      expect(bodyHtml, `the apex lost its ${label} link`).toContain(`>${label}</a>`);
    }
  });

  it("S18.7 — the ecosystem list still carries the portfolio record's own home", () => {
    const record = committed.find((p) => p.id === "portfolio");
    expect(record, "the committed inventory carries no portfolio record").toBeDefined();
    const home = record!.home;
    expect(home.kind, "the portfolio record's home is no longer its own URL").toBe("own");
    const href = home.kind === "own" ? home.url : "";
    const { bodyHtml } = composeApex(committed, testimonials, TEST_ORIGIN);
    expect(bodyHtml, "the ecosystem list lost the portfolio record's link").toContain(
      `href="${href}">${record!.name}</a>`,
    );
  });
});

describe("S5.9 — assertStyleAgreement holds for composeApex(inventory) over the committed inventory", () => {
  it("returns ok: true", () => {
    const { bodyHtml, stylesheet } = composeApex(committed, testimonials, TEST_ORIGIN);
    expect(assertStyleAgreement(bodyHtml, stylesheet)).toEqual({ ok: true, value: null });
  });
});
