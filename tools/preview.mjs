// Builds the React preview and serves it locally, rebuilding on source changes.
// Reuses the S8 browser-capture harness's static server
// (tests/build/static-server.ts) rather than a second implementation — same
// try_files/404 semantics serverConfig() gives nginx (design/90-decisions.md,
// 2026-08-06). The server itself never needs restarting: it reads site/dist
// fresh off disk per request, so a rebuild is all a change needs — refresh
// the browser tab afterward.
//
// GITHUB_SHA defaults to the current commit if unset — a dev convenience;
// the build refuses to run without a forty-hex commit id.

import { execFileSync } from "node:child_process";
import { watch } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { startStaticServer } from "../tests/build/static-server.ts";
import { previewOutputName } from "./preview-output.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const from = process.argv.indexOf("--applications");
const directory = from >= 0 ? process.argv[from + 1] : undefined;
if (from >= 0 && (!directory || directory.startsWith("--"))) throw new Error("--applications needs a directory.");
const input = directory === undefined ? undefined : resolve(directory);
const distDir = fileURLToPath(new URL(`../site/generated/${previewOutputName(input !== undefined)}/site/dist`, import.meta.url));

if (!process.env.GITHUB_SHA) {
  process.env.GITHUB_SHA = execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim();
}

const cli = fileURLToPath(new URL("./build-app.mjs", import.meta.url));

function build() {
  const startedAt = Date.now();
  try {
    // The pitch deck baseline must match the pin; this says what to run when it does not.
    execFileSync(process.execPath, [fileURLToPath(new URL("./check-pitch-deck-baseline.mjs", import.meta.url))], {
      cwd: root,
      stdio: "inherit",
    });
    execFileSync(process.execPath, [cli, "--preview", ...(input === undefined ? [] : ["--applications", input])], { cwd: root, stdio: "inherit" });
    console.log(`Built in ${Date.now() - startedAt}ms.`);
    return true;
  } catch {
    console.error("Build failed — see above.");
    return false;
  }
}

// Never serve a previous tree of unknown provenance on startup (including a legacy mixed-mode tree).
if (!build()) throw new Error("Initial preview build failed; not starting the server.");
const server = await startStaticServer(distDir);
console.log(`${input === undefined ? "React preview" : "Private application preview"} at ${server.url}`);
console.log("Watching src/ and data inputs — rebuilds on change. Ctrl+C to stop.");

let pending = null;
function scheduleRebuild() {
  clearTimeout(pending);
  pending = setTimeout(() => {
    if (!build()) console.error("Serving the last successful build of this preview mode.");
  }, 150);
}

const watchers = [
  watch(fileURLToPath(new URL("../src", import.meta.url)), { recursive: true }, scheduleRebuild),
  watch(fileURLToPath(new URL("../site/pitch-deck.pin.json", import.meta.url)), scheduleRebuild),
  watch(fileURLToPath(new URL("../site/projects.json", import.meta.url)), scheduleRebuild),
  watch(fileURLToPath(new URL("../site/testimonials.json", import.meta.url)), scheduleRebuild),
  ...(input === undefined ? [] : [watch(input, scheduleRebuild)]),
];

process.on("SIGINT", async () => {
  clearTimeout(pending);
  for (const watcher of watchers) watcher.close();
  await server.close();
  process.exit(0);
});
