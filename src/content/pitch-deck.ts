// Content — the investor pitch deck's types and the one definition of an acceptable deck.
//
// This file contains no import of any kind, types included (C20). `Data` fetches it at a pinned commit
// and the page carries both functions as source text, so each function refers to nothing outside its
// own body but standard globals present in both Node 22 and a browser. `readPitchDeck` additionally
// refers to `validatePitchDeck` and `pitchDeckMaxBytes`, and to nothing else. For that reason the
// helpers and limits live inside the functions, not beside them.
//
// The rules are written out in design/20-contract.md § The pitch deck and are not restated here.

export const pitchDeckSchemaVersion = 1;
export const pitchDeckMaxBytes = 262144; // of the serialized JSON, in UTF-8. The only size limit there is

export type DeckStatus = "available" | "preview" | "in-development" | "proposed" | "concept";
export type DeckLayout = "title" | "statement" | "cards" | "columns" | "close";

export type DeckLink = { readonly label: string; readonly href: string };
export type DeckStep = { readonly label: string; readonly status?: DeckStatus };
export type DeckItem = {
  readonly title: string;
  readonly status?: DeckStatus;
  readonly text?: string;
  readonly points?: readonly string[];
  readonly links?: readonly DeckLink[];
};
export type DeckSection = {
  readonly id: string;
  readonly layout: DeckLayout;
  readonly label: string; // the section list's text
  readonly heading: string;
  readonly lead?: readonly string[]; // paragraphs before the items
  readonly points?: readonly string[];
  readonly steps?: readonly DeckStep[]; // an ordered flow, drawn left to right
  readonly items?: readonly DeckItem[];
  readonly closing?: readonly string[]; // paragraphs after the items
  readonly links?: readonly DeckLink[];
};
export type PitchDeck = {
  readonly schemaVersion: 1;
  readonly title: string; // the document title and Open Graph title
  readonly description: string; // the meta and Open Graph description
  readonly reviewedOn: string; // YYYY-MM-DD
  readonly sections: readonly [DeckSection, ...DeckSection[]];
};

export type PitchDeckFault = { readonly path: string; readonly message: string };
export type PitchDeckResult =
  | { readonly ok: true; readonly value: PitchDeck }
  | { readonly ok: false; readonly errors: readonly [PitchDeckFault, ...PitchDeckFault[]] };

