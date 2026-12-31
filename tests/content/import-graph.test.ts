import { readFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  foreignImportsNamedOutside,
  importedNamesBySpecifier,
  importSpecifiers,
  importsIntoDir,
  importViolations,
  importViolationsAllowing,
  listTsFiles,
  namedImportUsers,
  readEntries,
} from "../helpers/import-graph";

const here = dirname(fileURLToPath(import.meta.url));
const contentDir = resolve(here, "../../src/content");
const presentationDir = resolve(here, "../../src/presentation");
const compositionDir = resolve(here, "../../src/composition");
const verificationDir = resolve(here, "../../src/verification");
const artifactDir = resolve(here, "../../src/artifact");
const repoRoot = resolve(here, "../..");
const appDir = resolve(repoRoot, "src/app");
const appBuild = resolve(appDir, "build.tsx");

describe("S54.4 — the repository-wide walk reads tests/build/ and no dependency or build output", () => {
  it("lists test sources under tests/build", () => {
    const files = listTsFiles(repoRoot);
    expect(files).toContain(resolve(repoRoot, "tests/build/published.ts"));
    for (const skipped of ["node_modules", "site/dist", "site/server"]) {
      expect(files.filter((file) => file.startsWith(`${resolve(repoRoot, skipped)}${sep}`))).toEqual([]);
    }
  });
});

describe("S1.10 — Content imports no other repository module (invariant C1)", () => {
  it("no file under src/content imports outside the module", () => {
    const files = listTsFiles(contentDir);
    expect(files.length).toBeGreaterThan(0);
    expect(importViolations(contentDir, readEntries(files))).toEqual([]);
  });

  it("the check has teeth: an import escaping src/content is flagged", () => {
    const violations = importViolations(contentDir, [
      { file: resolve(contentDir, "types.ts"), source: 'import { tokens } from "../presentation/tokens";' },
    ]);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ specifier: "../presentation/tokens" });
  });

  it("a dynamic import escaping src/content is flagged", () => {
    const violations = importViolations(contentDir, [
      { file: resolve(contentDir, "types.ts"), source: 'const t = await import("../presentation/tokens");' },
    ]);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ specifier: "../presentation/tokens" });
  });

  it("an import-like sequence in a comment or string is not flagged", () => {
    const violations = importViolations(contentDir, [
      {
        file: resolve(contentDir, "types.ts"),
        source: [
          '// import { tokens } from "../presentation/tokens";',
          'const note = \'see import { x } from "../presentation/tokens"\';',
        ].join("\n"),
      },
    ]);
    expect(violations).toEqual([]);
  });
});

describe("App's build is the sole production importer of the projects document validator", () => {
  const targetFiles = [resolve(contentDir, "index.ts")];
  // App's build tool owns the production source boundary; test readers consume the
  // committed JSON directly and never import a production data collection.
  const callSites = [
    appBuild,
    resolve(repoRoot, "tests/content/documents.test.ts"),
  ];

  it("the only importers are App's build and the document-validator tests", () => {
    const files = listTsFiles(repoRoot);
    expect(files.length).toBeGreaterThan(0);
    const users = namedImportUsers(readEntries(files), targetFiles, "projectsDocumentValidator");
    expect(users.sort()).toEqual([...callSites].sort());
  });

  it("the check has teeth: an unrelated validator import is flagged", () => {
    const users = namedImportUsers(
      [
        {
          file: resolve(repoRoot, "src/composition/page.ts"),
          source: 'import { projectsDocumentValidator } from "../content";',
        },
      ],
      targetFiles,
      "projectsDocumentValidator",
    );
    expect(users).toEqual([resolve(repoRoot, "src/composition/page.ts")]);
  });

  it("an import of a different named binding from the same module is not flagged", () => {
    const users = namedImportUsers(
      [
        {
          file: resolve(repoRoot, "src/composition/page.ts"),
          source: 'import { validateInventory } from "../content";',
        },
      ],
      targetFiles,
      "projectsDocumentValidator",
    );
    expect(users).toEqual([]);
  });

  // Naming a validator in a clause is only one of the ways to reach it. Each of
  // these hands over the module's whole surface without writing the symbol
  // down, and each went unflagged until the check was widened to fail closed.
  const offender = resolve(repoRoot, "src/composition/page.ts");

  it.each([
    ["a namespace import", 'import * as content from "../content";\nconst p = content.projectsDocumentValidator;'],
    ["an export-star re-export", 'export * from "../content";'],
    ["a namespace re-export", 'export * as content from "../content";'],
    ["a dynamic import", 'const { projectsDocumentValidator } = await import("../content");'],
  ])("the check has teeth: %s reaching the validator is flagged", (_label, source) => {
    expect(namedImportUsers([{ file: offender, source }], targetFiles, "projectsDocumentValidator")).toEqual([
      offender,
    ]);
  });

  it.each([
    ["a side-effect-only import", 'import "../content";'],
    ["a namespace import of an unrelated module", 'import * as other from "../presentation/tokens";'],
  ])("%s is not flagged", (_label, source) => {
    expect(namedImportUsers([{ file: offender, source }], targetFiles, "projectsDocumentValidator")).toEqual([]);
  });
});

