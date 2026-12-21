// `npm run check-live-deck` — proves what `Data` serves (contract § The pitch deck, `L1` to `L9`).
//
// This site's own tests answer the request themselves, so they say nothing about the real address; this
// is what does. It takes the pin, or a commit and digest given to it, changes nothing, and prints the
// observed value for every check in one block that can be pasted into a pull request. It passes only if
// every check holds. `L2` and `L6` can fail for a few minutes after a deployment while copies are
// replaced, so it can be told how long to keep trying (`--wait-seconds`); it reports how long it took,
// and running out of time is a failure. It never runs in a pull request's checks. A session that cannot
// reach the address must report it as not run, not as passed.
//
// Options other than --commit, --sha256 and --wait-seconds exist so a test can point it at stand-ins:
// --deck-url, --origin, --raw-base, --pages-api and --interval-seconds.

import { createHash } from "node:crypto";
import { parseArgs } from "node:util";

import {
  convertDeck,
  defaultRawBase,
  describeFaults,
  fetchDeckYaml,
  loadContent,
  readPin,
} from "./lib/pitch-deck.mjs";

const { values } = parseArgs({
  options: {
    commit: { type: "string" },
    sha256: { type: "string" },
    "wait-seconds": { type: "string", default: "0" },
    "interval-seconds": { type: "string", default: "20" },
    "deck-url": { type: "string" },
    origin: { type: "string", default: "https://subzerodev.com/" },
    "raw-base": { type: "string", default: defaultRawBase },
    "pages-api": { type: "string", default: "https://api.github.com/repos/The-Running-Dev/Data" },
  },
});

const content = await loadContent();
const { pitchDeckUrl } = await import("tsx/esm/api").then((api) => api.tsImport("../src/content/links.ts", import.meta.url));
const pin = values.commit !== undefined && values.sha256 !== undefined ? { commit: values.commit, sha256: values.sha256 } : await readPin();
const deckUrl = values["deck-url"] ?? pitchDeckUrl;
const deckFile = "config/pitch-deck/pitchDeck.yml";
const sha256 = (bytes) => createHash("sha256").update(bytes).digest("hex");
const sameBytes = (a, b) => a.byteLength === b.byteLength && a.every((v, i) => v === b[i]);

async function githubJson(path) {
  const headers = { accept: "application/vnd.github+json", "user-agent": "check-live-deck" };
  if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const response = await fetch(`${values["pages-api"]}${path}`, { headers, signal: AbortSignal.timeout(30_000) });
  if (response.status !== 200) throw new Error(`${path} answered ${response.status}`);
  return response.json();
}

