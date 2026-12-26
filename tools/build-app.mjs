import { execFileSync } from "node:child_process";
import { cp, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

if (!process.env.GITHUB_SHA) {
  process.env.GITHUB_SHA = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
}
process.env.NODE_ENV = "production";

const preview = process.argv.includes("--preview");
// Application pages are drawn from the made-up samples, in a preview only: the release site has no
// approved document to publish yet.
const samples = process.argv.includes("--sample-applications");
if (samples && !preview) throw new Error("--sample-applications needs --preview.");
// `--applications <directory>` draws private documents kept outside this repository, in a preview only.
const from = process.argv.indexOf("--applications");
if (from >= 0 && !preview) throw new Error("--applications needs --preview.");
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
  const files = samples
    ? ["platform", "docs"].map((name) => fileURLToPath(new URL(`../tests/fixtures/application-${name}.json`, import.meta.url)))
    : [];
  if (from >= 0) {
    const directory = process.argv[from + 1];
    files.push(...(await readdir(directory)).filter((name) => name.endsWith(".json")).map((name) => join(directory, name)));
  }
  if (files.length) {
    const { readApplication } = await vite.ssrLoadModule("/src/content/application.ts");
    for (const file of files) {
      const result = readApplication(await readFile(file, "utf8"));
      if (!result.ok) throw new Error(`${file}: ${JSON.stringify(result.errors)}`);
      applications.push(result.value);
    }
  }
  await buildApp(staging, process.env.GITHUB_SHA, contact, applications);
  if (preview) {
    const output = join(generated, "app-preview");
    await cp(staging, output, { recursive: true });
    console.log(`React preview and Docker build context: ${output}`);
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
  if (dirname(await realpath(staging)) === generated) {
    await rm(staging, { recursive: true, force: true, maxRetries: 5 });
  }
}
