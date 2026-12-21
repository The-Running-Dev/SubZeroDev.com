// S30.12 — `npm run check-live-deck` against local stand-ins. It passes when every check holds, and
// fails for a redirect, a missing cross-origin permission, a document over the limit, an invalid deck
// and a different digest. Nothing here reaches the real address, and none of this is evidence about what
// `Data` serves (V19): only the tool's run against the real address is.

import { spawn } from "node:child_process";
import { createServer } from "node:http";
import type { Server } from "node:http";
import { resolve } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { pitchDeckMaxBytes } from "../../src/content";
import { deckJson, fixtureCommit, sha256Of } from "../helpers/deck-baseline";
import { fixtureDeck } from "../content/pitch-deck-fixture";

const repoRoot = resolve(import.meta.dirname, "../..");
const commit = fixtureCommit;

type Stand = { servedJson: () => string; redirect?: boolean; cors?: boolean };
const servers: Server[] = [];
afterEach(async () => {
  await Promise.all(servers.splice(0).map((s) => new Promise((r) => s.close(() => r(undefined)))));
});
const listen = (server: Server): Promise<string> =>
  new Promise((ready) => {
    servers.push(server);
    server.listen(0, "127.0.0.1", () => ready(`http://127.0.0.1:${(server.address() as { port: number }).port}`));
  });

// The commit's source is JSON, which is YAML too; `Data`'s converter turns it into the same two-space JSON.
async function standIns(options: { stand: Stand; sourceJson?: string; deployed?: string }) {
  const sourceJson = options.sourceJson ?? deckJson();
  const raw = await listen(
    createServer((req, res) => {
      if (req.url === `/${commit}/config/pitch-deck/pitchDeck.yml`) res.end(sourceJson);
      else res.writeHead(404).end();
    }),
  );
  const origin = await listen(createServer((_req, res) => res.setHeader("content-type", "text/html").end("<!doctype html><title>site</title>")));
  const deck = await listen(
    createServer((req, res) => {
      if (req.url === "/redirected") return void res.writeHead(200).end(options.stand.servedJson());
      if (options.stand.redirect === true) return void res.writeHead(302, { location: "/redirected" }).end();
      if (options.stand.cors !== false) res.setHeader("access-control-allow-origin", "*");
      res.setHeader("cache-control", "max-age=600").writeHead(200).end(options.stand.servedJson());
    }),
  );
  const deployedSha = options.deployed ?? commit;
  const api = await listen(
    createServer((req, res) => {
      res.setHeader("content-type", "application/json");
      if (req.url!.startsWith("/deployments?")) return void res.end(JSON.stringify([{ id: 7, sha: deployedSha }]));
      if (req.url!.startsWith("/deployments/7/statuses")) return void res.end(JSON.stringify([{ state: "success", created_at: "2000-01-01T00:00:00Z" }]));
      res.writeHead(404).end("{}");
    }),
  );
  return { raw, origin, deck: `${deck}/pitchDeck.json`, api };
}

function run(urls: Awaited<ReturnType<typeof standIns>>, digest: string): Promise<{ status: number | null; out: string }> {
  return new Promise((done) => {
    const child = spawn(
      process.execPath,
      [
        resolve(repoRoot, "tools/check-live-deck.mjs"),
        "--commit", commit, "--sha256", digest,
        "--deck-url", urls.deck, "--origin", urls.origin, "--raw-base", urls.raw, "--pages-api", urls.api,
      ],
      { cwd: repoRoot },
    );
    let out = "";
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (status) => done({ status, out }));
  });
}

// The converter writes `JSON.stringify(value, null, 2)`, which is what deckJson() is.
const good = deckJson();
const lineOf = (out: string, id: string) => out.split("\n").find((l) => l.startsWith(`${id} `)) ?? "";

describe("S30.12 — check-live-deck against local stand-ins", () => {
  it("passes when every check holds, and prints one block with the observed values", async () => {
    const urls = await standIns({ stand: { servedJson: () => good } });
    const { status, out } = await run(urls, sha256Of(good));
    expect(out).toContain("result PASSED");
    expect(status).toBe(0);
    for (const id of ["L1", "L2", "L3", "L4", "L5", "L6", "L7", "L8", "L9"]) expect(lineOf(out, id), id).toMatch(new RegExp(`^${id} pass`));
    expect(out).toContain(`commit ${commit}`);
    expect(lineOf(out, "L8")).toContain("cache-control max-age=600");
  }, 60_000);

  it("fails for a redirect", async () => {
    const urls = await standIns({ stand: { servedJson: () => good, redirect: true } });
    const { status, out } = await run(urls, sha256Of(good));
    expect(status).toBe(1);
    expect(lineOf(out, "L3")).toMatch(/^L3 FAIL .*status 302/);
    expect(lineOf(out, "L4")).toMatch(/^L4 FAIL/);
  }, 60_000);

  it("fails for a missing cross-origin permission", async () => {
    const urls = await standIns({ stand: { servedJson: () => good, cors: false } });
    const { status, out } = await run(urls, sha256Of(good));
    expect(status).toBe(1);
    expect(lineOf(out, "L4")).toMatch(/^L4 FAIL/);
    expect(lineOf(out, "L3")).toMatch(/^L3 pass/);
  }, 60_000);

  it("fails for a document over the limit", async () => {
    const over = `${good}${" ".repeat(pitchDeckMaxBytes)}`;
    const urls = await standIns({ stand: { servedJson: () => over } });
    const { status, out } = await run(urls, sha256Of(good));
    expect(status).toBe(1);
    expect(lineOf(out, "L5")).toMatch(/^L5 FAIL.*at most/);
  }, 60_000);

  it("fails for an invalid deck", async () => {
    const invalid = deckJson({ ...fixtureDeck(), reviewedOn: "yesterday" });
    const urls = await standIns({ stand: { servedJson: () => invalid } });
    const { status, out } = await run(urls, sha256Of(good));
    expect(status).toBe(1);
    expect(lineOf(out, "L5")).toMatch(/^L5 FAIL.*reviewedOn/);
  }, 60_000);

  it("fails for a different digest, in what is served and in what the commit builds", async () => {
    const other = deckJson({ ...fixtureDeck(), reviewedOn: "2000-03-01" });
    const served = await standIns({ stand: { servedJson: () => other } });
    const a = await run(served, sha256Of(good));
    expect(a.status).toBe(1);
    expect(lineOf(a.out, "L6")).toMatch(/^L6 FAIL/);
    expect(lineOf(a.out, "L7")).toMatch(/^L7 FAIL/);

    const built = await standIns({ stand: { servedJson: () => good }, sourceJson: other });
    const b = await run(built, sha256Of(good));
    expect(b.status).toBe(1);
    expect(lineOf(b.out, "L1")).toMatch(/^L1 FAIL/);
  }, 90_000);

  it("fails when the last deployment is of another commit that changed nothing it can show", async () => {
    const urls = await standIns({ stand: { servedJson: () => good }, deployed: "9".repeat(40) });
    const { status, out } = await run(urls, sha256Of(good));
    expect(status).toBe(1);
    expect(lineOf(out, "L2")).toMatch(/^L2 FAIL/);
  }, 60_000);
});
