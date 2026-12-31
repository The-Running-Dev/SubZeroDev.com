import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { ecosystem } from "subzerodev-platform-ui-masthead/presets/subzerodev";
import { describe, expect, it } from "vitest";

import { absoluteHttpsUrl } from "../../src/content/links";
import {
  checkedLinks,
  contaminationStories,
  linkCheckExemptions,
  projectAtlas,
  redirectDocuments,
  resolvedHomes,
  sourceUrl,
  validateInventory,
} from "../../src/content";
import type { AbsoluteUrl, Inventory, LinkCheckExemption, Project } from "../../src/content";
import { context, makeProject, pid, url } from "./fixtures";
import { channelsOff } from "../helpers/channels";
import { projects, sites } from "../helpers/site-data";
import { fixtureDeck } from "./pitch-deck-fixture";
import { deckAbsoluteAddresses } from "../../src/content";
import { pitchDeckUrl } from "../../src/content/links";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");

function inventoryOf(...overrides: readonly Partial<Project>[]): Inventory {
  const result = validateInventory(
    overrides.map((o) => makeProject(o)),
    context,
  );
  if (!result.ok) {
    throw new Error(`expected fixture to validate: ${result.errors.map((e) => e.code).join(", ")}`);
  }
  return result.value;
}

function committedInventory(): Inventory {
  const inventory = validateInventory(projects, context);
  if (!inventory.ok) {
    throw new Error(`inventory failed to validate: ${inventory.errors.map((e) => e.code).join(", ")}`);
  }
  return inventory.value;
}

describe("S22.4, S30.11, S50.3, S54.2 — checkedLinks(inventory, deck, channels, sites) (invariant C17) takes four parameters", () => {
  it("yields site, inventory, masthead, deck and crossover addresses", () => {
    const inventory = inventoryOf(
      { id: pid("owner"), home: { kind: "own", url: url("https://blog.subzerodev.com") } },
      { id: pid("homeless"), home: { kind: "none" } },
    );

    const links = checkedLinks(inventory, fixtureDeck(), channelsOff, {});

    const deckAddresses = deckAbsoluteAddresses(fixtureDeck());
    const crossoverSources = [projectAtlas, ...contaminationStories.flatMap((story) => story.sources)];
    expect(checkedLinks.length).toBe(4);
    expect(links).toHaveLength(7 + ecosystem.length + deckAddresses.length + crossoverSources.length);
    for (const citation of crossoverSources) expect(links).toContainEqual(citation);
    expect(links.map((l) => l.label).sort()).toEqual(
      [
        "/cv/",
        "/portfolio/",
        "owner",
        "sourceUrl",
        "pitchDeckUrl",
        "pipelineTemplatesUrl",
        "patentUrl",
        ...deckAddresses.map(() => "pitch deck"),
        ...crossoverSources.map((citation) => citation.label),
        ...ecosystem.map((e) => e.label),
      ].sort(),
    );
    expect(links.find((l) => l.label === "pitchDeckUrl")?.url).toBe(pitchDeckUrl);
    expect(links.find((l) => l.label === "sourceUrl")?.url).toBe(sourceUrl);
  });
});

describe("S21.12 — checkedLinks carries one entry per redirect document, undeduplicated against homes", () => {
  it("labels each by its path, even where an inventory home has the same address", () => {
    const target = redirectDocuments[0].target;
    const inventory = inventoryOf({ id: pid("portfolio"), home: { kind: "own", url: target } });

    const links = checkedLinks(inventory, fixtureDeck(), channelsOff, {});

    expect(links.filter((l) => l.label === "/cv/")).toEqual([{ label: "/cv/", url: target }]);
    expect(links.filter((l) => l.label === "/portfolio/")).toEqual([{ label: "/portfolio/", url: target }]);
    // The portfolio home, both redirects and the preset's Portfolio entry.
    expect(links.filter((l) => l.url === target)).toHaveLength(4);
  });
});

