// Composition — the `/consulting/` page (`X19`): what the consultancy offers, how an engagement works
// and what experience is behind it.
//
// The words are this repository's. A statement about past work goes in only once the owner has
// approved it. A project cited as evidence is read from the inventory by id, so its name, address and
// stage are the same ones The Echo System shows, and the link gate already covers the address.

import { pageHeadingClass } from "subzerodev-platform-ui-masthead";

import { pipelineTemplatesUrl, projectAtlas, resolvedHomes } from "../content";
import type { Inventory } from "../content";
import { primitives } from "../presentation";
import { escapeHtml } from "./escape-html";

type Cited = { readonly id: string; readonly label: string };

type Service = {
  readonly name: string;
  readonly problem: string;
  readonly work: readonly string[];
  readonly commercial?: string;
  readonly independent: readonly Cited[];
};

const services: readonly Service[] = [
  {
    name: "Software architecture and modernization",
    problem: "For a system that has become hard to change, or one you have inherited and need to take over.",
    work: ["architecture and systems design", "legacy modernization", "product takeover and recovery", "technical debt remediation", "API, contract and persistence design", "incremental migration", "architecture review and implementation"],
    commercial: "software architect roles and product architecture for Ensemble Video",
    independent: [{ id: "platform", label: "SubZeroDev Platform" }],
  },
  {
    name: "Custom software and product development",
    problem: "For a product or internal tool that needs to be built, or an existing one that needs to move forward.",
    work: ["new and existing products", "minimum viable products", "internal business applications", "full-stack and SaaS applications", "backend services and APIs", "web and desktop applications", "delivery from start to finish"],
    commercial: "the NetAssure network-assurance application and other application work",
    independent: [{ id: "adventures", label: "Adventures" }, { id: "filemanager", label: "FileManager" }],
  },
  {
    name: "DevOps and platform engineering",
    problem: "For releases that are slow, manual or different in every repository.",
    work: ["CI/CD architecture and modernization", "Azure DevOps and GitHub Actions", "reusable pipeline frameworks", "infrastructure as code", "repository governance", "containers and deployment", "build infrastructure and release engineering"],
    commercial: "the pipeline standardization work at Derivco Sports",
    independent: [{ id: "build-agent", label: "BuildAgent" }, { id: "runners", label: "Runners" }, { id: "automation", label: "Automation" }],
  },
  {
    name: "Technical leadership and fractional architecture",
    problem: "For a team that needs technical direction without a full-time architect.",
    work: ["hands-on architecture", "embedded technical leadership", "fractional architecture", "technical roadmaps", "architecture and code review", "engineering standards", "coaching and mentoring"],
    commercial: "architect, team lead and director of software engineering roles",
    independent: [],
  },
  {
    name: "AI-assisted and agentic engineering",
    problem: "For a team that wants to use coding agents without losing track of what was agreed, built and checked. We offer it as a service and use it in our own work.",
    work: ["contract-driven AI-assisted development", "agent task decomposition", "implementation and acceptance workflows", "independent review and verification", "MCP integrations", "persistent context and agent memory", "controlled agent access and workflow governance"],
    independent: [{ id: "agentkit", label: "AgentKit" }, { id: "memorykit", label: "MemoryKit" }],
  },
  {
    name: "Desktop applications and software distribution",
    problem: "For desktop software that is difficult to install, update or license.",
    work: ["Windows development and modernization", "shared desktop and web architectures", "plugin and extension systems", "installation and upgrade engineering", "licensing and offline activation", "signed distribution", "repeatable virtual-machine acceptance testing"],
    commercial: "installation and upgrade packages for Ensemble Video",
    independent: [{ id: "filemanager", label: "FileManager" }, { id: "platform-updater", label: "Platform Updater" }, { id: "licensing", label: "Licensing" }],
  },
  {
    name: "Systems integration and business automation",
    problem: "For work that is copied between systems by hand, or problems nobody hears about until a customer does.",
    work: ["third-party integrations", "internal operational applications", "API integration and data synchronization", "event-driven processing", "workflow automation", "monitoring and notifications", "operational dashboards"],
    commercial: "NetAssure and other integration work",
    independent: [{ id: "automation", label: "Automation" }, { id: "docker-watchdog", label: "DockerWatchDog" }],
  },
  {
    name: "Advanced stateful and simulation systems",
    problem: "For software whose behaviour depends on rules and saved state, and has to give the same result twice. The patterns are shown here in games. They apply to other stateful systems, though we do not claim experience in every industry that has them.",
    work: ["rules engines", "deterministic processing", "stateful application architecture", "simulation engines", "state versioning and migration", "save and restore", "reproducible execution and replay", "extensible architectures"],
    independent: [{ id: "game-engine", label: "GodComplex" }, { id: "adventures", label: "Adventures" }],
  },
];

