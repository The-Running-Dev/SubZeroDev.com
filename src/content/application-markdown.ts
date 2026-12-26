// Explicit, private projection. No candidate-specific rules or inferred source approval.
import { readApplication } from "./application";
import type { Application, ApplicationBlock, ApplicationDepth, ApplicationSection } from "./application";
import { parseApplicationDiagram } from "./application-diagram";

export type SourceRange = { start: string; end: string };
export type ImportDepth = SourceRange & { readingTime: string; optional?: SourceRange[] };
export type ImportSpec = {
  metadata: Pick<Application,"id"|"slug"|"title"|"description"|"reviewedOn"|"role"|"links">;
  depths: Record<ApplicationDepth,ImportDepth>;
  register: SourceRange;
  omit?: SourceRange[];
  omitLinePrefixes?: string[];
  requirementReferences?: Record<string,string[]>;
  expected?: { requirements?: string[]; register?: number; depths?: Partial<Record<ApplicationDepth,{ diagrams: number; tables: number; rows: number }>> };
};
type Span = { start: number; end: number; kind: "private"|"delimiter"|"heading"|"format"|"block"; depth?: ApplicationDepth; id?: string; refs?: string[] };
type Register = { id: string; cells: string[]; line: number };
type Requirement = { id: string; group: string; text: string; evidence: string; assessment?: string; block: string; row: number; line: number; references: string[] };
export type ImportAudit = {
  lineCount: number; spans: Span[]; register: Register[]; requirements: Requirement[];
  counts: Record<ApplicationDepth,{diagrams:number;tables:number;rows:number;sections:number;blocks:number}>;
  normalizedLinks: { line: number; before: string; after: string }[];
};
type MutableSection = Omit<ApplicationSection,"blocks"> & {blocks: ApplicationBlock[]};
const depths = ["overview","evidence","full"] as const;
const isDivider = (line: string) => /^\s*---\s*$/.test(line);
const splitRow = (line: string): string[] => {
  if (!line.startsWith("|") || !line.trimEnd().endsWith("|")) throw new Error("Table row requires its final delimiter");
  return line.trimEnd().slice(1,-1).split(/(?<!\\)\|/).map(x=>x.trim().replace(/\\\|/g,"|"));
};
const isTableSeparator = (s: string) => /^\|(?:\s*:?-{3,}:?\s*\|)+\s*$/.test(s);
const expectedRef = /^(?:[A-Z]+-)?E\d{2}$/;

