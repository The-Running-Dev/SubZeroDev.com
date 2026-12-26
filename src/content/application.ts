// Content — an application document's types and the one definition of an acceptable one.
//
// This file contains no import of any kind, so `Data` can fetch it at a pinned commit as it does the
// pitch deck's. The rules are written out in design/20-contract.md § The application document.

export const applicationSchemaVersion = 1;
export const applicationMaxBytes = 1_048_576; // of the JSON text, in UTF-8

export const applicationDepths = ["overview", "evidence", "full"] as const;
export type ApplicationDepth = (typeof applicationDepths)[number];

export type ApplicationLink = { readonly label: string; readonly href: string };
export type ApplicationEvidence = {
  readonly id: string;
  readonly title: string;
  readonly access: "public" | "approved-summary" | "pending";
  readonly summary: string;
  readonly observedOn: string;
  readonly href?: string; // exactly when access is public
  readonly limitation?: string;
};
export type ApplicationClaim = {
  readonly id: string;
  readonly statement: string;
  readonly summary?: string; // the shorter wording the overview uses
  readonly kind: "verified-count" | "documented" | "measured" | "recollection" | "candidate-report" | "inference" | "proposed";
  readonly caveat?: string; // shown wherever the claim is
  readonly evidence: readonly string[]; // empty only for a proposed claim
};
export type ApplicationMetric = {
  readonly id: string;
  readonly value: string;
  readonly label: string;
  readonly scope: string;
  readonly asOf: string;
  readonly evidence: readonly string[];
};
export type ApplicationRequirement = { readonly id: string; readonly group: string; readonly text: string };
export type ApplicationMapping = {
  readonly requirement: string;
  readonly status: "direct" | "transferable" | "partial" | "pending";
  readonly summary: string;
  readonly claims: readonly string[];
  readonly boundary?: string;
};
export type ApplicationBlock =
  | { readonly id: string; readonly kind: "text"; readonly heading?: string; readonly paragraphs: readonly string[] }
  | { readonly id: string; readonly kind: "claims"; readonly heading?: string; readonly claims: readonly string[] }
  | { readonly id: string; readonly kind: "metrics"; readonly heading?: string; readonly metrics: readonly string[] }
  | { readonly id: string; readonly kind: "requirements"; readonly heading?: string; readonly requirements: readonly string[] }
  | { readonly id: string; readonly kind: "list"; readonly heading?: string; readonly items: readonly string[]; readonly ordered?: boolean; readonly start?: number }
  // Mermaid source is kept verbatim; the renderer draws its supported subset and exposes a data/source fallback.
  | { readonly id: string; readonly kind: "diagram"; readonly heading?: string; readonly caption: string; readonly source: string }
  | { readonly id: string; readonly kind: "table"; readonly heading?: string; readonly caption: string; readonly columns: readonly string[]; readonly rows: readonly (readonly string[])[] };
export type ApplicationSection = { readonly id: string; readonly title: string; readonly level?: 2 | 3 | 4 | 5 | 6; readonly optional?: boolean; readonly blocks: readonly ApplicationBlock[] };
// A shorter depth either picks blocks of the full one, or has sections written for it.
export type ApplicationView = { readonly readingTime: string; readonly blocks?: readonly string[]; readonly sections?: readonly ApplicationSection[] };

export type Application = {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly slug: string; // the page is /applications/<slug>/
  readonly title: string; // the page's h1
  readonly description: string;
  readonly reviewedOn: string;
  readonly role: { readonly company: string; readonly title: string; readonly retrievedOn: string; readonly postingUrl?: string };
  readonly links: readonly ApplicationLink[];
  readonly evidence: readonly ApplicationEvidence[];
  readonly claims: readonly ApplicationClaim[];
  readonly metrics: readonly ApplicationMetric[];
  readonly requirements: readonly ApplicationRequirement[];
  readonly mappings: readonly ApplicationMapping[];
  readonly sections: readonly ApplicationSection[];
  readonly views: { readonly overview: ApplicationView; readonly evidence: ApplicationView; readonly full: { readonly readingTime: string } };
};

