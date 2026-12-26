import type { ReactNode } from "react";
import { parseApplicationDiagram } from "../content/application-diagram";
import type { FlowDiagram, XYDiagram, PieDiagram } from "../content/application-diagram";

const colors = ["#2563eb", "#b45309", "#047857", "#9333ea", "#be123c", "#0369a1", "#475569", "#a16207"];
const paint = (index: number) => colors[index % colors.length]!;
const round = (n: number) => Math.round(n * 100) / 100;
function wrap(value: string, width: number): string[] {
  const words = value.split(/\s+/).flatMap(w => w.length <= width ? [w] : Array.from({ length: Math.ceil(w.length / width) }, (_, i) => w.slice(i * width, (i + 1) * width)));
  const lines: string[] = [];
  for (const word of words) {
    const last = lines.at(-1);
    if (last !== undefined && last.length + 1 + word.length <= width) lines[lines.length - 1] = last + " " + word;
    else lines.push(word);
  }
  return lines;
}
function Lines({ value, x, y, width = 24, size = 14 }: { value: string; x: number; y: number; width?: number; size?: number }) {
  const lines = wrap(value, width);
  return <text x={x} y={y} textAnchor="middle" fontSize={size} fill="currentColor">
    {lines.map((l, i) => <tspan key={i} x={x} dy={i ? size + 3 : 0}>{l}</tspan>)}
  </text>;
}
function Canvas({ width, height, label, children }: { width: number; height: number; label: string; children: ReactNode }) {
  return <div className="application-graphic-scroll" tabIndex={0} role="group" aria-label="Scrollable visualization">
    <svg role="img" aria-label={label} width={width} height={height} viewBox={"0 0 " + width + " " + height} xmlns="http://www.w3.org/2000/svg"><title>{label}</title>{children}</svg>
  </div>;
}
function DataTable({ columns, rows, caption }: { columns: string[]; rows: string[][]; caption: string }) {
  return <table className="application-table application-graphic-data"><caption>{caption}</caption><thead><tr>{columns.map((x, i) => <th key={i} scope="col">{x}</th>)}</tr></thead><tbody>
    {rows.map((r, i) => <tr key={i}>{r.map((v, j) => <td key={j}>{v}</td>)}</tr>)}
  </tbody></table>;
}
function Flow({ diagram, id, label }: { diagram: FlowDiagram; id: string; label: string }) {
  const { nodes, edges } = diagram;
  const ranks = new Map<string, number>();
  const visited = new Set<string>(), active = new Set<string>(), back = new Set<number>();
  const order: string[] = [];
  const visit = (n: string) => {
    if (visited.has(n)) return;
    visited.add(n); active.add(n);
    edges.forEach((e, i) => {
      if (e.from !== n) return;
      if (active.has(e.to)) back.add(i); else visit(e.to);
    });
    active.delete(n); order.unshift(n);
  };
  nodes.forEach(n => visit(n.id));
  for (const n of order) {
    const rank = ranks.get(n) ?? 0; ranks.set(n, rank);
    edges.forEach((e, i) => {
      if (e.from === n && !back.has(i)) ranks.set(e.to, Math.max(ranks.get(e.to) ?? 0, rank + 1));
    });
  }
  const layers: string[][] = [];
  nodes.forEach(n => { (layers[ranks.get(n.id) ?? 0] ??= []).push(n.id); });
  const horizontal = diagram.direction === "LR" || diagram.direction === "RL";
  const reverse = diagram.direction === "BT" || diagram.direction === "RL";
  const nodeW = 228, nodeH = Math.max(82, ...nodes.map(n => wrap(n.label, 25).length * 17 + 32));
  const across = Math.max(...layers.map(l => l.length));
  const margin = 52, rankStep = horizontal ? nodeW + 110 : nodeH + 92, acrossStep = horizontal ? nodeH + 42 : nodeW + 48;
  const backward = edges.filter((_, i) => back.has(i)).length;
  const gutter = Math.max(24, backward * 16);
  const width = horizontal ? margin * 2 + nodeW + rankStep * (layers.length - 1) : margin * 2 + nodeW + acrossStep * (across - 1) + gutter;
  const height = horizontal ? margin * 2 + nodeH + acrossStep * (across - 1) + gutter : margin * 2 + nodeH + rankStep * (layers.length - 1);
  const positions = new Map<string, { x: number; y: number }>();
  layers.forEach((layer, rank) => layer.forEach((node, slot) => {
    const along = reverse ? layers.length - 1 - rank : rank;
    const cross = (across - layer.length) / 2 + slot;
    positions.set(node, horizontal
      ? { x: margin + nodeW / 2 + along * rankStep, y: margin + nodeH / 2 + cross * acrossStep }
      : { x: margin + nodeW / 2 + cross * acrossStep, y: margin + nodeH / 2 + along * rankStep });
  }));
  const marker = "application-arrow_" + id;
  let lane = 0;
  return <>
    <Canvas width={width} height={height} label={label}>
      <defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#64748b"/></marker></defs>
      {edges.map((e, i) => {
        const a = positions.get(e.from)!, b = positions.get(e.to)!;
        const sign = reverse ? -1 : 1;
        const x1 = horizontal ? a.x + sign * nodeW / 2 : a.x, y1 = horizontal ? a.y : a.y + sign * nodeH / 2;
        const x2 = horizontal ? b.x - sign * nodeW / 2 : b.x, y2 = horizontal ? b.y : b.y - sign * nodeH / 2;
        let d: string, lx: number, ly: number;
        if (back.has(i)) {
          const side = (horizontal ? height : width) - 16 - lane++ * 16;
          if (horizontal) {
            d = "M " + a.x + " " + (a.y + nodeH/2) + " V " + side + " H " + b.x + " V " + (b.y + nodeH/2);
            lx = (a.x+b.x)/2; ly = side-8;
          } else {
            d = "M " + (a.x+nodeW/2) + " " + a.y + " H " + side + " V " + b.y + " H " + (b.x+nodeW/2);
            lx = side-24; ly = (a.y+b.y)/2;
          }
        } else if (horizontal) {
          const mid = (x1+x2)/2; d = "M " + x1 + " " + y1 + " H " + mid + " V " + y2 + " H " + x2; lx = mid; ly = (y1+y2)/2-8;
        } else {
          const mid = (y1+y2)/2; d = "M " + x1 + " " + y1 + " V " + mid + " H " + x2 + " V " + y2; lx = (x1+x2)/2; ly = mid-8;
        }
        return <g key={i} data-edge-from={e.from} data-edge-to={e.to} data-edge-style={e.dotted ? "dotted" : "solid"}><title>{e.from + " → " + e.to + (e.label ? ": " + e.label : "")}</title><path d={d} fill="none" stroke="#64748b" strokeWidth="1.8" strokeDasharray={e.dotted ? "5 4" : undefined} markerEnd={"url(#"+marker+")"}/>{e.label && <g><rect x={lx-72} y={ly-12} width="144" height={Math.ceil(wrap(e.label,18).length*14+4)} rx="3" className="application-graphic-label"/><Lines value={e.label} x={lx} y={ly} width={18} size={11}/></g>}</g>;
      })}
      {nodes.map(n => {
        const { x, y } = positions.get(n.id)!;
        const h = wrap(n.label,25).length*17;
        return <g key={n.id} data-node-id={n.id} data-node-shape={n.decision ? "decision" : "process"}><title>{n.label}</title>
          {n.decision ? <polygon points={x+","+(y-nodeH/2)+" "+(x+nodeW/2)+","+y+" "+x+","+(y+nodeH/2)+" "+(x-nodeW/2)+","+y} className="application-graphic-node"/> : <rect x={x-nodeW/2} y={y-nodeH/2} width={nodeW} height={nodeH} rx="9" className="application-graphic-node"/>}
          <Lines value={n.label} x={x} y={y-h/2+13} width={25}/>
        </g>;
      })}
    </Canvas>
    <details className="application-graphic-transcript"><summary>Diagram nodes and relationships</summary>
      <DataTable caption="Nodes" columns={["ID","Label","Shape"]} rows={nodes.map(n => [n.id,n.label,n.decision?"Decision":"Process"])}/>
      {edges.length > 0 && <DataTable caption="Relationships" columns={["From","To","Relationship","Line"]} rows={edges.map(e=>[e.from,e.to,e.label||"—",e.dotted?"Dotted":"Solid"])}/>}
    </details>
  </>;
}
function XY({ diagram }: { diagram: XYDiagram }) {
  const { labels, axis, min, max, series, title } = diagram;
  const slot = Math.max(114, series.filter(s=>s.kind==="bar").length*44);
  const left = 96, top = 74, plotH=288, width = left+labels.length*slot+32;
  const labelH = Math.max(...labels.map(x=>wrap(x,15).length))*16;
  const height = top+plotH+labelH+88;
  const y = (v: string | number) => top + (max-Number(v))/(max-min)*plotH;
  const x = (i: number) => left + slot*(i+0.5);
  const base = y(Math.max(min, Math.min(0,max)));
  const barCount = series.filter(s=>s.kind==="bar").length;
  const name = (s: XYDiagram["series"][number], i: number) => series.length===1 ? axis : (s.kind==="bar"?"Bar":"Line")+" "+(i+1)+" ("+axis+")";
  let barIdx = 0;
  return <>
    <Canvas width={width} height={height} label={title+" — "+axis}>
      <Lines value={title} x={width/2} y={22} width={Math.max(28,Math.floor(width/9))} size={17}/>
      <text x="15" y={top-15} fontSize="12" fill="currentColor">{axis}</text>
      {Array.from({ length: 5 }, (_, i) => {
        const v=min+(max-min)*i/4;
        return <g key={i}><line x1={left} x2={width-26} y1={y(v)} y2={y(v)} stroke="#94a3b8" strokeOpacity=".45"/><text x={left-8} y={y(v)+4} textAnchor="end" fontSize="12" fill="currentColor">{Number(v.toPrecision(8))}</text></g>;
      })}
      {series.map((s, j) => {
        if (s.kind==="bar") {
          const bw = Math.min(46, slot*.72/barCount), offset=(barIdx++-(barCount-1)/2)*bw;
          return <g key={j} data-chart-series={j}>{s.values.map((v,i)=><g key={i} data-chart-value={v}><title>{labels[i]+": "+v+" "+axis}</title><rect x={x(i)+offset-bw/2+1} y={Math.min(y(v),base)} width={bw-2} height={Math.max(0,Math.abs(y(v)-base))} fill={paint(j)}/><text x={x(i)+offset} y={y(v)+(Number(v)>=0?-7:15)} fontSize="12" fill="currentColor" textAnchor="middle">{v}</text></g>)}</g>;
        }
        return <g key={j} data-chart-series={j}><polyline points={s.values.map((v,i)=>round(x(i))+","+round(y(v))).join(" ")} fill="none" stroke={paint(j)} strokeWidth="2.6" strokeDasharray={j%2?"7 4":undefined}/>{s.values.map((v,i)=><g key={i} data-chart-value={v}><title>{labels[i]+": "+v+" "+axis}</title><circle cx={x(i)} cy={y(v)} r="4" fill={paint(j)}/></g>)}</g>;
      })}
      {labels.map((v,i)=><Lines key={i} value={v} x={x(i)} y={top+plotH+24} width={15} size={12}/>)}
    </Canvas>
    <ul className="application-graphic-legend">{series.map((s,i)=><li key={i}><span className={"application-legend-mark application-legend-"+(i%colors.length)}/>{name(s,i)}</li>)}</ul>
    <DataTable caption={title+" — exact values, "+axis} columns={["Category",...series.map(name)]} rows={labels.map((v,i)=>[v,...series.map(s=>s.values[i]!)])}/>
  </>;
}
function Pie({ diagram }: { diagram: PieDiagram }) {
  const { slices,title }=diagram;
  const total=slices.reduce((n,s)=>n+Number(s.value),0);
  let progress=0;
  return <>
    <Canvas width={480} height={360} label={title}>
      <Lines value={title} x={240} y={24} width={48} size={17}/>
      {slices.map((s,i)=>{
        const value=Number(s.value), start=progress/total*Math.PI*2-Math.PI/2;
        progress+=value; const end=progress/total*Math.PI*2-Math.PI/2;
        const pt=(a:number)=>[round(240+126*Math.cos(a)),round(221+126*Math.sin(a))].join(",");
        return <g key={i} data-chart-value={s.value}><title>{s.label+": "+s.value}</title>{value===total?<circle cx="240" cy="221" r="126" fill={paint(i)}/>:value>0?<path d={"M 240,221 L "+pt(start)+" A 126,126 0 "+(value/total>.5?1:0)+" 1 "+pt(end)+" Z"} fill={paint(i)} stroke="var(--application-graphic-fill, white)" strokeWidth="1.5"/>:null}</g>
      })}
    </Canvas>
    <ul className="application-graphic-legend">{slices.map((s,i)=><li key={i}><span className={"application-legend-mark application-legend-"+(i%colors.length)}/>{s.label+": "+s.value}</li>)}</ul>
    <DataTable caption={title+" — exact values"} columns={["Category","Value"]} rows={slices.map(s=>[s.label,s.value])}/>
  </>;
}
export function ApplicationDiagram({ id, caption, source }: { id: string; caption: string; source: string }) {
  const result = parseApplicationDiagram(source);
  return <figure className="application-graphic" data-diagram-kind={result.ok ? result.diagram.kind : "unsupported"}>
    <figcaption>{caption}</figcaption>
    {result.ok ? result.diagram.kind==="flow" ? <Flow id={id} diagram={result.diagram} label={caption}/> : result.diagram.kind==="xy" ? <XY diagram={result.diagram}/> : <Pie diagram={result.diagram}/> : <p role="status">Diagram not rendered: {result.error}</p>}
    <details className="application-diagram"><summary>Original Mermaid source</summary><pre>{source.replace(/\r\n?/g,"\n")}</pre></details>
  </figure>;
}
