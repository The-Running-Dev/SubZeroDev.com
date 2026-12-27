import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { readApplication } from "../../src/content/application";
import { drawDiagrams } from "../../tools/draw-diagrams.mjs";

const result = readApplication(await readFile(new URL("../fixtures/application-docs.json", import.meta.url), "utf8"));
if (!result.ok) throw new Error(JSON.stringify(result.errors));

describe("drawDiagrams", () => {
  it("draws nothing, and starts no browser, for a document without diagrams", async () => {
    expect(await drawDiagrams([result.value])).toEqual([{}]);
  });
});