describe("App's build is the sole production importer of the testimonials document validator", () => {
  const targetFiles = [resolve(contentDir, "index.ts")];
  const callSites = [
    appBuild,
    resolve(repoRoot, "tests/content/documents.test.ts"),
  ];

  it("the only importers across the repository are App's build and the validator tests", () => {
    const files = listTsFiles(repoRoot);
    expect(files.length).toBeGreaterThan(0);
    const users = namedImportUsers(readEntries(files), targetFiles, "testimonialsDocumentValidator");
    expect(users.sort()).toEqual([...callSites].sort());
  });

  it("the check has teeth: an unrelated validator import is flagged", () => {
    const users = namedImportUsers(
      [
        {
          file: resolve(repoRoot, "src/composition/page.ts"),
          source: 'import { testimonialsDocumentValidator } from "../content";',
        },
      ],
      targetFiles,
      "testimonialsDocumentValidator",
    );
    expect(users).toEqual([resolve(repoRoot, "src/composition/page.ts")]);
  });
});

describe("S54.5 — the pitch deck baseline validator has App's build and the link check as its readers (C14)", () => {
  const targetFiles = [resolve(contentDir, "index.ts")];
  const readers = [
    appBuild,
    resolve(repoRoot, "tests/content/pitch-deck-baseline.test.ts"),
    resolve(repoRoot, "tests/helpers/fetched-baseline.ts"),
    resolve(repoRoot, "tests/verification/live/link-check.test.ts"),
  ];

  it("has no other importer in the repository", () => {
    const users = namedImportUsers(readEntries(listTsFiles(repoRoot)), targetFiles, "pitchDeckBaselineValidator");
    expect(users.sort()).toEqual([...readers].sort());
  });

  it("the check has teeth: a second reader is flagged", () => {
    const file = resolve(compositionDir, "investors.ts");
    const source = 'import { pitchDeckBaselineValidator } from "../content";';
    expect(namedImportUsers([{ file, source }], targetFiles, "pitchDeckBaselineValidator")).toEqual([file]);
  });
});

