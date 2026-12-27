// Content — the shared and Content-owned types.
//
// Content imports no other repository module (invariant C1). Every type here is
// a compile-time constant shape; nothing is persisted and nothing performs I/O.

declare const brandTag: unique symbol;

export type Branded<T, B extends string> = T & { readonly [brandTag]: B };

export type Result<T, E> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly errors: readonly [E, ...E[]] };

export type ProjectId = Branded<string, "ProjectId">;

export type Year = Branded<number, "Year">;

export type AbsoluteUrl = Branded<string, "AbsoluteUrl">;

// A path this site answers with a redirect document rather than a route.
// Closed union, not `RoutePath`: the app has no route for these paths.
export type RedirectDocument = {
  readonly path: "/cv/" | "/portfolio/";
  readonly target: AbsoluteUrl;
};

export type RootRelativePath = Branded<string, "RootRelativePath">;

export type CommitId = Branded<string, "CommitId">;

export type Stage =
  | "Curiosity"
  | "Prototype"
  | "Architecture"
  | "Infrastructure"
  | "Reusable"
  | "Escaped";

export type Genre =
  | "Documentary"
  | "Status Page"
  | "Story"
  | "Evidence"
  | "Journal"
  | "Field Reports"
  | "Comedy";

export type Home =
  | { readonly kind: "own"; readonly url: AbsoluteUrl }
  | { readonly kind: "within"; readonly parent: ProjectId; readonly path: RootRelativePath }
  | { readonly kind: "none" };

export type Project = {
  readonly id: ProjectId;
  readonly name: string;
  readonly year: Year;
  readonly stage: Stage;
  readonly question?: string;
  readonly line: string;
  readonly home: Home;
  readonly genre?: Genre;
  readonly escapedFrom?: ProjectId;
};

// The one value only `validateInventory` can produce: a non-empty inventory.
// A raw `readonly Project[]` is deliberately not assignable to this, so the
// non-empty guarantee cannot be dropped without the typechecker noticing.
export type Inventory = readonly [Project, ...Project[]];

export type BuildContext = {
  readonly commit: CommitId;
  readonly utcYear: Year;
};

// Who is speaking, which is what `/testimonials/` filters by. The order is the order of its tabs.
export const testimonialGroups = ["Clients", "Colleagues", "Famous Names", "Things and Creatures"] as const;

export type TestimonialGroup = (typeof testimonialGroups)[number];

export type Testimonial = {
  readonly quote: string;
  readonly author: string;
  readonly group: TestimonialGroup;
  readonly role?: string;
  readonly organization?: string;
  readonly url?: string;
};

// The one value only `validateTestimonials` can produce: a non-empty collection.
export type Testimonials = readonly [Testimonial, ...Testimonial[]];

export type ResolvedHome = {
  readonly projectId: ProjectId;
  readonly url: AbsoluteUrl;
};

export type CheckedLink = {
  readonly label: string;
  readonly url: AbsoluteUrl;
};

export type LinkCheckExemption = {
  readonly url: AbsoluteUrl;
  readonly reason: string;
};

export type StageCount = {
  readonly stage: Stage;
  readonly count: number;
};

export type EcosystemGroup = {
  readonly stage: Stage;
  readonly projects: readonly Project[];
};

export type EcosystemTree = readonly EcosystemGroup[];

export type ContaminationNode = {
  readonly project: Project;
  readonly escapes: readonly ContaminationNode[];
};

export type ContaminationForest = readonly ContaminationNode[];