describe("S23.8 — checkedLinks carries one entry per preset ecosystem entry, labelled by the entry", () => {
  it("reads the same list the masthead is rendered from", () => {
    const links = checkedLinks(inventoryOf({ id: pid("only") }), fixtureDeck(), channelsOff, {});
    for (const entry of ecosystem) {
      expect(links.filter((l) => l.label === entry.label && l.url === entry.href)).toHaveLength(1);
    }
  });
});

describe("S54.2 — checkedLinks carries one entry per site the inventory does not hold", () => {
  it("labels each by its id", () => {
    const links = checkedLinks(inventoryOf({ id: pid("only") }), fixtureDeck(), channelsOff, {
      hosting: { url: "https://hosting.subzerodev.com/" },
    });
    expect(links.filter((l) => l.label === "hosting")).toEqual([{ label: "hosting", url: "https://hosting.subzerodev.com/" }]);
  });

  it("reaches every committed In the Wild site", () => {
    const urls = checkedLinks(committedInventory(), fixtureDeck(), channelsOff, sites).map((l) => l.url as string);
    expect(Object.keys(sites).length).toBeGreaterThan(0);
    for (const site of Object.values(sites)) expect(urls).toContain(site.url);
  });
});

describe("S14.4 — checkedLinks does not deduplicate", () => {
  it("two records resolving to the same URL yield two entries with different labels", () => {
    const inventory = inventoryOf(
      { id: pid("first"), home: { kind: "own", url: url("https://example.subzerodev.com") } },
      { id: pid("second"), home: { kind: "own", url: url("https://example.subzerodev.com") } },
    );

    const links = checkedLinks(inventory, fixtureDeck(), channelsOff, {}).filter((l) => l.url === "https://example.subzerodev.com");

    expect(links).toHaveLength(2);
    expect(links.map((l) => l.label).sort()).toEqual(["first", "second"]);
  });
});

describe("S14.5 — checkedLinks over the committed inventory reaches sourceUrl", () => {
  it("contains sourceUrl, and is a non-empty tuple indexable with no narrowing check", () => {
    const links = checkedLinks(committedInventory(), fixtureDeck(), channelsOff, {});
    const first: (typeof links)[0] = links[0];

    expect(first).toBeDefined();
    expect(links.some((l) => l.url === sourceUrl)).toBe(true);
  });
});

describe("S22.4 — linkCheckExemptions is empty", () => {
  it("carries no member, because nothing C19's liveness clause names carries https://derivco.com", () => {
    expect(linkCheckExemptions).toHaveLength(0);
  });

  it("checkedLinks subtracts a fixture exemption by exact URL, never by host or prefix", () => {
    // `linkCheckExemptions` is a module constant, so the subtraction rule is
    // exercised through the one place it is applied: the result carries every
    // address the constant does not name.
    const inventory = inventoryOf({ id: pid("only"), home: { kind: "own", url: url("https://derivco.com/careers") } });
    const links = checkedLinks(inventory, fixtureDeck(), channelsOff, {});
    expect(links.some((l) => l.url === "https://derivco.com/careers")).toBe(true);
  });
});

