# Plan: re-check outbound links after release (design open question 6)

Checked against `main` at 9412542 on 2026-12-27.

## Where it stands

`npm run check-links` runs on push and pull request only. A link that dies between pushes is not noticed.

## Proposal

A separate workflow, `.github/workflows/link-check.yml`:

- `schedule` weekly, plus `workflow_dispatch`;
- the same three steps as CI's `link-check` job: `npm ci`, `npm run fetch-pitch-deck`,
  `npm run check-links`;
- `contents: read`, no secrets.

A failed run is the alert, through GitHub's own notification. It opens no issue and deploys nothing.
GitHub switches scheduled workflows off in a public repository after 60 days without activity.

## A gap found while checking

`checkedLinks` does not include the `sites` entries in `site/live-projects.json`, the published sites
listed on In the Wild that are not in the project list. The brief says every outbound project link
resolves. Add them to `checkedLinks` in the same change.

## Decision needed

Weekly (recommended), daily, or no schedule and close the question as accepted risk.

## Design changes

Answer open question 6 in `10-design.md`, remove its entry under *Blocked* in `30-slices.md`, add the
slice and a decision-log entry.

## Done when

A manual run passes, and a planted dead link makes it fail.
