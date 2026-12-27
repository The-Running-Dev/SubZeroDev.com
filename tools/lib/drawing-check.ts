// Reads a drawn picture back against the source it claims to draw: the words it shows, the sizes of
// its bars and slices, and which boxes its arrows join. A picture that merely loads proves none of that.
import type { Page } from "playwright";
import type { Diagram } from "../../src/content/application-diagram";

/** What is wrong with the drawing of a diagram, or nothing. The page's content is replaced. */
export async function drawingErrors(page: Page, src: string, diagram: Diagram): Promise<string[]> {
  await page.setContent(`<!doctype html><body>${decodeURIComponent(src.slice(src.indexOf(",") + 1))}</body>`);
  // tsx names functions through a helper the page does not have.
  await page.evaluate("globalThis.__name = (value) => value");
  return page.evaluate((drawn) => {
    const errors: string[] = [];
    const svg = document.querySelector("body > svg")!;
    const squash = (text: string) => text.replace(/<br\s*\/?>/gi, "").replace(/\s+/g, "");
    const texts = [...svg.querySelectorAll("text")].map((element) => squash(element.textContent ?? ""));
    const shows = (text: string) => texts.includes(squash(text));
    const near = (a: number, b: number, within: number) => Math.abs(a - b) <= within;
    // Compare actual SVG positions in one coordinate system, including ancestor transforms.
    const screen = (element: SVGGraphicsElement, point: DOMPoint) => point.matrixTransform(element.getScreenCTM()!);
    if (drawn.kind === "xy") {
      for (const word of [drawn.title, drawn.axis]) if (!shows(word)) errors.push(`"${word}" is not shown`);
      // Mermaid 13 uses g.bottom-axis > g.label for category ticks. Match actual text
      // at each left-to-right tick, not words found anywhere in the picture.
      const categories = [...svg.querySelectorAll<SVGTextElement>("g.bottom-axis g.label text")].map((element) => ({
        label: squash(element.textContent ?? ""),
        x: screen(element, new DOMPoint(Number(element.getAttribute("x") ?? 0), Number(element.getAttribute("y") ?? 0))).x,
      })).sort((a, b) => a.x - b.x);
      if (categories.length !== drawn.labels.length || categories.some((tick, index) =>
        !Number.isFinite(tick.x) || tick.label !== squash(drawn.labels[index]!) || (index > 0 && tick.x <= categories[index - 1]!.x))) {
        return [...errors, "category labels do not match their x-axis positions"];
      }
      // The axis's own tick labels say which height means which value.
      const ticks = [...svg.querySelectorAll("g.left-axis g.label text")].map((element) => ({
        value: Number(element.textContent), y: Number(/translate\([^,\s]+[,\s]+([-\d.]+)/.exec(element.getAttribute("transform") ?? "")?.[1]),
      }));
      const [low, high] = [ticks[0]!, ticks[ticks.length - 1]!].sort((a, b) => a.value - b.value);
      if (ticks.length < 2 || low!.value === high!.value || Number.isNaN(low!.y + high!.y)) return [...errors, "the value axis cannot be read"];
      const valueAt = (y: number) => low!.value + ((y - low!.y) / (high!.y - low!.y)) * (high!.value - low!.value);
      const within = Math.abs((high!.value - low!.value) / (high!.y - low!.y)) * 1.5;
      // Mermaid numbers each series' group by its place among all of them.
      // Assign the actual bar centre or line vertex to the tick's horizontal band.
      // Grouped bars may be offset within a band, but may not occupy a different one.
      const inCategory = (x: number, index: number) => {
        if (!Number.isFinite(x)) return false;
        if (categories.length === 1) return true;
        const centre = categories[index]!.x;
        const before = index > 0 ? categories[index - 1]!.x : centre - (categories[1]!.x - centre);
        const after = index + 1 < categories.length ? categories[index + 1]!.x : centre + (centre - categories[index - 1]!.x);
        return x > (before + centre) / 2 && x < (after + centre) / 2;
      };
      drawn.series.forEach((series, at) => {
        const path = svg.querySelector<SVGPathElement>(`g.line-plot-${at} > path`);
        const points = series.kind === "bar"
          ? [...svg.querySelectorAll<SVGRectElement>(`g.bar-plot-${at} > rect`)].map((rect) => {
            const x = Number(rect.getAttribute("x")) + Number(rect.getAttribute("width")) / 2;
            const y = Number(rect.getAttribute("y"));
            return { x: screen(rect, new DOMPoint(x, y)).x, y };
          })
          : path ? [...(path.getAttribute("d") ?? "").matchAll(/[ML]([-\d.]+),([-\d.]+)/g)].map((found) => {
            const x = Number(found[1]), y = Number(found[2]);
            return { x: screen(path, new DOMPoint(x, y)).x, y };
          }) : [];
        points.sort((a, b) => a.x - b.x);
        if (points.length !== series.values.length) return void errors.push(`${points.length} ${series.kind} points for ${series.values.length} values`);
        points.forEach((point, index) => {
          if (!inCategory(point.x, index)) errors.push(`the ${series.kind} for "${drawn.labels[index]}" is outside its category`);
          if (!near(valueAt(point.y), Number(series.values[index]), within)) errors.push(`the ${series.kind} at "${drawn.labels[index]}" does not measure ${series.values[index]}`);
        });
      });
    } else if (drawn.kind === "pie") {
      const total = drawn.slices.reduce((sum, slice) => sum + Number(slice.value), 0);
      if (!shows(drawn.title)) errors.push(`"${drawn.title}" is not shown`);
      for (const { label, value } of drawn.slices) {
        if (!texts.some((text) => text === squash(label) || text === squash(`${label} [${value}]`))) errors.push(`"${label}" is not named`);
        const path = [...svg.querySelectorAll("path.pieCircle")].find((element) => element.getAttribute("data-id") === `slice:${label}`);
        const arc = /^M([-\d.e]+),([-\d.e]+)A[\d.]+,[\d.]+ 0 [01],1 ([-\d.e]+),([-\d.e]+)L/.exec(path?.getAttribute("d") ?? "");
        const share = (Number(value) / total) * 360;
        if (!arc) { if (share >= 3.6 && share < 359.9) errors.push(`no slice for "${label}"`); continue; }
        const angle = (x: number, y: number) => (Math.atan2(y, x) * 180) / Math.PI;
        const sweep = (angle(Number(arc[3]), Number(arc[4])) - angle(Number(arc[1]), Number(arc[2])) + 360) % 360;
        if (!near(sweep, share, 0.5)) errors.push(`the slice for "${label}" does not measure ${value}`);
      }
    } else {
      const nodes = [...svg.querySelectorAll("g.node")].map((element) => ({
        element, text: squash([...element.querySelectorAll("text")].map((text) => text.textContent).join("")),
      }));
      if (nodes.length !== drawn.nodes.length) errors.push(`${nodes.length} boxes for ${drawn.nodes.length} nodes`);
      for (const node of drawn.nodes) if (!nodes.some((box) => box.text === squash(node.label))) errors.push(`no box reads "${node.label}"`);
      // Mermaid 13 assigns the same data-id to each edge group and its label group.
      // Use that identity on the actual drawn edge, whose direction and endpoints
      // are checked below; the same set of words alone cannot prove association.
      const paths = [...svg.querySelectorAll<SVGPathElement>("g.edgePaths path:not(.marker)")].filter((path) => !path.closest("marker"));
      if (paths.length !== drawn.edges.length) errors.push(`${paths.length} arrows for ${drawn.edges.length} edges`);
      const edgeId = (path: SVGPathElement) => path.closest("g[data-id]")?.getAttribute("data-id") ?? path.getAttribute("data-id");
      const pathIds = new Set<string>();
      for (const path of paths) {
        const id = edgeId(path);
        if (!id || pathIds.has(id)) errors.push("missing or ambiguous drawn edge identity");
        else pathIds.add(id);
      }
      const edgeLabels = new Map<string, string>();
      for (const element of svg.querySelectorAll("g.edgeLabel")) {
        const id = element.getAttribute("data-id");
        if (!id || !pathIds.has(id) || edgeLabels.has(id)) errors.push("unbound or duplicate arrow label");
        else edgeLabels.set(id, squash(element.textContent ?? ""));
      }
      const touches = (path: SVGPathElement, at: number, label: string) => {
        const point = screen(path, path.getPointAtLength(at));
        return nodes.some((box) => {
          if (box.text !== squash(label)) return false;
          const bounds = box.element.getBoundingClientRect();
          return point.x >= bounds.left - 14 && point.x <= bounds.right + 14 && point.y >= bounds.top - 14 && point.y <= bounds.bottom + 14;
        });
      };
      const label = (id: string) => drawn.nodes.find((node) => node.id === id)!.label;
      const unused = new Set(paths);
      for (const edge of drawn.edges) {
        const found = [...unused].find((path) => touches(path, 0, label(edge.from)) && touches(path, path.getTotalLength(), label(edge.to))
          && (path.closest(".edge-pattern-dotted, .edge-pattern-dashed") !== null || path.classList.contains("edge-pattern-dotted")) === edge.dotted
          && (edgeLabels.get(edgeId(path) ?? "") ?? "") === squash(edge.label));
        if (found) unused.delete(found);
        else errors.push(`no ${edge.dotted ? "dotted" : "solid"} arrow from "${label(edge.from)}" to "${label(edge.to)}" labelled "${edge.label}"`);
      }
    }
    return errors;
  }, diagram);
}
