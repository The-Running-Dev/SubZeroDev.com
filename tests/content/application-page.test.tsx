import { readFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { ApplicationPage } from "../../src/app/application";
import { applicationDepths, readApplication } from "../../src/content/application";
import type { Application, ApplicationDepth } from "../../src/content/application";

const result = readApplication(await readFile(new URL("../fixtures/application-platform.json", import.meta.url), "utf8"));
if (!result.ok) throw new Error(JSON.stringify(result.errors));
const application = result.value;

const render = (depth: ApplicationDepth, document: Application = application) => renderToStaticMarkup(
  <StaticRouter location="/">
    <ApplicationPage application={document} depth={depth} Link={({ to, children, ...props }) => <a href={to} {...props}>{children}</a>} />
  </StaticRouter>,
);

describe("ApplicationPage", () => {
  it("draws one h1 and marks the depth shown", () => {
    for (const depth of applicationDepths) {
      const html = render(depth);
      expect(html.match(/<h1/g)).toHaveLength(1);
      expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    }
  });

  it("draws every block at the full depth and only the chosen ones at a shorter one", () => {
    const all = application.sections.flatMap((section) => section.blocks.map(({ id }) => id));
    for (const depth of applicationDepths) {
      const shown = depth === "full" ? all : application.views[depth].blocks!;
      for (const id of all) expect(render(depth).includes(`id="application-block_${id}"`)).toBe(shown.includes(id));
    }
  });

  it("namespaces anchors away from the shell and embedded JSON, including TOC links", () => {
    const section = application.sections[0]!;
    const document: Application = {
      ...application,
      sections: [{ ...section, id: "application", blocks: [{ ...section.blocks[0]!, id: "app" }, ...section.blocks.slice(1)] }, ...application.sections.slice(1)],
      views: {
        ...application.views,
        overview: { ...application.views.overview, blocks: ["app", ...application.views.overview.blocks!.slice(1)] },
        evidence: { ...application.views.evidence, blocks: ["app", ...application.views.evidence.blocks!.slice(1)] },
      },
    };
    expect(readApplication(JSON.stringify(document)).ok).toBe(true);
    const html = render("full", document);
    expect(html).not.toContain('id="application"');
    expect(html).not.toContain('id="app"');
    expect(html).toContain('id="application-section_application"');
    expect(html).toContain('id="application-block_app"');
    expect(html).toContain('href="#application-section_application"');
    expect(render("overview", document)).toContain('/full/#application-section_application');
  });

  it("preserves interleaved view order without repeating a section anchor", () => {
    const document: Application = {
      ...application,
      views: { ...application.views, overview: { ...application.views.overview, blocks: ["fit-intro", "delivery-claims", "headline-numbers"] } },
    };
    expect(readApplication(JSON.stringify(document)).ok).toBe(true);
    const html = render("overview", document);
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((match) => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => id?.startsWith("application-block_"))).toEqual([
      "application-block_fit-intro", "application-block_delivery-claims", "application-block_headline-numbers",
    ]);
    expect(ids).toContain("application-section_fit");
    expect(ids).toContain("application-section_fit_headline-numbers");
    expect(html.match(/\/full\/#application-section_fit"/g)).toHaveLength(2);
  });

  it("keeps a claim's caveat at every depth that shows the claim", () => {
    const caveat = application.claims.find(({ id }) => id === "faster-builds")!.caveat!;
    for (const depth of applicationDepths) expect(render(depth)).toContain(caveat);
  });
});

describe("text in an application", () => {
  it("renders independently written sections, validated links, lists and normalized diagram source", () => {
    const own: Application = {
      ...application,
      views: {
        ...application.views,
        overview: { readingTime: "30 seconds", sections: [{ id: "written-section", title: "Written overview", blocks: [
          { id: "written-intro", kind: "text", paragraphs: ["**Custom prose** [here](https://example.com/)"] },
          { id: "written-list", kind: "list", items: ["**List item**", "[literal](javascript:x)"] },
          { id: "written-diagram", kind: "diagram", caption: "Architecture", source: "graph TD\r\n\tA-->B\rC-->D" },
          { id: "written-table", kind: "table", caption: "Evidence", columns: ["Link"], rows: [["[project](https://example.com/project)"]] },
        ] }] },
      },
    };
    const accepted = readApplication(JSON.stringify(own));
    if (!accepted.ok) throw new Error(JSON.stringify(accepted.errors));
    const html = render("overview", accepted.value);
    expect(html).toContain("<strong>Custom prose</strong>");
    expect(html).toContain('href="https://example.com/"');
    expect(html).toContain("<strong>List item</strong>");
    expect(html).toContain("[literal](javascript:x)");
    expect(html).toContain("Architecture (diagram not drawn)</figcaption>");
    expect(html).toContain('data-diagram-kind="flow"');
    expect(html).toContain('data-edge-from="A"');
    expect(html).toContain("graph TD\n\tA--&gt;B\nC--&gt;D");
    expect(html).not.toContain("\r");
    expect(html).toContain('href="https://example.com/project"');
    expect(html).not.toContain("Read in full");
    expect(render("full", accepted.value)).not.toContain("Custom prose");
  });

  it("does not turn a noncanonical URL into an anchor even when handed an unchecked object", () => {
    const document: Application = { ...application, views: { ...application.views, overview: {
      readingTime: "1 minute", sections: [{ id: "written", title: "Written", blocks: [
        { id: "unchecked", kind: "text", paragraphs: ["[bad](https://user:pass@example.com/)"] },
      ] }],
    } } };
    expect(readApplication(JSON.stringify(document)).ok).toBe(false);
    const html = render("overview", document);
    expect(html).not.toContain('href="https://user:pass@example.com/"');
    expect(html).toContain("[bad](https://user:pass@example.com/)");
  });

  it("draws an https link and bold as elements and leaves markup as text", () => {
    const [first, ...rest] = application.sections;
    const written = { ...first!, blocks: [{ id: "marks", kind: "text" as const, paragraphs: ["**Bold** [here](https://example.com/) <b>not</b> [no](javascript:x)"] }] };
    const html = renderToStaticMarkup(
      <StaticRouter location="/">
        <ApplicationPage application={{ ...application, sections: [written, ...rest] }} depth="full" Link={({ children }) => <a>{children}</a>} />
      </StaticRouter>,
    );
    expect(html).toContain("<strong>Bold</strong>");
    expect(html).toContain('href="https://example.com/"');
    expect(html).toContain("&lt;b&gt;not&lt;/b&gt;");
    expect(html).not.toContain('href="javascript:');
  });
});
