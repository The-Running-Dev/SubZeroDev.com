// A5 over the published tree's build (S6.8, S11.12): a content document that fails validation stops the
// build with every `ContentError` from that document, and no document is written.

import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { isolatedBuild } from "../helpers/isolated-build";
import type { IsolatedBuild } from "../helpers/isolated-build";
import { projects, testimonials } from "../helpers/site-data";

let build: IsolatedBuild;
beforeAll(() => {
  build = isolatedBuild();
});
afterAll(() => {
  build.dispose();
});

const refused = (): string => {
  const result = build.run();
  expect(result.status, result.stderr).not.toBe(0);
  expect(result.documents).toEqual([]);
  return result.stderr;
};

describe("A5 — a document that fails validation stops the build, and writes no document", () => {
  it("reports every fault in the inventory, not the first", () => {
    build.write("site/testimonials.json", { version: 1, testimonials });
    build.write("site/projects.json", {
      version: 1,
      projects: [{ id: "Bad Id", name: "", year: 10000, stage: "Prototype", line: "", home: { kind: "none" } }],
    });
    const stderr = refused();
    expect(stderr).toContain("site/projects.json");
    expect(stderr).toContain("MalformedProjectId");
    expect(stderr).toContain("InvalidYear");
    // Two empty fields, two reports: nothing is de-duplicated or cut off at the first.
    expect(stderr.match(/EmptyField:/g)).toHaveLength(2);
    expect(stderr).not.toContain("Testimonial");
  });

  it("reports every fault in the testimonials while the inventory adds none", () => {
    build.write("site/projects.json", { version: 1, projects });
    build.write("site/testimonials.json", { version: 1, testimonials: [{ quote: "", author: "", group: "Clients" }] });
    const stderr = refused();
    expect(stderr).toContain("site/testimonials.json");
    expect(stderr).toContain("TestimonialQuoteEmpty");
    expect(stderr).toContain("TestimonialAuthorEmpty");
    expect(stderr).not.toContain("MalformedProjectId");
  });
});

describe("X13 — App's build ends on a masthead the package rejects", () => {
  it("throws, and writes nothing", async () => {
    vi.resetModules();
    vi.doMock("subzerodev-platform-ui-masthead/presets/subzerodev", async (importOriginal) => ({
      ...(await importOriginal<typeof import("subzerodev-platform-ui-masthead/presets/subzerodev")>()),
      ecosystem: [
        { href: "https://subzerodev.com/", label: "A" },
        { href: "https://subzerodev.com/other", label: "B" },
      ],
    }));
    const output = mkdtempSync(join(tmpdir(), "szd-masthead-"));
    try {
      const { buildApp } = await import("../../src/app/build");
      await expect(buildApp(output, "a".repeat(40))).rejects.toThrow("The shared site masthead failed validation.");
      expect(readdirSync(output)).toEqual([]);
    } finally {
      rmSync(output, { recursive: true, force: true });
      vi.doUnmock("subzerodev-platform-ui-masthead/presets/subzerodev");
      vi.resetModules();
    }
  });
});
