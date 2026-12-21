// The baseline `npm run fetch-pitch-deck` wrote, read through the validator the build uses. Only the
// build job and the networked jobs have one; the default suite never imports this file.

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { parsePitchDeckPin, pitchDeckBaselineValidator } from "../../src/content";
import type { PitchDeckBaseline } from "../../src/content";

const root = resolve(import.meta.dirname, "../..");
export const pinFile = resolve(root, "site/pitch-deck.pin.json");
export const baselineFile = resolve(root, "site/generated/pitch-deck.baseline.json");

export function fetchedBaseline(): PitchDeckBaseline {
  const pin = parsePitchDeckPin(JSON.parse(readFileSync(pinFile, "utf8")));
  if (pin === null) throw new Error("site/pitch-deck.pin.json is malformed.");
  const result = pitchDeckBaselineValidator(pin)(JSON.parse(readFileSync(baselineFile, "utf8")));
  if (!result.ok) throw new Error(result.message);
  return result.value;
}
