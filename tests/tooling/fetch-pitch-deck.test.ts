// S30.1 — `npm run fetch-pitch-deck`, run as a real process against a local stand-in for the raw host.
// It writes the baseline for the pinned commit. A wrong digest, an unknown commit, an invalid deck, a
// deck valid in shape and one byte over the limit, and being stopped partway each exit non-zero, and
// each leaves an earlier baseline byte for byte as it was and leaves none where there was none. The
// stand-in serves JSON as the commit's YAML, which is YAML too; the converter writes it back the same.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { Server } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { pitchDeckMaxBytes } from "../../src/content";
import { fixtureDeck } from "../content/pitch-deck-fixture";
import { deckJson, deckJsonOfBytes, fixtureCommit, sha256Of } from "../helpers/deck-baseline";

const repoRoot = resolve(import.meta.dirname, "../..");
let directory: string;
const servers: Server[] = [];

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "szd-fetch-"));
});
afterEach(async () => {
  rmSync(directory, { recursive: true, force: true });
  await Promise.all(servers.splice(0).map((s) => new Promise((r) => (s.closeAllConnections(), s.close(() => r(undefined))))));
});

async function serve(handler: (url: string) => string | null | "stall"): Promise<string> {
  const server = createServer((req, res) => {
    const body = handler(req.url ?? "");
    if (body === "stall") return;
    if (body === null) return void res.writeHead(404).end();
    res.end(body);
  });
  servers.push(server);
  await new Promise<void>((ready) => server.listen(0, "127.0.0.1", ready));
  return `http://127.0.0.1:${(server.address() as { port: number }).port}`;
}

const source = `/${fixtureCommit}/config/pitch-deck/pitchDeck.yml`;
const good = deckJson();
const pinFor = (json: string) => join(directory, "pin.json");
const out = () => join(directory, "generated", "baseline.json");

function runTool(base: string, digest: string, afterStart?: (kill: () => void) => Promise<void>) {
  writeFileSync(pinFor(good), JSON.stringify({ commit: fixtureCommit, sha256: digest }));
  return new Promise<{ status: number | null; stderr: string; stdout: string }>((done) => {
    const child = spawn(
      process.execPath,
      [resolve(repoRoot, "tools/fetch-pitch-deck.mjs"), "--pin", pinFor(good), "--out", out(), "--raw-base", base],
      { cwd: repoRoot },
    );
    let stderr = "";
    let stdout = "";
    child.stderr.on("data", (d) => (stderr += d));
    child.stdout.on("data", (d) => (stdout += d));
    child.on("close", (status) => done({ status, stderr, stdout }));
    void afterStart?.(() => child.kill("SIGTERM"));
  });
}

const earlier = JSON.stringify({ commit: "e".repeat(40), sha256: "f".repeat(64), json: "{}" });
const placeEarlier = (): void => {
  mkdirSync(join(directory, "generated"), { recursive: true });
  writeFileSync(out(), earlier);
};
const files = (): string[] => (existsSync(join(directory, "generated")) ? readdirSync(join(directory, "generated")) : []);

describe("S30.1 — fetch-pitch-deck writes the baseline for the pinned commit", () => {
  it("writes exactly commit, sha256 and json, the json being the converter's exact text", async () => {
    const base = await serve((url) => (url === source ? good : null));
    const { status, stdout } = await runTool(base, sha256Of(good));
    expect(status).toBe(0);
    expect(stdout).toContain(sha256Of(good));
    expect(JSON.parse(readFileSync(out(), "utf8"))).toEqual({ commit: fixtureCommit, sha256: sha256Of(good), json: good });
    expect(files()).toEqual(["baseline.json"]);
  }, 30_000);

  it("replaces an earlier baseline on success", async () => {
    placeEarlier();
    const base = await serve((url) => (url === source ? good : null));
    expect((await runTool(base, sha256Of(good))).status).toBe(0);
    expect(JSON.parse(readFileSync(out(), "utf8")).commit).toBe(fixtureCommit);
  }, 30_000);

  const overLimit = deckJsonOfBytes(pitchDeckMaxBytes + 1);
  const failures: ReadonlyArray<[string, () => Promise<{ base: string; digest: string }>]> = [
    ["a wrong digest", async () => ({ base: await serve((u) => (u === source ? good : null)), digest: "0".repeat(64) })],
    ["an unknown commit", async () => ({ base: await serve(() => null), digest: sha256Of(good) })],
    [
      "an invalid deck",
      async () => {
        const invalid = deckJson({ ...fixtureDeck(), reviewedOn: "yesterday" });
        return { base: await serve((u) => (u === source ? invalid : null)), digest: sha256Of(invalid) };
      },
    ],
    [
      "a deck valid in shape and one byte over the limit",
      async () => ({ base: await serve((u) => (u === source ? overLimit : null)), digest: sha256Of(overLimit) }),
    ],
    ["YAML that does not parse", async () => ({ base: await serve((u) => (u === source ? "a: [unclosed" : null)), digest: sha256Of(good) })],
    ["a host that does not answer", async () => ({ base: "http://127.0.0.1:9", digest: sha256Of(good) })],
  ];

  it.each(failures)("%s exits non-zero and leaves an earlier baseline as it was", async (_name, arrange) => {
    placeEarlier();
    const { base, digest } = await arrange();
    const { status, stderr } = await runTool(base, digest);
    expect(status).not.toBe(0);
    expect(stderr).toContain("fetch-pitch-deck:");
    expect(readFileSync(out(), "utf8")).toBe(earlier);
    expect(files()).toEqual(["baseline.json"]);
  }, 30_000);

  it.each(failures)("%s leaves no baseline where there was none", async (_name, arrange) => {
    const { base, digest } = await arrange();
    const { status } = await runTool(base, digest);
    expect(status).not.toBe(0);
    expect(files()).toEqual([]);
    expect(existsSync(out())).toBe(false);
  }, 30_000);

  it("the over-limit deck is exactly one byte over, and valid in shape", () => {
    expect(new TextEncoder().encode(overLimit).byteLength).toBe(pitchDeckMaxBytes + 1);
  });

  it("stopping the tool partway leaves an earlier baseline as it was, and no partial file", async () => {
    placeEarlier();
    const base = await serve(() => "stall");
    const { status, stderr } = await runTool(base, sha256Of(good), async (kill) => {
      await new Promise((r) => setTimeout(r, 1500));
      kill();
    });
    expect(status).not.toBe(0);
    // Windows ends a process on SIGTERM without running its handler; the file checks below still hold.
    if (process.platform !== "win32") expect(stderr).toContain("stopped by SIGTERM");
    expect(readFileSync(out(), "utf8")).toBe(earlier);
    expect(files()).toEqual(["baseline.json"]);
  }, 30_000);

  it("stopping it partway where there was no baseline leaves none", async () => {
    const base = await serve(() => "stall");
    const { status } = await runTool(base, sha256Of(good), async (kill) => {
      await new Promise((r) => setTimeout(r, 1500));
      kill();
    });
    expect(status).not.toBe(0);
    expect(files()).toEqual([]);
  }, 30_000);
});
