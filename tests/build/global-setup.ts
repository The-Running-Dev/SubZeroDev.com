import { execFileSync } from "node:child_process";

export default function setup() {
  // `npm run build` has already finalized the tree the image and Pages jobs publish, and every test
  // here reads that tree (`V23`).
  execFileSync(process.execPath, ["tools/check-app.mjs"], { stdio: "inherit" });
}