export type ApplicationFault = { readonly path: string; readonly message: string };
export type ApplicationResult =
  | { readonly ok: true; readonly value: Application }
  | { readonly ok: false; readonly errors: readonly [ApplicationFault, ...ApplicationFault[]] };

function isCanonicalHttps(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password && parsed.href === value;
  } catch {
    return false;
  }
}

type ApplicationInline =
  | { readonly kind: "text" | "bold" | "emphasis" | "code"; readonly text: string }
  | { readonly kind: "link"; readonly text: string; readonly label: string; readonly href: string; readonly canonical: boolean };

// Validation and rendering must recognize exactly the same marks. Unsupported syntax stays text;
// a recognized https link must pass the same URL rule as an explicit evidence or application link.
export function parseApplicationInline(text: string): readonly ApplicationInline[] {
  return text.split(/(\[[^\]]+\]\(https:\/\/[^\s)]+\)|`[^`]+`|\*\*[^*]+\*\*|(?<!\*)\*[^*]+\*(?!\*))/).map<ApplicationInline>((part) => {
    const link = /^\[([^\]]+)\]\((https:\/\/[^\s)]+)\)$/.exec(part);
    if (link) {
      const href = link[2]!;
      return { kind: "link", text: part, label: link[1]!, href, canonical: isCanonicalHttps(href) };
    }
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) return { kind: "bold", text: part.slice(2, -2) };
    if (/^\*[^*]+\*$/.test(part)) return { kind: "emphasis", text: part.slice(1, -1) };
    if (/^`[^`]+`$/.test(part)) return { kind: "code", text: part.slice(1, -1) };
    return { kind: "text", text: part };
  });
}

