import type { MastheadContent } from "subzerodev-platform-ui-masthead";
import type { ContactChannels } from "../content/contact-channels";
import type { PageId } from "./routes";

export type SitePage = {
  readonly title: string;
  readonly description: string;
  readonly html: string;
  // Markup between a section's title and its tabs (N12).
  readonly intro?: string;
};

export type ContactConfig = { mode: "demo" | "local" } | { mode: "cloudflare"; origins: string[] };

export type SiteData = {
  readonly origin: string;
  readonly masthead: MastheadContent;
  readonly footerQuote: string;
  readonly projectsUrl: string;
  readonly contact: ContactConfig;
  readonly channels: ContactChannels;
  readonly pages: Readonly<Record<PageId, SitePage>>;
};

export type RouteEnhancement = (
  container: HTMLElement,
  lifecycle: { signal: AbortSignal; navigateHash: (hash: string) => void },
) => void;

export type Enhancements = { readonly apex: RouteEnhancement; readonly investors: RouteEnhancement };