// One pass over every check. Each returns { ok, observed }; none throws.
async function attempt() {
  const checks = {};
  const record = (id, ok, observed) => {
    checks[id] = { ok, observed };
  };
  const guard = async (id, body) => {
    try {
      const [ok, observed] = await body();
      record(id, ok, observed);
    } catch (error) {
      record(id, false, `error: ${error instanceof Error ? error.message : String(error)}`);
    }
  };

  let built = null;
  await guard("L1", async () => {
    built = await convertDeck(await fetchDeckYaml(pin.commit, values["raw-base"]));
    const digest = sha256(built);
    return [digest === pin.sha256, `commit ${pin.commit} builds ${digest}; the approved digest is ${pin.sha256}`];
  });

  let deployment = "not read";
  await guard("L2", async () => {
    const deployments = await githubJson("/deployments?environment=github-pages&per_page=20");
    for (const d of deployments) {
      const statuses = await githubJson(`/deployments/${d.id}/statuses?per_page=1`);
      if (statuses[0]?.state !== "success") continue;
      deployment = `deployment ${d.id} of ${d.sha} (${statuses[0].created_at})`;
      if (d.sha === pin.commit) return [true, `${deployment}: the pinned commit`];
      const comparison = await githubJson(`/compare/${pin.commit}...${d.sha}`);
      const unchanged = comparison.status === "ahead" && !comparison.files.some((f) => f.filename === deckFile);
      return [unchanged, `${deployment}: ${comparison.status} of the pinned commit, deck file ${unchanged ? "unchanged" : "changed or not a descendant"}`];
    }
    return [false, "no successful Pages deployment found"];
  });

  let served = null;
  let headers = {};
  await guard("L3", async () => {
    const response = await fetch(deckUrl, { redirect: "manual", signal: AbortSignal.timeout(30_000) });
    headers = Object.fromEntries(response.headers);
    served = new Uint8Array(await response.arrayBuffer());
    return [response.status === 200, `status ${response.status}${headers.location ? `, location ${headers.location}` : ""}, ${served.byteLength} bytes`];
  });

  await guard("L4", async () => {
    const { chromium } = await import("playwright");
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage();
      await page.goto(values.origin, { waitUntil: "load" });
      const seen = await page.evaluate(async (url) => {
        try {
          const response = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", redirect: "error", cache: "no-cache" });
          const bytes = new Uint8Array(await response.arrayBuffer());
          const digest = [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))].map((b) => b.toString(16).padStart(2, "0")).join("");
          return { status: response.status, length: bytes.byteLength, digest };
        } catch (error) {
          return { error: String(error) };
        }
      }, deckUrl);
      if ("error" in seen) return [false, `the page at ${new URL(values.origin).origin} could not read it: ${seen.error}`];
      return [seen.status === 200, `the page at ${new URL(values.origin).origin} read status ${seen.status}, ${seen.length} bytes, sha256 ${seen.digest}`];
    } finally {
      await browser.close();
    }
  });

  await guard("L5", async () => {
    if (served === null) return [false, "nothing was served"];
    const read = content.readPitchDeck(served);
    return [read.ok, read.ok ? "readPitchDeck accepts the served bytes" : `readPitchDeck refuses: ${describeFaults(read.errors)}`];
  });

  await guard("L6", async () => {
    if (served === null) return [false, "nothing was served"];
    const digest = sha256(served);
    return [digest === pin.sha256, `served sha256 ${digest}; the approved digest is ${pin.sha256}`];
  });

  await guard("L7", async () => {
    if (served === null || built === null) return [false, "the served bytes or the commit's build is missing"];
    return [sameBytes(served, built), `served ${served.byteLength} bytes, the commit's JSON ${built.byteLength} bytes${sameBytes(served, built) ? ", identical" : ", different"}`];
  });

  // L8 is recorded, not judged.
  const header = (name) => headers[name] ?? "(absent)";
  record(
    "L8",
    true,
    `cache-control ${header("cache-control")}; age ${header("age")}; etag ${header("etag")}; last-modified ${header("last-modified")}; access-control-allow-origin ${header("access-control-allow-origin")}; x-cache ${header("x-cache")}`,
  );
  return { checks, deployment };
}

const waitMs = Number(values["wait-seconds"]) * 1000;
const intervalMs = Math.max(0, Number(values["interval-seconds"]) * 1000);
const started = Date.now();
let last = await attempt();
const passed = (r) => Object.values(r.checks).every((c) => c.ok);
let attempts = 1;
while (!passed(last) && Date.now() - started < waitMs) {
  await new Promise((resolve) => setTimeout(resolve, intervalMs));
  last = await attempt();
  attempts++;
}
const ok = passed(last);

const names = {
  L1: "the commit is the approved one",
  L2: "Data's latest successful Pages deployment is of that commit, or a later one with the deck unchanged",
  L3: "a plain request answers 200 itself, with no redirect",
  L4: "a browser on the site's published origin can read it with the exact settings",
  L5: "the served bytes pass readPitchDeck",
  L6: "the SHA-256 of the served bytes is the approved digest",
  L7: "the served bytes equal the commit's JSON, byte for byte",
  L8: "caching headers and age (recorded, not judged)",
};
const lines = [
  `check-live-deck, ${new Date().toISOString()}`,
  `commit ${pin.commit}`,
  `digest ${pin.sha256}`,
  `address ${deckUrl}`,
  `origin ${values.origin}`,
  `deployment ${last.deployment}`,
  ...Object.entries(last.checks).map(([id, c]) => `${id} ${c.ok ? "pass" : "FAIL"} ${names[id]}: ${c.observed}`),
  `L9 ${ok ? "pass" : "FAIL"} ${attempts} attempt${attempts === 1 ? "" : "s"}, ${Math.round((Date.now() - started) / 1000)} s${!ok && waitMs > 0 ? ", ran out of the time it was given" : ""}`,
  `result ${ok ? "PASSED" : "FAILED"}`,
];
console.log(lines.join("\n"));
process.exit(ok ? 0 : 1);