const engagements: readonly { readonly name: string; readonly body: readonly string[] }[] = [
  {
    name: "Technical assessment",
    body: [
      "A bounded review of an existing system, architecture, development workflow or technical problem.",
      "You get findings backed by evidence, risks and opportunities in order of priority, architectural recommendations, practical next steps and a walkthrough. Implementation can be scoped separately.",
    ],
  },
  {
    name: "Project delivery",
    body: [
      "Hands-on design and implementation of a defined technical project.",
      "We agree the scope, acceptance criteria, milestones and responsibilities for each engagement. Fixed scope or time and materials, depending on the work.",
    ],
  },
  {
    name: "Embedded senior engineering",
    body: [
      "Direct participation in your engineering team, or in an agency's: senior implementation, architecture, modernization, delivery capacity and technical leadership.",
      "Agencies can subcontract the work under their own brand.",
    ],
  },
  {
    name: "Ongoing technical partnership",
    body: [
      "Retained engineering, architecture or technical leadership for organizations that need more than a single engagement.",
      "Capacity and responsibilities are agreed individually.",
    ],
  },
];

const evidence: readonly { readonly name: string; readonly why: string; readonly projects: readonly Cited[]; readonly atlas?: true }[] = [
  { name: "Project Atlas", why: "How separate projects fit together into one system: useful if your problem spans several services or repositories.", projects: [], atlas: true },
  { name: "Platform", why: "Reusable application infrastructure, so common concerns are built once.", projects: [{ id: "platform", label: "SubZeroDev Platform" }] },
  { name: "AgentKit", why: "Contract-driven work with coding agents, reviewed independently of whoever wrote it.", projects: [{ id: "agentkit", label: "AgentKit" }] },
  { name: "MemoryKit", why: "Context that agents keep between sessions, and that you can read.", projects: [{ id: "memorykit", label: "MemoryKit" }] },
  { name: "GodComplex and Adventures", why: "Deterministic execution and saved state, from an engine to a player you can use in a browser.", projects: [{ id: "game-engine", label: "GodComplex" }, { id: "adventures", label: "Adventures" }] },
  { name: "FileManager and desktop infrastructure", why: "Desktop delivery with architecture shared with the web. These tools and their update and licensing parts are previews.", projects: [{ id: "filemanager", label: "FileManager" }, { id: "platform-updater", label: "Platform Updater" }, { id: "licensing", label: "Licensing" }] },
  { name: "Runners and automation", why: "Release and build infrastructure that behaves the same way each time.", projects: [{ id: "runners", label: "Runners" }, { id: "automation", label: "Automation" }] },
];

const steps: readonly string[] = [
  "Understand the problem and its constraints.",
  "Establish the design and explicit boundaries.",
  "Define deliverables and acceptance criteria.",
  "Implement incrementally.",
  "Review and verify against the agreed requirements.",
  "Deliver, document and improve.",
];

// A link to another page of this site. The address is relative so the same HTML works at the apex and
// under Pages (N7), and `data-route` is what App navigates to instead of loading a document (N10).
function pageLink(route: string, text: string): string {
  return `<a class="${primitives.link.className}" href="..${route}" data-route="${route}">${text}</a>`;
}

function outLink(url: string, text: string): string {
  return `<a class="${primitives.link.className}" href="${escapeHtml(url)}">${escapeHtml(text)}</a>`;
}

function section(heading: string, content: readonly string[]): string {
  return [`<div class="${primitives.stack.className}">`, `<h2>${heading}</h2>`, ...content, `</div>`].join("");
}

function entry(heading: string, content: readonly string[]): string {
  return [`<div class="${primitives.entry.className}">`, `<h3>${heading}</h3>`, ...content, `</div>`].join("");
}

