// An application page: one document, read at three depths (AP1). Nothing here names a company, a role
// or a person (AP5); every word of content comes from the document.

import { useEffect } from "react";
import { DiagramBlock } from "./application-diagram";
import type { ApplicationDiagram, ApplicationDiagrams } from "./application-diagram";

export type { ApplicationDiagram, ApplicationDiagrams };
import type { ComponentType, ReactNode } from "react";
import { useLocation } from "react-router";
import { pageHeadingClass } from "subzerodev-platform-ui-masthead";
import { applicationDepths, parseApplicationInline, projectApplication } from "../content/application";
import type { Application, ApplicationBlock, ApplicationClaim, ApplicationDepth, ApplicationEvidence } from "../content/application";

export function applicationPath(application: Application, depth: ApplicationDepth): string {
  return `/applications/${application.slug}/${depth === "overview" ? "" : `${depth}/`}`;
}

const depthLabels = { overview: "Overview", evidence: "Evidence", full: "Full dossier" } as const;
const claimKinds = {
  "verified-count": "Counted", documented: "Documented", measured: "Measured", recollection: "Recollection",
  "candidate-report": "My own report", inference: "Inference", proposed: "Proposed, not built",
} as const;
const matches = { direct: "Direct evidence", transferable: "Transferable evidence", partial: "Partial", pending: "Pending" } as const;
// Document ids cannot contain underscores. Separate DOM namespaces keep content anchors
// clear of the shell, the embedded JSON script, and each other.
const sectionAnchor = (id: string) => `application-section_${id}`;
const blockAnchor = (id: string) => `application-block_${id}`;
const sourcesId = "application-sources_";

type LinkType = ComponentType<{ to: string; className?: string; "aria-current"?: "page"; children: ReactNode }>;
type Props = { application: Application; depth: ApplicationDepth; Link: LinkType; diagrams?: ApplicationDiagrams };

export function ApplicationPage({ application, depth, Link, diagrams = {} }: Props) {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) { for (let parent = target.parentElement; parent; parent = parent.parentElement) if (parent instanceof HTMLDetailsElement) parent.open = true; target.scrollIntoView(); }
    }
  }, [hash, depth]);

  const sections = projectApplication(application, depth);
  const full = applicationPath(application, "full");
  // A view may return to a section after showing another one. Keep the requested
  // block order; only the first run owns the canonical section anchor.
  const seenSections = new Set<string>();
  const sectionRuns = sections.map((section) => {
    const first = !seenSections.has(section.id);
    seenSections.add(section.id);
    return { section, anchor: first ? sectionAnchor(section.id) : `${sectionAnchor(section.id)}_${section.blocks[0]!.id}` };
  });
  return (
    <main className="app-content application">
      <header>
        <h1 className={pageHeadingClass}>{application.title}</h1>
        <p className="meta">{application.role.company} · {application.role.title}</p>
        <p className="application-links">
          {application.links.map(({ href, label }) => <a key={href} className="link" href={href}>{label}</a>)}
        </p>
      </header>
      <nav className="section-tabs" aria-label="Reading depth">
        {applicationDepths.map((entry) => (
          <Link key={entry} to={applicationPath(application, entry)} {...(entry === depth ? { "aria-current": "page" as const } : {})}>
            <span>{depthLabels[entry]}<small>{application.views[entry].readingTime}</small></span>
          </Link>
        ))}
      </nav>
      {depth === "full" && (
        <details className="application-contents">
          <summary>Contents</summary>
          <ol>
            {sections.map((section) => <li key={section.id}><a className="link" href={`#${sectionAnchor(section.id)}`}>{section.title}</a></li>)}
            {application.evidence.length > 0 && <li><a className="link" href={`#${sourcesId}`}>Sources</a></li>}
          </ol>
        </details>
      )}
      {sectionRuns.map(({ section, anchor }) => {
        const Heading = (`h${section.level ?? 2}`) as "h2" | "h3" | "h4" | "h5" | "h6";
        const content = section.blocks.map((block) => <Block key={block.id} application={application} depth={depth} block={block} diagram={diagrams[block.id]} />);
        return (
          <section key={anchor} id={anchor}>
            {section.optional ? <details className="application-optional"><summary><Heading>{section.title}</Heading></summary><div className="application-optional-content">{content}</div></details> : <>
              <div className="application-section-head">
                <Heading>{section.title}</Heading>
                {depth !== "full" && !application.views[depth].sections && <Link className="link" to={`${full}#${sectionAnchor(section.id)}`}>Read in full<span className="visually-hidden">: {section.title}</span></Link>}
              </div>
              {content}
            </>}
          </section>
        );
      })}
      {depth === "full" && application.evidence.length > 0 && (
        <section id={sourcesId}>
          <h2>Sources</h2>
          <ul className="application-list">
            {application.evidence.map((entry) => <li key={entry.id}><Source entry={entry} detailed /></li>)}
          </ul>
        </section>
      )}
    </main>
  );
}

