// Where the published tree is and what its pages are, for the tests that read them (`V23`).

import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

import { routes } from "../../src/app/routes";

export const distDir = resolve(import.meta.dirname, "../../site/dist");

export const document = (file: string): string => readFileSync(resolve(distDir, file), "utf8");

export const pageFile = (path: string): string => `${path.slice(1)}index.html`;

export const pages = routes.map(({ id, path }) => ({ id, path, html: document(pageFile(path)) }));

export const appScript = (): string => {
  const [name, ...others] = readdirSync(resolve(distDir, "assets"));
  if (name === undefined || others.length > 0) throw new Error("expected exactly one file under assets/");
  return `assets/${name}`;
};

// A page's body as served, without its script elements.
export const bodyOf = (html: string): string =>
  /<body>([\s\S]*)<\/body>/.exec(html)![1]!.replace(/<script\b[\s\S]*?<\/script>/g, "");

export const stylesheetOf = (html: string): string => /<style>([\s\S]*?)<\/style>/.exec(html)![1]!;