describe("S4.14 — Presentation imports Branded from Content, and nothing else from this repository", () => {
  it("no file under src/presentation imports anything but Branded from Content, or escapes to another module", () => {
    const files = listTsFiles(presentationDir);
    expect(files.length).toBeGreaterThan(0);
    const violations = foreignImportsNamedOutside(presentationDir, readEntries(files), contentDir, [
      "Branded",
    ]);
    expect(violations).toEqual([]);
  });

  it("the check has teeth: importing a second name from Content is flagged", () => {
    const violations = foreignImportsNamedOutside(
      presentationDir,
      [
        {
          file: resolve(presentationDir, "types.ts"),
          source: 'import type { Branded, ProjectId } from "../content";',
        },
      ],
      contentDir,
      ["Branded"],
    );
    expect(violations).toHaveLength(1);
  });

  it("the check has teeth: a namespace import of Content is flagged", () => {
    const violations = foreignImportsNamedOutside(
      presentationDir,
      [{ file: resolve(presentationDir, "types.ts"), source: 'import * as content from "../content";' }],
      contentDir,
      ["Branded"],
    );
    expect(violations).toHaveLength(1);
  });

  it("the check has teeth: a dynamic import of Content is flagged", () => {
    const violations = foreignImportsNamedOutside(
      presentationDir,
      [{ file: resolve(presentationDir, "types.ts"), source: 'const c = await import("../content");' }],
      contentDir,
      ["Branded"],
    );
    expect(violations).toHaveLength(1);
  });

  it("the check has teeth: an import escaping to a third module is flagged", () => {
    const violations = foreignImportsNamedOutside(
      presentationDir,
      [{ file: resolve(presentationDir, "types.ts"), source: 'import { checkLinks } from "../verification";' }],
      contentDir,
      ["Branded"],
    );
    expect(violations).toHaveLength(1);
  });

  it("an import of only Branded from Content is not flagged", () => {
    const violations = foreignImportsNamedOutside(
      presentationDir,
      [{ file: resolve(presentationDir, "types.ts"), source: 'import type { Branded } from "../content";' }],
      contentDir,
      ["Branded"],
    );
    expect(violations).toEqual([]);
  });
});

describe("S4.14 — Composition imports only Content and Presentation", () => {
  it("no file under src/composition imports outside Content or Presentation", () => {
    const files = listTsFiles(compositionDir);
    expect(files.length).toBeGreaterThan(0);
    const violations = importViolationsAllowing(compositionDir, readEntries(files), [
      contentDir,
      presentationDir,
    ]);
    expect(violations).toEqual([]);
  });

  it("the check has teeth: an import escaping to Verification is flagged", () => {
    const violations = importViolationsAllowing(
      compositionDir,
      [{ file: resolve(compositionDir, "miss.ts"), source: 'import { checkLinks } from "../verification";' }],
      [contentDir, presentationDir],
    );
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ specifier: "../verification" });
  });

  it("an import from Content or Presentation is not flagged", () => {
    const violations = importViolationsAllowing(
      compositionDir,
      [
        {
          file: resolve(compositionDir, "miss.ts"),
          source: 'import { projects } from "../content";\nimport { palette } from "../presentation";',
        },
      ],
      [contentDir, presentationDir],
    );
    expect(violations).toEqual([]);
  });
});

const CORE = "subzerodev-platform-ui-masthead";
const PRESET = "subzerodev-platform-ui-masthead/presets/subzerodev";
const REACT = "subzerodev-platform-ui-masthead/react";
const AUDIT = "subzerodev-platform-ui-masthead/audit";

// The names each src file binds from each of the package's entry points, keyed by entry point.
function packageImports(dir: string): Map<string, Set<string>> {
  const merged = new Map<string, Set<string>>();
  for (const entry of readEntries(listTsFiles(dir))) {
    for (const [specifier, names] of importedNamesBySpecifier(entry.source, entry.file)) {
      if (!specifier.startsWith(CORE)) continue;
      const set = merged.get(specifier) ?? new Set<string>();
      for (const n of names) set.add(n);
      merged.set(specifier, set);
    }
  }
  return merged;
}

