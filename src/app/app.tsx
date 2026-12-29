import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef } from "react";
import type { ComponentPropsWithoutRef, MouseEvent } from "react";
import { Outlet, Route, Routes, useLinkClickHandler, useLocation, useNavigate } from "react-router";
import { pageHeadingClass } from "subzerodev-platform-ui-masthead";
import { Masthead } from "subzerodev-platform-ui-masthead/react";
import type { LinkComponent } from "subzerodev-platform-ui-masthead/react";
import type { Application } from "../content/application";
import { applicationDepths } from "../content/application";
import { ApplicationPage, applicationPath } from "./application";
import type { ApplicationDiagrams } from "./application";
import { ChatProvider } from "./chat";
import { ContactChannels } from "./contact-channels";
import { ContactForm } from "./contact-form";
import { ReadingControls } from "./reading-controls";
import { legacyRoute, menu, routes, sectionNav } from "./routes";
import type { PageId, Route as SiteRoute } from "./routes";
import type { Enhancements, RouteEnhancement, SiteData } from "./site-data";

function normalized(path: string) {
  return path.replace(/\/+$/, "") || "/";
}

function Link({ to, ...props }: Omit<ComponentPropsWithoutRef<"a">, "href" | "onClick"> & { to: string }) {
  const { pathname } = useLocation();
  const onClick = useLinkClickHandler<HTMLAnchorElement>(to, props.target ? { target: props.target } : undefined);
  // Relative anchors let the same HTML work at the apex or on Pages, at whatever depth the page is.
  const depth = pathname.split("/").filter(Boolean).length - (pathname.endsWith("/") ? 0 : 1);
  const from = depth > 0 ? Array(depth).fill("..").join("/") : ".";
  return <a {...props} href={`${from}${to}`} onClick={onClick} />;
}

function Shell({ site, application }: { site: SiteData; application?: Application }) {
  const location = useLocation();
  const navigate = useNavigate();
  const firstPath = useRef(location.pathname);
  const active: SiteRoute | undefined = (routes as readonly SiteRoute[]).find(({ path }) => normalized(path) === normalized(location.pathname));
  const applicationDepth = application && applicationDepths.find((depth) => normalized(applicationPath(application, depth)) === normalized(location.pathname));

  const mastheadLink: LinkComponent = useCallback(({ href, ...props }) => {
    if (href.startsWith("/") || href === `${site.origin}/`) {
      // On a page below a section's own, its menu entry marks the section and not this page.
      const within = props["aria-current"] !== undefined && href !== "/" && href.startsWith("/")
        && normalized(href) !== normalized(location.pathname) && normalized(location.pathname).startsWith(normalized(href));
      return <Link to={href.startsWith("/") ? href : "/"} {...props} {...(within ? { "aria-current": "true" as const } : {})} />;
    }
    return <a href={href} {...props} />;
  }, [site.origin, location.pathname]);

  useEffect(() => {
    const home = location.pathname === "/" && legacyRoute(location.hash);
    if (home) void navigate({ ...home, search: location.search }, { replace: true });
  }, [location.pathname, location.hash, location.search, navigate]);

  useLayoutEffect(() => {
    if (firstPath.current === location.pathname) return;
    firstPath.current = location.pathname;
    window.scrollTo(0, 0);
    const heading = document.querySelector<HTMLElement>("main h1");
    heading?.setAttribute("tabindex", "-1");
    heading?.focus({ preventScroll: true });
  }, [location.pathname]);

  useEffect(() => {
    const applicationPage = application && applicationDepth ? { title: application.title, description: application.description, path: applicationPath(application, applicationDepth) } : undefined;
    const page = applicationPage ?? (active && { title: site.pages[active.id].title, description: site.pages[active.id].description, path: active.path });
    if (!page) return;
    const { title, description } = page;
    const canonical = `${site.origin}${page.path}`;
    const robots = document.head.querySelector('meta[name="robots"]');
    if (applicationPage) {
      const tag = robots ?? document.createElement("meta");
      tag.setAttribute("name", "robots");
      tag.setAttribute("content", "noindex, nofollow");
      if (!robots) document.head.append(tag);
    } else {
      robots?.remove();
    }
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('link[rel="canonical"]')?.setAttribute("href", canonical);
    for (const [property, value] of Object.entries({ title, description, url: canonical })) {
      document.querySelector(`meta[property="og:${property}"]`)?.setAttribute("content", value);
    }
  }, [active, site, application, applicationDepth]);

  return (
    <ChatProvider config={site.channels.chat} contact={site.contact}>
      <div className="page">
        <div className="stack">
          <Masthead {...site.masthead} brand={{ ...site.masthead.brand, href: "/" }}
            localNav={menu.map(({ id, path, label }) => ({ href: path, label, ...((active?.parent ?? active?.id) === id ? { current: true } : {}) }))}
            linkAs={mastheadLink} aside={<ReadingControls />} />
          {active && <SectionNav active={active} intro={site.pages[active.id].intro} />}
          <Outlet />
          {active && active.id !== "investors" && active.id !== "contact" && <Footer site={site} />}
        </div>
      </div>
    </ChatProvider>
  );
}

