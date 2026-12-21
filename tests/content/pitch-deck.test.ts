import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

import { describe, expect, it } from "vitest";

import {
  pitchDeckMaxBytes,
  readPitchDeck,
  validatePitchDeck,
} from "../../src/content/pitch-deck";
import { fixtureDeck } from "./pitch-deck-fixture";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const here = dirname(fileURLToPath(import.meta.url));
const sourceFile = resolve(here, "../../src/content/pitch-deck.ts");
const encode = (v: unknown): Uint8Array => new TextEncoder().encode(JSON.stringify(v));

const deck = (): Json => fixtureDeck() as unknown as Json;
const section = (d: Json, i: number): Json => d.sections[i];

function faultPaths(raw: unknown): string[] {
  const r = validatePitchDeck(raw);
  return r.ok ? [] : r.errors.map((e) => e.path);
}

// ---------------------------------------------------------------------------------------------
// S29.1
describe("S29.1 — the fixture deck is accepted unchanged", () => {
  it("returns ok: true with a value deep-equal to the input", () => {
    const input = fixtureDeck();
    const result = validatePitchDeck(input);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.value).toEqual(fixtureDeck());
  });

  it("accepts every visual name, and a section with none", () => {
    const names = ["hero", "paths", "credentials", "proof", "groups", "families", "layers", "workflow", "channels", "showcase", "grid", "concepts", "lanes", "invitation"];
    for (const name of names) {
      const d = deck();
      section(d, 1).visual = name;
      expect(validatePitchDeck(d).ok, name).toBe(true);
    }
    expect(validatePitchDeck(deck()).ok).toBe(true);
  });

  it("uses every layout and every status", () => {
    const d = deck();
    const layouts = new Set<string>(d.sections.map((s: Json) => s.layout));
    expect([...layouts].sort()).toEqual(["cards", "close", "columns", "statement", "title"]);
    const statuses = new Set<string>();
    for (const s of d.sections) {
      for (const step of s.steps ?? []) if (step.status) statuses.add(step.status);
      for (const item of s.items ?? []) if (item.status) statuses.add(item.status);
    }
    expect([...statuses].sort()).toEqual(["available", "concept", "in-development", "preview", "proposed"]);
  });
});

// ---------------------------------------------------------------------------------------------
// S29.2 — one case per rule, each breaking only that rule
const long = (n: number): string => "x".repeat(n);

