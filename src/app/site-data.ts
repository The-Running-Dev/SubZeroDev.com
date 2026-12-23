import type { MastheadContent } from "subzerodev-platform-ui-masthead";
import type { PageId } from "./routes";

export type SitePage = {
  readonly title: string;
  readonly description: string;
  readonly html: string;
};

export type SiteData = {
  readonly origin: string;
  readonly masthead: MastheadContent;
  readonly footerQuote: string;
  readonly projectsUrl: string;
  readonly pages: Readonly<Record<PageId, SitePage>>;
};

export type RouteEnhancement = (
  container: HTMLElement,
  lifecycle: { signal: AbortSignal; navigateHash: (hash: string) => void },
) => void;

export type Enhancements = { readonly apex: RouteEnhancement; readonly investors: RouteEnhancement };
