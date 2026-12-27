# Plan: match the design to a release with no approval step

Checked against `main` at 9412542 on 2026-12-27. **Accepted the same day (option A) and applied in this
pull request.** The sections below describe the state before it.

## What the tree does

- [#138](https://github.com/The-Running-Dev/SubZeroDev.com/pull/138) removed the `attestation` job,
  `assertAttestation`, the `Attestation` type and its two error codes. The job ran after the push and
  redeploy, so it gated nothing.
- [#139](https://github.com/The-Running-Dev/SubZeroDev.com/pull/139) removed the required reviewer from
  the image job. A push to `main` releases without a person approving.
- The latest push run on `main` recorded no approvals.

## What still says otherwise

- `design/00-brief.md`, *Definition of done*: every status is attested as true for the exact commit on
  the day it is released.
- `design/20-contract.md`: `V5`, the attestation step in `V7`, `U3`, the `Attestation` type,
  `assertAttestation` and its error codes.
- `design/10-design.md`: the ordering paragraphs, *Publication targets*, and Verification's ownership of
  release attestation.
- `design/30-slices.md`: `S10.3`, `S10.5`, `S10.7` and *The publication CI*.
- `design/90-decisions.md`, `## Open`: the question of where the approval sits. It no longer applies.

## Decision needed

**A (recommended): accept it.** The pull request that removes the approval is the decision already made.
The cost is that no step stops a release while a project status is wrong.

**B: restore an approval before the push.** Put the `environment` back on the image job. Every release
then waits for you. The attestation code stays deleted, and the provider's approval record is the record.

## Steps for A

1. Brief: replace the attestation bullet with: statuses are authored by the owner, and merging to `main`
   is the statement that they are true.
2. Contract: retire `V5` and `U3` (keep the numbers), and remove the type, function and error codes.
3. Design and slices: take attestation out of the ordering and the job graph, and mark `S10.3` and
   `S10.5` withdrawn.
4. Decision log: record #138 and #139 and remove the `## Open` item.

## Done when

`grep -ri attest design/` finds only retired entries and the decision log.
