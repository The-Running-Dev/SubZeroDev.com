// Exercise the actual pinned publication, not just the synthetic application fixture.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const pins = JSON.parse(readFileSync("site/applications.pin.json", "utf8")) as Record<string, { sha256: string }>;

it("renders each pinned application without losing content, diagrams or links during hydration", () => {
  for (const slug of Object.keys(pins)) {
    const report = execFileSync(process.execPath, [
      "--import", "tsx", "tools/verify-application-preview.ts",
      "--application", resolve("site/generated/applications", slug + ".json"),
      "--dist", resolve("site/dist"),
    ], { encoding: "utf8", timeout: 240_000 });
    console.log(report);
    expect(report).toContain('"result":"PASS"');
  }
}, 300_000);