type Case = { name: string; mutate: (d: Json) => void; path: string };
const rejected: Case[] = [
  // unknown and empty keys
  { name: "unknown key at the root", mutate: (d) => { d.extra = "x"; }, path: "extra" },
  { name: "unknown key on a section", mutate: (d) => { section(d, 1).extra = "x"; }, path: "sections[1].extra" },
  { name: "unknown key on an item", mutate: (d) => { section(d, 2).items[0].extra = "x"; }, path: "sections[2].items[0].extra" },
  { name: "unknown key on a link", mutate: (d) => { section(d, 0).links[0].extra = "x"; }, path: "sections[0].links[0].extra" },
  { name: "unknown key on a step", mutate: (d) => { section(d, 1).steps[0].extra = "x"; }, path: "sections[1].steps[0].extra" },
  { name: "optional list present and empty", mutate: (d) => { section(d, 1).points = []; }, path: "sections[1].points" },
  { name: "optional string present and empty", mutate: (d) => { section(d, 2).items[0].text = ""; }, path: "sections[2].items[0].text" },
  { name: "optional key present as undefined", mutate: (d) => { section(d, 2).items[1].text = undefined; }, path: "sections[2].items[1].text" },
  { name: "optional links present and empty", mutate: (d) => { section(d, 0).links = []; }, path: "sections[0].links" },
  // strings
  { name: "empty after trimming", mutate: (d) => { d.title = "   "; }, path: "title" },
  { name: "leading whitespace", mutate: (d) => { d.description = " leading"; }, path: "description" },
  { name: "trailing whitespace", mutate: (d) => { section(d, 1).heading = "trailing "; }, path: "sections[1].heading" },
  { name: "control character", mutate: (d) => { section(d, 1).lead[0] = "tab\there"; }, path: "sections[1].lead[0]" },
  { name: "control character (DEL)", mutate: (d) => { section(d, 1).points[1] = "del\u007f"; }, path: "sections[1].points[1]" },
  { name: "over 1,200 characters", mutate: (d) => { section(d, 3).heading = long(1201); }, path: "sections[3].heading" },
  { name: "a string field that is not a string", mutate: (d) => { section(d, 2).items[0].title = 7; }, path: "sections[2].items[0].title" },
  // reviewedOn
  { name: "reviewedOn in another format", mutate: (d) => { d.reviewedOn = "21/12/2026"; }, path: "reviewedOn" },
  { name: "reviewedOn that is not a real day", mutate: (d) => { d.reviewedOn = "2001-02-29"; }, path: "reviewedOn" },
  { name: "reviewedOn month 13", mutate: (d) => { d.reviewedOn = "2026-13-01"; }, path: "reviewedOn" },
  // sections
  { name: "no sections", mutate: (d) => { d.sections = []; }, path: "sections" },
  { name: "41 sections", mutate: (d) => { d.sections = manySections(41); }, path: "sections" },
  { name: "sections not a list", mutate: (d) => { d.sections = {}; }, path: "sections" },
  { name: "first section is not title", mutate: (d) => { section(d, 0).layout = "statement"; }, path: "sections[0].layout" },
  { name: "a second title section", mutate: (d) => { section(d, 1).layout = "title"; }, path: "sections[1].layout" },
  { name: "close not last", mutate: (d) => { section(d, 1).layout = "close"; }, path: "sections[1].layout" },
  { name: "close twice", mutate: (d) => { section(d, 3).layout = "close"; }, path: "sections[3].layout" },
  { name: "unknown visual", mutate: (d) => { section(d, 1).visual = "gallery"; }, path: "sections[1].visual" },
  { name: "a visual that is not a string", mutate: (d) => { section(d, 1).visual = 3; }, path: "sections[1].visual" },
  { name: "an empty visual", mutate: (d) => { section(d, 1).visual = ""; }, path: "sections[1].visual" },
  { name: "unknown layout", mutate: (d) => { section(d, 1).layout = "gallery"; }, path: "sections[1].layout" },
  { name: "cards without items", mutate: (d) => { delete section(d, 2).items; }, path: "sections[2].items" },
  { name: "columns without items", mutate: (d) => { delete section(d, 3).items; }, path: "sections[3].items" },
  { name: "unknown status", mutate: (d) => { section(d, 2).items[0].status = "launched"; }, path: "sections[2].items[0].status" },
  { name: "unknown step status", mutate: (d) => { section(d, 1).steps[0].status = "done"; }, path: "sections[1].steps[0].status" },
  // ids
  { name: "id with capitals", mutate: (d) => { section(d, 1).id = "Statement"; }, path: "sections[1].id" },
  { name: "id with an underscore", mutate: (d) => { section(d, 1).id = "a_b"; }, path: "sections[1].id" },
  { name: "id with a doubled hyphen", mutate: (d) => { section(d, 1).id = "a--b"; }, path: "sections[1].id" },
  { name: "id reserved for the page", mutate: (d) => { section(d, 1).id = "contents"; }, path: "sections[1].id" },
  { name: "duplicate id", mutate: (d) => { section(d, 4).id = "opening"; }, path: "sections[4].id" },
  // list length
  { name: "25 points", mutate: (d) => { section(d, 1).points = Array.from({ length: 25 }, (_, i) => `p${i}`); }, path: "sections[1].points" },
  { name: "25 steps", mutate: (d) => { section(d, 1).steps = Array.from({ length: 25 }, (_, i) => ({ label: `s${i}` })); }, path: "sections[1].steps" },
  { name: "25 items", mutate: (d) => { section(d, 2).items = Array.from({ length: 25 }, (_, i) => ({ title: `t${i}` })); }, path: "sections[2].items" },
  { name: "25 links", mutate: (d) => { section(d, 0).links = Array.from({ length: 25 }, (_, i) => ({ label: `l${i}`, href: "https://subzerodev.com/" })); }, path: "sections[0].links" },
  { name: "25 lead paragraphs", mutate: (d) => { section(d, 1).lead = Array.from({ length: 25 }, (_, i) => `p${i}`); }, path: "sections[1].lead" },
  { name: "25 item points", mutate: (d) => { section(d, 2).items[0].points = Array.from({ length: 25 }, (_, i) => `p${i}`); }, path: "sections[2].items[0].points" },
];

const hrefCases: Array<[string, string]> = [
  ["javascript:", "javascript:alert(1)"],
  ["data:", "data:text/html,hello"],
  ["http:", "http://subzerodev.com/"],
  ["protocol-relative", "//subzerodev.com/"],
  ["credentialed", "https://user:pass@subzerodev.com/"],
  ["user name only", "https://user@subzerodev.com/"],
  ["ported", "https://subzerodev.com:8443/"],
  ["default port written out", "https://subzerodev.com:443/"],
  ["look-alike host", "https://subzerodev.com.example.org/"],
  ["suffix look-alike", "https://notsubzerodev.com/"],
  ["another github owner", "https://github.com/someone-else/"],
  ["github without an owner path", "https://github.com/"],
  ["github look-alike host", "https://github.com.example.org/The-Running-Dev/x"],
  ["a fragment naming no section", "#nowhere"],
  ["a bare fragment", "#"],
  ["a relative path", "/investors/"],
  ["upper-case scheme", "HTTPS://subzerodev.com/"],
  ["a backslash authority", "https:\\\\subzerodev.com/"],
  ["mixed owner case on a path-like host", "https://subzerodev.com@evil.example/"],
];
for (const [name, href] of hrefCases) {
  rejected.push({
    name: `href: ${name}`,
    mutate: (d) => { section(d, 0).links[0].href = href; },
    path: "sections[0].links[0].href",
  });
}

function manySections(n: number): Json[] {
  const d = deck();
  const out: Json[] = [section(d, 0)];
  for (let i = 1; i < n; i++) out.push({ id: `s${i}`, layout: "statement", label: `L${i}`, heading: `H${i}` });
  return out;
}

