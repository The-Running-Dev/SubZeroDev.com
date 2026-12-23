import { execFileSync } from "node:child_process";
import { mkdtemp, realpath, rm } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import type { TestProject } from "vitest/node";
import { finalizeArtifact } from "../../src/artifact";

declare module "vitest" {
  interface ProvidedContext { legacyDistDir: string }
}

export default async function setup(project: TestProject) {
  // npm run build has already finalized the tree that image and Pages jobs will publish.
  execFileSync(process.execPath, ["tools/check-app.mjs"], { stdio: "inherit" });
  // Keep the old DOM, offline, and live-reader fixture contracts covered in their own tree.
  const generated = await realpath(resolve("site/generated"));
  const fixture = await mkdtemp(join(generated, "legacy-verification-"));
  const outputDir = join(fixture, "dist");
  const clean = async () => {
    if (dirname(await realpath(fixture)) === generated) await rm(fixture, { recursive: true, force: true, maxRetries: 5 });
  };
  try {
    execFileSync(process.execPath, [
      "node_modules/subzerodev-platform-ui-landing-page/dist/cli.js", "build", "--out-dir", outputDir,
    ], { stdio: "inherit", env: { ...process.env, SUBZERODEV_CONTACT_PREVIEW: "0" } });
    const result = await finalizeArtifact({ outputDir, serverConfigDir: join(fixture, "server"), commit: process.env.GITHUB_SHA ?? "" });
    if (!result.ok) throw new Error(JSON.stringify(result.errors));
    project.provide("legacyDistDir", outputDir);
    return clean;
  } catch (error) {
    await clean();
    throw error;
  }
}
