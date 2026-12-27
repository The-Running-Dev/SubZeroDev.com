// Mermaid draws each diagram in a headless browser with the network off, and the page carries the
// result inline, so showing it costs no request and runs no script. The answer holds, for each
// application, its drawings by block id.
import { createRequire } from "node:module";
import { chromium } from "playwright";

function diagramBlocks(application) {
  const sections = [...application.sections, ...(application.views.overview.sections ?? []), ...(application.views.evidence.sections ?? [])];
  return sections.flatMap((section) => section.blocks.filter((block) => block.kind === "diagram"));
}

// A source Mermaid cannot read fails the build. No browser starts for documents without diagrams.
export async function drawDiagrams(applications) {
  const blocks = applications.map(diagramBlocks);
  if (blocks.every((list) => list.length === 0)) return applications.map(() => ({}));
  const mermaid = createRequire(import.meta.url).resolve("mermaid/dist/mermaid.min.js");
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.route("**/*", (route) => route.abort());
    await page.setContent("<!doctype html><body></body>");
    await page.addScriptTag({ path: mermaid });
    await page.evaluate(() => {
      window.mermaid.initialize({
        startOnLoad: false, securityLevel: "strict", theme: "neutral", deterministicIds: true,
        // Text stays SVG text, which an image draws the same everywhere.
        htmlLabels: false, flowchart: { htmlLabels: false }, fontFamily: "Verdana, Geneva, sans-serif",
        // The neutral theme's bars are near white; charts get a colour that reads, and room for names.
        themeVariables: { xyChart: { plotColorPalette: "#2f6f9f" } }, xyChart: { width: 900, height: 500 },
      });
    });
    const results = [];
    let count = 0;
    for (const [index, list] of blocks.entries()) {
      const drawn = {};
      for (const block of list) {
        const name = `diagram-${count++}`;
        const result = await page.evaluate(async ([id, source]) => {
          const { svg } = await window.mermaid.render(id, source);
          const holder = document.createElement("div");
          holder.innerHTML = svg;
          const element = holder.querySelector("svg");
          const [, , width, height] = element.getAttribute("viewBox").split(/[\s,]+/).map(Number);
          element.setAttribute("width", String(Math.ceil(width)));
          element.setAttribute("height", String(Math.ceil(height)));
          element.style.removeProperty("max-width");
          return { svg: new XMLSerializer().serializeToString(element), width: Math.ceil(width), height: Math.ceil(height) };
        }, [name, block.source]).catch((error) => {
          throw new Error(`${applications[index].id}: diagram "${block.id}" (${block.caption}): ${error.message.split("\n")[0]}`);
        });
        drawn[block.id] = { src: `data:image/svg+xml,${encodeURIComponent(result.svg)}`, width: result.width, height: result.height };
      }
      results.push(drawn);
    }
    return results;
  } finally {
    await browser.close();
  }
}
