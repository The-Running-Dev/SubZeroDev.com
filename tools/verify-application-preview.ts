// Read back the private, prerendered pages, not an exported synthetic fixture.
// It checks text, tables, links, lists, source/visual diagram data and source ledger without
// network access. The ordinary integration suite separately exercises routing/hydration.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { applicationDepths, readApplication, projectApplication, parseApplicationInline } from "../src/content/application";
import { parseApplicationDiagram } from "../src/content/application-diagram";
import type { ImportAudit } from "../src/content/application-markdown";
const args=process.argv.slice(2);
const arg=(name:string)=>{const index=args.indexOf(name);const value=index<0?undefined:args[index+1];if(!value||value.startsWith("--"))throw Error("Missing "+name);return resolve(value)};
const flags=args.filter(x=>x.startsWith("--"));
if(!((args.length===4&&flags.sort().join()==="--application,--dist")||(args.length===8&&flags.sort().join()==="--application,--audit,--dist,--source")))throw Error("Usage: tsx tools/verify-application-preview.ts --application <json> --dist <dist> [--audit <json> --source <md>]");
const json=readFileSync(arg("--application"),"utf8");
// With a Markdown source and its audit, the pages are traced back to the source lines; without them,
// to the document alone.
const traced=args.includes("--source");
const raw=traced?readFileSync(arg("--source"),"utf8"):"";
const audit=traced?JSON.parse(readFileSync(arg("--audit"),"utf8")) as ImportAudit&{sourceSha256:string}:undefined;
const accepted=readApplication(json);if(!accepted.ok)throw Error(JSON.stringify(accepted.errors));const app=accepted.value;
const check=(condition:unknown,message:string)=>{if(!condition)throw Error(message)};
const equal=(a:unknown,b:unknown,message:string)=>check(JSON.stringify(a)===JSON.stringify(b),message);
const lines=raw.split(/\r\n?|\n/);
if(audit){
check(createHash("sha256").update(raw).digest("hex")===audit.sourceSha256,"Source hash differs from audited import");
equal(audit.spans.flatMap(x=>Array.from({length:x.end-x.start+1},(_,i)=>x.start+i)),lines.map((_,i)=>i+1),"Source ledger incomplete or overlapping");
}
const canonical=(s:string)=>s.replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g,(_,label:string,href:string)=>"["+label+"]("+new URL(href).href+")");
const plain=(s:string):string=>parseApplicationInline(s).map(m=>m.kind==="link"&&m.canonical?plain(m.label):m.text).join("");
const cells=(s:string)=>s.trimEnd().slice(1,-1).split(/(?<!\\)\|/).map(x=>canonical(x.trim().replace(/\\\|/g,"|")));
const browser=await chromium.launch();
const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:1280,height:800}});
await context.route("**/*",route=>route.abort());
const page=await context.newPage();
try{
 for(const depth of applicationDepths){
   const sections=projectApplication(app,depth);
   const html=readFileSync(join(arg("--dist"),"applications",app.slug,depth==="overview"?"":depth,"index.html"),"utf8");
   await page.setContent(html);
   equal(await page.locator("main h1").textContent(),app.title,depth+" heading");
   equal(await page.locator('meta[name="robots"]').getAttribute("content"),"noindex, nofollow",depth+" privacy metadata");
   const ids=await page.locator("[id]").evaluateAll(nodes=>nodes.map(n=>n.id));check(ids.length===new Set(ids).size,depth+" duplicate anchors");
   let checked=0;
   for(const section of sections){
     const sectionElement=page.locator("#application-section_"+section.id);
     equal(await sectionElement.locator("h2,h3,h4,h5,h6").first().textContent(),section.title,section.id+" heading");
     if(audit){
       const heading=audit.spans.find(x=>x.id===section.id);
       check(heading&&lines[heading.start-1]!.replace(/^#+ /,"")===section.title,section.id+" source heading");
     }
     for(const block of section.blocks){
       const elt=page.locator("#application-block_"+block.id);
       equal(await elt.count(),1,block.id+" block");
       const span=audit?.spans.find(x=>x.id===block.id);if(audit&&!span)throw Error("Missing source span "+block.id);
       const rawLines=span?lines.slice(span.start-1,span.end):[];
       if(block.kind==="text"){
         if(audit)equal(block.paragraphs,rawLines.map(canonical),block.id+" original prose");
         equal(await elt.locator(":scope > p").allTextContents(),block.paragraphs.map(plain),block.id+" rendered prose");
       }else if(block.kind==="list"){
         if(audit)equal(block.items,rawLines.map(l=>canonical(l.replace(/^(?:[-*]|\d+\.) /,""))),block.id+" original list");
         equal(await elt.locator(":scope > "+(block.ordered?"ol":"ul")+" > li").allTextContents(),block.items.map(plain),block.id+" rendered list");
         if(block.ordered)equal(await elt.locator(":scope > ol").getAttribute("start"),String(block.start??1),block.id+" list numbering");
       }else if(block.kind==="table"){
         if(audit)equal(block.columns,cells(rawLines[0]!),block.id+" original header");
         if(audit)equal(block.rows,rawLines.slice(2).map(cells),block.id+" original rows");
         equal(await elt.locator(":scope > table thead th").allTextContents(),block.columns,block.id+" rendered header");
         equal(await elt.locator(":scope > table tbody tr").evaluateAll(rows=>rows.map(row=>[...row.querySelectorAll("td")].map(td=>td.textContent))),block.rows.map(row=>row.map(plain)),block.id+" rendered table");
       }else if(block.kind==="diagram"){
         if(audit)equal(block.source,rawLines.slice(1,-1).join("\n"),block.id+" original diagram");
         const parsed=parseApplicationDiagram(block.source);if(!parsed.ok)throw Error(block.id+" unsupported diagram source");
         const drawing=elt.locator(":scope > .application-diagram");
         equal(await drawing.getAttribute("data-diagram-kind"),parsed.diagram.kind,block.id+" diagram type");
         // A drawn picture that loads and has a size, never the source standing in for it.
         const image=drawing.locator("figure img");
         equal(await image.count(),1,block.id+" drawn picture");
         check((await image.getAttribute("src"))?.startsWith("data:image/svg+xml,"),block.id+" inline picture");
         check(await image.evaluate(async(element:HTMLImageElement)=>{await element.decode();return element.naturalWidth>0&&element.naturalHeight>0}),block.id+" picture does not draw");
         equal(await drawing.locator("pre").textContent(),block.source.replace(/\r\n?/g,"\n"),block.id+" original diagram in DOM");
         const rows=()=>drawing.locator("table tbody tr").evaluateAll(found=>found.map(row=>[...row.querySelectorAll("td")].map(cell=>cell.textContent)));
         if(parsed.diagram.kind==="flow"){
           equal(await rows(),[...parsed.diagram.nodes.map(n=>[n.id,n.label,n.decision?"Decision":"Process"]),...parsed.diagram.edges.map(e=>[e.from,e.to,e.label||"—",e.dotted?"Dotted":"Solid"])],block.id+" nodes and edges");
         }else{
           equal(await rows(),parsed.diagram.kind==="pie"?parsed.diagram.slices.map(s=>[s.label,s.value]):parsed.diagram.labels.map((label,at)=>[label,...(parsed.diagram as Extract<typeof parsed.diagram,{kind:"xy"}>).series.map(s=>s.values[at])]),block.id+" numeric values");
         }
       }else throw Error("Imported copy unexpectedly contains approved structured block: "+block.id);
       const strs=block.kind==="text"?block.paragraphs:block.kind==="list"?block.items:block.kind==="table"?block.rows.flat():[];
       const hrefs=strs.flatMap(s=>parseApplicationInline(s).flatMap(m=>m.kind==="link"&&m.canonical?[m.href]:[]));
       equal(await elt.locator("a[href]").evaluateAll(a=>a.map(x=>x.getAttribute("href"))),hrefs,block.id+" links");
       checked++;
     }
   }
   const shown=sections.flatMap(s=>s.blocks);
   const counts={blocks:shown.length,diagrams:shown.filter(b=>b.kind==="diagram").length,tables:shown.filter(b=>b.kind==="table").length,rows:shown.reduce((n,b)=>n+(b.kind==="table"?b.rows.length:0),0)};
   if(audit)for(const key of ["blocks","diagrams","tables","rows"] as const)equal(counts[key],audit.counts[depth][key],depth+" "+key+" differ from the audit");
   equal(await page.locator("main .application-block").count(),counts.blocks,depth+" block count");
   equal(await page.locator("main .application-diagram img").count(),counts.diagrams,depth+" diagram count");
   equal(await page.locator("main .application-block > table").count(),counts.tables,depth+" table count");
   equal(await page.locator("main [data-diagram-kind='other']").count(),0,depth+" unread diagrams");
   console.log(JSON.stringify({depth,checkedBlocks:checked,...counts}));
 }
 if(audit){
 const full=new Map(app.sections.flatMap(s=>s.blocks.map(b=>[b.id,b] as const)));
 const proof=new Set(audit.register.map(r=>r.id));
 for(const r of audit.requirements){
   const b=full.get(r.block);check(b?.kind==="table","Requirement missing: "+r.id);
   if(b?.kind==="table")equal(b.rows[r.row],[r.text,r.evidence,...(r.assessment?[r.assessment]:[])].map(canonical),"Requirement row changed: "+r.id);
   check(r.references.every(id=>proof.has(id)),"Unknown requirement reference "+r.id);
 }
 for(const span of audit.spans)check((span.refs??[]).every(id=>proof.has(id)),"Unknown source reference at line "+span.start);
 }
 console.log(JSON.stringify({result:"PASS",requirements:audit?.requirements.length,register:audit?.register.length,sourceLines:audit?.lineCount}));
}finally{await browser.close()}
