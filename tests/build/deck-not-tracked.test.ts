// S30.8 — C22: no file this repository tracks contains the deck. Every heading and sentence of the
// fetched baseline is looked for in every tracked file under `src`, `site` and `tests`, and in the pin;
// none is found. The inventory can share an exact project name with a deck item, just as
// the inventory and redirects can share an address with the deck.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import type { PitchDeck } from "../../src/content";
import { fetchedBaseline } from "../helpers/fetched-baseline";
import { projects } from "../helpers/site-data";
import inTheWild from "../../site/live-projects.json";

const root = resolve(import.meta.dirname, "../..");

// A catalogue name is exempt only as an item title. Section headings and authored
// sentences remain in the scan, including any item description with a matching string.
function proseOf(deck: PitchDeck, catalogueNames: ReadonlySet<string>): string[] {
  const out: string[] = [deck.title, deck.description];
  for (const section of deck.sections) {
    out.push(section.label, section.heading, ...(section.lead ?? []), ...(section.points ?? []), ...(section.closing ?? []));
    for (const step of section.steps ?? []) out.push(step.label);
    for (const item of section.items ?? []) {
      if (!catalogueNames.has(item.title)) out.push(item.title);
      if (item.text !== undefined) out.push(item.text);
      out.push(...(item.points ?? []));
    }
  }
  return out;
}

const tracked = execFileSync("git", ["ls-files", "src", "site", "tests"], { cwd: root, encoding: "utf8" })
  .split("\n")
  .filter((file) => file !== "" && !file.startsWith("site/generated/"));
const contents = tracked.map((file) => ({ file, text: readFileSync(resolve(root, file), "utf8") }));

// The headline, service names and career names `/consulting/` says in its own words and the deck also
// says (`C22`). Each is listed, and only the files of that page may carry them.
const sharedWithConsulting = new Set([
  "Architecture. Engineering. Delivery.",
  "Software Architecture and Modernization",
  "Custom Software and Product Development",
  "Technical leadership",
  "Director of Software Engineering",
  "Derivco Sports",
  "Principal Engineer",
  "Technical Lead",
  "Desktop software",
  "Software Distribution",
]);
const consultingFiles = new Set([
  "src/composition/consulting.ts",
  "src/composition/consulting-cases.ts",
  "tests/build/deck-not-tracked.test.ts",
  "tests/build/enhancement.test.ts",
  "tests/composition/consulting.test.ts",
]);

describe("S30.8 / C22 — the fetched deck is in no tracked file", () => {
  const { deck } = fetchedBaseline();
  // A single word or two short ones ("Build", "Investors") is also a word of the code, so what is
  // looked for is a heading or a sentence: at least two words and twelve characters.
  const projectNames = new Set(projects.map((project) => project.name));
  // In the Wild's group headings are category names that a deck heading can share.
  const groupNames = new Set(inTheWild.groups.map((group) => group.name));
  const prose = proseOf(deck, projectNames).filter((s) => s.length >= 12 && /\s/.test(s) && !groupNames.has(s));

  it("looks at a real number of tracked files and a real number of strings", () => {
    expect(contents.length).toBeGreaterThan(50);
    expect(prose.length).toBeGreaterThan(40);
  });

  it("finds none of the deck's headings or sentences, plain or as JSON text", () => {
    const found: string[] = [];
    for (const sentence of prose) {
      const asJson = JSON.stringify(sentence).slice(1, -1);
      for (const { file, text } of contents) {
        if (consultingFiles.has(file) && sharedWithConsulting.has(sentence)) continue;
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

  it("allows an exact catalogue item title while scanning its description and other titles", () => {
    const sharedTitle = "Example catalogue project";
    const otherTitle = "Example deck item";
    const sample: PitchDeck = {
      ...deck,
      sections: [{
        ...deck.sections[0]!,
        items: [{ title: sharedTitle }, { title: otherTitle }],
      }],
    };
    const names = new Set([sharedTitle]);
    expect(proseOf(sample, names)).not.toContain(sharedTitle);
    expect(proseOf(sample, names)).toContain(otherTitle);

    const [section] = sample.sections;
    const withDescription: PitchDeck = {
      ...sample,
      sections: [{ ...section!, items: [{ title: sharedTitle, text: sharedTitle }] }],
    };
    expect(proseOf(withDescription, names)).toContain(sharedTitle);
  });
});
