import { readFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { ApplicationPage } from "../../src/app/application";
import { applicationDepths, readApplication } from "../../src/content/application";
import type { ApplicationDepth } from "../../src/content/application";

const result = readApplication(await readFile(new URL("../fixtures/application-platform.json", import.meta.url), "utf8"));
if (!result.ok) throw new Error(JSON.stringify(result.errors));
const application = result.value;

const render = (depth: ApplicationDepth) => renderToStaticMarkup(
  <StaticRouter location="/">
    <ApplicationPage application={application} depth={depth} Link={({ to, children, ...props }) => <a href={to} {...props}>{children}</a>} />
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
      const shown = depth === "full" ? all : application.views[depth].blocks;
      for (const id of all) expect(render(depth).includes(`id="${id}"`)).toBe(shown.includes(id));
    }
  });

  it("keeps a claim's caveat at every depth that shows the claim", () => {
    const caveat = application.claims.find(({ id }) => id === "faster-builds")!.caveat!;
    for (const depth of applicationDepths) expect(render(depth)).toContain(caveat);
  });
});
