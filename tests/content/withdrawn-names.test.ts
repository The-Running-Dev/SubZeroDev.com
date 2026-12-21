import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import * as composition from "../../src/composition";
import { listTsFiles } from "../helpers/import-graph";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

// S22.3 — the CV and portfolio shapes, validators and composers are gone from
// `src/` and `site/`. One test per name, so a survivor fails by name.
const withdrawn = [
  "CvData",
  "PortfolioData",
  "CvDocument",
  "PortfolioDocument",
  "TechNode",
  "cvDocumentValidator",
  "portfolioDocumentValidator",
  "validateCv",
  "validatePortfolio",
  "cvOutboundLinks",
  "composeCv",
  "composePortfolio",
] as const;

const files = [...listTsFiles(resolve(repoRoot, "src")), ...listTsFiles(resolve(repoRoot, "site"))];

describe("S22.3 — no file under src/ or site/ names a withdrawn CV or portfolio symbol", () => {
  it("the search covers real files", () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(withdrawn)("%s", (name) => {
    const pattern = new RegExp(`\\b${name}\\b`);
    const survivors = files.filter((file) => pattern.test(readFileSync(file, "utf8")));
    expect(survivors).toEqual([]);
  });

  it("the check has teeth: a file naming one is found by the same pattern", () => {
    expect(/\bvalidateCv\b/.test("export { validateCv } from './validate';")).toBe(true);
  });
});

describe("S22.5 / S23 / S30 — Composition's functions are exactly the apex's two, the investors' two, renderPitchDeck and composeMiss", () => {
  it("exports no other function", () => {
    const functions = Object.entries(composition)
      .filter(([, value]) => typeof value === "function")
      .map(([name]) => name)
      .sort();
    expect(functions).toEqual([
      "apexMastheadInput",
      "composeApex",
      "composeInvestors",
      "composeMiss",
      "investorsMastheadInput",
      "renderPitchDeck",
    ]);
  });
});
