// Read back the private, prerendered pages, not an exported synthetic fixture.
// It checks text, tables, links, lists, header, sources, the embedded document, each drawing against its
// source, and the source ledger; then loads each page with scripts on, from this machine only, and
// checks that hydration changes nothing it showed.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, resolve } from "node:path";
import { chromium } from "playwright";
import { applicationDepths, readApplication, projectApplication, parseApplicationInline } from "../src/content/application";
import { parseApplicationDiagram } from "../src/content/application-diagram";
import type { ImportAudit } from "../src/content/application-markdown";
import { drawingErrors } from "./lib/drawing-check";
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
// Structured blocks are part of the application schema, but not of the Markdown import.
const claimKinds={"verified-count":"Counted",documented:"Documented",measured:"Measured",recollection:"Recollection","candidate-report":"My own report",inference:"Inference",proposed:"Proposed, not built"} as const;
const matches={direct:"Direct evidence",transferable:"Transferable evidence",partial:"Partial",pending:"Pending"} as const;
const source=(id:string)=>app.evidence.find(e=>e.id===id)!;
const sourceLabel=(id:string)=>{const entry=source(id);return entry.href?entry.title:entry.title+" ("+(entry.access==="pending"?"pending":"no public address")+")"};
const sourceLinks=(ids:readonly string[])=>ids.flatMap(id=>source(id).href?[source(id).href!]:[]);
const claim=(id:string)=>app.claims.find(c=>c.id===id)!;
const claimParagraphs=(id:string,short:boolean)=>{
  const c=claim(id);
  return [short?c.summary??c.statement:c.statement,...(c.caveat?[c.caveat]:[]),claimKinds[c.kind]+c.evidence.map(ref=>" · "+sourceLabel(ref)).join("")];
};
const browser=await chromium.launch();
const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:1280,height:800}});
await context.route("**/*",route=>route.abort());
const page=await context.newPage();
const canvas=await context.newPage();
try{
 for(const depth of applicationDepths){
   const sections=projectApplication(app,depth);
   const html=readFileSync(join(arg("--dist"),"applications",app.slug,depth==="overview"?"":depth,"index.html"),"utf8");
   await page.setContent(html);
   equal(await page.locator("main h1").textContent(),app.title,depth+" heading");
   equal(await page.locator('meta[name="robots"]').getAttribute("content"),"noindex, nofollow",depth+" privacy metadata");
   const ids=await page.locator("[id]").evaluateAll(nodes=>nodes.map(n=>n.id));check(ids.length===new Set(ids).size,depth+" duplicate anchors");
   let checked=0;
   equal(await page.locator("main header p.meta").textContent(),app.role.company+" · "+app.role.title,depth+" role");
   equal(await page.locator("main header .application-links a").evaluateAll(a=>a.map(x=>[x.textContent,x.getAttribute("href")])),app.links.map(l=>[l.label,l.href]),depth+" header links");
   const tabs=page.locator('main nav[aria-label="Reading depth"] a');
   equal(await tabs.locator("small").allTextContents(),applicationDepths.map(d=>app.views[d].readingTime),depth+" reading times");
   const at=(d:string)=>"/applications/"+app.slug+"/"+(d==="overview"?"":d+"/");
   equal((await tabs.evaluateAll(a=>a.map(x=>x.getAttribute("href")!))).map(href=>new URL(href,"http://x"+at(depth)).pathname),applicationDepths.map(at),depth+" tabs");
   equal(await tabs.evaluateAll(a=>a.map(x=>x.getAttribute("aria-current"))),applicationDepths.map(d=>d===depth?"page":null),depth+" current tab");
   if(depth==="full"){
     equal(await page.locator("#application-sources_ li").evaluateAll(items=>items.map(li=>[...li.querySelectorAll("p")].map(p=>p.textContent))),
       app.evidence.map(e=>[e.href?e.title:e.title+" ("+(e.access==="pending"?"pending":"no public address")+")",e.summary,e.observedOn+(e.limitation?" · "+e.limitation:"")]),"sources");
     equal(await page.locator("#application-sources_ a").evaluateAll(a=>a.map(x=>x.getAttribute("href"))),app.evidence.flatMap(e=>e.href?[e.href]:[]),"source links");
   }
   // Every depth carries the whole document for the script to hydrate from: check that it is this one.
   equal(JSON.parse(await page.locator("script#application").textContent()??"null"),app,depth+" embedded document");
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
       let structuredHrefs:string[]=[];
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
         equal(await drawingErrors(canvas,(await image.getAttribute("src"))!,parsed.diagram),[],block.id+" drawing differs from its source");
         equal(await drawing.locator("pre").textContent(),block.source.replace(/\r\n?/g,"\n"),block.id+" original diagram in DOM");
         const rows=()=>drawing.locator("table tbody tr").evaluateAll(found=>found.map(row=>[...row.querySelectorAll("td")].map(cell=>cell.textContent)));
         if(parsed.diagram.kind==="flow"){
           equal(await rows(),[...parsed.diagram.nodes.map(n=>[n.id,n.label,n.decision?"Decision":"Process"]),...parsed.diagram.edges.map(e=>[e.from,e.to,e.label||"—",e.dotted?"Dotted":"Solid"])],block.id+" nodes and edges");
         }else{
           equal(await rows(),parsed.diagram.kind==="pie"?parsed.diagram.slices.map(s=>[s.label,s.value]):parsed.diagram.labels.map((label,at)=>[label,...(parsed.diagram as Extract<typeof parsed.diagram,{kind:"xy"}>).series.map(s=>s.values[at])]),block.id+" numeric values");
         }
       }else{
         if(audit)throw Error("Imported copy unexpectedly contains approved structured block: "+block.id);
         if(block.kind==="claims"){
           equal(await elt.locator(":scope > ul > li").evaluateAll(items=>items.map(li=>[...li.querySelectorAll(":scope > p")].map(p=>p.textContent))),block.claims.map(id=>claimParagraphs(id,depth==="overview")),block.id+" claims");
           structuredHrefs=block.claims.flatMap(id=>sourceLinks(claim(id).evidence));
         }else if(block.kind==="metrics"){
           const metrics=block.metrics.map(id=>app.metrics.find(m=>m.id===id)!);
           equal(await elt.locator(":scope > dl > div").evaluateAll(items=>items.map(item=>[...item.querySelectorAll(":scope > dt, :scope > dd")].map(p=>p.textContent))),metrics.map(m=>[m.label,m.value,m.scope+" · "+m.asOf,m.evidence.map(ref=>sourceLabel(ref)+" ").join("")]),block.id+" metrics");
           structuredHrefs=metrics.flatMap(m=>sourceLinks(m.evidence));
         }else if(block.kind==="requirements"){
           const requirements=block.requirements.map(id=>({requirement:app.requirements.find(r=>r.id===id)!,mapping:app.mappings.find(m=>m.requirement===id)!}));
           equal(await elt.locator(":scope > ul > li").evaluateAll(items=>items.map(li=>({
             paragraphs:[...li.querySelectorAll(":scope > p")].map(p=>p.textContent),
             evidence:[...li.querySelectorAll(":scope > details > p")].map(p=>p.textContent),
             disclosure:li.querySelector(":scope > details > summary")?.textContent??null,
           }))),requirements.map(({requirement,mapping})=>({
             paragraphs:[requirement.text,matches[mapping.status]+". "+mapping.summary,...(mapping.boundary?[mapping.boundary]:[])],
             evidence:mapping.claims.flatMap(id=>claimParagraphs(id,false)),
             disclosure:mapping.claims.length?"Evidence":null,
           })),block.id+" requirements");
           structuredHrefs=requirements.flatMap(({mapping})=>mapping.claims.flatMap(id=>sourceLinks(claim(id).evidence)));
         }
       }
       const strs=block.kind==="text"?block.paragraphs:block.kind==="list"?block.items:block.kind==="table"?block.rows.flat():[];
       const hrefs=strs.flatMap(s=>parseApplicationInline(s).flatMap(m=>m.kind==="link"&&m.canonical?[m.href]:[]));
       equal(await elt.locator("a[href]").evaluateAll(a=>a.map(x=>x.getAttribute("href"))),[...hrefs,...structuredHrefs],block.id+" links");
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
 await hydrated(arg("--dist"));
 console.log(JSON.stringify({result:"PASS",requirements:audit?.requirements.length,register:audit?.register.length,sourceLines:audit?.lineCount}));
}finally{await browser.close()}

