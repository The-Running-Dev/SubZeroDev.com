import { chromium, type Browser, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { parseApplicationDiagram, type Diagram } from "../../src/content/application-diagram";
import { drawDiagrams } from "../../tools/draw-diagrams.mjs";
import { drawingErrors } from "../../tools/lib/drawing-check";

// Each pair is a made-up source and another that differs in one fact, so that its picture loads
// just as well and says something else.
const cases = {
  "a changed bar": ['xychart-beta\ntitle "T"\nx-axis ["a", "b"]\ny-axis "n" 0 --> 10\nbar [3, 7]', "bar [3, 7]", "bar [7, 3]"],
  "a changed line": ['xychart-beta\ntitle "T"\nx-axis ["a", "b"]\ny-axis "n" 0 --> 10\nbar [3, 7]\nline [4, 8]', "line [4, 8]", "line [4, 6]"],
  "a changed slice": ['pie showData\ntitle P\n"x" : 3\n"y" : 1', '"x" : 3', '"x" : 2'],
  "a reversed arrow": ['flowchart TD\nA["one"] --> B["two"]\nB --> C["three"]', "B --> C[\"three\"]", "C[\"three\"] --> B"],
  "a dotted arrow drawn solid": ['flowchart LR\nA["one"] -.->|maybe| B["two"]', "-.->", "-->"],
  "edge labels swapped between directed relationships": ['flowchart TD\nA["one"] -->|alpha| B["two"]\nB -->|bravo| C["three"]', "|alpha| B[\"two\"]\nB -->|bravo|", "|bravo| B[\"two\"]\nB -->|alpha|"],
  "axis categories swapped over the same bar values": ['xychart-beta\ntitle "T"\nx-axis ["left", "right"]\ny-axis "n" 0 --> 10\nbar [3, 7]', '["left", "right"]', '["right", "left"]'],
  "axis categories swapped over the same line values": ['xychart-beta\ntitle "T"\nx-axis ["left", "right"]\ny-axis "n" 0 --> 10\nline [3, 7]', '["left", "right"]', '["right", "left"]'],
  "a changed word": ['flowchart TD\nA["one"] --> B["two"]', '"two"', '"ten"'],
} as const;

let browser: Browser;
let page: Page;
const drawn = new Map<string, { diagram: Diagram; own: string; other: string }>();

beforeAll(async () => {
  const sources = Object.values(cases).flatMap(([source, from, to]) => [source, source.replace(from, to)]);
  const blocks = sources.map((source, index) => ({ kind: "diagram", id: `d${index}`, caption: "c", source }));
  const [pictures] = await drawDiagrams([{ id: "made-up", sections: [{ blocks }], views: { overview: {}, evidence: {} } }] as never);
  Object.keys(cases).forEach((name, index) => {
    const parsed = parseApplicationDiagram(sources[index * 2]!);
    if (!parsed.ok) throw new Error(parsed.error);
    drawn.set(name, { diagram: parsed.diagram, own: pictures![`d${index * 2}`]!.src, other: pictures![`d${index * 2 + 1}`]!.src });
  });
  browser = await chromium.launch();
  page = await browser.newPage({ javaScriptEnabled: false });
}, 120_000);

afterAll(() => browser?.close());

describe("drawingErrors", () => {
  it.each(Object.keys(cases))("passes the source's own picture and refuses %s", async (name) => {
    const { diagram, own, other } = drawn.get(name)!;
    expect(await drawingErrors(page, own, diagram)).toEqual([]);
    expect(await drawingErrors(page, other, diagram)).not.toEqual([]);
  });

  it("refuses a bar placed under another category even when values and labels are unchanged", async () => {
    const { diagram, own } = drawn.get("a changed bar")!;
    const shifted = await page.evaluate((src) => {
      const doc = new DOMParser().parseFromString(decodeURIComponent(src.slice(src.indexOf(",") + 1)), "image/svg+xml");
      const bars = doc.querySelectorAll("g.bar-plot-0 > rect");
      const first = bars[0]!, second = bars[1]!;
      const left = Number(first.getAttribute("x")), right = Number(second.getAttribute("x"));
      // The first bar is still before the second; only its horizontal association changed.
      first.setAttribute("x", String(left + (right - left) * 0.9));
      return "data:image/svg+xml," + encodeURIComponent(new XMLSerializer().serializeToString(doc.documentElement));
    }, own);
    expect(await drawingErrors(page, shifted, diagram)).toContain('the bar for "a" is outside its category');
  });
});
