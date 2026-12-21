// Content — the deck's pin, and what the build makes of the baseline file once it has checked it
// (contract § The pitch deck, `A8`).
//
// The pin is a `Data` commit and the SHA-256 of the JSON that commit builds, and nothing else. The
// baseline file is one JSON object of three strings: `commit`, `sha256` and `json`, the last being the
// converted document's exact text, so the build can hash the original bytes again. This module judges
// that file against the pin and never touches the network or the disk.

import { createHash } from "node:crypto";

import type { Validator } from "subzerodev-data-json";

import { parseCommitId } from "./commit";
import { pitchDeckMaxBytes, readPitchDeck } from "./pitch-deck";
import type { DeckLink, PitchDeck } from "./pitch-deck";
import type { AbsoluteUrl, CommitId } from "./types";

export type PitchDeckPin = {
  readonly commit: CommitId;
  readonly sha256: string; // 64 lowercase hex digits, of the published JSON's bytes
};

export type PitchDeckBaseline = PitchDeckPin & { readonly deck: PitchDeck };

const sha256Pattern = /^[0-9a-f]{64}$/;

export const fetchCommand = "npm run fetch-pitch-deck";

function isPlainRecord(raw: unknown): raw is Record<string, unknown> {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return false;
  const proto = Object.getPrototypeOf(raw);
  return proto === Object.prototype || proto === null;
}

// The pin's one parser. `null` on any other or extra key, a malformed commit or a malformed digest.
export function parsePitchDeckPin(raw: unknown): PitchDeckPin | null {
  if (!isPlainRecord(raw)) return null;
  const keys = Object.keys(raw).sort();
  if (keys.length !== 2 || keys[0] !== "commit" || keys[1] !== "sha256") return null;
  const { commit: rawCommit, sha256 } = raw;
  if (typeof rawCommit !== "string" || typeof sha256 !== "string") return null;
  const commit = parseCommitId(rawCommit);
  if (commit === null || !sha256Pattern.test(sha256)) return null;
  return { commit, sha256 };
}

export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}

// Each refusal says which condition failed and names the command that repairs it.
export function pitchDeckBaselineValidator(pin: PitchDeckPin): Validator<PitchDeckBaseline> {
  return (raw) => {
    const refuse = (what: string) => ({
      ok: false as const,
      message: `The pitch deck baseline ${what}. Run \`${fetchCommand}\`.`,
    });
    if (!isPlainRecord(raw)) return refuse("is not a JSON object");
    const keys = Object.keys(raw).sort();
    if (keys.length !== 3 || keys[0] !== "commit" || keys[1] !== "json" || keys[2] !== "sha256") {
      return refuse("does not have exactly the three strings commit, sha256 and json");
    }
    const { commit, json, sha256 } = raw;
    if (typeof commit !== "string" || typeof json !== "string" || typeof sha256 !== "string") {
      return refuse("does not have exactly the three strings commit, sha256 and json");
    }
    if (commit !== pin.commit) {
      return refuse(`is for Data commit ${commit}, and the pin is ${pin.commit}`);
    }
    if (sha256 !== pin.sha256) {
      return refuse(`names digest ${sha256}, and the pin is ${pin.sha256}`);
    }
    const bytes = new TextEncoder().encode(json);
    if (bytes.byteLength > pitchDeckMaxBytes) {
      return refuse(`holds a document of ${bytes.byteLength} bytes, over the limit of ${pitchDeckMaxBytes}`);
    }
    const actual = sha256Hex(bytes);
    if (actual !== pin.sha256) {
      return refuse(`holds JSON whose digest is ${actual}, and the pin is ${pin.sha256}`);
    }
    const read = readPitchDeck(bytes);
    if (!read.ok) {
      return refuse(`holds a deck the validator refuses: ${read.errors.map((e) => `${e.path || "(document)"} ${e.message}`).join("; ")}`);
    }
    return { ok: true, value: { commit: pin.commit, sha256: pin.sha256, deck: read.value } };
  };
}

// Every absolute address in the deck, in the document's order, once per occurrence. Fragment-only
// addresses name a section of the page itself and are not outbound.
export function deckAbsoluteAddresses(deck: PitchDeck): readonly AbsoluteUrl[] {
  const found: AbsoluteUrl[] = [];
  const take = (links: readonly DeckLink[] | undefined): void => {
    for (const link of links ?? []) if (!link.href.startsWith("#")) found.push(link.href as AbsoluteUrl);
  };
  for (const section of deck.sections) {
    for (const item of section.items ?? []) take(item.links);
    take(section.links);
  }
  return found;
}