describe("S23.9 — the package edge (X2, A3)", () => {
  const repoSrc = resolve(repoRoot, "src");

  it("Composition imports exactly renderMasthead, defineTheme, pageHeadingClass and types from the core, and exactly ecosystem, ecosystemLabel, darkTheme and lightTheme from the preset", () => {
    const imports = packageImports(compositionDir);
    expect([...(imports.get(CORE) ?? [])].sort()).toEqual(["MastheadInput", "defineTheme", "pageHeadingClass", "renderMasthead"]);
    expect([...(imports.get(PRESET) ?? [])].sort()).toEqual(["darkTheme", "ecosystem", "ecosystemLabel", "lightTheme"]);
    expect([...imports.keys()].sort()).toEqual([CORE, PRESET]);
  });

  it("only App imports the React wrapper's entry point", () => {
    const users = readEntries(listTsFiles(repoSrc)).filter((e) => importedNamesBySpecifier(e.source, e.file).has(REACT));
    expect(users.length).toBeGreaterThan(0);
    expect(users.filter((e) => !e.file.startsWith(appDir))).toEqual([]);
  });

  it("Content imports exactly ecosystem from the preset entry point and nothing else from the package", () => {
    const imports = packageImports(contentDir);
    expect([...imports.keys()]).toEqual([PRESET]);
    expect([...imports.get(PRESET)!]).toEqual(["ecosystem"]);
  });

  it("Presentation, Artifact and Verification import nothing from the package", () => {
    for (const dir of [presentationDir, artifactDir, verificationDir]) {
      expect([...packageImports(dir).keys()]).toEqual([]);
    }
  });

  // S25.5 — the audit is Verification's harness, called from the build shard's tests; it brings axe-core
  // and Playwright, so nothing that ships may import it (U12).
  it("nothing in src imports the audit entry point", () => {
    expect(packageImports(repoSrc).has(AUDIT)).toBe(false);
  });

  it("the check has teeth: a React wrapper import is seen", () => {
    expect(importedNamesBySpecifier(`import { Masthead } from "${REACT}";`).has(REACT)).toBe(true);
  });
});

describe("S23.10 — the old header machinery is gone", () => {
  it("header.ts does not exist and no src file names homeOf, renderOutbound, renderHeader or ownRoutePaths", () => {
    expect(() => readFileSync(resolve(compositionDir, "header.ts"), "utf8")).toThrow();
    const names = /\b(homeOf|renderOutbound|renderHeader|ownRoutePaths)\b/;
    for (const entry of readEntries(listTsFiles(resolve(repoRoot, "src")))) {
      expect(entry.source, entry.file).not.toMatch(names);
    }
  });
});

describe("S6.13 / S38.5 — nothing imports Composition except App (X2)", () => {
  // Scoped to `src`. Tests import Composition directly for their own assertions, the same exemption
  // the Verification boundary check below takes.
  const srcDir = resolve(repoRoot, "src");

  it("only src/app imports Composition", () => {
    const violations = importsIntoDir(compositionDir, readEntries(listTsFiles(srcDir)));
    expect(violations.length).toBeGreaterThan(0);
    expect(violations.filter((v) => !v.file.startsWith(appDir))).toEqual([]);
  });

  it("the check has teeth: a second importer of Composition is flagged", () => {
    const violations = importsIntoDir(compositionDir, [
      { file: resolve(contentDir, "rogue.ts"), source: 'import { composeMiss } from "../composition";' },
    ]);
    expect(violations).toHaveLength(1);
  });

  it("a file inside src/composition importing another file inside it is not flagged", () => {
    const violations = importsIntoDir(compositionDir, [
      { file: resolve(compositionDir, "apex.ts"), source: 'import type { ComposedRoute } from "./types";' },
    ]);
    expect(violations).toEqual([]);
  });
});

// The modules App may import (20-contract.md § App, and Contact's one edge).
const APP_PACKAGES = [
  "node:fs/promises",
  "node:path",
  "react",
  "react-dom/client",
  "react-dom/server",
  "react-router",
  // Types only, and the masthead package's own dependency: the validator shape `build.tsx` calls.
  "subzerodev-data-json",
  CORE,
  REACT,
  "vite",
  // The one module App's own build plugin provides to the browser entry.
  "virtual:subzerodev-site",
];
const APP_MODULES = [appDir, contentDir, presentationDir, compositionDir, artifactDir];
const contactRules = resolve(repoRoot, "worker/contact-fields.mjs");

