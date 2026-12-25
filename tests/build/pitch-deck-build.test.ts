// S30.2 — the build uses a deck baseline only if it is the pinned one (A8), run as real builds: the
// build command in a copy of the repository, with the copy's baseline replaced by a variant of the
// fetched one. Each failure emits no document. `npm run build` additionally runs
// `tools/check-pitch-deck-baseline.mjs` first, which names `npm run fetch-pitch-deck`; the build's own
// refusal does too, and both are shown.
//
// Needs the fetched baseline, so it runs in the build job after `npm run fetch-pitch-deck`.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { isolatedBuild } from "../helpers/isolated-build";
import type { IsolatedBuild } from "../helpers/isolated-build";

const repoRoot = resolve(import.meta.dirname, "../..");
const fetchedPath = resolve(repoRoot, "site/generated/pitch-deck.baseline.json");
const pin = JSON.parse(readFileSync(resolve(repoRoot, "site/pitch-deck.pin.json"), "utf8")) as { commit: string; sha256: string };
const real = JSON.parse(readFileSync(fetchedPath, "utf8")) as { commit: string; sha256: string; json: string };
const baselineInCopy = "site/generated/pitch-deck.baseline.json";

let directory: string;
let copy: IsolatedBuild;
beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "szd-deck-build-"));
  copy = isolatedBuild();
});
afterEach(() => {
  rmSync(directory, { recursive: true, force: true });
  copy.dispose();
});

/** Build the copy over `baselinePath`'s bytes, or over no baseline where there is no such file. */
function build(baselinePath: string, extra: { preload?: string; env?: Record<string, string> } = {}) {
  if (existsSync(baselinePath)) copy.write(baselineInCopy, readFileSync(baselinePath, "utf8"));
  else copy.remove(baselineInCopy);
  return { result: copy.run(extra), outDir: join(copy.root, "site/dist") };
}

function variant(name: string, content: unknown): string {
  const path = join(directory, name);
  writeFileSync(path, typeof content === "string" ? content : JSON.stringify(content));
  return path;
}

const refusal = (r: ReturnType<typeof build>): string => {
  expect(r.result.status, r.result.stderr).not.toBe(0);
  expect(r.result.documents).toEqual([]);
  return r.result.stderr;
};

describe("S30.2 — a real build against variants of the baseline", () => {
  it("1. a matching pin and baseline succeed, and emit the investors page", () => {
    const r = build(fetchedPath);
    expect(r.result.status, r.result.stderr).toBe(0);
    expect(r.result.documents).toContain("investors/index.html");
  });

  it("2. no baseline fails and emits nothing, and the pre-build check names the command", () => {
    const absent = join(directory, "absent.json");
    refusal(build(absent));
    const check = spawnSync(process.execPath, [resolve(repoRoot, "tools/check-pitch-deck-baseline.mjs"), "--baseline", absent], {
      cwd: repoRoot,
      encoding: "utf8",
    });
    expect(check.status).not.toBe(0);
    expect(check.stderr).toContain("npm run fetch-pitch-deck");
    // The same check passes for the real baseline and for nothing else.
    const present = spawnSync(process.execPath, [resolve(repoRoot, "tools/check-pitch-deck-baseline.mjs")], { cwd: repoRoot, encoding: "utf8" });
    expect(present.status, present.stderr).toBe(0);
    const stale = spawnSync(
      process.execPath,
      [resolve(repoRoot, "tools/check-pitch-deck-baseline.mjs"), "--baseline", variant("stale2.json", { ...real, commit: "e".repeat(40) })],
      { cwd: repoRoot, encoding: "utf8" },
    );
    expect(stale.status).not.toBe(0);
    expect(stale.stderr).toContain("npm run fetch-pitch-deck");
  });

  it("3. the pin moved and an older baseline still there: fails, naming both commits and the command", () => {
    const older = "e".repeat(40);
    const stderr = refusal(build(variant("older.json", { ...real, commit: older })));
    expect(stderr).toContain(older);
    expect(stderr).toContain(pin.commit);
    expect(stderr).toContain("npm run fetch-pitch-deck");
  });

  it("4. the pinned commit with a different digest, in the baseline, fails", () => {
    const stderr = refusal(build(variant("digest.json", { ...real, sha256: "f".repeat(64) })));
    expect(stderr).toContain("npm run fetch-pitch-deck");
  });

  it("5. a baseline edited by hand, one parsed and written out again, one cut short, and one with an extra key each fail", () => {
    const edited = real.json.replace(/"title": "/, '"title": "x');
    expect(edited).not.toBe(real.json);
    const rewritten = JSON.stringify(JSON.parse(real.json));
    expect(rewritten).not.toBe(real.json);
    const cases: ReadonlyArray<[string, unknown]> = [
      ["edited", { ...real, json: edited }],
      ["rewritten", { ...real, json: rewritten }],
      ["short", { ...real, json: real.json.slice(0, -40) }],
      ["extra", { ...real, extra: "x" }],
      ["not JSON", "{ not json"],
    ];
    for (const [name, content] of cases) {
      const stderr = refusal(build(variant(`${name}.json`, content)));
      expect(stderr.length, name).toBeGreaterThan(0);
    }
  });

  it("6. the pin moved, then a fetch that fails, then a build: fails", () => {
    const older = variant("older6.json", { ...real, commit: "e".repeat(40) });
    const failed = spawnSync(
      process.execPath,
      [resolve(repoRoot, "tools/fetch-pitch-deck.mjs"), "--out", older, "--raw-base", "http://127.0.0.1:9"],
      { cwd: repoRoot, encoding: "utf8" },
    );
    expect(failed.status).not.toBe(0);
    // The failed fetch left the older baseline exactly as it was, and the build refuses it.
    expect(JSON.parse(readFileSync(older, "utf8")).commit).toBe("e".repeat(40));
    refusal(build(older));
  });

  it("7. a successful fetch, then a build with the network refused: succeeds, and a second build gives the same bytes", () => {
    const log = join(directory, "network.log");
    const options = { preload: resolve(repoRoot, "tests/build/deny-network.cjs"), env: { DENY_NETWORK_LOG: log } };
    const first = build(fetchedPath, options);
    expect(first.result.status, first.result.stderr).toBe(0);
    const hashes = (outDir: string) =>
      ["index.html", "investors/index.html"].map((doc) => createHash("sha256").update(readFileSync(join(outDir, doc))).digest("hex"));
    // The second build replaces the first one's output, so its bytes are read before it runs.
    const firstBytes = hashes(first.outDir);
    const second = build(fetchedPath, options);
    expect(second.result.status, second.result.stderr).toBe(0);
    expect(existsSync(log) ? readFileSync(log, "utf8") : "").toBe("");
    expect(hashes(second.outDir)).toEqual(firstBytes);
  });

  it("the denial has teeth: a build that reaches for a remote host would have been recorded", () => {
    const log = join(directory, "network2.log");
    const probe = spawnSync(
      process.execPath,
      ["--require", resolve(repoRoot, "tests/build/deny-network.cjs"), "-e", "fetch('https://example.org/').catch(() => {})"],
      { encoding: "utf8", env: { ...process.env, DENY_NETWORK_LOG: log } },
    );
    expect(probe.status).toBe(0);
    expect(readFileSync(log, "utf8")).toContain("example.org");
  });
});
