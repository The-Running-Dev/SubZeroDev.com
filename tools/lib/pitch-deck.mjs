// Shared by `fetch-pitch-deck.mjs`, `check-pitch-deck-baseline.mjs` and `check-live-deck.mjs`.
//
// The deck's validator and the pin's parser are TypeScript in `src/content`, and are loaded the way the
// package's own build loads the adapter: through `tsx`'s API, so there is one copy of each rule and no
// second implementation here. Nothing in this file holds any of the deck's words.

import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { tsImport } from "tsx/esm/api";

export const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
export const pinPath = resolve(repoRoot, "site/pitch-deck.pin.json");
export const baselinePath = resolve(repoRoot, "site/generated/pitch-deck.baseline.json");

// The host, the repository and the path are constants here and are not in the pin, so a change to the
// pin can only choose among commits of `Data`. A caller may point the tool at a stand-in for a test;
// the pull-request checks and the release never pass this.
export const defaultRawBase = "https://raw.githubusercontent.com/The-Running-Dev/Data";
export const deckSourcePath = "config/pitch-deck/pitchDeck.yml";

export async function loadContent() {
  const [deck, baseline] = await Promise.all([
    tsImport("../../src/content/pitch-deck.ts", import.meta.url),
    tsImport("../../src/content/pitch-deck-baseline.ts", import.meta.url),
  ]);
  return { ...deck, ...baseline };
}

export async function readPin(path = pinPath) {
  const content = await loadContent();
  let raw;
  try {
    raw = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    throw new Error(`The pin ${path} is not readable JSON: ${error instanceof Error ? error.message : error}`);
  }
  const pin = content.parsePitchDeckPin(raw);
  if (pin === null) throw new Error(`The pin ${path} is malformed: it must hold exactly a commit and a sha256.`);
  return pin;
}

// The YAML at one commit, converted by the pinned `subzerodev-data-json` exactly as `Data`'s own build
// converts it, and returned as the JSON text's bytes. The converter reports a parse failure only on the
// console and by a count, so both are checked here.
export async function convertDeck(yamlBytes) {
  const { convertYamlToJson } = await import("subzerodev-data-json/node");
  const scratch = await mkdtemp(join(tmpdir(), "szd-deck-"));
  try {
    const from = join(scratch, "in");
    const to = join(scratch, "out");
    await mkdir(from, { recursive: true });
    await writeFile(join(from, "pitchDeck.yml"), yamlBytes);
    const converted = await convertYamlToJson(from, to);
    if (converted !== 1) throw new Error("The converter did not produce the deck's JSON: the YAML does not parse.");
    return new Uint8Array(await readFile(join(to, "pitchDeck.json")));
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

export async function fetchDeckYaml(commit, rawBase = defaultRawBase) {
  const url = `${rawBase}/${commit}/${deckSourcePath}`;
  let response;
  try {
    response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(30_000) });
  } catch (error) {
    throw new Error(`Could not fetch ${url}: ${error instanceof Error ? error.message : error}`);
  }
  if (response.status !== 200) throw new Error(`Fetching ${url} answered ${response.status}, not 200.`);
  return new Uint8Array(await response.arrayBuffer());
}

export function describeFaults(errors) {
  return errors.map((e) => `${e.path || "(document)"} ${e.message}`).join("; ");
}