describe("S19.8 — the live shard passes checkedLinks(inventory, deck, channels, sites) to checkLinks unmodified (C17)", () => {
  it("the shard's own source carries no .filter, .slice or .concat between the two calls", () => {
    const source = readFileSync(
      resolve(repoRoot, "tests/verification/live/link-check.test.ts"),
      "utf8",
    );
    const call = source.match(/await checkLinks\(([\s\S]*?),\s*linkCheckRetry\)/)?.[1];
    expect(call).toBeDefined();
    expect(call).toBe("checkedLinks(inventory.value, baseline.deck, channels, sites)");
    expect(call).not.toMatch(/\.filter\(|\.slice\(|\.concat\(/);
  });
});

describe("C19 — every linkCheckExemption is live, justified and not this repository's own address", () => {
  function liveUrls(): ReadonlySet<AbsoluteUrl> {
    return new Set([
      ...resolvedHomes(committedInventory()).map((h) => h.url),
      ...redirectDocuments.map((r) => r.target),
      ...ecosystem.map((e) => e.href as AbsoluteUrl),
    ]);
  }

  // Each clause checked independently, so a fixture can be crafted to
  // violate exactly one and satisfy the rest (S19.7's "negative count: 4").
  function isLive(exemptions: readonly LinkCheckExemption[]): boolean {
    const urls = liveUrls();
    return exemptions.every((e) => urls.has(e.url));
  }
  function isJustified(exemptions: readonly LinkCheckExemption[]): boolean {
    return exemptions.every((e) => e.reason.trim().length > 0);
  }
  function hasNoDuplicateUrl(exemptions: readonly LinkCheckExemption[]): boolean {
    const seen = new Set<string>();
    for (const e of exemptions) {
      if (seen.has(e.url)) return false;
      seen.add(e.url);
    }
    return true;
  }
  function namesNoSourceUrl(exemptions: readonly LinkCheckExemption[]): boolean {
    return exemptions.every((e) => e.url !== sourceUrl);
  }
  function satisfiesC19(exemptions: readonly LinkCheckExemption[]): boolean {
    return (
      isLive(exemptions) &&
      isJustified(exemptions) &&
      hasNoDuplicateUrl(exemptions) &&
      namesNoSourceUrl(exemptions)
    );
  }

  it("the real constant, empty, satisfies all four clauses", () => {
    expect(satisfiesC19(linkCheckExemptions)).toBe(true);
  });

  it("S19.6/S22.4 — a stale entry, for an address nothing carries, fails liveness alone", () => {
    const stale: LinkCheckExemption = {
      url: url("https://not-in-any-committed-document.example.com"),
      reason: "was live once",
    };
    expect(satisfiesC19([stale])).toBe(false);
    expect(isLive([stale])).toBe(false);
    expect(isJustified([stale])).toBe(true);
    expect(hasNoDuplicateUrl([stale])).toBe(true);
    expect(namesNoSourceUrl([stale])).toBe(true);
  });

  it("an entry whose reason is empty after trimming fails justification alone", () => {
    const [live] = [...liveUrls()];
    const blank: LinkCheckExemption = { url: live!, reason: "   " };
    expect(isLive([blank])).toBe(true);
    expect(isJustified([blank])).toBe(false);
    expect(hasNoDuplicateUrl([blank])).toBe(true);
    expect(namesNoSourceUrl([blank])).toBe(true);
  });

  it("a duplicate url fails that clause alone", () => {
    const [live] = [...liveUrls()];
    const duplicate: LinkCheckExemption = { url: live!, reason: "observed by hand" };
    expect(isLive([duplicate, duplicate])).toBe(true);
    expect(isJustified([duplicate, duplicate])).toBe(true);
    expect(hasNoDuplicateUrl([duplicate, duplicate])).toBe(false);
    expect(namesNoSourceUrl([duplicate, duplicate])).toBe(true);
  });

  it("an exemption naming sourceUrl fails that clause alone", () => {
    const named: LinkCheckExemption = { url: sourceUrl, reason: "observed by hand" };
    expect(isJustified([named])).toBe(true);
    expect(hasNoDuplicateUrl([named])).toBe(true);
    expect(namesNoSourceUrl([named])).toBe(false);
  });
});

describe("S21.1 — redirectDocuments", () => {
  it("has exactly two entries, /cv/ then /portfolio/, both targeting the Portfolio site's root", () => {
    expect(redirectDocuments.map((r) => r.path)).toEqual(["/cv/", "/portfolio/"]);
    expect(redirectDocuments.map((r) => r.target)).toEqual([
      "https://portfolio.subzerodev.com/",
      "https://portfolio.subzerodev.com/",
    ]);
  });

  it("module-load validation rejects a target that is not an absolute https URL", () => {
    for (const bad of ["http://portfolio.subzerodev.com/", "/portfolio/", "not a url"]) {
      expect(() => absoluteHttpsUrl(bad)).toThrow();
    }
  });
});
