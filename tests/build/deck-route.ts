// Answers the browser's one request for the live deck itself, so the build suite stays off the network
// (V17). Not a statement about what `Data` serves: only `npm run check-live-deck` shows that (V19).

import { readFileSync } from "node:fs";

import type { BrowserContext, Route } from "playwright";

import { pitchDeckUrl } from "../../src/content";
import { baselineFile } from "../helpers/fetched-baseline";

export const baselineJson = (): string => (JSON.parse(readFileSync(baselineFile, "utf8")) as { json: string }).json;

export const corsHeaders = { "access-control-allow-origin": "*", "content-type": "application/json" };

export function fulfillJson(body: string | Buffer, extra: Record<string, string> = {}): (route: Route) => Promise<void> {
  return (route) => route.fulfill({ status: 200, headers: { ...corsHeaders, ...extra }, body });
}

// Serves the baseline's own document, which makes a live read equal to the baseline.
export async function serveBaseline(context: BrowserContext): Promise<void> {
  await context.route(pitchDeckUrl, fulfillJson(baselineJson()));
}
