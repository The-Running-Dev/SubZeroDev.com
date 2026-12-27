# Plan: check accessibility on every page (contract `U9`)

Checked against `main` at 9412542 on 2026-12-27.

## Where it stands

The masthead is audited on the apex, and the deck has its own contrast and reduced-motion tests. No
check covers contrast, motion and keyboard order across the other published pages.

## A first probe found a real failure

axe `color-contrast` and `link-in-text-block` over the 26 non-redirect pages of the latest `main` build,
in both themes, first view only:

- `/`: the small numbers (`01`, `02`, ...) are drawn in the `--rule` colour. Contrast is 1.34:1 dark and
  1.4:1 light, against a required 4.5:1.
- No other page reported a violation from those two rules.

Not probed: hidden tabs and closed details, reduced motion, keyboard order.

## Steps

1. Fix the numbers: draw them in `--fg-muted`. If they are meant as decoration only, hide them from
   assistive technology and record the exemption in `P2` instead. Recommended: `--fg-muted`.
2. Add `tests/build/page-audit.test.ts`. It walks every route in `src/app/routes.ts` and the application
   pages, in both themes, and asserts:
   - axe `color-contrast` and `link-in-text-block`, with nothing left incomplete;
   - under `prefers-reduced-motion: reduce`, no transform, animation or position transition;
   - Tab order follows DOM order and every visible control is reached.
3. Amend the contract: `U9` is answered by that test. It is a build-shard test, so it adds no public
   signature and no error code, as with the masthead audit.

No new dependency: `axe-core` and Playwright are already there.

## Limits to state in `U9`

axe treats text from 24px as large, which is not the same threshold as `P2`'s `1.563rem`. It cannot
judge contrast over an image.

## Done when

The test passes on every route in both themes, and fails when a muted colour is planted on body text.
