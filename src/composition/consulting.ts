// Composition — the pages under `/consulting/` (`X19`): what the consultancy offers, how an engagement
// works and what experience is behind it.
//
// The words are this repository's. A statement about past work goes in only once the owner has
// approved it. A project cited as evidence is read from the inventory by id, so its name, address and
// stage are the same ones The Echo System shows, and the link gate already covers the address.

import { pageHeadingClass } from "subzerodev-platform-ui-masthead";

import { patentUrl, pipelineTemplatesUrl, projectAtlas, resolvedHomes } from "../content";
import type { AbsoluteUrl, Inventory } from "../content";
import { caseStudies } from "./consulting-cases";
import type { CaseStudy } from "./consulting-cases";
import { primitives } from "../presentation";
import { escapeHtml } from "./escape-html";

type Cited = { readonly id: string; readonly label: string };

type Service = {
  readonly slug: string;
  readonly name: string;
  readonly cases: readonly string[];
  readonly problem: string;
  readonly work: readonly string[];
  readonly commercial?: string;
  readonly independent: readonly Cited[];
};

// Recorded in the consultancy plan. Said wherever licensing is offered as evidence.
const licensingNote = "Licensing is not yet enforced in first-party applications.";

const services: readonly Service[] = [
  {
    slug: "architecture",
    name: "Software Architecture and Modernization",
    cases: ["ensemble-video"],
    problem: "For a system that has become hard to change, or one you have inherited and need to take over.",
    work: ["architecture and systems design", "legacy modernization", "product takeover and recovery", "technical debt remediation", "API, contract and persistence design", "incremental migration", "architecture review and implementation"],
    commercial: "Software architect roles and product architecture for Ensemble Video.",
    independent: [{ id: "platform", label: "SubZeroDev Platform" }],
  },
  {
    slug: "product-development",
    name: "Custom Software and Product Development",
    cases: ["netassure", "ensemble-video"],
    problem: "For a product or internal tool that needs to be built, or an existing one that needs to move forward.",
    work: ["new and existing products", "minimum viable products", "internal business applications", "full-stack and SaaS applications", "backend services and APIs", "web and desktop applications", "delivery from start to finish"],
    commercial: "Commercial application development including NetAssure, VistaPrint payment systems and Contec's internal business applications.",
    independent: [{ id: "adventures", label: "Adventures" }, { id: "filemanager", label: "FileManager" }],
  },
  {
    slug: "devops",
    name: "DevOps and Platform Engineering",
    cases: ["derivco"],
    problem: "For releases that are slow, manual or different in every repository.",
    work: ["CI/CD architecture and modernization", "Azure DevOps and GitHub Actions", "reusable pipeline frameworks", "infrastructure as code", "repository governance", "containers and deployment", "build infrastructure and release engineering", "engineering environment provisioning", "build infrastructure assessment and optimization"],
    commercial: "The pipeline standardization work at Derivco Sports.",
    independent: [{ id: "build-agent", label: "BuildAgent" }, { id: "runners", label: "Runners" }, { id: "automation", label: "Automation" }],
  },
  {
    slug: "technical-leadership",
    name: "Technical Leadership and Fractional Architecture",
    cases: ["derivco", "ensemble-video"],
    problem: "For teams that need additional hands-on technical leadership, architectural direction or senior engineering capacity.",
    work: ["hands-on architecture", "embedded technical leadership", "fractional architecture", "technical roadmaps", "architecture and code review", "engineering standards", "coaching and mentoring", "technical decision facilitation"],
    commercial: "Architect, team lead and director of software engineering roles.",
    independent: [],
  },
  {
    slug: "ai-engineering",
    name: "AI-Assisted and Agentic Engineering",
    cases: [],
    problem: "For a team that wants to use coding agents without losing track of what was agreed, built and checked. We offer it as a service and use it in our own work.",
    work: ["contract-driven AI-assisted development", "agent task decomposition", "implementation and acceptance workflows", "independent review and verification", "MCP integrations", "persistent context and agent memory", "controlled agent access and workflow governance", "local and hosted inference evaluation"],
    independent: [{ id: "agentkit", label: "AgentKit" }, { id: "memorykit", label: "MemoryKit" }],
  },
  {
    slug: "desktop",
    name: "Desktop Applications and Software Distribution",
    cases: ["ensemble-video"],
    problem: "For desktop software that is difficult to install, update or license.",
    work: ["Windows development and modernization", "shared desktop and web architectures", "plugin and extension systems", "installation and upgrade engineering", "licensing and offline activation", "signed distribution", "repeatable virtual-machine acceptance testing", "package management"],
    commercial: "Installation and upgrade packages for Ensemble Video.",
    independent: [{ id: "filemanager", label: "FileManager" }, { id: "platform-updater", label: "Platform Updater" }, { id: "licensing", label: "Licensing" }],
  },
  {
    slug: "integration",
    name: "Systems Integration and Business Automation",
    cases: ["netassure"],
    problem: "For organizations that need to connect disparate systems, automate operational workflows and improve visibility into their business processes.",
    work: ["third-party integrations", "internal operational applications", "API integration and data synchronization", "event-driven processing", "workflow automation", "monitoring and notifications", "operational dashboards", "developer and operations automation"],
    commercial: "NetAssure's Zabbix and Salesforce integrations, VistaPrint payment integrations and BlueLionHeart's sensor ingestion and alerting systems.",
    independent: [{ id: "automation", label: "Automation" }, { id: "docker-watchdog", label: "DockerWatchDog" }],
  },
  {
    slug: "stateful-systems",
    name: "Advanced Stateful and Simulation Systems",
    cases: [],
    problem: "For software that depends on complex rules, evolving state and reproducible execution. Our independent game and simulation projects demonstrate architectural patterns applicable to other stateful systems, without implying commercial experience in every applicable industry.",
    work: ["rules engines", "deterministic processing", "stateful application architecture", "simulation engines", "state versioning and migration", "save and restore", "reproducible execution and replay", "extensible architectures"],
    independent: [{ id: "game-engine", label: "GodComplex" }, { id: "adventures", label: "Adventures" }],
  },
];

