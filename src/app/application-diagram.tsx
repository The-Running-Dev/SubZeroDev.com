// One diagram block: the picture the build drew (`tools/draw-diagrams.mjs`), then its text. Where the
// source is one the checked reader understands, the text is exact data: a chart's values, or a
// diagram's nodes and relationships. The original source is always there.

import { parseApplicationDiagram } from "../content/application-diagram";
import type { Diagram } from "../content/application-diagram";

export type ApplicationDiagram = { readonly src: string; readonly width: number; readonly height: number };
export type ApplicationDiagrams = Readonly<Record<string, ApplicationDiagram>>;

type Cell = { text: string; value?: string };
function DataTable({ columns, rows, caption, rowData }: { columns: string[]; rows: Cell[][]; caption: string; rowData?: Record<string, string>[] }) {
  return (
    <table className="application-table" tabIndex={0}>
      <caption>{caption}</caption>
      <thead><tr>{columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map((row, index) => (
        <tr key={index} {...rowData?.[index]}>{row.map((cell, at) => <td key={at} data-chart-value={cell.value}>{cell.text}</td>)}</tr>
      ))}</tbody>
    </table>
  );
}

const plain = (text: string): Cell => ({ text });
const figure = (value: string): Cell => ({ text: value, value });

// A chart's numbers are part of what it says, so they stand in the open.
function ChartData({ diagram }: { diagram: Exclude<Diagram, { kind: "flow" }> }) {
  if (diagram.kind === "pie") {
    return <DataTable caption="Exact values" columns={["Category", "Value"]} rows={diagram.slices.map((slice) => [plain(slice.label), figure(slice.value)])} />;
  }
  const { series, axis, labels } = diagram;
  const names = series.map((entry, index) => series.length === 1 ? axis : `${entry.kind === "bar" ? "Bar" : "Line"} ${index + 1} (${axis})`);
  return <DataTable caption="Exact values" columns={["Category", ...names]} rows={labels.map((label, at) => [plain(label), ...series.map((entry) => figure(entry.values[at]!))])} />;
}

export function DiagramBlock({ caption, source, drawn }: { caption: string; source: string; drawn: ApplicationDiagram | undefined }) {
  const read = parseApplicationDiagram(source);
  const diagram = read.ok ? read.diagram : undefined;
  return (
    <div className="application-diagram" data-diagram-kind={diagram?.kind ?? "other"}>
      <figure>
        {drawn && (
          // A wide diagram scrolls rather than shrinking past reading, so the keyboard needs to reach it.
          <div className="application-diagram-frame" tabIndex={0} role="group" aria-label={caption}>
            <img src={drawn.src} width={drawn.width} height={drawn.height} alt={caption} style={{ minWidth: `min(${drawn.width}px, 36rem)` }} />
          </div>
        )}
        <figcaption className="application-note">{caption}{drawn ? "" : " (diagram not drawn)"}</figcaption>
      </figure>
      {diagram && diagram.kind !== "flow" && <ChartData diagram={diagram} />}
      <details>
        <summary>Diagram as text</summary>
        {diagram?.kind === "flow" && (
          <>
            <DataTable caption="Nodes" columns={["ID", "Label", "Shape"]} rows={diagram.nodes.map((node) => [plain(node.id), plain(node.label), plain(node.decision ? "Decision" : "Process")])} />
            {diagram.edges.length > 0 && (
              <DataTable
                caption="Relationships" columns={["From", "To", "Relationship", "Line"]}
                rows={diagram.edges.map((edge) => [plain(edge.from), plain(edge.to), plain(edge.label || "—"), plain(edge.dotted ? "Dotted" : "Solid")])}
                rowData={diagram.edges.map((edge) => ({ "data-edge-from": edge.from, "data-edge-to": edge.to }))}
              />
            )}
          </>
        )}
        <pre tabIndex={0}>{source.replace(/\r\n?/g, "\n")}</pre>
      </details>
    </div>
  );
}
