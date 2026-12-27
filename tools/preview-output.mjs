// Each mode owns its own complete tree. A private application preview is never the ordinary
// preview/Docker context. Both are promoted only after the staging build has succeeded.
import { lstat, mkdtemp, realpath, rename, rm, rmdir } from "node:fs/promises";
import { dirname, join } from "node:path";

export const previewOutputName = (privateApplications) => privateApplications ? "application-preview" : "app-preview";

export async function replacePreview(generated, staging, privateApplications) {
  const output = join(generated, previewOutputName(privateApplications));
  if (dirname(await realpath(staging)) !== generated) throw new Error(`Unexpected preview staging tree: ${staging}`);
  const existing = await lstat(output).catch((error) => {
    if (error.code !== "ENOENT") throw error;
  });
  if (!existing) {
    await rename(staging, output);
    return output;
  }
  if (!existing.isDirectory() || await realpath(output) !== output) throw new Error(`Unexpected preview output: ${output}`);

  // Move the previous complete tree aside, then promote the complete replacement. If promotion
  // fails, restore the previous tree; if restoration itself fails, retain the backup for recovery.
  const backup = await mkdtemp(join(generated, ".preview-previous-"));
  const previous = join(backup, "preview");
  try {
    await rename(output, previous);
  } catch (error) {
    await rmdir(backup);
    throw error;
  }
  try {
    await rename(staging, output);
  } catch (error) {
    try {
      await rename(previous, output);
      await rmdir(backup);
    } catch (rollback) {
      throw new AggregateError([error, rollback], `Preview promotion and rollback failed; recovery tree: ${backup}`);
    }
    throw error;
  }
  if (dirname(await realpath(backup)) !== generated) throw new Error(`Unexpected previous preview tree: ${backup}`);
  await rm(backup, { recursive: true, maxRetries: 5 });
  return output;
}