type Engagement = {
  readonly name: string;
  readonly involves: string;
  readonly useWhen: string;
  readonly deliverables: readonly string[];
  readonly note?: string;
};

const engagements: readonly Engagement[] = [
  {
    name: "Technical Assessment",
    involves: "A bounded review of an existing system, architecture, development workflow or technical problem.",
    useWhen: "You have a decision to make, a system you have inherited, or a problem you want understood before paying to change it.",
    deliverables: ["findings backed by evidence", "risks and opportunities in order of priority", "architectural recommendations", "practical next steps", "a walkthrough of the findings"],
    note: "Implementation can be scoped separately.",
  },
  {
    name: "Project Delivery",
    involves: "Hands-on design and implementation of a defined technical project. Fixed scope or time and materials, depending on the work.",
    useWhen: "You know what needs to be built or changed and want it designed, implemented and handed over.",
    deliverables: ["an agreed scope and acceptance criteria", "delivery in agreed milestones", "software implemented and verified against agreed acceptance criteria", "agreed operational and technical documentation"],
    note: "Responsibilities are established for each engagement.",
  },
  {
    name: "Embedded Senior Engineering",
    involves: "Direct participation in your engineering team, or in an agency's.",
    useWhen: "You need senior implementation, architecture, modernization, delivery capacity or technical leadership inside an existing team.",
    deliverables: ["implementation work from your backlog", "architecture and code review", "technical direction and mentoring where wanted"],
    note: "Agencies can subcontract the work under their own brand.",
  },
  {
    name: "Ongoing Technical Partnership",
    involves: "Retained engineering, architecture or technical leadership.",
    useWhen: "The need continues beyond a single engagement, for example after an assessment or a first delivery.",
    deliverables: ["an agreed monthly capacity", "agreed responsibilities and exclusions", "continued engineering, review and advisory work within the agreed capacity"],
    note: "Capacity and responsibilities are agreed individually.",
  },
];

type Example = {
  readonly name: string;
  readonly built: string;
  readonly capability: string;
  readonly relevance: string;
  readonly maturity: string;
  readonly projects: readonly Cited[];
  readonly atlas?: true;
};

