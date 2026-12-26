import { hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { enhancements, site } from "virtual:subzerodev-site";
import type { Application } from "../content/application";
import { App } from "./app";
import type { ApplicationDiagrams } from "./application";

const root = document.getElementById("app");
// Only an application's own pages carry its document, so no other page pays for it.
const data = document.querySelector('script#application[type="application/json"]')?.textContent;
const drawn = document.querySelector('script#application-diagrams[type="application/json"]')?.textContent;
const application = data ? { application: JSON.parse(data) as Application, diagrams: JSON.parse(drawn ?? "{}") as ApplicationDiagrams } : {};
if (root) {
  const basename = new URL(/* @vite-ignore */ "../", import.meta.url).pathname.replace(/\/$/, "") || "/";
  hydrateRoot(root, <BrowserRouter basename={basename}><App site={site} enhancements={enhancements} {...application} /></BrowserRouter>);
}