export function renderConsulting(inventory: Inventory): string {
  const homes = new Map<string, string>(resolvedHomes(inventory).map((home) => [home.projectId, home.url]));
  const stages = new Map<string, string>(inventory.map((project) => [project.id, project.stage]));
  const cite = ({ id, label }: Cited, withStage = false): string => {
    const url = homes.get(id);
    const stage = stages.get(id);
    if (url === undefined || stage === undefined) throw new Error(`consulting: "${id}" has no address in the inventory.`);
    return `${outLink(url, label)}${withStage ? ` (${escapeHtml(stage)})` : ""}`;
  };
  const blog = homes.get("publishing");
  const portfolio = homes.get("portfolio");
  if (blog === undefined || portfolio === undefined) throw new Error("consulting: the blog or portfolio has no address in the inventory.");

  const service = ({ name, problem, work, commercial, independent }: Service): string => entry(name, [
    `<p>${problem}</p>`,
    `<p>Typical work: ${work.join(", ")}.</p>`,
    ...(commercial ? [`<p>Commercial experience: ${commercial}.</p>`] : []),
    ...(independent.length ? [`<p>Independent work: ${independent.map((cited) => cite(cited)).join(", ")}.</p>`] : []),
  ]);

  const discuss = `<p>${pageLink("/contact/", "Discuss a project")}</p>`;

  return [
    `<div class="${primitives.stack.className} ${primitives.view.className}" id="consulting">`,
    `<h1 class="${pageHeadingClass}">Architecture. Engineering. Delivery.</h1>`,
    "<p>SubZeroDev is an independent software engineering and technology consultancy providing hands-on software architecture, product development, modernization, platform engineering and technical leadership.</p>",
    "<p>From technical discovery through implementation, verification, deployment and ongoing improvement, we help teams build maintainable software and improve how they deliver it.</p>",
    "<p>It is founder-led, with more than 20 years of commercial software engineering and technical leadership, and a set of independent software built and operated today. We take part in the implementation and do not stop at recommendations.</p>",
    section("Who we work with", [
      entry("Organizations that need engineering help", ["<p>Work with us directly on a system, a product or the way your team delivers software.</p>"]),
      entry("Agencies and consultancies that need senior capacity", ["<p>Bring hands-on senior engineering into your own client work, including under your brand.</p>"]),
    ]),
    discuss,
    section("What we do", services.map(service)),
    section("How engagements work", [
      ...engagements.map(({ name, body }) => entry(name, body.map((text) => `<p>${text}</p>`))),
      "<p>Every engagement is scoped and quoted individually.</p>",
    ]),
    section("Commercial experience", [
      "<p>Previous professional work. These were not client engagements undertaken by SubZeroDev.</p>",
      entry("Derivco Sports: enterprise CI/CD transformation", [
        "<p>As a team and technical lead, our founder initiated and championed the division's move from CI/CD configured in a web interface to version-controlled Azure DevOps YAML pipelines, working with contributors on a reusable delivery framework.</p>",
        "<p>That work helped standardize delivery across approximately 430 projects, eight teams and about 60 engineers.</p>",
        `<p>${outLink(pipelineTemplatesUrl, "A generalized public demonstration of the template approach")}. It is not the employer's code.</p>`,
      ]),
      entry("Symphony Video, Inc.: Ensemble Video", [
        "<p>As Director of Software Engineering from 2007 to 2013, our founder directed the technical design and development of Ensemble Video, the company's video platform, and worked directly with clients on requirements and implementation.</p>",
        "<p>The work included product architecture and installation and upgrade packages that reduced support and installation time.</p>",
        "<p>Named co-inventor on US patent 9,262,545 B2, Distributed video content management and sharing system, granted in 2016 and held by its assignee.</p>",
      ]),
    ]),
    section("Engineering in practice", [
      "<p>Independent SubZeroDev work. It shows how we build, not that anyone else has adopted it.</p>",
      ...evidence.map(({ name, why, projects, atlas }) => entry(name, [
        `<p>${why}</p>`,
        `<p>${atlas ? outLink(projectAtlas.url, projectAtlas.label) : projects.map((cited) => cite(cited, true)).join(", ")}</p>`,
      ])),
      `<p>The rest is on ${pageLink("/ecosystem/", "The Echo System")} and in the ${outLink(portfolio, "portfolio")}.</p>`,
    ]),
    section("How we work", [
      `<ol>${steps.map((step) => `<li>${step}</li>`).join("")}</ol>`,
      "<p>Where it helps, coding agents do part of the implementation. They work to a written design and acceptance criteria, and their output is reviewed and verified. The discipline and the quality of what is delivered are the point, not the tool.</p>",
    ]),
    section("Let's discuss what you're building.", [
      "<p>Whether you're modernizing an existing system, developing a new product, improving your engineering delivery, or looking for an experienced engineering partner, get in touch.</p>",
      discuss,
      `<p>${pageLink("/ecosystem/", "Explore the ecosystem")} · ${outLink(portfolio, "View the portfolio")} · ${outLink(blog, "Read engineering articles")}</p>`,
    ]),
    `</div>`,
  ].join("");
}