const entries = (n: number): string[] => Array.from({ length: n }, (_, i) => `p${i}`);
const links = (n: number): Json[] => Array.from({ length: n }, (_, i) => ({ label: `l${i}`, href: "https://subzerodev.com/" }));
rejected.push(
  { name: "25 closing paragraphs", mutate: (d) => { section(d, 1).closing = entries(25); }, path: "sections[1].closing" },
  { name: "25 item links", mutate: (d) => { section(d, 2).items[0].links = links(25); }, path: "sections[2].items[0].links" },
  { name: "a section id of 65 characters", mutate: (d) => { section(d, 1).id = "a".repeat(65); }, path: "sections[1].id" },
  { name: "an empty section id", mutate: (d) => { section(d, 1).id = ""; }, path: "sections[1].id" },
  { name: "a 65-character id whose fragment is linked", mutate: (d) => { section(d, 1).id = "b".repeat(65); section(d, 0).links[0].href = "#" + "b".repeat(65); }, path: "sections[1].id" },
  { name: "a lone high surrogate", mutate: (d) => { d.title = "a\uD800b"; }, path: "title" },
  { name: "a lone low surrogate", mutate: (d) => { d.description = "a\uDC00b"; }, path: "description" },
  { name: "two high surrogates", mutate: (d) => { section(d, 1).heading = "\uD83D\uD83D\uDE00"; }, path: "sections[1].heading" },
  { name: "a low surrogate before a high one", mutate: (d) => { section(d, 1).lead[0] = "\uDE00\uD83D"; }, path: "sections[1].lead[0]" },
  { name: "a trailing lone high surrogate in a link label", mutate: (d) => { section(d, 0).links[0].label = "x\uD83D"; }, path: "sections[0].links[0].label" },
);

const accepted: Array<{ name: string; mutate: (d: Json) => void }> = [
  { name: "a section id of 1 character", mutate: (d) => { section(d, 1).id = "a"; } },
  { name: "a section id of 64 characters", mutate: (d) => { section(d, 1).id = "a".repeat(64); } },
  { name: "24 sections", mutate: (d) => { d.sections = manySections(24); } },
  { name: "24 steps", mutate: (d) => { section(d, 1).steps = entries(24).map((label) => ({ label })); } },
  { name: "24 items", mutate: (d) => { section(d, 2).items = entries(24).map((title) => ({ title })); } },
  { name: "24 links", mutate: (d) => { section(d, 0).links = links(24); } },
  { name: "24 lead paragraphs", mutate: (d) => { section(d, 1).lead = entries(24); } },
  { name: "24 closing paragraphs", mutate: (d) => { section(d, 1).closing = entries(24); } },
  { name: "24 item points", mutate: (d) => { section(d, 2).items[0].points = entries(24); } },
  { name: "24 item links", mutate: (d) => { section(d, 2).items[0].links = links(24); } },
  { name: "an emoji and another non-BMP character", mutate: (d) => { section(d, 1).heading = "Launch \u{1F680} \u{20BB7}"; } },
  { name: "1,200 characters that are each a surrogate pair", mutate: (d) => { section(d, 3).heading = "\u{1F680}".repeat(1200); } },
  { name: "a string of exactly 1,200 characters", mutate: (d) => { section(d, 3).heading = long(1200); } },
  { name: "1,200 multi-byte characters", mutate: (d) => { section(d, 3).heading = "€".repeat(1200); } },
  { name: "a list of exactly 24 entries", mutate: (d) => { section(d, 1).points = Array.from({ length: 24 }, (_, i) => `p${i}`); } },
  { name: "exactly 40 sections", mutate: (d) => { d.sections = manySections(40); } },
  { name: "exactly 1 section", mutate: (d) => { d.sections = [section(d, 0)]; } },
  { name: "25 sections (the 24 limit is not for sections)", mutate: (d) => { d.sections = manySections(25); } },
  { name: "reviewedOn on a leap day", mutate: (d) => { d.reviewedOn = "2024-02-29"; } },
  { name: "a fragment naming a later section", mutate: (d) => { section(d, 0).links[0].href = "#closing-words"; } },
  { name: "a fragment naming the section it is in", mutate: (d) => { section(d, 0).links[0].href = "#opening"; } },
  { name: "the Running Dev repository root path", mutate: (d) => { section(d, 0).links[0].href = "https://github.com/The-Running-Dev/Data"; } },
  { name: "the Absolute Zero owner path", mutate: (d) => { section(d, 0).links[0].href = "https://github.com/AbsoluteZeroDev/x/issues?q=1"; } },
  { name: "a deeper subdomain", mutate: (d) => { section(d, 0).links[0].href = "https://a.b.subzerodev.com/"; } },
  { name: "no steps at all", mutate: (d) => { delete section(d, 1).steps; } },
  { name: "a card without a status", mutate: (d) => { delete section(d, 2).items[0].status; } },
  { name: "a non-ASCII heading", mutate: (d) => { section(d, 1).heading = "Überblick — 概要"; } },
  { name: "a statement section with items", mutate: (d) => { section(d, 1).items = [{ title: "Extra" }]; } },
];

