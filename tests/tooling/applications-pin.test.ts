import { createHash } from "node:crypto";
import { mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fetchApplications, pinnedApplicationFiles, readApplicationPins } from "../../tools/lib/applications.mjs";

const body = '{"slug":"sample","made":"up"}\n';
const sha256 = createHash("sha256").update(body).digest("hex");
const commit = "a".repeat(40);
let server: Server;
let base: string;
let scratch: string;

const pinFile = async (content: unknown) => {
  const path = join(scratch, "pin.json");
  await writeFile(path, JSON.stringify(content));
  return path;
};

beforeAll(async () => {
  scratch = await mkdtemp(join(tmpdir(), "szd-applications-"));
  server = createServer((request, response) => {
    const found = request.url === `/${commit}/published/applications/sample.json`;
    response.writeHead(found ? 200 : 404).end(found ? body : "");
  });
  await new Promise<void>((done) => server.listen(0, done));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});

afterAll(async () => {
  server.close();
  await rm(scratch, { recursive: true, force: true });
});

describe("pinned application documents", () => {
  it("fetches the pinned bytes, and the build accepts only those", async () => {
    const pin = await pinFile({ sample: { commit, sha256 } });
    const out = join(scratch, "out");
    expect(await fetchApplications({ pin, out, rawBase: base })).toBe(1);
    expect(await pinnedApplicationFiles({ pin, directory: out })).toEqual([join(out, "sample.json")]);
    expect(await readFile(join(out, "sample.json"), "utf8")).toBe(body);
    await writeFile(join(out, "sample.json"), "{}");
    await expect(pinnedApplicationFiles({ pin, directory: out })).rejects.toThrow("npm run fetch-applications");
  });

  it("refuses another digest, a missing document and a malformed pin", async () => {
    const out = join(scratch, "other");
    await expect(fetchApplications({ pin: await pinFile({ sample: { commit, sha256: "0".repeat(64) } }), out, rawBase: base })).rejects.toThrow("digest");
    await expect(fetchApplications({ pin: await pinFile({ absent: { commit, sha256 } }), out, rawBase: base })).rejects.toThrow("404");
    for (const pins of [[], { "../up": { commit, sha256 } }, { sample: { commit: "main", sha256 } }, { sample: { commit, sha256, url: base } }]) {
      await expect(readApplicationPins(await pinFile(pins))).rejects.toThrow("malformed");
    }
  });

  it("refuses a pinned document that is not named for its slug, or is a link", async () => {
    const directory = await mkdtemp(join(scratch, "slug-"));
    const other = '{"slug":"other"}\n';
    await writeFile(join(directory, "sample.json"), other);
    const pin = await pinFile({ sample: { commit, sha256: createHash("sha256").update(other).digest("hex") } });
    await expect(pinnedApplicationFiles({ pin, directory })).rejects.toThrow('not "sample"');
    await writeFile(join(directory, "elsewhere"), body);
    await rm(join(directory, "sample.json"));
    await symlink(join(directory, "elsewhere"), join(directory, "sample.json"));
    await expect(pinnedApplicationFiles({ pin: await pinFile({ sample: { commit, sha256 } }), directory })).rejects.toThrow("npm run fetch-applications");
  });

  it("admits an empty pin", async () => {
    expect(await readApplicationPins(await pinFile({}))).toEqual([]);
  });
});
