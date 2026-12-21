// `npm run fetch-pitch-deck` — writes the pitch deck baseline for the pinned `Data` commit.
//
// Reads `site/pitch-deck.pin.json`, fetches `config/pitch-deck/pitchDeck.yml` at that commit from
// `raw.githubusercontent.com`, converts it with the pinned `subzerodev-data-json`, compares the digest of
// the resulting bytes with the pin, runs `readPitchDeck` on those bytes and writes the baseline under the
// ignored `site/generated/`. It is the only step before the build that uses the network. The whole file is
// written beside its final place and renamed over the old one as the last act, so there is never a partly
// written baseline, and any failure exits non-zero and leaves an earlier baseline as it was (contract §
// The pitch deck). Contains none of the deck's words.
//
// Options exist only so a test can point it elsewhere: --pin, --out and --raw-base.

import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import {
  baselinePath,
  convertDeck,
  defaultRawBase,
  describeFaults,
  fetchDeckYaml,
  loadContent,
  pinPath,
  readPin,
} from "./lib/pitch-deck.mjs";

const { values } = parseArgs({
  options: {
    pin: { type: "string", default: pinPath },
    out: { type: "string", default: baselinePath },
    "raw-base": { type: "string", default: defaultRawBase },
  },
});

const temporary = `${values.out}.${process.pid}.partial`;
const fail = async (message) => {
  console.error(`fetch-pitch-deck: ${message}`);
  await rm(temporary, { force: true });
  process.exit(1);
};
// Stopping the tool partway leaves the earlier baseline, and no partial file of its own.
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => fail(`stopped by ${signal}.`));

try {
  const content = await loadContent();
  const pin = await readPin(values.pin);
  const yaml = await fetchDeckYaml(pin.commit, values["raw-base"]);
  const bytes = await convertDeck(yaml);

  const digest = content.sha256Hex(bytes);
  if (digest !== pin.sha256) {
    await fail(`the deck at commit ${pin.commit} converts to digest ${digest}, and the pin is ${pin.sha256}.`);
  }
  const read = content.readPitchDeck(bytes);
  if (!read.ok) await fail(`the deck at commit ${pin.commit} is refused by the validator: ${describeFaults(read.errors)}.`);

  const json = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  await mkdir(dirname(values.out), { recursive: true });
  await writeFile(temporary, `${JSON.stringify({ commit: pin.commit, sha256: pin.sha256, json })}\n`, "utf8");
  await rename(temporary, values.out);
  console.log(`fetch-pitch-deck: wrote the baseline for Data commit ${pin.commit} (${bytes.byteLength} bytes, sha256 ${digest}).`);
} catch (error) {
  await fail(error instanceof Error ? error.message : String(error));
}
