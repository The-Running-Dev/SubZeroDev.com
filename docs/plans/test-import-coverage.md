# Plan: let the import checks see `tests/build/` (#68)

Checked against `main` at 9412542 on 2026-12-27.

## Where it stands

`listTsFiles` in `tests/helpers/import-graph.ts` skips any directory named `build`, so the repository-wide
import checks never read `tests/build/`.

## What was tried

Removing `"build"` from `SKIP_DIRS` and running the content, presentation and masthead-obligation tests:
568 of 568 passed. The change was then reverted.

The question the issue asks first (is `emitted-document.test.ts` a legitimate caller of the committed
collections?) no longer bites: it reads them through `tests/helpers/site-data.ts`, which parses the JSON
and imports no restricted validator.

## Steps

1. Remove `"build"` from `SKIP_DIRS`. There is no build output directory of that name in the repository.
2. Plant `import { checkLinks } from "../../src/verification";` in a `tests/build/` file, see the `C17`
   test fail, and remove it.
3. Record the answer to the issue's first question in `design/90-decisions.md`.

## Done when

The issue's `O1.1` to `O1.3` hold.
