// Deliberately bounded Mermaid reader for the static application renderer.
// No SVG, script, HTML, external resource, or Mermaid directives are executed.
export type FlowNode = { id: string; label: string; decision: boolean };
export type FlowEdge = { from: string; to: string; label: string; dotted: boolean };
export type FlowDiagram = { kind: "flow"; direction: "TD" | "TB" | "LR" | "RL" | "BT"; nodes: FlowNode[]; edges: FlowEdge[] };
export type XYDiagram = { kind: "xy"; title: string; labels: string[]; axis: string; min: number; max: number; series: { kind: "bar" | "line"; values: string[] }[] };
export type PieDiagram = { kind: "pie"; title: string; slices: { label: string; value: string }[] };
export type Diagram = FlowDiagram | XYDiagram | PieDiagram;
export type DiagramResult = { ok: true; diagram: Diagram } | { ok: false; error: string };
const number = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/;
const validNumber = (x: string) => number.test(x) && Number.isFinite(Number(x));
const bad = (error: string): DiagramResult => ({ ok: false, error });
const good = (diagram: Diagram): DiagramResult => ({ ok: true, diagram });

export function parseApplicationDiagram(source: string): DiagramResult {
  if (!source.trim() || source.length > 8000 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/.test(source)) return bad("Invalid diagram source");
  const lines = source.split(/\r\n?|\n/).map(x => x.trim()).filter(Boolean);
  const head = lines.shift()!;
  const flow = /^(?:flowchart|graph)\s+(TD|TB|LR|RL|BT)$/.exec(head);
  if (flow) {
    const nodes = new Map<string, FlowNode>();
    const edges: FlowEdge[] = [];
    const explicit = new Set<string>();
    const node = (raw: string): string | undefined => {
      const match = /^([A-Za-z_][A-Za-z0-9_-]*)(?:\[(?:"([^"]*)"|([^\]]+))\]|\{(?:"([^"]*)"|([^}]+))\})?$/.exec(raw.trim());
      if (!match) return;
      const id = match[1]!;
      const label = match[2] ?? match[3] ?? match[4] ?? match[5];
      const decision = match[4] !== undefined || match[5] !== undefined;
      if (label !== undefined) {
        const old = nodes.get(id);
        if (!label.trim() || label.length > 240 || (explicit.has(id) && (old?.label !== label || old.decision !== decision))) return;
        explicit.add(id);
        nodes.set(id, { id, label, decision });
      } else if (!nodes.has(id)) nodes.set(id, { id, label: id, decision: false });
      return id;
    };
    for (const [i, line] of lines.entries()) {
      // Recognize an arrow only outside a quoted label. The source subset uses one edge per line.
      const arrow = /^((?:[^"]|"[^"]*")*?)\s*(-->|-\.\->)\s*(?:\|(?:"([^"]*)"|([^|]+))\|\s*)?(.+)$/.exec(line);
      if (arrow) {
        const from = node(arrow[1]!);
        const to = node(arrow[5]!);
        if (!from || !to) return bad("Unsupported flowchart edge at statement " + (i + 1));
        edges.push({ from, to, dotted: arrow[2] !== "-->", label: arrow[3] ?? arrow[4] ?? "" });
      } else if (!node(line)) return bad("Unsupported flowchart statement " + (i + 1));
    }
    if (!nodes.size || nodes.size > 64 || edges.length > 160) return bad("Flowchart must have 1–64 nodes and at most 160 edges");
    return good({ kind: "flow", direction: flow[1] as FlowDiagram["direction"], nodes: [...nodes.values()], edges });
  }
  if (head === "xychart-beta") {
    let title: string | undefined;
    let labels: string[] | undefined;
    let axis: string | undefined;
    let min: number | undefined, max: number | undefined;
    const series: XYDiagram["series"] = [];
    for (const [i, line] of lines.entries()) {
      const t = /^title "([^"]+)"$/.exec(line);
      if (t && title === undefined) { title = t[1]!; continue; }
      const x = /^x-axis (\[.*\])$/.exec(line);
      if (x && labels === undefined) {
        try {
          const value: unknown = JSON.parse(x[1]!);
          if (!Array.isArray(value) || !value.length || value.length > 64 || value.some(v => typeof v !== "string" || !v.trim() || v.length > 180)) return bad("Invalid x-axis labels");
          labels = value as string[];
        } catch { return bad("Invalid x-axis labels"); }
        continue;
      }
      const y = /^y-axis "([^"]+)" (\S+) --> (\S+)$/.exec(line);
      if (y && axis === undefined && validNumber(y[2]!) && validNumber(y[3]!)) {
        axis = y[1]!; min = Number(y[2]); max = Number(y[3]); continue;
      }
      const item = /^(bar|line) \[(.*)\]$/.exec(line);
      if (item) {
        const values = item[2]!.split(",").map(x => x.trim());
        if (!values.every(validNumber)) return bad("Invalid numeric series");
        series.push({ kind: item[1] as "bar" | "line", values }); continue;
      }
      return bad("Unsupported chart statement " + (i + 1));
    }
    if (!title || !labels || !axis || min === undefined || max === undefined || min >= max || !Number.isFinite(max - min) || !series.length || series.length > 8) return bad("Incomplete chart");
    if (series.some(s => s.values.length !== labels!.length || s.values.some(v => Number(v) < min! || Number(v) > max!))) return bad("Chart values do not match the axis");
    return good({ kind: "xy", title, labels, axis, min, max, series });
  }
  if (/^pie(?:\s+showData)?$/.test(head)) {
    let title: string | undefined;
    const slices: PieDiagram["slices"] = [];
    for (const [i, line] of lines.entries()) {
      const t = /^title (.+)$/.exec(line);
      if (t && title === undefined) { title = t[1]!.replace(/^"(.*)"$/, "$1"); continue; }
      const item = /^"([^"]+)"\s*:\s*(\S+)$/.exec(line);
      if (!item || !validNumber(item[2]!) || Number(item[2]) < 0 || item[1]!.length > 180 || slices.some(s => s.label === item[1])) return bad("Unsupported pie statement " + (i + 1));
      slices.push({ label: item[1]!, value: item[2]! });
    }
    const total = slices.reduce((n, s) => n + Number(s.value), 0);
    if (!title || !slices.length || slices.length > 64 || !Number.isFinite(total) || total <= 0) return bad("Incomplete pie chart");
    return good({ kind: "pie", title, slices });
  }
  return bad("Unsupported Mermaid diagram type");
}
