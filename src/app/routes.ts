// Every addressable page of the site. A page with a `parent` belongs to that menu entry's section and is
// not in the menu itself; one with `under` is a detail page of another page in the section.
export const routes = [
  { id: "effortless-action", path: "/", label: "Effortless Action" },
  { id: "echo-system", path: "/ecosystem/", label: "The Echo System" },
  { id: "live-projects", path: "/in-the-wild/", label: "In the Wild" },
  { id: "contamination", path: "/contamination/", label: "Contamination" },
  { id: "testimonials", path: "/testimonials/", label: "Testimonials" },
  { id: "consulting", path: "/consulting/", label: "Consulting" },
  { id: "consulting-services", path: "/consulting/services/", label: "Services", parent: "consulting" },
  { id: "service-architecture", path: "/consulting/services/architecture/", label: "service/architecture", parent: "consulting", under: "consulting-services" },
  { id: "service-product-development", path: "/consulting/services/product-development/", label: "service/product-development", parent: "consulting", under: "consulting-services" },
  { id: "service-devops", path: "/consulting/services/devops/", label: "service/devops", parent: "consulting", under: "consulting-services" },
  { id: "service-technical-leadership", path: "/consulting/services/technical-leadership/", label: "service/technical-leadership", parent: "consulting", under: "consulting-services" },
  { id: "service-ai-engineering", path: "/consulting/services/ai-engineering/", label: "service/ai-engineering", parent: "consulting", under: "consulting-services" },
  { id: "service-desktop", path: "/consulting/services/desktop/", label: "service/desktop", parent: "consulting", under: "consulting-services" },
  { id: "service-integration", path: "/consulting/services/integration/", label: "service/integration", parent: "consulting", under: "consulting-services" },
  { id: "service-stateful-systems", path: "/consulting/services/stateful-systems/", label: "service/stateful-systems", parent: "consulting", under: "consulting-services" },
  { id: "consulting-engagements", path: "/consulting/engagements/", label: "Engagement Models", parent: "consulting" },
  { id: "consulting-cases", path: "/consulting/case-studies/", label: "Case Studies", parent: "consulting" },
  { id: "case-derivco", path: "/consulting/case-studies/derivco/", label: "Derivco", parent: "consulting", under: "consulting-cases" },
  { id: "case-ensemble-video", path: "/consulting/case-studies/ensemble-video/", label: "Ensemble Video", parent: "consulting", under: "consulting-cases" },
  { id: "case-netassure", path: "/consulting/case-studies/netassure/", label: "NetAssure", parent: "consulting", under: "consulting-cases" },
  { id: "consulting-engineering", path: "/consulting/engineering/", label: "Engineering in Practice", parent: "consulting" },
  { id: "investors", path: "/investors/", label: "For Investors" },
  { id: "contact", path: "/contact/", label: "Contact" },
] as const;

export type PageId = (typeof routes)[number]["id"];

export type Route = { readonly id: PageId; readonly path: string; readonly label: string; readonly parent?: PageId; readonly under?: PageId };

// The masthead's row: one entry for each section of the site.
export const menu = (routes as readonly Route[]).filter((route) => route.parent === undefined);

// A section's second row: its overview, then its subsections. Empty for a page that has none.
export function sectionNav(section: PageId): readonly Route[] {
  const all = routes as readonly Route[];
  const children = all.filter((route) => route.parent === section && route.under === undefined);
  return children.length ? [{ ...all.find((route) => route.id === section)!, label: "Overview" }, ...children] : [];
}

// The four sections the single apex document had (N8).
const legacySections: readonly PageId[] = ["effortless-action", "echo-system", "contamination", "testimonials"];

export function legacyRoute(hash: string): { pathname: string; hash: string } | undefined {
  if (hash.startsWith("#contamination-")) return { pathname: "/contamination/", hash };
  const route = routes.find(({ id }) => legacySections.includes(id) && hash === `#${id}`);
  return route && { pathname: route.path, hash: "" };
}
