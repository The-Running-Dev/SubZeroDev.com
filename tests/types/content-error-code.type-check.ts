// S22.2 — a type-level assertion, checked by `tsc --noEmit`; compiled, never run.
// `ContentErrorCode` is exactly the nineteen members below, so none of the nine
// withdrawn CV and portfolio codes survives and none is missing.

import type { ContentErrorCode } from "../../src/content";

type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
  ? true
  : false;
type AssertTrue<T extends true> = T;

type _ExactlyNineteen = AssertTrue<
  Equals<
    ContentErrorCode,
    | "EmptyInventory"
    | "MalformedProjectId"
    | "DuplicateProjectId"
    | "InvalidYear"
    | "YearAfterBuild"
    | "EmptyField"
    | "HomeOwnUrlInvalid"
    | "HomeWithinParentMissing"
    | "HomeWithinParentNotOwn"
    | "HomeWithinOriginEscape"
    | "EscapedFromTargetMissing"
    | "EscapedFromSelfReference"
    | "EscapedFromCycle"
    | "EmptyTestimonials"
    | "TestimonialQuoteEmpty"
    | "TestimonialAuthorEmpty"
    | "TestimonialRoleEmpty"
    | "TestimonialOrganizationEmpty"
    | "TestimonialUrlInvalid"
  >
>;
