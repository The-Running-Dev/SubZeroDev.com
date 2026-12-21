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
// The diagram a section is drawn as (S32). A closed list of names: a word says which composition the
// page uses and carries no styling, markup or address.
export type DeckVisual =
  | "hero" | "paths" | "credentials" | "proof" | "groups" | "families" | "layers"
  | "workflow" | "channels" | "showcase" | "grid" | "concepts" | "lanes" | "invitation";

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
  readonly visual?: DeckVisual; // optional: a section without one is drawn from its layout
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

    const maxStringLength = 1200;
    const maxListLength = 24;
    const maxSections = 40;
    const maxIdLength = 64;
    const maxUnknownReported = 5;
    const statuses = ["available", "preview", "in-development", "proposed", "concept"];
    const layouts = ["title", "statement", "cards", "columns", "close"];
    const visuals = [
      "hero", "paths", "credentials", "proof", "groups", "families", "layers",
      "workflow", "channels", "showcase", "grid", "concepts", "lanes", "invitation",
    ];
    const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
    const controlCharacter = /[\u0000-\u001f\u007f-\u009f]/;
    const loneSurrogate = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;

    const own = (o: object, k: string | symbol): boolean => Object.prototype.hasOwnProperty.call(o, k);
    // Whether a prototype is some realm's Object.prototype. Cross-realm safe: nothing here compares
    // against this realm's intrinsics.
    const isObjectPrototype = (p: object | null): boolean =>
      p !== null &&
      Object.getPrototypeOf(p) === null &&
      own(p, "hasOwnProperty") &&
      own(p, "isPrototypeOf");
    const isPlainObject = (v: unknown): v is object => {
      if (typeof v !== "object" || v === null || Array.isArray(v)) return false;
      const proto = Object.getPrototypeOf(v);
      return proto === null || isObjectPrototype(proto);
    };
    const isPlainArray = (v: unknown): v is unknown[] => {
      if (!Array.isArray(v)) return false;
      const proto = Object.getPrototypeOf(v);
      // Array.prototype is itself an array, which no subclass's or forged prototype is.
      return proto !== null && Array.isArray(proto) && isObjectPrototype(Object.getPrototypeOf(proto));
    };

    // One own, enumerable data property's value, or undefined if the property is any other kind.
    const dataValue = (o: object, k: string): unknown => {
      const d = Object.getOwnPropertyDescriptor(o, k);
      return d !== undefined && d.enumerable === true && own(d, "value") ? d.value : undefined;
    };

    // An object as a null-prototype snapshot of its own data properties, or null after reporting.
    // Inherited values are invisible to the snapshot, and an accessor, a non-enumerable property, a
    // symbol key or an unnamed key is a fault, so no getter is ever run.
    const fields = (v: unknown, allowed: string[], path: string): Record<string, unknown> | null => {
      if (!isPlainObject(v)) {
        fault(path, "must be a plain JSON object");
        return null;
      }
      const snapshot: Record<string, unknown> = Object.create(null);
      let unknown = 0;
      for (const key of Reflect.ownKeys(v)) {
        if (typeof key === "symbol" || !allowed.includes(key)) {
          if (unknown < maxUnknownReported) {
            fault(typeof key === "symbol" ? path : path === "" ? key : path + "." + key, "is not a field of this object");
          }
          unknown++;
          continue;
        }
        const at = path === "" ? key : path + "." + key;
        const d = Object.getOwnPropertyDescriptor(v, key);
        if (d === undefined || d.enumerable !== true || !own(d, "value")) {
          fault(at, "must be a plain enumerable data property");
          continue;
        }
        snapshot[key] = d.value;
      }
      return snapshot;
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
      if (loneSurrogate.test(v)) {
        fault(path, "must not contain an unpaired surrogate");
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
      if (own(o, key)) checkString(o[key], path + "." + key);
    };

    const checkStatus = (o: Record<string, unknown>, path: string): void => {
      if (!own(o, "status")) return;
      const status = o.status;
      if (typeof status !== "string" || !statuses.includes(status)) {
        fault(path + ".status", "must be one of " + statuses.join(", "));
      }
    };

    // A list that is present: a plain array of 1 to `max` entries, each an own data property and nothing
    // else on it. The length is read first, so an oversized list is refused without visiting its entries.
    // Returns the entries, or null after reporting.
    const checkList = (v: unknown, path: string, max: number): unknown[] | null => {
      if (!isPlainArray(v)) {
        fault(path, "must be a plain list");
        return null;
      }
      const length = v.length;
      if (length === 0) {
        fault(path, "is present and empty");
        return null;
      }
      if (length > max) {
        fault(path, "has " + length + " entries; at most " + max + " are allowed");
        return null;
      }
      if (Reflect.ownKeys(v).length !== length + 1) {
        fault(path, "must hold only its entries");
        return null;
      }
      const entries: unknown[] = [];
      for (let i = 0; i < length; i++) {
        const d = Object.getOwnPropertyDescriptor(v, String(i));
        if (d === undefined || d.enumerable !== true || !own(d, "value")) {
          fault(path + "[" + i + "]", "must be a plain enumerable data property");
          return null;
        }
        entries.push(d.value);
      }
      return entries;
    };

    const optionalStrings = (o: Record<string, unknown>, key: string, path: string): void => {
      if (!own(o, key)) return;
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
      const ours = host === "subzerodev.com" || host.endsWith(".subzerodev.com");
      const repositories =
        host === "github.com" &&
        (url.pathname.startsWith("/The-Running-Dev/") || url.pathname.startsWith("/AbsoluteZeroDev/"));
      if (!ours && !repositories) fault(path, "is not on an approved host");
    };

    const checkLinks = (o: Record<string, unknown>, path: string): void => {
      if (!own(o, "links")) return;
      const list = checkList(o.links, path + ".links", maxListLength);
      if (list === null) return;
      for (let i = 0; i < list.length; i++) {
        const at = path + ".links[" + i + "]";
        const link = fields(list[i], ["label", "href"], at);
        if (link === null) continue;
        checkString(link.label, at + ".label");
        checkHref(link.href, at + ".href");
      }
    };

    const checkItem = (v: unknown, path: string): void => {
      const item = fields(v, ["title", "status", "text", "points", "links"], path);
      if (item === null) return;
      checkString(item.title, path + ".title");
      checkStatus(item, path);
      optionalString(item, "text", path);
      optionalStrings(item, "points", path);
      checkLinks(item, path);
    };

    const checkSection = (section: Record<string, unknown>, path: string): void => {
      checkString(section.label, path + ".label");
      checkString(section.heading, path + ".heading");
      optionalStrings(section, "lead", path);
      optionalStrings(section, "points", path);
      optionalStrings(section, "closing", path);
      if (own(section, "steps")) {
        const steps = checkList(section.steps, path + ".steps", maxListLength);
        if (steps !== null) {
          for (let i = 0; i < steps.length; i++) {
            const at = path + ".steps[" + i + "]";
            const step = fields(steps[i], ["label", "status"], at);
            if (step === null) continue;
            checkString(step.label, at + ".label");
            checkStatus(step, at);
          }
        }
      }
      if (own(section, "items")) {
        const items = checkList(section.items, path + ".items", maxListLength);
        if (items !== null) {
          for (let i = 0; i < items.length; i++) checkItem(items[i], path + ".items[" + i + "]");
        }
      } else if (section.layout === "cards" || section.layout === "columns") {
        fault(path + ".items", "is required by the " + section.layout + " layout");
      }
      checkLinks(section, path);
    };

    const failed = (): PitchDeckResult => ({ ok: false, errors: errors as [PitchDeckFault, ...PitchDeckFault[]] });

    // schemaVersion first: any other value is one fault and nothing else is checked.
    if (!isPlainObject(raw)) {
      fault("", "must be a plain JSON object");
      return failed();
    }
    if (dataValue(raw, "schemaVersion") !== 1) {
      fault("schemaVersion", "must be 1");
      return failed();
    }

    const root = fields(raw, ["schemaVersion", "title", "description", "reviewedOn", "sections"], "");
    if (root === null) return failed();
    checkString(root.title, "title");
    checkString(root.description, "description");

    if (checkString(root.reviewedOn, "reviewedOn")) {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(root.reviewedOn as string);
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

    const sections = checkList(root.sections, "sections", maxSections);
    if (sections !== null) {
      const sectionFields = [
        "id", "layout", "visual", "label", "heading", "lead", "points", "steps", "items", "closing", "links",
      ];
      for (const section of sections) {
        if (isPlainObject(section)) {
          const id = dataValue(section, "id");
          if (typeof id === "string") ids.add(id);
        }
      }
      const seen = new Set<string>();
      for (let i = 0; i < sections.length; i++) {
        const at = "sections[" + i + "]";
        const section = fields(sections[i], sectionFields, at);
        if (section === null) continue;
        checkSection(section, at);

        const id = section.id;
        if (checkString(id, at + ".id")) {
          const text = id as string;
          if (text.length > maxIdLength || !idPattern.test(text)) {
            fault(at + ".id", "must be 1 to " + maxIdLength + " lower-case words joined by single hyphens");
          } else if (text === "contents") {
            fault(at + ".id", "is reserved for the page");
          } else if (seen.has(text)) {
            fault(at + ".id", "repeats an earlier section's id");
          }
          seen.add(text);
        }

        if (own(section, "visual")) {
          const visual = section.visual;
          if (typeof visual !== "string" || !visuals.includes(visual)) {
            fault(at + ".visual", "must be one of " + visuals.join(", "));
          }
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

    if (errors.length > 0) return failed();
    return { ok: true, value: raw as unknown as PitchDeck };
  } catch {
    return { ok: false, errors: [{ path: "", message: "could not be read" }] };
  }
}

export function readPitchDeck(bytes: Uint8Array): PitchDeckResult {
  const refuse = (message: string): PitchDeckResult => ({ ok: false, errors: [{ path: "", message }] });
  try {
    // The type and the length come from %TypedArray%'s own accessors, which read the view's internal
    // slots. Nothing on the instance can change them: not `length`, not `byteLength`, not a
    // Symbol.toStringTag. They are the same functions in every realm, and take another realm's arrays.
    const intrinsics = Object.getPrototypeOf(Uint8Array.prototype);
    const typeOf = Object.getOwnPropertyDescriptor(intrinsics, Symbol.toStringTag)?.get;
    const lengthOf = Object.getOwnPropertyDescriptor(intrinsics, "byteLength")?.get;
    if (typeOf === undefined || lengthOf === undefined) return refuse("could not be read");
    if (typeOf.call(bytes) !== "Uint8Array") return refuse("must be a Uint8Array");
    const length = lengthOf.call(bytes) as number;
    if (length > pitchDeckMaxBytes) {
      return refuse("is " + length + " bytes; at most " + pitchDeckMaxBytes + " are allowed");
    }
    // One bounded copy, made from the view's own contents; every later read is of the copy.
    const copy = new Uint8Array(bytes);
    if (copy.length >= 3 && copy[0] === 0xef && copy[1] === 0xbb && copy[2] === 0xbf) {
      return refuse("must not start with a byte-order mark");
    }
    let text: string;
    try {
      text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(copy);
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