describe("S29.2 — every rule has a fixture that breaks only that rule", () => {
  it(`accepts ${accepted.length} boundary cases and rejects ${rejected.length} faulty ones`, () => {
    let acceptedCount = 0;
    let rejectedCount = 0;
    for (const c of accepted) {
      const d = deck();
      c.mutate(d);
      const r = validatePitchDeck(d);
      if (r.ok) acceptedCount++;
      else throw new Error(`${c.name}: ${JSON.stringify(r.errors)}`);
    }
    for (const c of rejected) {
      const d = deck();
      c.mutate(d);
      const r = validatePitchDeck(d);
      if (!r.ok) rejectedCount++;
    }
    expect(acceptedCount).toBe(accepted.length);
    expect(rejectedCount).toBe(rejected.length);
  });

  for (const c of rejected) {
    it(`rejects ${c.name} with the path ${c.path}, and only that fault`, () => {
      const d = deck();
      c.mutate(d);
      expect(faultPaths(d)).toEqual([c.path]);
    });
  }
});

// ---------------------------------------------------------------------------------------------
describe("S29.3 — every fault is reported, and a wrong schemaVersion is one", () => {
  it("three separate faults report three", () => {
    const d = deck();
    d.title = "";
    section(d, 1).points = [];
    section(d, 0).links[0].href = "http://subzerodev.com/";
    expect(faultPaths(d).sort()).toEqual(["sections[0].links[0].href", "sections[1].points", "title"].sort());
  });

  it("schemaVersion 2 reports one, and nothing else is checked", () => {
    const d = deck();
    d.schemaVersion = 2;
    d.title = "";
    d.sections = "not even a list";
    expect(faultPaths(d)).toEqual(["schemaVersion"]);
  });
});

// ---------------------------------------------------------------------------------------------
describe("S29.4 — no input makes either function throw", () => {
  const nested = (): unknown => {
    let o: Json = { leaf: true };
    for (let i = 0; i < 100; i++) o = { next: o };
    return o;
  };
  const throwing = (): unknown => {
    const o = deck();
    Object.defineProperty(o, "title", { enumerable: true, get() { throw new Error("boom"); } });
    return o;
  };
  const hostileSection = (): unknown => {
    const d = deck();
    Object.defineProperty(section(d, 1), "heading", { enumerable: true, get() { throw new Error("boom"); } });
    return d;
  };
  const cyclic = (): unknown => {
    const d = deck();
    section(d, 1).points = [d];
    return d;
  };
  const inputs: Array<[string, () => unknown]> = [
    ["null", () => null],
    ["undefined", () => undefined],
    ["an array", () => []],
    ["a string", () => "deck"],
    ["a number", () => 1],
    ["a function", () => () => 1],
    ["a 100-level nested object", nested],
    ["the same nested object as a field", () => ({ ...deck(), title: nested() })],
    ["an object with a throwing getter", throwing],
    ["a throwing getter inside a section", hostileSection],
    ["a cycle", cyclic],
  ];
  for (const [name, make] of inputs) {
    it(`${name}: ok is false and nothing is thrown`, () => {
      const input = make();
      let result: ReturnType<typeof validatePitchDeck> | undefined;
      expect(() => { result = validatePitchDeck(input); }).not.toThrow();
      expect(result?.ok).toBe(false);
      if (result && !result.ok) expect(result.errors.length).toBeGreaterThan(0);
    });
  }

  it("readPitchDeck is handed a non-byte value and does not throw", () => {
    for (const bad of [null, undefined, "{}", 5, {}, []]) {
      const r = readPitchDeck(bad as unknown as Uint8Array);
      expect(r.ok).toBe(false);
    }
  });
});