const examples: readonly Example[] = [
  {
    name: "Project Atlas",
    built: "A written map of how the separate SubZeroDev projects share parts and depend on each other.",
    capability: "System composition and architecture across projects.",
    relevance: "Your problem may span several services or repositories.",
    maturity: "An article in the Journal, not a product.",
    projects: [],
    atlas: true,
  },
  {
    name: "Platform",
    built: "A reusable application framework and hosting layer: configuration, identity, storage, notifications and observability.",
    capability: "Reusable application infrastructure.",
    relevance: "Common concerns are built once instead of in every application.",
    maturity: "Preview.",
    projects: [{ id: "platform", label: "SubZeroDev Platform" }],
  },
  {
    name: "AgentKit",
    built: "A workflow kit for building software with coding agents, from written design to independent review and verification.",
    capability: "Contract-driven engineering with independent review.",
    relevance: "A team can use agents and still see what was agreed, built and checked.",
    maturity: "Released, and used on SubZeroDev's own repositories.",
    projects: [{ id: "agentkit", label: "AgentKit" }],
  },
  {
    name: "MemoryKit",
    built: "Durable memory for applications and agents, stored in SQLite or Markdown with a record of where entries came from.",
    capability: "Persistent, inspectable context for agents.",
    relevance: "What an agent remembers can be read, checked and corrected.",
    maturity: "Preview.",
    projects: [{ id: "memorykit", label: "MemoryKit" }],
  },
  {
    name: "GodComplex and Adventures",
    built: "A deterministic engine for rules and consequences, and a browser application that plays campaigns on it.",
    capability: "Deterministic execution, versioned state, save and restore, and replay.",
    relevance: "Applications that depend on rules and saved state benefit from reproducible execution, explicit state versioning and predictable behaviour under equivalent inputs and conditions.",
    maturity: "The engine has tagged releases before version 1.0. The player is deployed.",
    projects: [{ id: "game-engine", label: "GodComplex" }, { id: "adventures", label: "Adventures" }],
  },
  {
    name: "FileManager and Desktop Infrastructure",
    built: "A Windows-first file manager with desktop and browser clients on one .NET host, with update and licensing components.",
    capability: "Desktop delivery and architectures shared with the web.",
    relevance: "Desktop software requires reliable installation and updates, with licensing and activation where appropriate.",
    maturity: `Preview: installers are available, and the update and licensing parts are previews too. ${licensingNote}`,
    projects: [{ id: "filemanager", label: "FileManager" }, { id: "platform-updater", label: "Platform Updater" }, { id: "licensing", label: "Licensing" }],
  },
  {
    name: "Runners and Automation",
    built: "Tooling for self-hosted GitHub Actions runners, and shared scripts for installer testing and desktop releases.",
    capability: "Repeatable build and release infrastructure.",
    relevance: "Shared build, deployment and acceptance tooling helps make engineering delivery repeatable and verifiable.",
    maturity: "Preview.",
    projects: [{ id: "runners", label: "Runners" }, { id: "automation", label: "Automation" }],
  },
];

const steps: readonly string[] = [
  "Understand the problem and its constraints.",
  "Establish the design and explicit boundaries.",
  "Define deliverables and acceptance criteria.",
  "Implement incrementally.",
  "Review and verify against the agreed requirements.",
  "Deliver, document and improve.",
];

// `intro` goes between the section's title and its tabs (N12).
export type ConsultingPage = { readonly title: string; readonly description: string; readonly html: string; readonly intro?: string };

const root = "/consulting/";
const servicesRoot = `${root}services/`;
const engagementsRoot = `${root}engagements/`;
const casesRoot = `${root}case-studies/`;
const engineeringRoot = `${root}engineering/`;

function outLink(url: string, text: string): string {
  return `<a class="${primitives.link.className}" href="${escapeHtml(url)}">${escapeHtml(text)}</a>`;
}

function section(heading: string, content: readonly string[]): string {
  return [`<div class="${primitives.stack.className}">`, `<h2>${heading}</h2>`, ...content, `</div>`].join("");
}

function entry(heading: string, content: readonly string[]): string {
  return [`<div class="${primitives.entry.className}">`, `<h2>${heading}</h2>`, ...content, `</div>`].join("");
}

const paragraph = (text: string): string => `<p>${text}</p>`;
const list = (items: readonly string[]): string => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
const sentenceCase = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