// The only marks text may carry are a link to a https address, bold, emphasis and code. Everything
// else stays text, and nothing is read as HTML.
function Inline({ text }: { text: string }): ReactNode {
  return parseApplicationInline(text).map((mark, index) => {
    if (mark.kind === "link" && mark.canonical) return <a key={index} className="link" href={mark.href}><Inline text={mark.label} /></a>;
    if (mark.kind === "bold") return <strong key={index}>{mark.text}</strong>;
    if (mark.kind === "emphasis") return <em key={index}>{mark.text}</em>;
    if (mark.kind === "code") return <code key={index}>{mark.text}</code>;
    return mark.text;
  });
}

function Source({ entry, detailed }: { entry: ApplicationEvidence; detailed?: boolean }) {
  const name = entry.href
    ? <a className="link" href={entry.href}>{entry.title}</a>
    : <span>{entry.title} ({entry.access === "pending" ? "pending" : "no public address"})</span>;
  if (!detailed) return name;
  return (
    <>
      <p>{name}</p>
      <p>{entry.summary}</p>
      <p className="application-note">{entry.observedOn}{entry.limitation ? ` · ${entry.limitation}` : ""}</p>
    </>
  );
}

function Claim({ application, claim, short }: { application: Application; claim: ApplicationClaim; short: boolean }) {
  return (
    <>
      <p>{short ? claim.summary ?? claim.statement : claim.statement}</p>
      {claim.caveat && <p className="application-caveat">{claim.caveat}</p>}
      <p className="application-note">
        {claimKinds[claim.kind]}
        {claim.evidence.map((id) => <span key={id}> · <Source entry={application.evidence.find((entry) => entry.id === id)!} /></span>)}
      </p>
    </>
  );
}

function Block({ application, depth, block, diagram }: { application: Application; depth: ApplicationDepth; block: ApplicationBlock; diagram: ApplicationDiagram | undefined }) {
  const claim = (id: string) => application.claims.find((entry) => entry.id === id)!;
  return (
    <div className="application-block" id={blockAnchor(block.id)}>
      {block.heading && <h3>{block.heading}</h3>}
      {block.kind === "text" && block.paragraphs.map((paragraph, index) => <p key={index}><Inline text={paragraph} /></p>)}
      {block.kind === "list" && (block.ordered ? <ol className="application-bullets" start={block.start}>{block.items.map((item, index) => <li key={index}><Inline text={item} /></li>)}</ol> : <ul className="application-bullets">{block.items.map((item, index) => <li key={index}><Inline text={item} /></li>)}</ul>)}
      {block.kind === "diagram" && <DiagramBlock caption={block.caption} source={block.source} drawn={diagram} />}
      {block.kind === "claims" && (
        <ul className="application-list">
          {block.claims.map((id) => <li key={id}><Claim application={application} claim={claim(id)} short={depth === "overview"} /></li>)}
        </ul>
      )}
      {block.kind === "metrics" && (
        <dl className="application-metrics">
          {block.metrics.map((id) => application.metrics.find((entry) => entry.id === id)!).map((metric) => (
            <div key={metric.id} className="card">
              <dt>{metric.label}</dt>
              <dd className="application-value">{metric.value}</dd>
              <dd className="application-note">{metric.scope} · <time>{metric.asOf}</time></dd>
              <dd className="application-note">
                {metric.evidence.map((ref) => <span key={ref}><Source entry={application.evidence.find((entry) => entry.id === ref)!} /> </span>)}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {block.kind === "requirements" && (
        <ul className="application-list">
          {block.requirements.map((id) => {
            const requirement = application.requirements.find((entry) => entry.id === id)!;
            const mapping = application.mappings.find((entry) => entry.requirement === id)!;
            return (
              <li key={id}>
                <p><strong>{requirement.text}</strong></p>
                <p>{matches[mapping.status]}. {mapping.summary}</p>
                {mapping.boundary && <p className="application-caveat">{mapping.boundary}</p>}
                {mapping.claims.length > 0 && (
                  <details>
                    <summary>Evidence</summary>
                    {mapping.claims.map((ref) => <Claim key={ref} application={application} claim={claim(ref)} short={false} />)}
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {block.kind === "table" && (
        <table className="application-table" tabIndex={0}>
          <caption>{block.caption}</caption>
          <thead><tr>{block.columns.map((column, index) => <th key={index} scope="col">{column}</th>)}</tr></thead>
          <tbody>{block.rows.map((row, index) => <tr key={index}>{row.map((cell, at) => <td key={at}><Inline text={cell} /></td>)}</tr>)}</tbody>
        </table>
      )}
    </div>
  );
}
