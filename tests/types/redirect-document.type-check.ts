// S21.1 — a type-level assertion, checked by `tsc --noEmit`; compiled, never run.

import type { RedirectDocument, redirectDocuments } from "../../src/content";

type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
  ? true
  : false;
type AssertTrue<T extends true> = T;

type _PathIsExact = AssertTrue<Equals<RedirectDocument["path"], "/cv/" | "/portfolio/">>;
type _TwoElementTuple = AssertTrue<
  Equals<typeof redirectDocuments, readonly [RedirectDocument, RedirectDocument]>
>;
