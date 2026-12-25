// Verification — `assertNoAdditionalRequests` (contract's Verification §
// public signatures, `V2`).
//
// The navigation document itself is excluded (`record.initiatedByTester`) —
// it is the request under test, not a load it triggered. Every other record
// in the capture is a fault; all of them are reported, not just the first.

import type { AbsoluteUrl, Result } from "../content";
import type { VerificationError } from "./errors";
import type { RequestRecord } from "./types";

export function assertNoAdditionalRequests(
  records: readonly RequestRecord[],
): Result<null, VerificationError> {
  const errors: VerificationError[] = [];

  for (const record of records) {
    if (record.initiatedByTester) continue;
    errors.push({
      code: "UnexpectedRequest",
      detail: `the page triggered a request beyond the navigation document: "${record.url}".`,
      observed: record.url,
      expected: null,
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors: errors as [VerificationError, ...VerificationError[]] };
  }
  return { ok: true, value: null };
}

// `assertNoAdditionalRequests` with one permitted exception (`V2`, `R8`):
// exactly one record that is a navigation to `target`. Any other
// non-navigation-document record is `UnexpectedRequest`; none to `target` is
// `RedirectNotFollowed`. Every fault is reported. The capture stops at the
// navigation, so what the target then requests is not observed here.
export function assertRedirectOnly(
  records: readonly RequestRecord[],
  target: AbsoluteUrl,
): Result<null, VerificationError> {
  const errors: VerificationError[] = [];
  let navigations = 0;

  for (const record of records) {
    if (record.initiatedByTester) continue;
    if (record.url === target && record.resourceType === "document" && navigations === 0) {
      navigations += 1;
      continue;
    }
    errors.push({
      code: "UnexpectedRequest",
      detail: `the redirect document triggered a request beyond the one navigation to "${target}": "${record.url}".`,
      observed: record.url,
      expected: null,
    });
  }

  if (navigations === 0) {
    errors.push({
      code: "RedirectNotFollowed",
      detail: `the redirect document did not navigate to "${target}".`,
      observed: null,
      expected: target,
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors: errors as [VerificationError, ...VerificationError[]] };
  }
  return { ok: true, value: null };
}

// `V17`: `/investors/` triggers exactly one request beyond the navigation, a `GET` to `deckUrl`.
// Any other record, and any second request to `deckUrl`, is `UnexpectedRequest`; none to `deckUrl`
// is `DeckNotRequested`. Every fault is reported. The caller's capture decides what the deck's own
// answer was; whether it succeeded is not this function's concern.
export function assertDeckRequestOnly(
  records: readonly RequestRecord[],
  deckUrl: AbsoluteUrl,
): Result<null, VerificationError> {
  const errors: VerificationError[] = [];
  let requested = 0;

  for (const record of records) {
    if (record.initiatedByTester) continue;
    if (record.url === deckUrl && requested === 0) {
      requested += 1;
      continue;
    }
    errors.push({
      code: "UnexpectedRequest",
      detail: `the investors page triggered a request beyond the one to "${deckUrl}": "${record.url}".`,
      observed: record.url,
      expected: null,
    });
  }

  if (requested === 0) {
    errors.push({
      code: "DeckNotRequested",
      detail: `the investors page did not request "${deckUrl}".`,
      observed: null,
      expected: deckUrl,
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors: errors as [VerificationError, ...VerificationError[]] };
  }
  return { ok: true, value: null };
}

// `V21`: what loading a published page may request beyond the navigation. Each URL in `expected` is
// admitted once. `openOrigin`, where given, admits any number of requests to that one origin, for
// Turnstile's own requests on `/contact/`. Every other record is `UnexpectedRequest`, a second copy of
// an expected one included. Whether an expected request was made at all is the caller's to assert.
export function assertOnlyRequests(
  records: readonly RequestRecord[],
  expected: readonly string[],
  openOrigin?: string,
): Result<null, VerificationError> {
  const errors: VerificationError[] = [];
  const remaining = [...expected];

  for (const record of records) {
    if (record.initiatedByTester) continue;
    const at = remaining.indexOf(record.url);
    if (at !== -1) {
      remaining.splice(at, 1);
      continue;
    }
    if (openOrigin !== undefined && record.url.startsWith(`${openOrigin}/`)) continue;
    errors.push({
      code: "UnexpectedRequest",
      detail: `the page triggered a request it may not: "${record.url}".`,
      observed: record.url,
      expected: null,
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors: errors as [VerificationError, ...VerificationError[]] };
  }
  return { ok: true, value: null };
}
