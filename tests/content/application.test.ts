import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { applicationMaxBytes, projectApplication, readApplication } from "../../src/content/application";
import type { Application } from "../../src/content/application";

const load = (name: string) => readFile(new URL(`../fixtures/application-${name}.json`, import.meta.url), "utf8");
const platform = await load("platform");

// The sample with one thing changed.
function changed(change: (document: any) => void) {
  const document = JSON.parse(platform);
  change(document);
  const result = readApplication(JSON.stringify(document));
  return result.ok ? [] : result.errors.map(({ path }) => path);
}

function sample(): Application {
  const result = readApplication(platform);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.value;
}

describe("readApplication", () => {
  it("accepts both samples, which differ in company, role and content", async () => {
    for (const name of ["platform", "docs"]) expect(readApplication(await load(name))).toMatchObject({ ok: true });
  });

  it.each<[string, (d: any) => void, string]>([
    ["an unknown field", (d) => { d.extra = 1; }, "extra"],
    ["a missing field", (d) => { delete d.title; }, "title"],
    ["another schema version", (d) => { d.schemaVersion = 2; }, "schemaVersion"],
    ["an unsafe slug", (d) => { d.slug = "../x"; }, "slug"],
    ["an impossible date", (d) => { d.reviewedOn = "2026-02-30"; }, "reviewedOn"],
    ["a script address", (d) => { d.links[0].href = "javascript:alert(1)"; }, "links[0].href"],
    ["an unknown block kind", (d) => { d.sections[0].blocks[0].kind = "html"; }, "sections[0].blocks[0].kind"],
    ["public evidence with no address", (d) => { delete d.evidence[0].href; }, "evidence[0].href"],
    ["a private summary with an address", (d) => { d.evidence[1].href = "https://example.com/private"; }, "evidence[1].href"],
    ["a claim with no support", (d) => { d.claims[0].evidence = []; }, "claims[0].evidence"],
    ["a claim resting on pending evidence", (d) => { d.claims[0].evidence = ["example-demo"]; }, "claims[0].evidence"],
    ["a dangling reference", (d) => { d.sections[1].blocks[0].claims = ["nothing"]; }, "sections[1].blocks[0].claims[0]"],
    ["a repeated claim id", (d) => { d.claims[1].id = d.claims[0].id; }, "claims[1].id"],
    ["a block named like a section", (d) => { d.sections[0].blocks[0].id = "fit"; }, "sections[0].blocks[0].id"],
    ["a metric with no scope", (d) => { delete d.metrics[0].scope; }, "metrics[0].scope"],
    ["a metric resting only on pending evidence", (d) => { d.metrics[0].evidence = ["example-demo"]; }, "metrics[0].evidence"],
    ["a metric with an unknown source", (d) => { d.metrics[0].evidence = ["missing"]; }, "metrics[0].evidence[0]"],
    ["a claim id repeated across collections", (d) => { d.claims[0].id = "example-repo"; }, "claims[0].id"],
    ["a canonical claim with no rendered reference", (d) => { d.claims.push({ ...d.claims[0], id: "orphan-claim" }); }, "claims[3]"],
    ["a canonical metric with no rendered reference", (d) => { d.metrics.push({ ...d.metrics[0], id: "orphan-metric" }); }, "metrics[3]"],
    ["direct evidence made solely of a proposal", (d) => { d.mappings[0].claims = ["agent-review"]; }, "mappings[0].claims"],
    ["transferable evidence made solely of a proposal", (d) => { d.mappings[1].claims = ["agent-review"]; }, "mappings[1].claims"],
    ["partial evidence made solely of a proposal", (d) => { d.mappings[2].status = "partial"; }, "mappings[2].claims"],
    ["an unmapped requirement", (d) => { d.mappings.pop(); }, "requirements[2]"],
    ["a requirement no block shows", (d) => { d.sections.splice(2, 1); d.views.evidence.blocks.splice(4, 2); }, "requirements[0]"],
    ["a matched requirement with no claim", (d) => { d.mappings[0].claims = []; }, "mappings[0].claims"],
    ["a short table row", (d) => { d.sections[1].blocks[2].rows[0].pop(); }, "sections[1].blocks[2].rows[0]"],
    ["a view naming no block", (d) => { d.views.overview.blocks.push("nothing"); }, "views.overview.blocks[3]"],
  ])("rejects %s", (_name, change, path) => {
    expect(changed(change)).toContain(path);
  });

  it("accepts a mapped-only claim, mixed observed and pending sources, and a proposal alongside established support", () => {
    expect(changed((d) => {
      // The shared-pipeline claim is still reachable through the delivery requirement.
      d.sections[1].blocks[0].claims = ["faster-builds"];
      d.metrics[0].evidence.push("example-demo");
      d.mappings[0].claims.push("agent-review");
    })).toEqual([]);
  });

  it("does not mistake an unknown evidence id for established support", () => {
    expect(changed((d) => { d.claims[0].evidence = ["missing", "example-demo"]; })).toContain("claims[0].evidence");
  });

  it("takes a view's own sections in place of picked blocks, and refuses neither or both", () => {
    const own = [{ id: "written", title: "Written", blocks: [{ id: "written-list", kind: "list", items: ["One"] }] }];
    expect(changed((d) => { d.views.overview = { readingTime: "1 minute", sections: own }; })).toEqual([]);
    expect(changed((d) => { d.views.overview.sections = own; })).toContain("views.overview");
    expect(changed((d) => { delete d.views.overview.blocks; })).toContain("views.overview");
  });

  it("rejects text that is not JSON, not an object, or too large", () => {
    for (const json of ["{", "null", "[]", " ".repeat(applicationMaxBytes + 1)]) expect(readApplication(json).ok).toBe(false);
  });
});

describe("projectApplication", () => {
  it("gives the full depth every section and block once", () => {
    const application = sample();
    expect(projectApplication(application, "full")).toBe(application.sections);
  });

  it("gives a shorter depth the blocks its view names, under their own sections, in its order", () => {
    const application = sample();
    for (const depth of ["overview", "evidence"] as const) {
      const projected = projectApplication(application, depth);
      expect(projected.flatMap((section) => section.blocks.map((block) => block.id))).toEqual(application.views[depth].blocks);
      for (const section of projected) {
        const full = application.sections.find(({ id }) => id === section.id)!;
        for (const block of section.blocks) expect(full.blocks).toContain(block);
      }
    }
  });
});
