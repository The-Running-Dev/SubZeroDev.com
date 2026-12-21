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