export function importApplicationMarkdown(source: string, spec: ImportSpec): { application: Application; audit: ImportAudit } {
  const lines=source.split(/\r\n?|\n/);
  const marker=(value:string):number=>{
    const found=lines.flatMap((l,i)=>l===value?[i]:[]);
    if(found.length!==1) throw Error("Source marker must occur exactly once: "+value);
    return found[0]!;
  };
  const range=(r: SourceRange):[number,number]=>{
    const a=marker(r.start), b=marker(r.end);
    if(a>=b) throw Error("Source range is empty or reversed: "+r.start);
    return [a,b];
  };
  const views=Object.fromEntries(depths.map(depth=>[depth,range(spec.depths[depth])])) as Record<ApplicationDepth,[number,number]>;
  const [regStart,regEnd]=range(spec.register);
  if (!(views.overview[1]<=views.evidence[0] && views.evidence[1]<=views.full[0] && views.full[1]<=regStart)) throw Error("Depths and private register must be ordered and disjoint");
  const omitted=(spec.omit??[]).map(range);
  const omitLine=new Set((spec.omitLinePrefixes??[]).map(prefix=>{
    const hits=lines.flatMap((l,i)=>l.startsWith(prefix)?[i]:[]);
    if(hits.length!==1) throw Error("Omitted prefix must identify exactly one line: "+prefix);
    return hits[0]!;
  }));
  const skip=(i:number)=>omitLine.has(i)||omitted.some(([a,b])=>i>=a&&i<b);
  for(const [a,b] of omitted) if(!depths.some(d=>a>views[d][0]&&b<=views[d][1])) throw Error("Private exclusion must be inside one depth");
  for(const i of omitLine) if(!depths.some(d=>i>views[d][0]&&i<views[d][1])) throw Error("Private line exclusion must be inside one depth");
  const register:Register[]=[];
  for(let i=regStart+1;i<regEnd;i++){
    const l=lines[i]!;
    if(!l.startsWith("|")||isTableSeparator(l)) continue;
    const cells=splitRow(l);
    if(!expectedRef.test(cells[0]??"")) continue;
    if(register.some(r=>r.id===cells[0])) throw Error("Duplicate register ID at line "+(i+1));
    register.push({id:cells[0]!,cells,line:i+1});
  }
  if(!register.length) throw Error("Private register is empty");
  if(spec.expected?.register!==undefined&&register.length!==spec.expected.register) throw Error("Register count differs from source acceptance expectation");
  const known=new Set(register.map(r=>r.id));
  const refs=(text:string, line:number):string[]=>{
    const out=new Set<string>();
    for(const match of text.matchAll(/\b((?:[A-Z]+-)?E)(\d{2})(?:(?:\s*(?:\/|–|—|-)\s*)(?:(?:[A-Z]+-)?E)?\d{2})*\b/g)){
      let prefix=match[1]!, last=Number(match[2]);
      const add=(p:string,v:number)=>{const id=p+String(v).padStart(2,"0");if(!known.has(id))throw Error("Unknown evidence reference "+id+" at source line "+line);out.add(id)};
      add(prefix,last);
      const rest=match[0].slice(prefix.length+2);
      for(const token of rest.matchAll(/([\/–—-])\s*((?:[A-Z]+-)?E)?(\d{2})/g)){
        const nextPrefix=token[2] && token[2] !== "E" ? token[2] : prefix; const next=Number(token[3]);
        if(token[1]!=="/"&&nextPrefix===prefix&&next>=last) for(let n=last+1;n<=next;n++) add(prefix,n);
        else add(nextPrefix,next);
        last=next;prefix=nextPrefix;
      }
    }
    return [...out];
  };
  const spans:Span[]=[];
  const occupied=new Set<number>();
  const record=(a:number,b:number,kind:Span["kind"],depth?:ApplicationDepth,id?:string,referenceIds?:string[])=>{
    for(let i=a;i<=b;i++){if(occupied.has(i))throw Error("Source line classified twice: "+(i+1));occupied.add(i)}
    spans.push({start:a+1,end:b+1,kind,...(depth?{depth}:{}),...(id?{id}:{}),...(referenceIds?.length?{refs:referenceIds}:{})});
  };
  const normalizedLinks:ImportAudit["normalizedLinks"]=[];
  const inline=(value:string,line:number)=>value.replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, (original,label:string,href:string)=>{
    const u=new URL(href);
    if(u.protocol!=="https:"||u.username||u.password)throw Error("Unsafe link at source line "+line);
    if(u.href!==href){normalizedLinks.push({line,before:href,after:u.href});return "["+label+"]("+u.href+")"}
    return original;
  });
  const matrix:Requirement[]=[];
  const usedRequirements=new Set<string>();
  const all={} as Record<ApplicationDepth,ApplicationSection[]>;
  const counts={} as ImportAudit["counts"];
  for(const depth of depths){
    const [start,end]=views[depth];
    const optional=(spec.depths[depth].optional??[]).map(range);
    for(const [a,b] of optional)if(a<=start||b>end)throw Error("Optional range must be inside its depth");
    const isOptional=(i:number)=>optional.some(([a,b])=>i>=a&&i<b);
    const sections:MutableSection[]=[];
    const stats={diagrams:0,tables:0,rows:0,sections:0,blocks:0};
    let section:MutableSection|undefined;
    let group=""; let order=0;
    const makeId=(kind:string)=>depth+"-"+kind+"-"+(++order);
    const assertSection=()=>{if(!section)throw Error("Content precedes the first source heading in "+depth);return section};
    const insert=(block:ApplicationBlock,from:number,to:number)=>{
      assertSection().blocks.push(block);stats.blocks++;
      const content=lines.slice(from,to+1).join("\n");
      record(from,to,"block",depth,block.id,refs(content,from+1));
    };
    for(let i=start+1;i<end;i++){
      const l=lines[i]!;
      if(skip(i)){record(i,i,"private");continue}
      if(!l.trim()||isDivider(l)){record(i,i,"format",depth);continue}
      const h=/^(#{1,5}) (.+)$/.exec(l);
      if(h){
        const level=Math.min(6,h[1]!.length+1) as 2|3|4|5|6;
        section={id:makeId("section"),title:h[2]!,level, ...(isOptional(i)?{optional:true}:{}),blocks:[]};
        sections.push(section);stats.sections++;group=h[2]!;
        record(i,i,"heading",depth,section.id,refs(l,i+1));continue;
      }
      if(/^\x60{3}mermaid\s*$/.test(l)){
        const a=i;const body:string[]=[];
        while(++i<end&&!/^\x60{3}\s*$/.test(lines[i]!)){
          if(skip(i))throw Error("Private exclusion splits diagram at source line "+(i+1));
          body.push(lines[i]!);
        }
        if(i>=end)throw Error("Unclosed diagram at source line "+(a+1));
        const source=body.join("\n"),parsed=parseApplicationDiagram(source);
        if(!parsed.ok)throw Error("Diagram at source line "+(a+1)+": "+parsed.error);
        stats.diagrams++;
        const caption=parsed.diagram.kind==="flow"?assertSection().title+" — architecture diagram "+stats.diagrams:parsed.diagram.title;
        insert({id:makeId("diagram"),kind:"diagram",source,caption},a,i);continue;
      }
      if(/^\x60{3}/.test(l))throw Error("Unsupported fenced block at source line "+(i+1));
      if(l.startsWith("|")){
        if(!isTableSeparator(lines[i+1]??""))throw Error("Table missing separator at line "+(i+1));
        const a=i,cols=splitRow(l).map(v=>inline(v,i+1)),delimiter=splitRow(lines[i+1]!);
        if(cols.length!==delimiter.length||cols.some(v=>!v))throw Error("Invalid table headings at line "+(i+1));
        i++;const rows:string[][]=[];const rawRows:{cells:string[];line:number}[]=[];
        while(i+1<end&&lines[i+1]!.startsWith("|")){
          i++;if(skip(i))throw Error("Private exclusion splits a table at line "+(i+1));
          const cells=splitRow(lines[i]!);
          if(cells.length!==cols.length||cells.some(v=>!v))throw Error("Table row width or empty cell at line "+(i+1));
          rawRows.push({cells,line:i+1});rows.push(cells.map(v=>inline(v,i+1)));
        }
        if(!rows.length)throw Error("Empty table at source line "+(a+1));
        const id=makeId("table");
        stats.tables++;stats.rows+=rows.length;
        insert({id,kind:"table",caption:assertSection().title,columns:cols,rows},a,i);
        if(depth==="full"&&/^(Requirement|Responsibility)$/.test(cols[0]??"")){
          rawRows.forEach(({cells,line},row)=>{
            const m=/^([A-Z]\d{2})\.\s+(.+)$/.exec(cells[0]!);
            if(!m)throw Error("Invalid requirement identifier at line "+line);
            const reqId=m[1]!;
            if(usedRequirements.has(reqId))throw Error("Duplicate requirement ID "+reqId);
            usedRequirements.add(reqId);
            const references=new Set(refs(cells.join(" "),line));
            for(const ref of spec.requirementReferences?.[reqId]??[]){if(!known.has(ref))throw Error("Unknown authored requirement reference "+ref);references.add(ref)}
            matrix.push({id:reqId,group,text:cells[0]!,evidence:cells[1]!,...(cells[2]?{assessment:cells[2]}:{}),block:id,row,line,references:[...references]});
          });
        }
        continue;
      }
      const bullet=/^[-*] (.+)$/.exec(l),ordered=/^(\d+)\. (.+)$/.exec(l);
      if(bullet||ordered){
        const a=i,items=[inline((bullet?.[1]??ordered?.[2])!,i+1)]; const first=ordered?Number(ordered[1]):undefined;
        while(i+1<end&&!skip(i+1)){
          const next=ordered?/^(\d+)\. (.+)$/.exec(lines[i+1]!):/^[-*] (.+)$/.exec(lines[i+1]!);
          if(!next||(ordered&&Number(next[1])!==first!+items.length))break;
          i++;items.push(inline(next[ordered?2:1]!,i+1));
        }
        insert({id:makeId("list"),kind:"list",items,...(ordered?{ordered:true,start:first!}:{})},a,i);continue;
      }
      if(/^\s+[-*] |^\s+\d+\. |^> |^\s*<!--/.test(l)) throw Error("Unsupported Markdown block at source line "+(i+1));
      insert({id:makeId("text"),kind:"text",paragraphs:[inline(l,i+1)]},i,i);
    }
    const expected=spec.expected?.depths?.[depth];
    if(expected&&(["diagrams","tables","rows"] as const).some(k=>stats[k]!==expected[k]))throw Error("Source counts differ from expected at "+depth+": "+JSON.stringify(stats));
    all[depth]=sections;counts[depth]=stats;
  }
  for(let i=0;i<lines.length;i++) if(!occupied.has(i)){
    if(depths.some(d=>i>views[d][0]&&i<views[d][1]))throw Error("Unclassified candidate content at line "+(i+1));
    record(i,i,depths.some(d=>i===views[d][0])?"delimiter":"private");
  }
  if(spec.expected?.requirements&&JSON.stringify(matrix.map(r=>r.id))!==JSON.stringify(spec.expected.requirements))throw Error("Requirement IDs/order differ from source acceptance expectation");
  for(const id of Object.keys(spec.requirementReferences??{}))if(!usedRequirements.has(id))throw Error("Authored references name an unknown requirement: "+id);
  const application: Application={...spec.metadata,schemaVersion:1,
    evidence:[],claims:[],metrics:[],requirements:[],mappings:[],sections:all.full,
    views:{overview:{readingTime:spec.depths.overview.readingTime,sections:all.overview},
      evidence:{readingTime:spec.depths.evidence.readingTime,sections:all.evidence},
      full:{readingTime:spec.depths.full.readingTime}}};
  // This is private candidate copy, not permission or truth adjudication.
  // Keep the structured source register and row mappings in its private audit.
  // AP3/AP4's public or approved claims are not fabricated to pass validation.
  const validated=readApplication(JSON.stringify(application));
  if(!validated.ok)throw Error("Application rejected: "+JSON.stringify(validated.errors));
  return {application:validated.value,audit:{lineCount:lines.length,spans:spans.sort((a,b)=>a.start-b.start),register,requirements:matrix,counts,normalizedLinks}};
}