// Every page under `/consulting/`, by its address. `booking` is the address of the consultation's booking
// page while that channel is on; the Overview offers it beside the contact form.
export function renderConsulting(inventory: Inventory, booking?: AbsoluteUrl): Readonly<Record<string, ConsultingPage>> {
  const homes = new Map<string, string>(resolvedHomes(inventory).map((home) => [home.projectId, home.url]));
  const address = (id: string): string => {
    const url = homes.get(id);
    if (url === undefined) throw new Error(`consulting: "${id}" has no address in the inventory.`);
    return url;
  };
  const cite = ({ id, label }: Cited): string => outLink(address(id), label);

  const pages: Record<string, ConsultingPage> = {};
  const add = (path: string, name: string, description: string, heading: string, content: readonly string[], intro: readonly string[] = []): void => {
    // A link to another page of this site: relative, so the same HTML works at the apex and under
    // Pages at any depth (N7), with the route App navigates to instead of loading a document (N10).
    const up = "../".repeat(path.split("/").filter(Boolean).length);
    const resolve = (markup: string): string => markup.replace(/href="route:([^"]*)"/g, (_, route: string) => `href="${up}${route.slice(1)}" data-route="${route}"`);
    const html = resolve([
      `<div class="${primitives.stack.className} ${primitives.view.className}" id="consulting">`,
      `<h1 class="${pageHeadingClass}">${heading}</h1>`,
      ...content,
      `</div>`,
    ].join(""));
    pages[path] = { title: `SubZeroDev | ${name}`, description, html, ...(intro.length ? { intro: resolve(intro.join("")) } : {}) };
  };
  const pageLink = (route: string, text: string): string => `<a class="${primitives.link.className}" href="route:${route}">${text}</a>`;
  const discuss = paragraph(pageLink("/contact/", "Discuss a Project"));
  const caseLink = (study: CaseStudy): string => pageLink(`${casesRoot}${study.slug}/`, escapeHtml(study.name));

  add(root, "Consulting", "Software architecture, engineering and technical leadership from a founder-led consultancy.", "Architecture. Engineering. Delivery.", [
    paragraph("SubZeroDev is an independent software engineering and technology consultancy providing hands-on software architecture, product development, modernization, platform engineering and technical leadership."),
    paragraph("From technical discovery through implementation, verification, deployment and ongoing improvement, we help teams build maintainable software and improve how they deliver it."),
    paragraph("SubZeroDev is a founder-led consultancy combining more than 20 years of commercial software engineering and technical leadership with the ongoing development and operation of an independent software ecosystem. When implementation is in scope, we work directly on the software rather than stopping at recommendations."),
    section("Who We Work With", [
      paragraph("Organizations that need engineering help: work with us directly on a system, a product or the way your team delivers software."),
      paragraph("Agencies and consultancies that need senior capacity: bring hands-on senior engineering into your own client work, including under your brand."),
    ]),
    section("How We Work", [
      `<ol>${steps.map((step) => `<li>${step}</li>`).join("")}</ol>`,
      paragraph("Where appropriate and agreed with the client, coding agents assist with implementation within explicit designs, contracts and acceptance criteria. Their output is independently reviewed and verified. The focus is engineering discipline and deliverable quality, not the tools themselves."),
    ]),
    section("Explore", [list([
      `${pageLink(servicesRoot, "Services")}: eight areas of one engineering practice.`,
      `${pageLink(engagementsRoot, "Engagement Models")}: four ways of working together.`,
      `${pageLink(casesRoot, "Case Studies")}: previous commercial work in detail.`,
      `${pageLink(engineeringRoot, "Engineering in Practice")}: independent software you can inspect.`,
    ])]),
  ], [
    paragraph("<strong>Founder-led software architecture, engineering and technical leadership.</strong>"),
    paragraph([pageLink("/contact/", "Discuss a Project"), ...(booking ? [outLink(booking, "Book a Consultation")] : [])].join(" ")),
  ]);

  add(servicesRoot, "Consulting Services", "Eight areas of software architecture, engineering and delivery.", "Services", [
    paragraph("These are capabilities of one engineering practice. Choose one for the detail."),
    ...services.map((service) => entry(pageLink(`${servicesRoot}${service.slug}/`, service.name), [paragraph(service.problem.split(". ")[0]!.replace(/\.?$/, "."))])),
    discuss,
  ]);

  for (const { slug, name, problem, work, commercial, independent, cases } of services) {
    add(`${servicesRoot}${slug}/`, name, problem.split(". ")[0]!.replace(/\.?$/, "."), name, [
      section("Problems It Addresses", [paragraph(problem)]),
      section("Representative Work and Deliverables", [list(work.map(sentenceCase))]),
      ...(commercial ? [section("Commercial Experience", [
        paragraph(commercial),
        ...(cases.length ? [list(caseStudies.filter((study) => cases.includes(study.slug)).map(caseLink))] : []),
      ])] : []),
      ...(independent.length ? [section("Independent Engineering", [
        paragraph("SubZeroDev's own software, which shows how we build."),
        list(independent.map((cited) => `${cite(cited)}: ${escapeHtml(inventory.find((project) => project.id === cited.id)!.line)}`)),
        ...(independent.some((cited) => cited.id === "licensing") ? [paragraph(licensingNote)] : []),
      ])] : []),
      discuss,
      paragraph(pageLink(servicesRoot, "All Services")),
    ]);
  }

  add(engagementsRoot, "Engagement Models", "Technical assessment, project delivery, embedded senior engineering and ongoing technical partnership.", "Engagement Models", [
    paragraph("Each is available to you directly or through an agency. Every engagement is scoped and quoted individually."),
    paragraph("Deliverables, responsibilities, access requirements, availability and support arrangements are agreed individually for each engagement."),
    ...engagements.map(({ name, involves, useWhen, deliverables, note }) => entry(name, [
      paragraph(involves),
      paragraph(`Use it when: ${useWhen}`),
      paragraph("Typical deliverables:"),
      list(deliverables.map(sentenceCase)),
      ...(note ? [paragraph(note)] : []),
    ])),
    discuss,
  ]);

  const previous = paragraph("Previous professional experience. These were not client engagements undertaken by SubZeroDev.");

  add(casesRoot, "Case Studies", "Previous commercial work: delivery pipelines, a video product and a network-assurance application.", "Case Studies", [
    previous,
    ...caseStudies.map((study) => entry(caseLink(study), [
      `<p class="${primitives.meta.className}">${escapeHtml(study.organization)}</p>`,
      paragraph(escapeHtml(study.summary)),
    ])),
    discuss,
  ]);

  for (const study of caseStudies) {
    add(`${casesRoot}${study.slug}/`, study.name, study.summary, study.title, [
      `<p class="${primitives.meta.className}">${escapeHtml(study.organization)}</p>`,
      paragraph(`<em>${escapeHtml(study.role)}</em>`),
      previous,
      ...study.body.map((block) => (typeof block === "string" ? paragraph(escapeHtml(block)) : list(block.map(escapeHtml)))),
      paragraph(`<strong>Capabilities demonstrated:</strong> ${escapeHtml(study.capabilities)}`),
      ...(study.link === "templates" ? [paragraph(`${outLink(pipelineTemplatesUrl, "Explore the generalized Azure DevOps templates")}. A public demonstration, not the employer's source.`)] : []),
      ...(study.link === "patent" ? [paragraph(outLink(patentUrl, "View U.S. Patent US9262545B2"))] : []),
      discuss,
      paragraph(pageLink(casesRoot, "All Case Studies")),
    ]);
  }

  add(engineeringRoot, "Engineering in Practice", "Independent SubZeroDev software that shows how we build.", "Engineering in Practice", [
    paragraph("These independent SubZeroDev projects demonstrate our engineering capabilities and approach. They are distinct from the previous commercial experience described in the case studies."),
    ...examples.map(({ name, built, capability, relevance, maturity, projects, atlas }) => entry(name, [
      paragraph(`<strong>Built:</strong> ${built}`),
      paragraph(`<strong>Shows:</strong> ${capability}`),
      paragraph(`<strong>Why it matters to you:</strong> ${relevance}`),
      paragraph(`<strong>Maturity:</strong> ${maturity}`),
      paragraph(`<strong>Inspect:</strong> ${atlas ? outLink(projectAtlas.url, projectAtlas.label) : projects.map(cite).join(", ")}`),
    ])),
    paragraph(`The rest is on ${pageLink("/ecosystem/", "The Echo System")} and in the ${outLink(address("portfolio"), "portfolio")}. More writing is in the ${outLink(address("publishing"), "Journal")}.`),
    discuss,
  ]);

  return pages;
}