export function readApplication(json: string): ApplicationResult {
  const errors: ApplicationFault[] = [];
  const fault = (path: string, message: string): void => {
    errors.push({ path, message });
  };
  const failed = (): ApplicationResult => ({ ok: false, errors: errors as [ApplicationFault, ...ApplicationFault[]] });

  if (new TextEncoder().encode(json).length > applicationMaxBytes) {
    fault("", `must be at most ${applicationMaxBytes} bytes`);
    return failed();
  }
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    fault("", "is not JSON");
    return failed();
  }

  // Each shape reports its own faults. `raw` came from JSON.parse, so it holds plain data only.
  type Shape = (value: unknown, path: string) => void;
  type Field = Shape | { readonly optional: Shape };
  const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  const text: Shape = (value, path) => {
    if (typeof value !== "string" || value.trim() === "") fault(path, "must be a non-empty string");
    else if (value.length > 4000) fault(path, "must be at most 4000 characters");
    else if (/[\u0000-\u001f\u007f-\u009f]/.test(value)) fault(path, "must have no control characters");
  };
  const id: Shape = (value, path) => {
    if (typeof value !== "string" || value.length > 64 || !idPattern.test(value)) fault(path, "must be a lowercase hyphenated id");
  };
  const date: Shape = (value, path) => {
    const time = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? Date.parse(`${value}T00:00:00Z`) : NaN;
    if (Number.isNaN(time) || new Date(time).toISOString().slice(0, 10) !== value) fault(path, "must be a YYYY-MM-DD date");
  };
  const url: Shape = (value, path) => {
    if (!isCanonicalHttps(value)) fault(path, "must be a canonical https address without credentials");
  };
  const inlineText: Shape = (value, path) => {
    text(value, path);
    if (typeof value !== "string" || value.length > 4000) return;
    for (const mark of parseApplicationInline(value)) {
      if (mark.kind === "link" && !mark.canonical) fault(path, "inline link must be a canonical https address without credentials");
    }
  };
  const oneOf = (...allowed: readonly (string | number)[]): Shape => (value, path) => {
    if (!allowed.includes(value as string)) fault(path, `must be one of: ${allowed.join(", ")}`);
  };
  const list = (item: Shape, min = 0, max = 500): Shape => (value, path) => {
    if (!Array.isArray(value) || value.length < min || value.length > max) fault(path, `must be a list of ${min} to ${max} entries`);
    else value.forEach((entry, index) => item(entry, `${path}[${index}]`));
  };
  const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
  const object = (fields: Readonly<Record<string, Field>>): Shape => (value, path) => {
    if (!isObject(value)) return fault(path, "must be an object");
    const at = (key: string) => (path ? `${path}.${key}` : key);
    for (const key of Object.keys(value)) if (!Object.hasOwn(fields, key)) fault(at(key), "is not a field of this object");
    for (const [key, field] of Object.entries(fields)) {
      const present = Object.hasOwn(value, key);
      if (typeof field !== "function") {
        if (present) field.optional(value[key], at(key));
      } else if (!present) fault(at(key), "is required");
      else field(value[key], at(key));
    }
  };

  // Diagram source may contain tabs and line breaks (including Windows line endings).
  const source: Shape = (value, path) => {
    if (typeof value !== "string" || value.trim() === "" || value.length > 8000) fault(path, "must be 1 to 8000 characters");
    else if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(value)) fault(path, "must have no control characters except tabs and line breaks");
  };
  const ids = list(id);
  const heading = { optional: text };
  const boolean: Shape = (value, path) => { if (typeof value !== "boolean") fault(path, "must be boolean"); };
  const listStart: Shape = (value, path) => { if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 1 || value > 100000) fault(path, "must be an integer from 1 to 100000"); };
  const blockShapes: Readonly<Record<string, Shape>> = {
    text: object({ id, kind: text, heading, paragraphs: list(inlineText, 1) }),
    claims: object({ id, kind: text, heading, claims: list(id, 1) }),
    metrics: object({ id, kind: text, heading, metrics: list(id, 1) }),
    requirements: object({ id, kind: text, heading, requirements: list(id, 1) }),
    list: object({ id, kind: text, heading, items: list(inlineText, 1), ordered: { optional: boolean }, start: { optional: listStart } }),
    diagram: object({ id, kind: text, heading, caption: text, source }),
    table: object({ id, kind: text, heading, caption: text, columns: list(text, 1, 12), rows: list(list(inlineText, 1, 12), 1) }),
  };
  const block: Shape = (value, path) => {
    const kind = isObject(value) && typeof value["kind"] === "string" ? value["kind"] : "";
    if (!Object.hasOwn(blockShapes, kind)) return fault(`${path}.kind`, `must be one of: ${Object.keys(blockShapes).join(", ")}`);
    blockShapes[kind]!(value, path);
  };
  const section = object({ id, title: text, level: { optional: oneOf(2, 3, 4, 5, 6) }, optional: { optional: boolean }, blocks: list(block) });
  const view = object({ readingTime: text, blocks: { optional: list(id, 1) }, sections: { optional: list(section, 1, 128) } });

  object({
    schemaVersion: oneOf(applicationSchemaVersion),
    id,
    slug: id,
    title: text,
    description: text,
    reviewedOn: date,
    role: object({ company: text, title: text, retrievedOn: date, postingUrl: { optional: url } }),
    links: list(object({ label: text, href: url }), 0, 12),
    evidence: list(object({ id, title: text, access: oneOf("public", "approved-summary", "pending"), summary: text, observedOn: date, href: { optional: url }, limitation: { optional: text } })),
    claims: list(object({ id, statement: text, summary: { optional: text }, kind: oneOf("verified-count", "documented", "measured", "recollection", "candidate-report", "inference", "proposed"), caveat: { optional: text }, evidence: ids })),
    metrics: list(object({ id, value: text, label: text, scope: text, asOf: date, evidence: list(id, 1) })),
    requirements: list(object({ id, group: text, text })),
    mappings: list(object({ requirement: id, status: oneOf("direct", "transferable", "partial", "pending"), summary: text, claims: ids, boundary: { optional: text } })),
    sections: list(section, 1, 256),
    views: object({ overview: view, evidence: view, full: object({ readingTime: text }) }),
  })(raw, "");
  if (errors.length) return failed();

  // The shape holds, so what is left is what one part of the document says about another.
  const document = raw as Application;

  // Stable ids are unique across the document, not only within their own collections.
  const named = (entries: readonly (readonly [string, string])[]): void => {
    const seen = new Set<string>();
    for (const [name, path] of entries) {
      if (seen.has(name)) fault(path, `repeats the id "${name}"`);
      seen.add(name);
    }
  };
  const collections = ["evidence", "claims", "metrics", "requirements"] as const;
  const collection = (key: (typeof collections)[number]) => new Set(document[key].map((entry) => entry.id));
  const evidence = collection("evidence");
  const claims = collection("claims");
  const metrics = collection("metrics");
  const requirements = collection("requirements");
  const blocks = document.sections.flatMap((section, s) => section.blocks.map((entry, b) => ({ entry, path: `sections[${s}].blocks[${b}]` })));
  const views = ["overview", "evidence"] as const;
  const viewSections = views.flatMap((key) => (document.views[key].sections ?? []).map((entry, s) => ({ entry, path: `views.${key}.sections[${s}]` })));
  const viewBlocks = viewSections.flatMap(({ entry, path }) => entry.blocks.map((block, b) => ({ entry: block, path: `${path}.blocks[${b}]` })));
  named([
    ...viewSections.map(({ entry, path }) => [entry.id, `${path}.id`] as const),
    ...viewBlocks.map(({ entry, path }) => [entry.id, `${path}.id`] as const),
    [document.id, "id"],
    ...collections.flatMap((key) => document[key].map((entry, index) => [entry.id, `${key}[${index}].id`] as const)),
    ...document.sections.map((section, index) => [section.id, `sections[${index}].id`] as const),
    ...blocks.map(({ entry, path }) => [entry.id, `${path}.id`] as const),
  ]);

  const refer = (refs: readonly string[], known: Set<string>, path: string) => {
    refs.forEach((ref, index) => {
      if (!known.has(ref)) fault(`${path}[${index}]`, `names "${ref}", which does not exist`);
      if (refs.indexOf(ref) !== index) fault(`${path}[${index}]`, `names "${ref}" twice`);
    });
  };
  document.evidence.forEach((entry, index) => {
    if ((entry.access === "public") !== (entry.href !== undefined)) fault(`evidence[${index}].href`, "is required for public evidence and forbidden otherwise");
  });
  const supportedEvidence = new Set(document.evidence.filter((entry) => entry.access !== "pending").map((entry) => entry.id));
  const hasSupport = (refs: readonly string[]) => refs.some((ref) => supportedEvidence.has(ref));
  document.claims.forEach((claim, index) => {
    refer(claim.evidence, evidence, `claims[${index}].evidence`);
    if (claim.kind !== "proposed" && !hasSupport(claim.evidence)) fault(`claims[${index}].evidence`, "needs evidence that is not pending, unless the claim is proposed");
  });
  document.metrics.forEach((metric, index) => {
    refer(metric.evidence, evidence, `metrics[${index}].evidence`);
    if (!hasSupport(metric.evidence)) fault(`metrics[${index}].evidence`, "needs evidence that is not pending");
  });

  const supportedClaims = new Set(document.claims.filter((claim) => claim.kind !== "proposed" && hasSupport(claim.evidence)).map((claim) => claim.id));
  const mapped = new Set<string>();
  document.mappings.forEach((mapping, index) => {
    refer([mapping.requirement], requirements, `mappings[${index}].requirement`);
    refer(mapping.claims, claims, `mappings[${index}].claims`);
    if (mapped.has(mapping.requirement)) fault(`mappings[${index}].requirement`, `maps "${mapping.requirement}" twice`);
    mapped.add(mapping.requirement);
    if (mapping.status !== "pending" && !mapping.claims.some((ref) => supportedClaims.has(ref))) {
      fault(`mappings[${index}].claims`, "needs a non-proposed claim with non-pending evidence unless the mapping is pending");
    }
  });
  document.requirements.forEach((requirement, index) => {
    if (!mapped.has(requirement.id)) fault(`requirements[${index}]`, "has no mapping");
  });

  const shownRequirements = new Set<string>();
  const shownClaims = new Set<string>();
  const shownMetrics = new Set<string>();
  // Every block follows the same semantic rules, regardless of its reading depth.
  for (const { entry, path } of [...blocks, ...viewBlocks]) {
    if (entry.kind === "list" && entry.start !== undefined && !entry.ordered) fault(`${path}.start`, "requires an ordered list");
    if (entry.kind === "claims") refer(entry.claims, claims, `${path}.claims`);
    if (entry.kind === "metrics") refer(entry.metrics, metrics, `${path}.metrics`);
    if (entry.kind === "requirements") refer(entry.requirements, requirements, `${path}.requirements`);
    if (entry.kind === "table") {
      entry.rows.forEach((row, index) => {
        if (row.length !== entry.columns.length) fault(`${path}.rows[${index}]`, "must have one cell for each column");
      });
    }
  }
  // Showing evidence in an independently written view cannot satisfy full-dossier coverage.
  for (const { entry } of blocks) {
    if (entry.kind === "claims") for (const ref of entry.claims) shownClaims.add(ref);
    if (entry.kind === "metrics") for (const ref of entry.metrics) shownMetrics.add(ref);
    if (entry.kind === "requirements") for (const ref of entry.requirements) shownRequirements.add(ref);
  }
  // A claim may appear directly or through a requirement's evidence disclosure.
  // Every canonical claim, metric and requirement must be reachable in the full dossier.
  for (const mapping of document.mappings) {
    if (shownRequirements.has(mapping.requirement)) for (const ref of mapping.claims) shownClaims.add(ref);
  }
  document.requirements.forEach((requirement, index) => {
    if (!shownRequirements.has(requirement.id)) fault(`requirements[${index}]`, "appears in no block");
  });
  document.claims.forEach((claim, index) => {
    if (!shownClaims.has(claim.id)) fault(`claims[${index}]`, "appears in no block or shown requirement mapping");
  });
  document.metrics.forEach((metric, index) => {
    if (!shownMetrics.has(metric.id)) fault(`metrics[${index}]`, "appears in no block");
  });

  const blockIds = new Set(blocks.map(({ entry }) => entry.id));
  for (const key of views) {
    const { blocks: picked, sections: own } = document.views[key];
    if ((picked === undefined) === (own === undefined)) fault(`views.${key}`, "needs either blocks or sections");
    if (picked) refer(picked, blockIds, `views.${key}.blocks`);
  }

  return errors.length ? failed() : { ok: true, value: document };
}

export type ProjectedSection = ApplicationSection;

// What one reading depth shows. The full depth is every section as written. A shorter depth is the
// blocks its view names, in the view's order, each under the section it belongs to in the full one.
export function projectApplication(application: Application, depth: ApplicationDepth): readonly ProjectedSection[] {
  if (depth === "full") return application.sections;
  const own = application.views[depth].sections;
  if (own) return own;
  const owners = new Map(application.sections.flatMap((section) => section.blocks.map((block) => [block.id, { section, block }] as const)));
  const projected: { id: string; title: string; level?: 2 | 3 | 4 | 5 | 6; optional?: boolean; blocks: ApplicationBlock[] }[] = [];
  for (const ref of application.views[depth].blocks ?? []) {
    const { section, block } = owners.get(ref)!;
    const last = projected.at(-1);
    if (last?.id === section.id) last.blocks.push(block);
    else projected.push({ id: section.id, title: section.title, ...(section.level === undefined ? {} : { level: section.level }), ...(section.optional === undefined ? {} : { optional: section.optional }), blocks: [block] });
  }
  return projected;
}