// A section's title and tabs (N12). The title is not a heading: each page's own `h1` follows.
function SectionNav({ active, intro }: { active: SiteRoute; intro: string | undefined }) {
  const onClick = useRouteClick();
  const section = active.parent ?? active.id;
  const entries = sectionNav(section);
  if (!entries.length) return null;
  const { label: title } = routes.find(({ id }) => id === section)!;
  return (
    <>
      <p className={pageHeadingClass}>{title}</p>
      {intro && <div className="stack" data-section-intro onClick={onClick} dangerouslySetInnerHTML={{ __html: intro }} />}
      <nav className="section-tabs" aria-label={`${title} sections`}>
        {entries.map(({ id, path, label }) => {
          // `page` for the page shown; `true` for the subsection a detail page belongs to.
          const current = id === active.id ? "page" : id === active.under ? "true" : undefined;
          return <Link key={id} to={path} aria-current={current}>{label}</Link>;
        })}
      </nav>
    </>
  );
}

function Footer({ site }: { site: SiteData }) {
  return <>
    <hr className="rule" />
    <footer>
      <div className="bar">
        <p>{site.footerQuote}</p>
        <nav aria-label="Footer links">
          {site.masthead.ecosystem?.map(({ href, label }) => href === `${site.origin}/`
            ? <Link key={href} className="link link-current" aria-current="page" to="/">{label}</Link>
            : <a key={href} className="link" href={href}>{label}</a>)}
          <a className="link" href={site.projectsUrl}>Projects</a>
          <Link className="link" to="/contact/">Get in Touch</Link>
        </nav>
      </div>
    </footer>
  </>;
}

// A link in composed markup to another page of this site navigates like the menu's (N10). A modified
// click, and every click with scripting off, is left to the browser.
function useRouteClick() {
  const navigate = useNavigate();
  return (event: MouseEvent<HTMLElement>) => {
    const route = (event.target as Element).closest<HTMLAnchorElement>("a[data-route]")?.dataset.route;
    if (!route || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    void navigate(route);
  };
}

function PageBody({ id, enhance, site }: { id: PageId; enhance: RouteEnhancement | undefined; site: SiteData }) {
  const container = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const onClick = useRouteClick();
  // The controller owns the children until the route unmounts. Fragment updates keep them intact.
  const { html } = site.pages[id];
  const markup = useMemo(() => ({ __html: html }), [html]);
  const navigateHash = useEffectEvent((hash: string) => {
    void navigate({ pathname: location.pathname, search: location.search, hash }, { preventScrollReset: true });
  });

  useLayoutEffect(() => {
    const root = container.current;
    if (!root || !enhance) return;
    const controller = new AbortController();
    enhance(root, { signal: controller.signal, navigateHash: (hash) => navigateHash(hash) });
    return () => controller.abort();
  }, [enhance]);

  useLayoutEffect(() => {
    container.current?.dispatchEvent(new Event("routefragment"));
  }, [location.hash]);

  if (id === "contact") return <main className="app-content" ref={container}><ContactForm config={site.contact}><ContactChannels channels={site.channels} /></ContactForm></main>;
  return <main className="app-content" ref={container} onClick={onClick} dangerouslySetInnerHTML={markup} />;
}

export function App({ site, enhancements, application, diagrams }: { site: SiteData; enhancements?: Enhancements; application?: Application; diagrams?: ApplicationDiagrams }) {
  return (
    <Routes>
      <Route element={<Shell site={site} {...(application ? { application } : {})} />}>
        {routes.map(({ id, path }) => (
          <Route key={id} path={path} element={<PageBody key={id} id={id} site={site}
            enhance={id === "investors" ? enhancements?.investors : id === "contact" ? undefined : enhancements?.apex} />} />
        ))}
        {application && applicationDepths.map((depth) => (
          <Route key={depth} path={applicationPath(application, depth)} element={<ApplicationPage application={application} depth={depth} Link={Link} {...(diagrams ? { diagrams } : {})} />} />
        ))}
        <Route path="*" element={<main className="app-content"><h1>This Page Does Not Exist.</h1><Link to="/">Back to SubZeroDev</Link></main>} />
      </Route>
    </Routes>
  );
}
