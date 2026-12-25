import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const REMOVED_PACKAGE_NAME = "subzerodev-platform-ui-landing-page";
const TSX_PACKAGE_NAME = "tsx";
const TSX_PINNED_VERSION = "4.23.9";
const DATA_JSON_PACKAGE_NAME = "subzerodev-data-json";
const DATA_JSON_PINNED_VERSION = "0.2.0";
const MASTHEAD_PACKAGE_NAME = "subzerodev-platform-ui-masthead";
const MASTHEAD_PINNED_VERSION = "0.0.5";
const ZOD_PACKAGE_NAME = "zod";
const ZOD_PINNED_VERSION = "4.4.3";

describe("the build-time data dependencies are pinned exactly", () => {
  const pkg = JSON.parse(readFileSync(resolve(repoRoot, "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };
  const dependencies = { ...pkg.dependencies, ...pkg.devDependencies };

  it("package.json names every package with no range prefix", () => {
    expect(dependencies[TSX_PACKAGE_NAME]).toBe(TSX_PINNED_VERSION);
    expect(dependencies[DATA_JSON_PACKAGE_NAME]).toBe(DATA_JSON_PINNED_VERSION);
    expect(dependencies[ZOD_PACKAGE_NAME]).toBe(ZOD_PINNED_VERSION);
    expect(dependencies[MASTHEAD_PACKAGE_NAME]).toBe(MASTHEAD_PINNED_VERSION);
  });

  it("package-lock.json resolves every declared version exactly", () => {
    const lock = JSON.parse(readFileSync(resolve(repoRoot, "package-lock.json"), "utf8")) as {
      packages?: Record<string, { version?: string }>;
    };
    expect(lock.packages?.[`node_modules/${TSX_PACKAGE_NAME}`]?.version).toBe(TSX_PINNED_VERSION);
    expect(lock.packages?.[`node_modules/${DATA_JSON_PACKAGE_NAME}`]?.version).toBe(
      DATA_JSON_PINNED_VERSION,
    );
    expect(lock.packages?.[`node_modules/${ZOD_PACKAGE_NAME}`]?.version).toBe(ZOD_PINNED_VERSION);
    expect(lock.packages?.[`node_modules/${MASTHEAD_PACKAGE_NAME}`]?.version).toBe(
      MASTHEAD_PINNED_VERSION,
    );
  });

  it("pins the React preview runtime at the versions recorded in the lockfile", () => {
    const lock = JSON.parse(readFileSync(resolve(repoRoot, "package-lock.json"), "utf8")) as {
      packages?: Record<string, { version?: string }>;
    };
    for (const name of ["react", "react-dom", "react-router"]) {
      expect(pkg.dependencies?.[name]).toMatch(/^\d+\.\d+\.\d+$/);
      expect(lock.packages?.[`node_modules/${name}`]?.version).toBe(pkg.dependencies?.[name]);
    }
  });

  it("neither file names the removed landing-page package (S38.7)", () => {
    for (const file of ["package.json", "package-lock.json"]) {
      expect(readFileSync(resolve(repoRoot, file), "utf8")).not.toContain(REMOVED_PACKAGE_NAME);
    }
  });
});
