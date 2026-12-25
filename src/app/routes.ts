export const routes = [
  { id: "effortless-action", path: "/", label: "Effortless Action" },
  { id: "echo-system", path: "/ecosystem/", label: "The Echo System" },
  { id: "live-projects", path: "/in-the-wild/", label: "In the Wild" },
  { id: "contamination", path: "/contamination/", label: "Contamination" },
  { id: "testimonials", path: "/testimonials/", label: "Testimonials" },
  { id: "consulting", path: "/consulting/", label: "Consulting" },
  { id: "investors", path: "/investors/", label: "For Investors" },
  { id: "contact", path: "/contact/", label: "Contact" },
] as const;

export type PageId = (typeof routes)[number]["id"];

// The four sections the single apex document had (N8).
const legacySections: readonly PageId[] = ["effortless-action", "echo-system", "contamination", "testimonials"];

export function legacyRoute(hash: string): { pathname: string; hash: string } | undefined {
  if (hash.startsWith("#contamination-")) return { pathname: "/contamination/", hash };
  const route = routes.find(({ id }) => legacySections.includes(id) && hash === `#${id}`);
  return route && { pathname: route.path, hash: "" };
}