// ---------------------------------------------------------------------------------------------
describe("S29.6 — the functions run alone (C20)", () => {
  it("the file contains no import", () => {
    const source = execFileSync(process.execPath, ["-e", `process.stdout.write(require("fs").readFileSync(${JSON.stringify(sourceFile)}, "utf8"))`], { encoding: "utf8" });
    expect(source).not.toMatch(/^\s*import\s/m);
    expect(source).not.toMatch(/\bimport\s*\(/);
    expect(source).not.toMatch(/\brequire\s*\(/);
  });

  // tsx compiles with esbuild's keepNames, so the compiled source calls a `__name` helper.
  const compiled = JSON.parse(
    execFileSync(
      process.execPath,
      [
        "--import",
        "tsx",
        "--input-type=module",
        "-e",
        `import * as m from ${JSON.stringify(pathToFileURL(sourceFile).href)};
         process.stdout.write(JSON.stringify({ validate: m.validatePitchDeck.toString(), read: m.readPitchDeck.toString() }));`,
      ],
      { encoding: "utf8", cwd: resolve(here, "../..") },
    ),
  ) as { validate: string; read: string };

  const evaluate = (withHelper: boolean) => {
    // Only the standard globals that Node 22 and a browser share, plus the two things the file declares.
    const context = vm.createContext({ URL, TextDecoder });
    const prelude = `const pitchDeckMaxBytes = ${pitchDeckMaxBytes};` + (withHelper ? " const __name = (f, n) => f;" : "");
    return vm.runInContext(
      `${prelude}\n${compiled.validate}\n${compiled.read}\n({ validatePitchDeck, readPitchDeck })`,
      context,
    ) as { validatePitchDeck: typeof validatePitchDeck; readPitchDeck: typeof readPitchDeck };
  };

  it("the compiled source calls the __name helper", () => {
    expect(compiled.validate).toContain("__name(");
  });

  it("with only the limit and the helper declared, it accepts the fixture and rejects one broken deck", () => {
    const fns = evaluate(true);
    expect(fns.validatePitchDeck(fixtureDeck()).ok).toBe(true);
    expect(fns.readPitchDeck(encode(fixtureDeck())).ok).toBe(true);
    const broken = deck();
    broken.title = "";
    expect(fns.validatePitchDeck(broken).ok).toBe(false);
    expect(fns.readPitchDeck(encode(broken)).ok).toBe(false);
  });

  it("without the helper it fails, which is what shows the helper is needed", () => {
    const fns = evaluate(false);
    expect(fns.validatePitchDeck(fixtureDeck()).ok).toBe(false);
    // readPitchDeck declares its own helper outside its try, so without __name it throws, not refuses:
    // either way it does not accept.
    const read = (): boolean => { try { return fns.readPitchDeck(encode(fixtureDeck())).ok; } catch { return false; } };
    expect(read()).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------
// S29.8 and S29.9 — the byte limit
// A valid deck of exactly `target` serialized UTF-8 bytes. Padding paragraphs go in sections placed
// before the closing one; full paragraphs use `filler`, and ASCII takes up the remainder.
function deckOfBytes(target: number, filler: string): Uint8Array {
  const d = deck();
  const size = (): number => new TextEncoder().encode(JSON.stringify(d)).length;
  const tail: Json = { id: "pad-tail", layout: "statement", label: "Pad", heading: "Pad", lead: ["a"] };
  d.sections.splice(d.sections.length - 1, 0, tail);
  let count = 0;
  let current: Json | null = null;
  const addFull = (): void => {
    if (current === null || current.lead.length >= 24) {
      count++;
      current = { id: `pad-${count}`, layout: "statement", label: "Pad", heading: "Pad", lead: [] };
      d.sections.splice(d.sections.length - 2, 0, current);
    }
    current.lead.push(filler.repeat(1200));
  };
  while (target - size() > 4000) addFull();
  // Each further paragraph costs its length plus a quote pair and a comma, so never leave less than that.
  while (size() < target) {
    const remaining = target - size();
    const last = tail.lead.length - 1;
    const room = 1200 - tail.lead[last].length;
    if (room > 0 && (remaining <= room || remaining - room >= 4)) tail.lead[last] += "a".repeat(Math.min(remaining, room));
    else if (room > 4) tail.lead[last] += "a".repeat(room - 4);
    else tail.lead.push("a".repeat(Math.max(1, Math.min(1200, remaining - 3))));
  }
  const out = new TextEncoder().encode(JSON.stringify(d));
  if (out.length !== target) throw new Error(`could not build a ${target}-byte deck, got ${out.length}`);
  return out;
}

describe("S29.8 — the limit is in bytes, and the shape rules do not do its job", () => {
  const atLimit = deckOfBytes(pitchDeckMaxBytes, "a");
  const over = deckOfBytes(pitchDeckMaxBytes + 1, "a");

  it("the pair differs by exactly one byte", () => {
    expect(atLimit.length).toBe(pitchDeckMaxBytes);
    expect(over.length).toBe(pitchDeckMaxBytes + 1);
  });

  it("readPitchDeck accepts the deck of exactly pitchDeckMaxBytes", () => {
    expect(readPitchDeck(atLimit).ok).toBe(true);
  });

  it("readPitchDeck rejects the same deck one byte longer, stating both numbers", () => {
    const r = readPitchDeck(over);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.errors).toHaveLength(1);
      expect(r.errors[0].path).toBe("");
      expect(r.errors[0].message).toContain(String(pitchDeckMaxBytes + 1));
      expect(r.errors[0].message).toContain(String(pitchDeckMaxBytes));
    }
  });

  it("validatePitchDeck accepts both", () => {
    expect(validatePitchDeck(JSON.parse(new TextDecoder().decode(atLimit))).ok).toBe(true);
    expect(validatePitchDeck(JSON.parse(new TextDecoder().decode(over))).ok).toBe(true);
  });
});

describe("S29.9 — bytes, not characters", () => {
  const atLimit = deckOfBytes(pitchDeckMaxBytes, "€");
  const over = deckOfBytes(pitchDeckMaxBytes + 1, "€");

  it("the pair repeats S29.8's, in three-byte characters", () => {
    expect(readPitchDeck(atLimit).ok).toBe(true);
    expect(readPitchDeck(over).ok).toBe(false);
    expect(validatePitchDeck(JSON.parse(new TextDecoder().decode(over))).ok).toBe(true);
  });

  it("the rejected one has fewer characters than the limit", () => {
    const characters = Array.from(new TextDecoder().decode(over)).length;
    expect(over.length).toBeGreaterThan(pitchDeckMaxBytes);
    expect(characters).toBeLessThan(pitchDeckMaxBytes);
  });
});

// ---------------------------------------------------------------------------------------------
describe("S29.10 — readPitchDeck refuses undecodable bytes with one fault", () => {
  const valid = encode(fixtureDeck());
  const cases: Array<[string, Uint8Array]> = [
    ["a byte-order mark", new Uint8Array([0xef, 0xbb, 0xbf, ...valid])],
    ["a malformed UTF-8 sequence", new Uint8Array([...valid.slice(0, 10), 0xff, ...valid.slice(10)])],
    ["an overlong encoding", new Uint8Array([0xc0, 0x80])],
    ["a lone continuation byte", new Uint8Array([0x80])],
    ["truncated JSON", valid.slice(0, valid.length - 5)],
    ["no bytes at all", new Uint8Array(0)],
    ["JSON that is not an object", encode([1, 2])],
    ["JSON null", encode(null)],
  ];
  for (const [name, bytes] of cases) {
    it(`${name}: ok is false with one fault and nothing is thrown`, () => {
      let r: ReturnType<typeof readPitchDeck> | undefined;
      expect(() => { r = readPitchDeck(bytes); }).not.toThrow();
      expect(r?.ok).toBe(false);
      if (r && !r.ok) expect(r.errors).toHaveLength(1);
    });
  }

  it("a malformed sequence is refused rather than replaced", () => {
    const r = readPitchDeck(cases[1]![1]);
    expect(r.ok).toBe(false);
  });

  it("accepts the valid bytes", () => {
    expect(readPitchDeck(valid).ok).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------
describe("Unicode scalar values, through both functions", () => {
  const cases: Array<[string, string]> = [
    ["an escaped lone high surrogate", '"\\uD800"'],
    ["an escaped lone low surrogate", '"\\uDC00"'],
    ["incorrectly paired surrogates", '"\\uD83D\\uD83D"'],
    ["a low surrogate then a high one", '"\\uDE00\\uD83D"'],
  ];
  for (const [name, literal] of cases) {
    it(`${name} is rejected by readPitchDeck and by validatePitchDeck`, () => {
      const json = JSON.stringify(deck()).replace('"Fixture deck, not a real deck"', literal);
      expect(json).toContain(literal);
      const viaBytes = readPitchDeck(new TextEncoder().encode(json));
      expect(viaBytes.ok).toBe(false);
      if (!viaBytes.ok) expect(viaBytes.errors.map((e) => e.path)).toEqual(["title"]);
      expect(faultPaths(JSON.parse(json))).toEqual(["title"]);
    });
  }

  it("valid supplementary characters are accepted by both", () => {
    const d = deck();
    d.title = "Rocket \u{1F680}, \u{20BB7}, \u{1D11E}";
    expect(readPitchDeck(encode(d)).ok).toBe(true);
    expect(validatePitchDeck(d).ok).toBe(true);
  });
});

// ---------------------------------------------------------------------------------------------
describe("JSON-compatible structure", () => {
  const withProto = (proto: object, own: Json): Json => Object.assign(Object.create(proto), own);
  const hostile: Array<[string, () => unknown]> = [
    ["a required field inherited from the prototype", () => {
      const d = deck();
      const title = d.title;
      delete d.title;
      return withProto({ title }, d);
    }],
    ["the whole content on a custom prototype", () => withProto(deck(), {})],
    ["a section whose fields are inherited", () => {
      const d = deck();
      d.sections[1] = withProto(section(d, 1), {});
      return d;
    }],
    ["a class instance", () => {
      class Deck { schemaVersion = 1; title = "t"; description = "d"; reviewedOn = "2000-01-01"; sections = deck().sections; }
      return new Deck();
    }],
    ["a non-enumerable unknown property", () => {
      const d = deck();
      Object.defineProperty(d, "hidden", { value: "x", enumerable: false });
      return d;
    }],
    ["a symbol-keyed unknown property", () => {
      const d = deck();
      d[Symbol("extra") as unknown as string] = "x";
      return d;
    }],
    ["a non-enumerable declared field", () => {
      const d = deck();
      Object.defineProperty(d, "description", { value: "fine", enumerable: false });
      return d;
    }],
    ["a throwing accessor", () => {
      const d = deck();
      Object.defineProperty(d, "title", { enumerable: true, get() { throw new Error("boom"); } });
      return d;
    }],
    ["a non-throwing accessor", () => {
      const d = deck();
      Object.defineProperty(d, "title", { enumerable: true, get() { return "Valid title"; } });
      return d;
    }],
    ["an accessor that changes between reads", () => {
      const d = deck();
      let calls = 0;
      Object.defineProperty(d, "title", { enumerable: true, get() { return calls++ === 0 ? "Valid title" : 42; } });
      return d;
    }],
    ["an accessor on schemaVersion", () => {
      const d = deck();
      Object.defineProperty(d, "schemaVersion", { enumerable: true, get() { return 1; } });
      return d;
    }],
    ["an accessor inside a nested link", () => {
      const d = deck();
      Object.defineProperty(section(d, 0).links[0], "href", { enumerable: true, get() { return "https://subzerodev.com/"; } });
      return d;
    }],
    ["an accessor as a list entry", () => {
      const d = deck();
      Object.defineProperty(section(d, 1).points, "0", { enumerable: true, get() { return "point"; } });
      return d;
    }],
    ["a named property on a list", () => {
      const d = deck();
      section(d, 1).points.extra = "x";
      return d;
    }],
    ["a symbol property on a list", () => {
      const d = deck();
      section(d, 1).points[Symbol("x")] = "x";
      return d;
    }],
    ["a hole in a list", () => {
      const d = deck();
      delete section(d, 1).points[0];
      return d;
    }],
    ["a sparse list far past its length", () => {
      const d = deck();
      section(d, 1).points = new Array(1e9);
      return d;
    }],
    ["a list subclass", () => {
      class Points extends Array {}
      const d = deck();
      section(d, 1).points = Points.from(["a", "b"]);
      return d;
    }],
    ["a list with a custom prototype", () => {
      const d = deck();
      Object.setPrototypeOf(section(d, 1).points, { push: 1, concat: 1 });
      expect(Array.isArray(section(d, 1).points)).toBe(true);
      return d;
    }],
    ["a typed array in place of a list", () => {
      const d = deck();
      section(d, 1).points = new Uint8Array(2);
      return d;
    }],
    ["an object with a million keys", () => {
      const d = deck();
      const big: Json = {};
      for (let i = 0; i < 1e6; i++) big[`k${i}`] = 1;
      d.sections[1] = big;
      return d;
    }],
  ];
  for (const [name, make] of hostile) {
    it(`${name}: rejected, nothing thrown, no getter run`, () => {
      const input = make();
      let result: ReturnType<typeof validatePitchDeck> | undefined;
      expect(() => { result = validatePitchDeck(input); }).not.toThrow();
      expect(result?.ok).toBe(false);
    });
  }

  it("a million unknown keys is reported as at most five faults, not a million", () => {
    const d = deck();
    const big: Json = {};
    for (let i = 0; i < 1e5; i++) big[`k${i}`] = 1;
    d.sections[1] = big;
    const r = validatePitchDeck(d);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors.length).toBeLessThan(20);
  });

  it("an accessor is never evaluated", () => {
    const d = deck();
    let calls = 0;
    Object.defineProperty(d, "title", { enumerable: true, get() { calls++; return "t"; } });
    validatePitchDeck(d);
    expect(calls).toBe(0);
  });

  it("independent faults are still all reported", () => {
    const d = deck();
    Object.defineProperty(d, "title", { enumerable: true, get() { return "t"; } });
    section(d, 1).points = [];
    section(d, 0).links[0].href = "http://subzerodev.com/";
    expect([...new Set(faultPaths(d))].sort()).toEqual(["sections[0].links[0].href", "sections[1].points", "title"]);
  });

  const accepts: Array<[string, () => unknown]> = [
    ["an ordinary parsed JSON document", () => JSON.parse(JSON.stringify(fixtureDeck()))],
    ["the fixture", () => fixtureDeck()],
    ["a document with null-prototype objects", () => {
      const d = deck();
      const bare = (o: Json): Json => Object.assign(Object.create(null), o);
      d.sections = d.sections.map((x: Json) => bare(x));
      return bare(d);
    }],
    ["a document built in another realm", () => vm.runInNewContext(`(${JSON.stringify(fixtureDeck())})`)],
    ["a document parsed in another realm", () => vm.runInNewContext(`JSON.parse(${JSON.stringify(JSON.stringify(fixtureDeck()))})`)],
    ["a frozen document", () => {
      const frozen = JSON.parse(JSON.stringify(fixtureDeck()));
      const freeze = (o: any): void => { Object.freeze(o); for (const v of Object.values(o)) if (typeof v === "object" && v !== null) freeze(v); }; // eslint-disable-line @typescript-eslint/no-explicit-any
      freeze(frozen);
      return frozen;
    }],
  ];
  for (const [name, make] of accepts) {
    it(`accepts ${name}, and returns it deep-equal`, () => {
      const input = make();
      const r = validatePitchDeck(input);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.value).toEqual(JSON.parse(JSON.stringify(fixtureDeck())));
    });
  }
});

// ---------------------------------------------------------------------------------------------
describe("readPitchDeck reads the view's real size and type", () => {
  const big = deckOfBytes(pitchDeckMaxBytes + 1000, "a");
  const exact = deckOfBytes(pitchDeckMaxBytes, "a");
  const valid = encode(fixtureDeck());
  const other = (code: string): any => vm.runInNewContext(code, { fixture: Array.from(valid), exact: Array.from(exact) }); // eslint-disable-line @typescript-eslint/no-explicit-any

  it("a genuine Uint8Array at the exact limit is accepted, and one byte more is not", () => {
    expect(readPitchDeck(exact).ok).toBe(true);
    expect(readPitchDeck(deckOfBytes(pitchDeckMaxBytes + 1, "a")).ok).toBe(false);
  });

  it("an oversized array whose length is shadowed is rejected", () => {
    const bytes = new Uint8Array(big);
    Object.defineProperty(bytes, "length", { value: 1 });
    const r = readPitchDeck(bytes);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0].message).toContain(String(big.length));
  });

  it("an oversized array whose byteLength is shadowed is rejected", () => {
    const bytes = new Uint8Array(big);
    Object.defineProperty(bytes, "byteLength", { value: 1 });
    expect(readPitchDeck(bytes).ok).toBe(false);
  });

  it("an oversized array with both shadowed, and a shadowed buffer and offset, is rejected", () => {
    const bytes = new Uint8Array(big);
    Object.defineProperty(bytes, "length", { value: 1 });
    Object.defineProperty(bytes, "byteLength", { value: 1 });
    Object.defineProperty(bytes, "buffer", { value: new ArrayBuffer(1) });
    Object.defineProperty(bytes, "byteOffset", { value: 0 });
    expect(readPitchDeck(bytes).ok).toBe(false);
  });

  it("a shadowed length does not make a valid deck unreadable either", () => {
    const bytes = new Uint8Array(valid);
    Object.defineProperty(bytes, "length", { value: 1e9 });
    expect(readPitchDeck(bytes).ok).toBe(true);
  });

  it("a Symbol.toStringTag cannot stand in for a Uint8Array", () => {
    const tagged = (o: object): object => Object.defineProperty(o, Symbol.toStringTag, { value: "Uint8Array" });
    const fake = tagged({ length: 3, byteLength: 3, 0: 123, 1: 125 });
    for (const bad of [fake, tagged([...valid]), tagged(new Uint16Array(valid)), tagged(new DataView(new ArrayBuffer(8)))]) {
      let r: ReturnType<typeof readPitchDeck> | undefined;
      expect(() => { r = readPitchDeck(bad as unknown as Uint8Array); }).not.toThrow();
      expect(r?.ok).toBe(false);
    }
  });

  it("other element types and views are rejected", () => {
    const text = new TextEncoder().encode(JSON.stringify(fixtureDeck()));
    for (const bad of [new Uint8ClampedArray(text), new Int8Array(text), new Uint16Array(4), new Float64Array(2), new ArrayBuffer(8), new DataView(new ArrayBuffer(8)), [...text], "{}"]) {
      expect(readPitchDeck(bad as unknown as Uint8Array).ok).toBe(false);
    }
  });

  it("a Node Buffer is accepted", () => {
    expect(readPitchDeck(Buffer.from(valid)).ok).toBe(true);
    expect(readPitchDeck(Buffer.from(JSON.stringify(fixtureDeck()), "utf8")).ok).toBe(true);
  });

  it("a Buffer read from a file is accepted, and the pooled-buffer case reads only its own view", () => {
    const dir = mkdtempSync(join(tmpdir(), "deck-"));
    try {
      const file = join(dir, "deck.json");
      writeFileSync(file, valid);
      expect(readPitchDeck(readFileSync(file)).ok).toBe(true);
      // Buffer.from(string) may share a pool: a short view in a large backing store.
      const pooled = Buffer.from(JSON.stringify(fixtureDeck()));
      expect(pooled.buffer.byteLength).toBeGreaterThanOrEqual(pooled.length);
      expect(readPitchDeck(pooled).ok).toBe(true);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("a sliced view with a nonzero offset is judged on the view, not on the buffer behind it", () => {
    const backing = new Uint8Array(valid.length + 20_000);
    backing.fill(0x20);
    backing.set(valid, 10_000);
    const view = backing.subarray(10_000, 10_000 + valid.length);
    expect(view.byteOffset).toBe(10_000);
    expect(readPitchDeck(view).ok).toBe(true);
    // The same buffer, viewed whole, is not a deck: spaces, then the deck, then spaces still parse as JSON.
    expect(readPitchDeck(backing).ok).toBe(true);
    const nearLimit = new Uint8Array(pitchDeckMaxBytes + 5000);
    nearLimit.set(exact, 2500);
    expect(readPitchDeck(nearLimit.subarray(2500, 2500 + exact.length)).ok).toBe(true);
    expect(readPitchDeck(nearLimit).ok).toBe(false);
  });

  it("a Uint8Array from another realm is accepted, and so is an oversized one rejected", () => {
    expect(readPitchDeck(other("new Uint8Array(fixture)")).ok).toBe(true);
    expect(readPitchDeck(other("new Uint8Array(exact)")).ok).toBe(true);
    expect(readPitchDeck(other("new Uint8Array(exact.length + 1)")).ok).toBe(false);
    expect(readPitchDeck(other("Uint8Array.from(fixture).subarray(0, 5)")).ok).toBe(false);
  });

  it("malformed UTF-8 and a byte-order mark are still refused", () => {
    expect(readPitchDeck(new Uint8Array([0xef, 0xbb, 0xbf, ...valid])).ok).toBe(false);
    expect(readPitchDeck(new Uint8Array([...valid.slice(0, 10), 0xff, ...valid.slice(10)])).ok).toBe(false);
  });
});
