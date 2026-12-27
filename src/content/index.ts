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
export { testimonialGroups } from "./types";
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
export { contactChannelsValidator } from "./contact-channels";
export type { ContactChannels } from "./contact-channels";
export { primarySlogan, apexFooterQuote } from "./copy";
export { contaminationStories, projectAtlas } from "./contamination";
export { patentUrl, pipelineTemplatesUrl, pitchDeckUrl, redirectDocuments, sourceUrl } from "./links";
export {
  deckAbsoluteAddresses,
  parsePitchDeckPin,
  pitchDeckBaselineValidator,
} from "./pitch-deck-baseline";
export type { PitchDeckBaseline, PitchDeckPin } from "./pitch-deck-baseline";
export { pitchDeckMaxBytes, pitchDeckSchemaVersion, readPitchDeck, validatePitchDeck } from "./pitch-deck";
export type {
  DeckItem,
  DeckLayout,
  DeckLink,
  DeckSection,
  DeckStatus,
  DeckStep,
  PitchDeck,
  PitchDeckFault,
  PitchDeckResult,
} from "./pitch-deck";
export {
  contaminationForest,
  countByStage,
  ecosystemTree,
  projectTotal,
  sinceYear,
  testimonialTotal,
} from "./derivations";
