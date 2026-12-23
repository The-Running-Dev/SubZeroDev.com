export const routes = [
  { id: "effortless-action", path: "/", label: "Effortless Action" },
  { id: "echo-system", path: "/ecosystem/", label: "The Echo System" },
  { id: "contamination", path: "/contamination/", label: "Contamination" },
  { id: "testimonials", path: "/testimonials/", label: "Testimonials" },
  { id: "investors", path: "/investors/", label: "For Investors" },
  { id: "contact", path: "/contact/", label: "Contact" },
] as const;

export type PageId = (typeof routes)[number]["id"];

export function legacyRoute(hash: string): { pathname: string; hash: string } | undefined {
  if (hash.startsWith("#contamination-")) return { pathname: "/contamination/", hash };
  const route = routes.slice(0, 4).find(({ id }) => hash === `#${id}`);
  return route && { pathname: route.path, hash: "" };
}
