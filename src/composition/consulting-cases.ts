// Composition — the three commercial case studies under `/consulting/case-studies/`. The words are the
// owner's, in the first person, and describe previous employment, not SubZeroDev engagements. A change
// to a statement here is a change to a historical claim and needs the owner's approval.

export type CaseStudy = {
  readonly slug: string;
  readonly name: string;
  readonly title: string;
  readonly organization: string;
  readonly role: string;
  readonly summary: string;
  // A string is a paragraph; a list of strings is a bulleted list.
  readonly body: readonly (string | readonly string[])[];
  readonly capabilities: string;
  readonly link?: "templates" | "patent";
};

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "derivco",
    name: "Derivco: enterprise engineering transformation",
    title: "From Individual Pipelines to a Shared Delivery Framework",
    organization: "Derivco Sports · Barcelona, Spain · 2019–2022",
    role: "Team Lead / Technical Lead",
    summary: "Moving a division from individually configured CI/CD to a shared, version-controlled Azure DevOps YAML framework.",
    body: [
      "Software delivery should not have to be reinvented for every application.",
      "While working in Derivco's Trading Division, I initiated and championed the transition from individually configured CI/CD pipelines to a reusable, version-controlled Azure DevOps YAML framework.",
      "Working alongside other engineers, I helped design and implement shared pipeline templates covering application builds, infrastructure provisioning, automated testing, deployments and operational workloads. We used the framework ourselves while developing it, allowing real engineering requirements to shape its evolution.",
      "The initiative helped standardize software delivery across approximately 430 projects, eight teams and approximately 60 engineers.",
      "Rather than introducing another layer of process, the framework made software delivery itself reusable engineering infrastructure.",
      "That same principle continues to underpin SubZeroDev's approach to CI/CD, repository governance and platform engineering.",
    ],
    capabilities: "Enterprise modernization, engineering leadership, CI/CD architecture, infrastructure as code and reusable automation.",
    link: "templates",
  },
  {
    slug: "ensemble-video",
    name: "Ensemble Video: product takeover and commercialization",
    title: "From University Software to a Commercial Product",
    organization: "Symphony Video, Inc. · Syracuse, New York · Director of Software Engineering, 2007–2013",
    role: "Consultant, subsequently Director of Software Engineering",
    summary: "Taking over a university video system and carrying it into a commercial product, with automated installation and upgrades.",
    body: [
      "My involvement with Ensemble Video began as a consultant at Syracuse University, taking over an existing software system as its original developer was preparing to leave.",
      "That engagement evolved into a broader engineering responsibility as the technology was commercialized through Symphony Video, where I became Director of Software Engineering.",
      "I directed the technical design and development of the company's flagship video platform, managed its engineering team and worked directly with customers to translate their requirements into practical software solutions.",
      "Product delivery was an important part of that work. By developing automated installation and upgrade packages, I reduced installation time from approximately six hours to around 30 minutes and introduced a one-click updater for routine software upgrades.",
      "I also helped develop the technology behind the distributed video content management and sharing system for which a United States patent was granted in 2016, naming me as one of its co-inventors.",
      "The work encompassed the evolution of an existing application, commercial product architecture, engineering leadership and the practical challenges of delivering and maintaining software for customers.",
    ],
    capabilities: "Product takeover, software architecture, technical leadership, commercialization, installation and upgrade engineering.",
    link: "patent",
  },
  {
    slug: "netassure",
    name: "NetAssure: systems integration and full-stack delivery",
    title: "Connecting Disparate Systems into One Operational Application",
    organization: "Inventive Group · Austin, Texas · 2017–2018",
    role: "Principal Engineer",
    summary: "A commercial network-assurance application bringing monitoring, alerts and customer support together.",
    body: [
      "NetAssure was a commercial network-assurance application that brought network monitoring, device information, operational alerts and customer support workflows together in a single system.",
      "I independently architected and implemented the application, integrating Zabbix for network monitoring and Salesforce for customer and support-case management.",
      "The architecture comprised three distinct components:",
      [
        "An Angular and TypeScript frontend providing the operational interface.",
        "A Node.js and Express API integrating external systems and managing application data through MariaDB and TypeORM.",
        "An independently packaged notification service using AWS Lambda and SNS, allowing alert processing to operate separately from the main application.",
      ],
      "The delivery infrastructure combined Docker, automated build and deployment pipelines, TeamCity, Octopus Deploy and serverless deployment tooling.",
      "The result was an integrated commercial application that brought together capabilities from otherwise separate systems, without attempting to replace the specialized platforms behind them.",
      "NetAssure demonstrates my ability to take a business requirement through architecture, integration, implementation and delivery while maintaining clear boundaries between system components.",
    ],
    capabilities: "Custom software development, systems integration, full-stack architecture, cloud services and automated software delivery.",
  },
];
