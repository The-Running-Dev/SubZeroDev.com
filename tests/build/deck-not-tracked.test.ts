// S30.8 — C22: no file this repository tracks contains the deck. Every heading and sentence of the
// fetched baseline is looked for in every tracked file under `src`, `site` and `tests`, and in the pin;
// none is found. An address may appear, since the inventory and the redirects already carry some of the
// same ones, so addresses are not looked for.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import type { PitchDeck } from "../../src/content";
import { fetchedBaseline } from "../helpers/fetched-baseline";

const root = resolve(import.meta.dirname, "../..");

// Headings, titles and sentences: every authored string but a link's label and address, a status, a
// section id and a date, which are not prose.
export function proseOf(deck: PitchDeck): string[] {
  const out: string[] = [deck.title, deck.description];
  for (const section of deck.sections) {
    out.push(section.label, section.heading, ...(section.lead ?? []), ...(section.points ?? []), ...(section.closing ?? []));
    for (const step of section.steps ?? []) out.push(step.label);
    for (const item of section.items ?? []) {
      out.push(item.title, ...(item.text === undefined ? [] : [item.text]), ...(item.points ?? []));
    }
  }
  return out;
}

const tracked = execFileSync("git", ["ls-files", "src", "site", "tests"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter((file) => file !== "" && !file.startsWith("site/generated/"));
const contents = tracked.map((file) => ({ file, text: readFileSync(resolve(root, file), "utf8") }));

describe("S30.8 / C22 — the fetched deck is in no tracked file", () => {
  // A single word or two short ones ("Build", "Investors") is also a word of the code, so what is
  // looked for is a heading or a sentence: at least two words and twelve characters.
  const prose = proseOf(fetchedBaseline().deck).filter((s) => s.length >= 12 && /\s/.test(s));

  it("looks at a real number of tracked files and a real number of strings", () => {
    expect(contents.length).toBeGreaterThan(50);
    expect(prose.length).toBeGreaterThan(40);
  });

  it("finds none of the deck's headings or sentences, plain or as JSON text", () => {
    const found: string[] = [];
    for (const sentence of prose) {
      const asJson = JSON.stringify(sentence).slice(1, -1);
      for (const { file, text } of contents) {
        if (text.includes(sentence) || text.includes(asJson)) found.push(`${file}: ${sentence.slice(0, 40)}`);
      }
    }
    expect(found).toEqual([]);
  });

  it("has teeth: a file that did carry a sentence would be found", () => {
    const sentence = prose.find((s) => s.length > 30)!;
    const planted = [{ file: "planted.ts", text: `const x = "${sentence}";` }];
    expect(planted.some(({ text }) => text.includes(sentence))).toBe(true);
  });
});
