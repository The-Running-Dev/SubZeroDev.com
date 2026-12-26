import { describe, expect, it } from "vitest";
import { parseApplicationDiagram } from "../../src/content/application-diagram";
import { importApplicationMarkdown } from "../../src/content/application-markdown";
import type { ImportSpec } from "../../src/content/application-markdown";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router";
import { ApplicationPage } from "../../src/app/application";
import { projectApplication } from "../../src/content/application";

const flow = 'flowchart TD\n  A["Question"] -->|"yes"| B{"Decision"}\n  B -.-> A';
const chart = 'xychart-beta\n title "Recorded work"\n x-axis ["First","Second"]\n y-axis "Seconds" 0 --> 20\n bar [12.10, 4.5]\n line [10, 10]';
const pie = 'pie showData\n title Outcome\n "Passed" : 8\n "Failed" : 0\n "Other" : 2';
const source = [
  "Private editorial context", "# SHORT", "## Collaboration", "A *shared* **problem** with "+String.fromCharCode(96)+"tools"+String.fromCharCode(96)+".",
  "## Optional proof", "- [Evidence](https://example.test/)", "# MID", "## Measurement",
  "1. First", "2. Second", String.fromCharCode(96).repeat(3)+"mermaid",chart,String.fromCharCode(96).repeat(3),
  "# LONG", "# Chapter", "## Model", String.fromCharCode(96).repeat(3)+"mermaid",flow,String.fromCharCode(96).repeat(3),
  String.fromCharCode(96).repeat(3)+"mermaid",pie,String.fromCharCode(96).repeat(3),
  "| Requirement | Proof | Assessment |", "|---|---|---|", "| A01. Delivery | Example proof (E01/E02) | Recorded |",
  "# Private interview", "INTERVIEW SECRET", "# Close", "Together.", "# REGISTER", "| ID | Source | Scope |",
  "|---|---|---|", "| E01 | REGISTER SECRET | Recorded |", "| E02 | Second | Pending |", "# END"
].join("\n");
const spec:ImportSpec={
  metadata:{id:"example-review",slug:"example-review",title:"Work together",description:"Sample",reviewedOn:"2026-03-01",role:{company:"Sample",title:"Engineer",retrievedOn:"2026-02-01"},links:[]},
  depths:{overview:{start:"# SHORT",end:"# MID",readingTime:"30 seconds",optional:[{start:"## Optional proof",end:"# MID"}]},
    evidence:{start:"# MID",end:"# LONG",readingTime:"2 minutes"},full:{start:"# LONG",end:"# REGISTER",readingTime:"Full"}},
  register:{start:"# REGISTER",end:"# END"},omit:[{start:"# Private interview",end:"# Close"}],
  expected:{register:2,requirements:["A01"],depths:{overview:{diagrams:0,tables:0,rows:0},evidence:{diagrams:1,tables:0,rows:0},full:{diagrams:2,tables:1,rows:1}}}
};
describe("static diagram subset",()=>{
  it("preserves graph arrows and decisions, numeric lexical values, zero slices and cycles",()=>{
    expect(parseApplicationDiagram(flow)).toMatchObject({ok:true,diagram:{kind:"flow",nodes:[{id:"A",label:"Question"},{id:"B",label:"Decision",decision:true}],edges:[{from:"A",to:"B",label:"yes",dotted:false},{from:"B",to:"A",dotted:true}]}});
    expect(parseApplicationDiagram(chart)).toMatchObject({ok:true,diagram:{kind:"xy",series:[{kind:"bar",values:["12.10","4.5"]},{kind:"line",values:["10","10"]}]}});
    expect(parseApplicationDiagram(pie)).toMatchObject({ok:true,diagram:{kind:"pie",slices:[{label:"Passed",value:"8"},{label:"Failed",value:"0"},{label:"Other",value:"2"}]}});
  });
  it.each(["sequenceDiagram\n A->>B: test",flow+"\n click A javascript:alert(1)",chart.replace("[12.10, 4.5]","[12]"),chart.replace("12.10","21"),pie.replace("8","-8")])("rejects unsupported or invalid source %s",v=>expect(parseApplicationDiagram(v).ok).toBe(false));
});
describe("private Markdown projection",()=>{
  it("classifies every source line, preserves evidence relationships and never embeds private register or interview",()=>{
    const {application,audit}=importApplicationMarkdown(source,spec);
    expect(audit.spans.flatMap(span=>Array.from({length:span.end-span.start+1},(_,i)=>span.start+i))).toEqual(Array.from({length:source.split("\n").length},(_,i)=>i+1));
    expect(audit.requirements).toMatchObject([{id:"A01",evidence:"Example proof (E01/E02)",assessment:"Recorded",references:["E01","E02"]}]);
    expect(audit.register).toHaveLength(2);
    expect(JSON.stringify(application)).not.toContain("SECRET");
    expect(application.evidence).toEqual([]);
    expect(projectApplication(application,"overview")[1]?.optional).toBe(true);
    for(const depth of ["overview","evidence","full"] as const){
      const html=renderToStaticMarkup(<StaticRouter location="/"><ApplicationPage application={application} depth={depth} Link={({to,children,...rest})=><a href={to} {...rest}>{children}</a>}/></StaticRouter>);
      expect(html).not.toContain("SECRET");
      expect(html).not.toContain('data-diagram-kind="other"');
      expect((html.match(/data-diagram-kind=/g)??[]).length).toBe(audit.counts[depth].diagrams);
      if(depth==="overview"){expect(html).toContain("<em>shared</em>");expect(html).toContain("<code>tools</code>");expect(html).toContain("application-optional")}
      if(depth==="evidence"){expect(html).toContain('<ol class="application-bullets" start="1">');expect(html).toContain('data-chart-value="12.10"')}
      if(depth==="full"){expect(html).toContain('data-edge-from="B" data-edge-to="A"');expect(html).toContain('data-chart-value="0"');expect(html).toContain("Example proof (E01/E02)")}
    }
  });
  it.each([
    [source.replace("| Recorded |","| Recorded |; lost tail"),"final delimiter"],
    [source.replace("Example proof (E01/E02)","Example proof (E99)"),"Unknown evidence reference"],
    [source.replace("flowchart TD","sequenceDiagram"),"Unsupported Mermaid"],
    [source.replace("# LONG","# OTHER"),"marker must occur exactly once"]
  ])("fails closed for malformed source", (md, message)=>expect(()=>importApplicationMarkdown(md,spec)).toThrow(message));
});