function appViolations(entries: ReturnType<typeof readEntries>): string[] {
  return entries.flatMap(({ file, source }) =>
    importSpecifiers(source, file)
      .filter((specifier) => {
        if (!specifier.startsWith(".")) return !APP_PACKAGES.includes(specifier);
        const target = resolve(dirname(file), specifier);
        return target !== contactRules && !APP_MODULES.some((dir) => `${target}${sep}`.startsWith(`${dir}${sep}`));
      })
      .map((specifier) => `${file}: ${specifier}`),
  );
}

describe("S38.5 — App imports only what the contract names", () => {
  it("holds over src/app, .tsx included", () => {
    const files = listTsFiles(appDir);
    expect(files).toContain(appBuild);
    expect(appViolations(readEntries(files))).toEqual([]);
  });

  it.each([
    'import { checkLinks } from "../verification";',
    'import puppeteer from "puppeteer";',
    'import { handleContact } from "../../worker/contact.mjs";',
    'const v = await import("../verification/self-contained");',
  ])("fails on a planted import in src/app/build.tsx: %s", (planted) => {
    const source = `${readFileSync(appBuild, "utf8")}\n${planted}\n`;
    expect(appViolations([{ file: appBuild, source }])).toHaveLength(1);
  });

  it("nothing in src outside App imports it", () => {
    expect(importsIntoDir(appDir, readEntries(listTsFiles(resolve(repoRoot, "src"))))).toEqual([]);
  });
});

describe("S38.5 — Contact's edge: the page takes the Worker's field rules and nothing else", () => {
  const workerDir = resolve(repoRoot, "worker");
  const workerFiles = ["contact.mjs", "contact-email.mjs", "contact-fields.mjs"].map((name) => resolve(workerDir, name));

  it("only contact-form.tsx reaches into worker/, and only for contact-fields.mjs", () => {
    const reaching = importsIntoDir(workerDir, readEntries(listTsFiles(resolve(repoRoot, "src"))));
    expect(reaching).toEqual([{ file: resolve(appDir, "contact-form.tsx"), specifier: "../../worker/contact-fields.mjs" }]);
  });

  it("the Worker imports nothing from src", () => {
    expect(importsIntoDir(resolve(repoRoot, "src"), readEntries(workerFiles))).toEqual([]);
  });

  it("the checks have teeth: a second reach into worker/, and a Worker import from src, are flagged", () => {
    const page = { file: resolve(appDir, "chat.tsx"), source: 'import "../../worker/contact.mjs";' };
    expect(importsIntoDir(workerDir, [page])).toHaveLength(1);
    const worker = { file: resolve(workerDir, "contact.mjs"), source: 'import { sourceUrl } from "../src/content/links";' };
    expect(importsIntoDir(resolve(repoRoot, "src"), [worker])).toHaveLength(1);
  });
});

describe("S7.12 — Artifact imports exactly CommitId, parseCommitId, Result, RedirectDocument and redirectDocuments from Content, and nothing else from this repository", () => {
  it("no file under src/artifact imports anything but CommitId, parseCommitId, Result, RedirectDocument or redirectDocuments from Content, or escapes to another module", () => {
    const files = listTsFiles(artifactDir);
    expect(files.length).toBeGreaterThan(0);
    const violations = foreignImportsNamedOutside(artifactDir, readEntries(files), contentDir, [
      "CommitId",
      "parseCommitId",
      "Result",
      "RedirectDocument",
      "redirectDocuments",
    ]);
    expect(violations).toEqual([]);
  });

  it("the check has teeth: an extra Content import is flagged", () => {
    const violations = foreignImportsNamedOutside(
      artifactDir,
      [{ file: resolve(artifactDir, "types.ts"), source: 'import type { CommitId, ProjectId } from "../content";' }],
      contentDir,
      ["CommitId", "parseCommitId", "Result"],
    );
    expect(violations).toHaveLength(1);
  });

  it("the check has teeth: a namespace import of Content is flagged", () => {
    const violations = foreignImportsNamedOutside(
      artifactDir,
      [{ file: resolve(artifactDir, "types.ts"), source: 'import * as content from "../content";' }],
      contentDir,
      ["CommitId", "parseCommitId", "Result"],
    );
    expect(violations).toHaveLength(1);
  });

  it("the check has teeth: an import escaping to a third module is flagged", () => {
    const violations = foreignImportsNamedOutside(
      artifactDir,
      [{ file: resolve(artifactDir, "types.ts"), source: 'import { checkLinks } from "../verification";' }],
      contentDir,
      ["CommitId", "parseCommitId", "Result"],
    );
    expect(violations).toHaveLength(1);
  });

  it("an import of only the three allowed names from Content is not flagged", () => {
    const violations = foreignImportsNamedOutside(
      artifactDir,
      [
        {
          file: resolve(artifactDir, "types.ts"),
          source: 'import type { CommitId, Result } from "../content";\nimport { parseCommitId } from "../content";',
        },
      ],
      contentDir,
      ["CommitId", "parseCommitId", "Result"],
    );
    expect(violations).toEqual([]);
  });
});

