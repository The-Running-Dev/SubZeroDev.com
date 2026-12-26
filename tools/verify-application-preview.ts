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
if(args.length!==8||new Set(args.filter(x=>x.startsWith("--"))).size!==4)throw Error("Usage: tsx tools/verify-application-preview.ts --application <json> --audit <json> --source <md> --dist <private-dist>");
const json=readFileSync(arg("--application"),"utf8"),raw=readFileSync(arg("--source"),"utf8");
const audit=JSON.parse(readFileSync(arg("--audit"),"utf8")) as ImportAudit&{sourceSha256:string};
const accepted=readApplication(json);if(!accepted.ok)throw Error(JSON.stringify(accepted.errors));const app=accepted.value;
const check=(condition:unknown,message:string)=>{if(!condition)throw Error(message)};
const equal=(a:unknown,b:unknown,message:string)=>check(JSON.stringify(a)===JSON.stringify(b),message);
check(createHash("sha256").update(raw).digest("hex")===audit.sourceSha256,"Source hash differs from audited import");
const lines=raw.split(/\r\n?|\n/);
equal(audit.spans.flatMap(x=>Array.from({length:x.end-x.start+1},(_,i)=>x.start+i)),lines.map((_,i)=>i+1),"Source ledger incomplete or overlapping");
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
     const heading=audit.spans.find(x=>x.id===section.id);
     check(heading&&lines[heading.start-1]!.replace(/^#+ /,"")===section.title,section.id+" source heading");
     for(const block of section.blocks){
       const elt=page.locator("#application-block_"+block.id);
       equal(await elt.count(),1,block.id+" block");
       const span=audit.spans.find(x=>x.id===block.id);if(!span)throw Error("Missing source span "+block.id);
       const rawLines=lines.slice(span.start-1,span.end);
       if(block.kind==="text"){
         equal(block.paragraphs,rawLines.map(canonical),block.id+" original prose");
         equal(await elt.locator(":scope > p").allTextContents(),block.paragraphs.map(plain),block.id+" rendered prose");
       }else if(block.kind==="list"){
         equal(block.items,rawLines.map(l=>canonical(l.replace(/^(?:[-*]|\d+\.) /,""))),block.id+" original list");
         equal(await elt.locator(":scope > "+(block.ordered?"ol":"ul")+" > li").allTextContents(),block.items.map(plain),block.id+" rendered list");
         if(block.ordered)equal(await elt.locator(":scope > ol").getAttribute("start"),String(block.start??1),block.id+" list numbering");
       }else if(block.kind==="table"){
         equal(block.columns,cells(rawLines[0]!),block.id+" original header");
         equal(block.rows,rawLines.slice(2).map(cells),block.id+" original rows");
         equal(await elt.locator(":scope > table thead th").allTextContents(),block.columns,block.id+" rendered header");
         equal(await elt.locator(":scope > table tbody tr").evaluateAll(rows=>rows.map(row=>[...row.querySelectorAll("td")].map(td=>td.textContent))),block.rows.map(row=>row.map(plain)),block.id+" rendered table");
       }else if(block.kind==="diagram"){
         equal(block.source,rawLines.slice(1,-1).join("\n"),block.id+" original diagram");
         const parsed=parseApplicationDiagram(block.source);if(!parsed.ok)throw Error(block.id+" unsupported diagram source");
         const figure=elt.locator("figure.application-graphic");
         equal(await figure.getAttribute("data-diagram-kind"),parsed.diagram.kind,block.id+" diagram type");
         equal(await figure.locator(".application-graphic-scroll > svg").count(),1,block.id+" rendered graphic");
         equal(await figure.locator("pre").textContent(),block.source,block.id+" original diagram in DOM");
         if(parsed.diagram.kind==="flow"){
           equal(await figure.locator("[data-node-id]").evaluateAll(n=>n.map(x=>[x.getAttribute("data-node-id"),x.querySelector("title")?.textContent])),parsed.diagram.nodes.map(n=>[n.id,n.label]),block.id+" nodes");
           equal(await figure.locator("[data-edge-from]").evaluateAll(n=>n.map(x=>[x.getAttribute("data-edge-from"),x.getAttribute("data-edge-to"),x.getAttribute("data-edge-style")])),parsed.diagram.edges.map(e=>[e.from,e.to,e.dotted?"dotted":"solid"]),block.id+" edges");
         }else{
           const values=parsed.diagram.kind==="xy"?parsed.diagram.series.flatMap(s=>s.values):parsed.diagram.slices.map(s=>s.value);
           equal(await figure.locator("[data-chart-value]").evaluateAll(n=>n.map(x=>x.getAttribute("data-chart-value"))),values,block.id+" numeric values");
         }
       }else throw Error("Imported copy unexpectedly contains approved structured block: "+block.id);
       const strs=block.kind==="text"?block.paragraphs:block.kind==="list"?block.items:block.kind==="table"?block.rows.flat():[];
       const hrefs=strs.flatMap(s=>parseApplicationInline(s).flatMap(m=>m.kind==="link"&&m.canonical?[m.href]:[]));
       equal(await elt.locator("a[href]").evaluateAll(a=>a.map(x=>x.getAttribute("href"))),hrefs,block.id+" links");
       checked++;
     }
   }
   equal(await page.locator("main .application-block").count(),audit.counts[depth].blocks,depth+" block count");
   equal(await page.locator("main figure[data-diagram-kind]").count(),audit.counts[depth].diagrams,depth+" diagram count");
   equal(await page.locator("main .application-block > table").count(),audit.counts[depth].tables,depth+" table count");
   equal(await page.locator("main [data-diagram-kind='unsupported']").count(),0,depth+" unsupported diagrams");
   console.log(JSON.stringify({depth,checkedBlocks:checked,...audit.counts[depth]}));
 }
 const full=new Map(app.sections.flatMap(s=>s.blocks.map(b=>[b.id,b] as const)));
 const proof=new Set(audit.register.map(r=>r.id));
 for(const r of audit.requirements){
   const b=full.get(r.block);check(b?.kind==="table","Requirement missing: "+r.id);
   if(b?.kind==="table")equal(b.rows[r.row],[r.text,r.evidence,...(r.assessment?[r.assessment]:[])].map(canonical),"Requirement row changed: "+r.id);
   check(r.references.every(id=>proof.has(id)),"Unknown requirement reference "+r.id);
 }
 for(const span of audit.spans)check((span.refs??[]).every(id=>proof.has(id)),"Unknown source reference at line "+span.start);
 console.log(JSON.stringify({result:"PASS",requirements:audit.requirements.length,register:audit.register.length,sourceLines:audit.lineCount}));
}finally{await browser.close()}
