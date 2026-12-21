// Content — public surface delivered by S1 through S6.

export type {
  AbsoluteUrl,
  Branded,
  BuildContext,
  CheckedLink,
  CommitId,
  ContaminationForest,
  ContaminationNode,
  EcosystemGroup,
  EcosystemTree,
  Genre,
  Home,
  Inventory,
  LinkCheckExemption,
  RedirectDocument,
  Project,
  ProjectId,
  ResolvedHome,
  Result,
  RootRelativePath,
  Stage,
  StageCount,
  Testimonial,
  Testimonials,
  Year,
} from "./types";
export type { ContentError, ContentErrorCode } from "./errors";
export { stageOrder } from "./stage-order";
export { validateInventory, validateTestimonials } from "./validate";
export { parseCommitId } from "./commit";
export {
  projectsDocumentValidator,
  testimonialsDocumentValidator,
} from "./documents";
export { resolvedHomes } from "./resolved-homes";
export { checkedLinks, linkCheckExemptions } from "./checked-links";
export { primarySlogan, apexFooterQuote } from "./copy";
export { redirectDocuments, sourceUrl } from "./links";
export {
  contaminationForest,
  countByStage,
  ecosystemTree,
  projectTotal,
  sinceYear,
  testimonialTotal,
} from "./derivations";
