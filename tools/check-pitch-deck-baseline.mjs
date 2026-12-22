// Runs before `npm run build` and says what to do when the baseline will not do. A convenience only: the
// package's loader fails before any validator runs when the file is missing or is not JSON, with a message
// that does not say how to repair it, and a build started without this still fails in Adapter (A8). Makes
// no network request and reads only the pin and the baseline.

import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";

import { baselinePath, loadContent, pinPath, readPin } from "./lib/pitch-deck.mjs";

// Options exist only so a test can point it elsewhere.
const { values } = parseArgs({
  options: { pin: { type: "string", default: pinPath }, baseline: { type: "string", default: baselinePath } },
});

const fail = (message) => {
  console.error(`The pitch deck baseline is not usable: ${message} Run \`npm run fetch-pitch-deck\`.`);
  process.exit(1);
};

try {
  const content = await loadContent();
  const pin = await readPin(values.pin);
  let raw;
  try {
    raw = JSON.parse(await readFile(values.baseline, "utf8"));
  } catch (error) {
    fail(`${values.baseline} is missing or is not JSON (${error instanceof Error ? error.message : error}).`);
  }
  const result = content.pitchDeckBaselineValidator(pin)(raw);
  if (!result.ok) fail(result.message);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}
