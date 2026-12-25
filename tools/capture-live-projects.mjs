// Takes the pictures on /in-the-wild/, one per project listed in site/live-projects.json, from each
// project's address in site/projects.json
// or in that file's `sites`. Run by hand when a site changes; the build reads the
// committed files and reaches no network. `node tools/capture-live-projects.mjs [project-id …]`
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const read = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"));
const { groups, sites = {} } = await read("../site/live-projects.json");
const { projects } = await read("../site/projects.json");
const only = process.argv.slice(2);
const ids = groups.flatMap((group) => group.projects).filter((id) => !only.length || only.includes(id));

const browser = await chromium.launch();
try {
  for (const id of ids) {
    // Half the device scale: a 1280x800 desktop layout saved as a 640x400 picture.
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 0.5, colorScheme: "dark" });
    const url = sites[id]?.url ?? projects.find((project) => project.id === id).home.url;
    const response = await page.goto(url, { waitUntil: "networkidle", timeout: 45000 });
    if (!response?.ok()) throw new Error(`${id}: ${url} answered ${response?.status()}`);
    await page.waitForTimeout(2500);
    await page.screenshot({
      path: fileURLToPath(new URL(`../site/live-projects/${id}.jpg`, import.meta.url)),
      type: "jpeg",
      quality: 80,
    });
    await page.close();
    console.log(`${id}: ${url}`);
  }
} finally {
  await browser.close();
}
