import { execFileSync } from "node:child_process";
import { cp, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { drawDiagrams } from "./draw-diagrams.mjs";
import { pinnedApplicationDocuments } from "./lib/applications.mjs";
import { replacePreview } from "./preview-output.mjs";

if (!process.env.GITHUB_SHA) {
  process.env.GITHUB_SHA = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
}
process.env.NODE_ENV = "production";

const preview = process.argv.includes("--preview");
// Application pages come from the documents `site/applications.pin.json` names. A preview may draw the
// made-up samples in their place.
const samples = process.argv.includes("--sample-applications");
if (samples && !preview) throw new Error("--sample-applications needs --preview.");
// `--applications <directory>` draws private documents kept outside this repository, in a preview only.
const from = process.argv.indexOf("--applications");
if (from >= 0 && !preview) throw new Error("--applications needs --preview.");
const directory = from >= 0 ? process.argv[from + 1] : undefined;
if (from >= 0 && (!directory || directory.startsWith("--"))) throw new Error("--applications needs a directory.");
// `--applications-pin <file>` holds a preview of private documents to their names and digests, in the
// release pin's form. It is a private file: what it names is never copied into the release pin.
const pinned = process.argv.indexOf("--applications-pin");
if (pinned >= 0 && from < 0) throw new Error("--applications-pin needs --applications.");
const pin = pinned >= 0 ? process.argv[pinned + 1] : undefined;
if (pinned >= 0 && (!pin || pin.startsWith("--"))) throw new Error("--applications-pin needs a file.");
const localContact = preview && process.argv.includes("--contact-preview");
const contact = localContact ? { mode: "local" } : preview
  ? { mode: "demo" }
  : { mode: "cloudflare", origins: ["https://subzerodev.com", "https://www.subzerodev.com"] };
const site = await realpath(fileURLToPath(new URL("../site", import.meta.url)));
await mkdir(join(site, "generated"), { recursive: true });
const generated = await realpath(join(site, "generated"));
const staging = await mkdtemp(join(generated, ".app-build-"));
const vite = await createServer({
  configFile: false,
  mode: "production",
  appType: "custom",
  server: { middlewareMode: true, hmr: false, watch: null },
});
try {
  const { buildApp } = await vite.ssrLoadModule("/src/app/build.tsx");
  const applications = [];
  const readDocument = async (file) => ({ file, text: await readFile(file, "utf8") });
  const documents = samples
    ? await Promise.all(["platform", "docs"].map((name) => readDocument(fileURLToPath(new URL(`../tests/fixtures/application-${name}.json`, import.meta.url)))))
    : directory === undefined ? await pinnedApplicationDocuments() : [];
  if (pin !== undefined) {
    documents.push(...await pinnedApplicationDocuments({ pin, directory }));
  } else if (directory !== undefined) {
    documents.push(...await Promise.all((await readdir(directory)).filter((name) => name.endsWith(".json")).sort().map((name) => readDocument(join(directory, name)))));
  }
  if (documents.length) {
    const { readApplication } = await vite.ssrLoadModule("/src/content/application.ts");
    // A pinned document's text is the exact snapshot whose digest and slug passed the pin reader.
    for (const { file, text } of documents) {
      const result = readApplication(text);
      if (!result.ok) throw new Error(`${file}: ${JSON.stringify(result.errors)}`);
      applications.push(result.value);
    }
  }
  await buildApp(staging, process.env.GITHUB_SHA, contact, applications, await drawDiagrams(applications));
  if (preview) {
    const output = await replacePreview(generated, staging, from >= 0);
    console.log(from >= 0 ? `Private application preview (local review only): ${output}` : `React preview and Docker build context: ${output}`);
  } else {
    const dist = join(site, "dist");
    const existing = await lstat(dist).catch((error) => {
      if (error.code !== "ENOENT") throw error;
    });
    if (existing) {
      if (!existing.isDirectory() || await realpath(dist) !== dist) throw new Error(`Unexpected build output at ${dist}`);
      await rm(dist, { recursive: true, maxRetries: 5 });
    }
    await cp(join(staging, "site"), site, { recursive: true });
    console.log(`Production React artifact: ${dist}`);
  }
} finally {
  await vite.close();
  // A successful preview promotion moves staging away; a failed build leaves it to clean up.
  const remaining = await lstat(staging).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (remaining) {
    if (!remaining.isDirectory() || await realpath(staging) !== staging || dirname(staging) !== generated) throw new Error(`Unexpected staging output: ${staging}`);
    await rm(staging, { recursive: true, force: true, maxRetries: 5 });
  }
}