/** Each page as the server would send it, and again after its script has run: the same content. */
async function hydrated(dist:string){
 const types:Record<string,string>={".html":"text/html",".js":"text/javascript"};
 const server=createServer((request,response)=>{
   let file=join(dist,decodeURIComponent(new URL(request.url!,"http://x").pathname));
   if(existsSync(file)&&statSync(file).isDirectory())file=join(file,"index.html");
   if(!file.startsWith(dist)||!existsSync(file))return void response.writeHead(404).end();
   response.writeHead(200,{"content-type":types[extname(file)]??"application/octet-stream"}).end(readFileSync(file));
 });
 await new Promise<void>(done=>server.listen(0,"127.0.0.1",done));
 const origin="http://127.0.0.1:"+(server.address() as AddressInfo).port;
 const live=await browser.newContext({viewport:{width:1280,height:800}});
 const errors:string[]=[];
 await live.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():(errors.push("outside request "+route.request().url()),route.abort()));
 try{
   const tab=await live.newPage();
   tab.on("pageerror",e=>errors.push(e.message));
   tab.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
   const shown=()=>tab.evaluate(()=>({text:document.querySelector("main")!.textContent,images:[...document.querySelectorAll("main img")].map(i=>i.getAttribute("src")),links:[...document.querySelectorAll("main a")].map(a=>a.getAttribute("href"))}));
   // The server's addresses are relative and the script's are from the root: compare where they lead.
   const resolved=(found:{links:(string|null)[]},path:string)=>({...found,links:found.links.map(href=>new URL(href!,origin+path).href)});
   for(const depth of applicationDepths){
     const path="/applications/"+app.slug+"/"+(depth==="overview"?"":depth+"/");
     const sent=readFileSync(join(dist,path,"index.html"),"utf8");
     await tab.goto(origin+path,{waitUntil:"networkidle"});
     const after=resolved(await shown(),path);
     await page.setContent(sent);
     equal(after,resolved(await page.evaluate(()=>({text:document.querySelector("main")!.textContent,images:[...document.querySelectorAll("main img")].map(i=>i.getAttribute("src")),links:[...document.querySelectorAll("main a")].map(a=>a.getAttribute("href"))})),path),depth+" changed on hydration");
   }
   equal(errors,[],"browser errors");
 }finally{await live.close();server.close()}
}
