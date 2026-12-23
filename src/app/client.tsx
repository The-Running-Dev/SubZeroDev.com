import { hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import { enhancements, site } from "virtual:subzerodev-site";
import { App } from "./app";

const root = document.getElementById("app");
if (root) {
  const basename = new URL(/* @vite-ignore */ "../", import.meta.url).pathname.replace(/\/$/, "") || "/";
  hydrateRoot(root, <BrowserRouter basename={basename}><App site={site} enhancements={enhancements} /></BrowserRouter>);
}
