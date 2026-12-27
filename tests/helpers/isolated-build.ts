// The real build command, `tools/build-app.mjs`, run in a throwaway copy of the repository, so a test
// can change the documents under `site/` without touching the ones in the tree. The command finds
// `site/` from its own location, so the copy builds the copy.

import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const repoRoot = resolve(import.meta.dirname, "../..");
const copied = [
  "src",
  "worker",
  "tools",
  "Dockerfile",
  "package.json",
  "tsconfig.json",
  "site/projects.json",
  "site/testimonials.json",
  "site/pitch-deck.pin.json",
  "site/contact-channels.json",
  "site/live-projects.json",
  "site/live-projects",
  "site/generated/pitch-deck.baseline.json",
];

export interface IsolatedBuild {
  readonly root: string;
  /** Write one file of the copy; a string is written as it is, anything else as JSON. */
  write(path: string, content: unknown): void;
  remove(path: string): void;
  run(extra?: { preload?: string; env?: Record<string, string> }): {
    status: number | null;
    stderr: string;
    /** Every `.html` file in the copy's `site/dist`, forward slashes. */
    documents: string[];
  };
  dispose(): void;
}

export function isolatedBuild(): IsolatedBuild {
  const root = mkdtempSync(join(tmpdir(), "szd-build-"));
  mkdirSync(join(root, "site/generated"), { recursive: true });
  for (const path of copied) cpSync(join(repoRoot, path), join(root, path), { recursive: true });
  // The copy publishes no application: these tests change the other documents.
  writeFileSync(join(root, "site/applications.pin.json"), "{}");
  symlinkSync(join(repoRoot, "node_modules"), join(root, "node_modules"), "junction");
  return {
    root,
    write: (path, content) => writeFileSync(join(root, path), typeof content === "string" ? content : JSON.stringify(content)),
    remove: (path) => rmSync(join(root, path), { force: true }),
    run: (extra = {}) => {
      const dist = join(root, "site/dist");
      rmSync(dist, { recursive: true, force: true });
      const result = spawnSync(
        process.execPath,
        [...(extra.preload === undefined ? [] : ["--require", extra.preload]), join(root, "tools/build-app.mjs")],
        { cwd: root, encoding: "utf8", env: { ...process.env, GITHUB_SHA: "a".repeat(40), ...extra.env } },
      );
      const documents = existsSync(dist)
        ? readdirSync(dist, { recursive: true }).map((e) => String(e).replaceAll("\\", "/")).filter((e) => e.endsWith(".html"))
        : [];
      return { status: result.status, stderr: result.stderr, documents };
    },
    dispose: () => rmSync(root, { recursive: true, force: true }),
  };
}