describe("S14.7 — checkLinks is called only by the live link-check shard and its own unit test (C17)", () => {
  const targetFiles = [resolve(verificationDir, "index.ts")];
  const callSites = [
    resolve(repoRoot, "tests/verification/live/link-check.test.ts"),
    resolve(repoRoot, "tests/verification/check-links.test.ts"),
  ];

  it("the only callers across the repository are the live shard and the direct unit test", () => {
    const files = listTsFiles(repoRoot);
    expect(files.length).toBeGreaterThan(0);
    const users = namedImportUsers(readEntries(files), targetFiles, "checkLinks");
    expect(users.sort()).toEqual([...callSites].sort());
  });

  it("the check has teeth: an unrelated caller is flagged", () => {
    const users = namedImportUsers(
      [
        {
          file: resolve(compositionDir, "apex.ts"),
          source: 'import { checkLinks } from "../verification";',
        },
      ],
      targetFiles,
      "checkLinks",
    );
    expect(users).toEqual([resolve(compositionDir, "apex.ts")]);
  });
});

describe("S19.9 — nothing in src/ outside checkedLinks reads linkCheckExemptions (C17)", () => {
  const targetFiles = [resolve(contentDir, "index.ts")];

  it("no production module other than checked-links.ts itself reaches it through the index", () => {
    const files = listTsFiles(resolve(repoRoot, "src"));
    expect(files.length).toBeGreaterThan(0);
    const users = namedImportUsers(readEntries(files), targetFiles, "linkCheckExemptions");
    expect(users).toEqual([]);
  });

  it("the check has teeth: the live link-check shard importing it is flagged", () => {
    const liveShard = resolve(repoRoot, "tests/verification/live/link-check.test.ts");
    const users = namedImportUsers(
      [{ file: liveShard, source: 'import { linkCheckExemptions } from "../../../src/content";' }],
      targetFiles,
      "linkCheckExemptions",
    );
    expect(users).toEqual([liveShard]);
  });
});

describe("S3.7 — nothing imports Verification", () => {
  // Scoped to `src`, which is the boundary the contract states: no repository
  // module imports Verification, and its own tests necessarily do.
  const srcDir = resolve(repoRoot, "src");

  it("no source file outside src/verification imports it", () => {
    const files = listTsFiles(srcDir);
    expect(files.length).toBeGreaterThan(0);
    expect(importsIntoDir(verificationDir, readEntries(files))).toEqual([]);
  });

  it("the check has teeth: an import into src/verification from elsewhere is flagged", () => {
    const violations = importsIntoDir(verificationDir, [
      { file: resolve(contentDir, "types.ts"), source: 'import { checkLinks } from "../verification";' },
    ]);
    expect(violations).toHaveLength(1);
    expect(violations[0]).toMatchObject({ specifier: "../verification" });
  });

  it("a file inside src/verification importing another file inside it is not flagged", () => {
    const violations = importsIntoDir(verificationDir, [
      { file: resolve(verificationDir, "check-links.ts"), source: 'import type { RetryPolicy } from "./types";' },
    ]);
    expect(violations).toEqual([]);
  });
});