export function validatePitchDeck(raw: unknown): PitchDeckResult {
  try {
    const errors: PitchDeckFault[] = [];
    const fault = (path: string, message: string): void => {
      errors.push({ path, message });
    };
    const isObject = (v: unknown): v is Record<string, unknown> =>
      Object.prototype.toString.call(v) === "[object Object]";
    const has = (o: Record<string, unknown>, k: string): boolean =>
      Object.prototype.hasOwnProperty.call(o, k);

    const maxStringLength = 1200;
    const maxListLength = 24;
    const maxSections = 40;
    const statuses = ["available", "preview", "in-development", "proposed", "concept"];
    const layouts = ["title", "statement", "cards", "columns", "close"];
    const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const controlCharacter = /[\u0000-\u001f\u007f-\u009f]/;

    const noOtherKeys = (o: Record<string, unknown>, allowed: string[], path: string): void => {
      for (const key of Object.keys(o)) {
        if (!allowed.includes(key)) {
          fault(path === "" ? key : path + "." + key, "is not a field of this object");
        }
      }
    };

    const checkString = (v: unknown, path: string): boolean => {
      if (typeof v !== "string") {
        fault(path, "must be a string");
        return false;
      }
      if (v.trim() === "") {
        fault(path, "must not be empty");
        return false;
      }
      let ok = true;
      if (v !== v.trim()) {
        fault(path, "must not start or end with whitespace");
        ok = false;
      }
      if (controlCharacter.test(v)) {
        fault(path, "must not contain a control character");
        ok = false;
      }
      const length = Array.from(v).length;
      if (length > maxStringLength) {
        fault(path, "is " + length + " characters; at most " + maxStringLength + " are allowed");
        ok = false;
      }
      return ok;
    };

    const optionalString = (o: Record<string, unknown>, key: string, path: string): void => {
      if (has(o, key)) checkString(o[key], path + "." + key);
    };

    const checkStatus = (o: Record<string, unknown>, path: string): void => {
      if (!has(o, "status")) return;
      const status = o.status;
      if (typeof status !== "string" || !statuses.includes(status)) {
        fault(path + ".status", "must be one of " + statuses.join(", "));
      }
    };

    // A list that is present: an array of 1 to `max` entries. Returns it, or null after reporting.
    const checkList = (v: unknown, path: string, max: number): unknown[] | null => {
      if (!Array.isArray(v)) {
        fault(path, "must be a list");
        return null;
      }
      if (v.length === 0) {
        fault(path, "is present and empty");
        return null;
      }
      if (v.length > max) {
        fault(path, "has " + v.length + " entries; at most " + max + " are allowed");
        return null;
      }
      return v;
    };

    const optionalStrings = (o: Record<string, unknown>, key: string, path: string): void => {
      if (!has(o, key)) return;
      const list = checkList(o[key], path + "." + key, maxListLength);
      if (list === null) return;
      for (let i = 0; i < list.length; i++) checkString(list[i], path + "." + key + "[" + i + "]");
    };

    const ids = new Set<string>();

    const checkHref = (v: unknown, path: string): void => {
      if (!checkString(v, path)) return;
      const href = v as string;
      if (href.charAt(0) === "#") {
        if (!ids.has(href.slice(1))) fault(path, "names no section of this document");
        return;
      }
      if (href.slice(0, 8) !== "https://") {
        fault(path, "must be an https address or a fragment naming a section");
        return;
      }
      const authority = href.slice(8).split(/[/?#]/)[0] ?? "";
      if (authority.includes("@")) {
        fault(path, "must not carry user information");
        return;
      }
      if (authority.includes(":")) {
        fault(path, "must not carry a port");
        return;
      }
      let url: URL;
      try {
        url = new URL(href);
      } catch {
        fault(path, "is not an address");
        return;
      }
      const host = authority.toLowerCase();
      if (url.hostname !== host || url.username !== "" || url.password !== "" || url.port !== "") {
        fault(path, "is not a plain https address");
        return;
      }
      const own = host === "subzerodev.com" || host.endsWith(".subzerodev.com");
      const repositories =
        host === "github.com" &&
        (url.pathname.startsWith("/The-Running-Dev/") || url.pathname.startsWith("/AbsoluteZeroDev/"));
      if (!own && !repositories) fault(path, "is not on an approved host");
    };

    const checkLinks = (o: Record<string, unknown>, path: string): void => {
      if (!has(o, "links")) return;
      const list = checkList(o.links, path + ".links", maxListLength);
      if (list === null) return;
      for (let i = 0; i < list.length; i++) {
        const at = path + ".links[" + i + "]";
        const link = list[i];
        if (!isObject(link)) {
          fault(at, "must be an object");
          continue;
        }
        noOtherKeys(link, ["label", "href"], at);
        checkString(link.label, at + ".label");
        checkHref(link.href, at + ".href");
      }
    };

    const checkItem = (item: unknown, path: string): void => {
      if (!isObject(item)) {
        fault(path, "must be an object");
        return;
      }
      noOtherKeys(item, ["title", "status", "text", "points", "links"], path);
      checkString(item.title, path + ".title");
      checkStatus(item, path);
      optionalString(item, "text", path);
      optionalStrings(item, "points", path);
      checkLinks(item, path);
    };

    const checkSection = (section: unknown, path: string): void => {
      if (!isObject(section)) {
        fault(path, "must be an object");
        return;
      }
      noOtherKeys(
        section,
        ["id", "layout", "label", "heading", "lead", "points", "steps", "items", "closing", "links"],
        path,
      );
      checkString(section.label, path + ".label");
      checkString(section.heading, path + ".heading");
      optionalStrings(section, "lead", path);
      optionalStrings(section, "points", path);
      optionalStrings(section, "closing", path);
      if (has(section, "steps")) {
        const steps = checkList(section.steps, path + ".steps", maxListLength);
        if (steps !== null) {
          for (let i = 0; i < steps.length; i++) {
            const at = path + ".steps[" + i + "]";
            const step = steps[i];
            if (!isObject(step)) {
              fault(at, "must be an object");
              continue;
            }
            noOtherKeys(step, ["label", "status"], at);
            checkString(step.label, at + ".label");
            checkStatus(step, at);
          }
        }
      }
      if (has(section, "items")) {
        const items = checkList(section.items, path + ".items", maxListLength);
        if (items !== null) {
          for (let i = 0; i < items.length; i++) checkItem(items[i], path + ".items[" + i + "]");
        }
      } else if (section.layout === "cards" || section.layout === "columns") {
        fault(path + ".items", "is required by the " + section.layout + " layout");
      }
      checkLinks(section, path);
    };

    if (!isObject(raw)) {
      fault("", "must be an object");
      return { ok: false, errors: errors as [PitchDeckFault, ...PitchDeckFault[]] };
    }
    if (raw.schemaVersion !== 1) {
      fault("schemaVersion", "must be 1");
      return { ok: false, errors: errors as [PitchDeckFault, ...PitchDeckFault[]] };
    }

    noOtherKeys(raw, ["schemaVersion", "title", "description", "reviewedOn", "sections"], "");
    checkString(raw.title, "title");
    checkString(raw.description, "description");

    if (checkString(raw.reviewedOn, "reviewedOn")) {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.reviewedOn as string);
      let real = false;
      if (match !== null) {
        const year = Number(match[1]);
        const month = Number(match[2]);
        const day = Number(match[3]);
        const date = new Date(0);
        date.setUTCFullYear(year, month - 1, day);
        real = date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
      }
      if (!real) fault("reviewedOn", "must be a real calendar date written YYYY-MM-DD");
    }

    const sections = raw.sections;
    if (!Array.isArray(sections)) {
      fault("sections", "must be a list");
    } else if (sections.length < 1 || sections.length > maxSections) {
      fault("sections", "has " + sections.length + " entries; 1 to " + maxSections + " are allowed");
    } else {
      for (const section of sections) {
        if (isObject(section) && typeof section.id === "string") ids.add(section.id);
      }
      const seen = new Set<string>();
      for (let i = 0; i < sections.length; i++) {
        const at = "sections[" + i + "]";
        const section = sections[i];
        checkSection(section, at);
        if (!isObject(section)) continue;

        const id = section.id;
        if (checkString(id, at + ".id")) {
          if (!idPattern.test(id as string)) {
            fault(at + ".id", "must be lower-case words joined by single hyphens");
          } else if (id === "contents") {
            fault(at + ".id", "is reserved for the page");
          } else if (seen.has(id as string)) {
            fault(at + ".id", "repeats an earlier section's id");
          }
          seen.add(id as string);
        }

        const layout = section.layout;
        if (typeof layout !== "string" || !layouts.includes(layout)) {
          fault(at + ".layout", "must be one of " + layouts.join(", "));
        } else if (i === 0 && layout !== "title") {
          fault(at + ".layout", "must be title for the first section");
        } else if (i > 0 && layout === "title") {
          fault(at + ".layout", "is title, which only the first section may be");
        } else if (layout === "close" && i !== sections.length - 1) {
          fault(at + ".layout", "is close, which may only be the last section");
        }
      }
    }

    if (errors.length > 0) {
      return { ok: false, errors: errors as [PitchDeckFault, ...PitchDeckFault[]] };
    }
    return { ok: true, value: raw as unknown as PitchDeck };
  } catch {
    return { ok: false, errors: [{ path: "", message: "could not be read" }] };
  }
}

export function readPitchDeck(bytes: Uint8Array): PitchDeckResult {
  const refuse = (message: string): PitchDeckResult => ({ ok: false, errors: [{ path: "", message }] });
  try {
    if (Object.prototype.toString.call(bytes) !== "[object Uint8Array]") return refuse("must be bytes");
    if (bytes.length > pitchDeckMaxBytes) {
      return refuse("is " + bytes.length + " bytes; at most " + pitchDeckMaxBytes + " are allowed");
    }
    if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
      return refuse("must not start with a byte-order mark");
    }
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    } catch {
      return refuse("is not well-formed UTF-8");
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return refuse("is not JSON");
    }
    return validatePitchDeck(parsed);
  } catch {
    return refuse("could not be read");
  }
}
