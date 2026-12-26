// The release site's application pages come from documents `Data` publishes, each pinned by commit and
// digest in `site/applications.pin.json`. Shared by the fetch, which is the only networked step, and the
// build, which trusts only the pin.
import { createHash } from "node:crypto";
import { lstat, mkdir, readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
export const applicationsPinPath = resolve(repoRoot, "site/applications.pin.json");
export const applicationsDirectory = resolve(repoRoot, "site/generated/applications");
// The host, the repository and the folder are constants, so the pin can only choose among commits of `Data`.
export const defaultRawBase = "https://raw.githubusercontent.com/The-Running-Dev/Data";

export const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");

// The pin is an object from a document's name to exactly a commit and a SHA-256.
export async function readApplicationPins(path = applicationsPinPath) {
  const pins = JSON.parse(await readFile(path, "utf8"));
  const bad = (name) => new Error(`The pin ${path} is malformed at "${name}": it needs a lowercase name, a commit and a sha256.`);
  if (pins === null || typeof pins !== "object" || Array.isArray(pins)) throw bad("(root)");
  return Object.entries(pins).map(([name, pin]) => {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || pin === null || typeof pin !== "object"
      || Object.keys(pin).sort().join() !== "commit,sha256"
      || !/^[0-9a-f]{40}$/.test(pin.commit) || !/^[0-9a-f]{64}$/.test(pin.sha256)) throw bad(name);
    return { name, ...pin };
  });
}

export async function fetchApplications({ pin = applicationsPinPath, out = applicationsDirectory, rawBase = defaultRawBase } = {}) {
  const pins = await readApplicationPins(pin);
  await mkdir(out, { recursive: true });
  for (const { name, commit, sha256 } of pins) {
    const url = `${rawBase}/${commit}/published/applications/${name}.json`;
    const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(30_000) });
    if (response.status !== 200) throw new Error(`Fetching ${url} answered ${response.status}, not 200.`);
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (digest(bytes) !== sha256) throw new Error(`${url} has digest ${digest(bytes)}, and the pin is ${sha256}.`);
    await writeFile(join(out, `${name}.json`), bytes);
  }
  return pins.length;
}

// A document is published under its own slug: another name would put one application at another's address.
export function assertNamedForSlug(file, name, text) {
  let slug;
  try { slug = JSON.parse(text)?.slug; } catch { throw new Error(`${file} is not JSON.`); }
  if (slug !== name) throw new Error(`${file} holds the slug ${JSON.stringify(slug)}, not "${name}".`);
}

// The fetched documents the pin names. Return the checked immutable text, never a pathname
// for the build to reopen after validation (the on-disk file can change in between).
export async function pinnedApplicationDocuments({ pin = applicationsPinPath, directory = applicationsDirectory } = {}) {
  return Promise.all((await readApplicationPins(pin)).map(async ({ name, sha256 }) => {
    const file = join(directory, `${name}.json`);
    const regular = await lstat(file).then((found) => found.isFile(), () => false);
    const bytes = regular ? await readFile(file) : null;
    if (bytes === null || digest(bytes) !== sha256) {
      throw new Error(`${file} is missing or is not the pinned document. Run \`npm run fetch-applications\`.`);
    }
    const text = bytes.toString("utf8");
    assertNamedForSlug(file, name, text);
    return Object.freeze({ file, text });
  }));
}
