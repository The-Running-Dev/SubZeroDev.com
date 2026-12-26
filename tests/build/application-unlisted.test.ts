// S49.3 — a published application page is unlisted: the release build links to it from nowhere, lists it
// in no index file, and marks it `noindex, nofollow`. Unlisted is not private.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { isolatedBuild } from "../helpers/isolated-build";
import type { IsolatedBuild } from "../helpers/isolated-build";

const document = readFileSync(new URL("../fixtures/application-docs.json", import.meta.url), "utf8");
const { slug } = JSON.parse(document) as { slug: string };
let copy: IsolatedBuild;
let files: string[];
const read = (file: string) => readFileSync(join(copy.root, "site/dist", file), "utf8");

beforeAll(() => {
  copy = isolatedBuild();
  mkdirSync(join(copy.root, "site/generated/applications"));
  copy.write(`site/generated/applications/${slug}.json`, document);
  copy.write("site/applications.pin.json", { [slug]: { commit: "a".repeat(40), sha256: createHash("sha256").update(document).digest("hex") } });
  const result = copy.run();
  expect(result.status, result.stderr).toBe(0);
  files = readdirSync(join(copy.root, "site/dist"), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(join(copy.root, "site/dist").length + 1).replaceAll("\\", "/"));
}, 120_000);

afterAll(() => copy.dispose());

describe("S49.3 — a released application is unlisted", () => {
  const own = () => files.filter((file) => file.startsWith(`applications/${slug}/`));

  it("is built at its three depths, each marked noindex, nofollow", () => {
    expect(own().sort()).toEqual([`applications/${slug}/evidence/index.html`, `applications/${slug}/full/index.html`, `applications/${slug}/index.html`]);
    for (const file of own()) expect(read(file)).toContain('content="noindex, nofollow"');
  });

  it("is named by no other page or file, so no menu, sitemap or listing reaches it", () => {
    const others = files.filter((file) => !own().includes(file) && /\.(html|xml|txt|json)$/.test(file));
    expect(others.length).toBeGreaterThan(5);
    expect(others.filter((file) => /applications\//.test(read(file)) || read(file).includes(`/${slug}/`))).toEqual([]);
    expect(files.filter((file) => /sitemap|robots/i.test(file))).toEqual([]);
  });
});
