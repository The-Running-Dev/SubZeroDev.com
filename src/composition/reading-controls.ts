// Composition — the masthead's local-row styling and the two reading controls (S26, S27), matching
// the Journal's. Not part of Composition's public surface; `apex.ts` passes both into the masthead.

import { lightTheme } from "subzerodev-platform-ui-masthead/presets/subzerodev";

const icon = (name: string, shapes: string): string =>
  `<svg data-icon="${name}" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${shapes}</svg>`;

// Both buttons are `hidden` until the script reveals them, so a reader without scripting sees no
// control that does nothing (S27.1).
export const readingControlsHtml = [
  `<div class="reading-controls" role="group" aria-label="Reading preferences">`,
  `<button type="button" class="reading-controls-size" data-control="size" data-size="standard" aria-label="Text size: Standard. Switch to large" title="Text size: Standard" hidden>`,
  `<span aria-hidden="true">A<small>A</small></span></button>`,
  `<button type="button" data-control="theme" aria-label="Dark theme" title="Dark theme" aria-pressed="true" hidden>`,
  icon("moon", `<path d="M20 14a8.5 8.5 0 0 1-10-10 8.5 8.5 0 1 0 10 10Z"></path>`),
  icon(
    "sun",
    `<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"></path>`,
  ),
  `</button></div>`,
].join("");

const light = lightTheme.tokens;

// The investors page shares the masthead's line height, local row, rule, and controls. Only the apex
// has a footer and the rule that matches it.
const mastheadHeadCss = `.mh-masthead{line-height:1.65}`;
const mastheadLocalRowCss = `.mh-masthead .mh-local{gap:max(.5rem,min(1.5vw,.75rem));align-items:center;min-height:2rem}
.mh-masthead .mh-local .mh-link{font-family:var(--mh-font-mono);font-size:var(--mh-size-small);line-height:1.4;letter-spacing:.1em;text-transform:uppercase;text-underline-offset:.2em}`;
const dividerColor = "color-mix(in srgb,var(--mh-color-text) 75%,var(--mh-color-background))";
const mastheadRuleCss = `.mh-masthead .mh-rule{border-top-color:${dividerColor}}`;
const footerRuleCss = `.page > .stack > .rule:has(+ footer){border-top-color:${dividerColor}}`;
const mastheadControlsCss = `.mh-aside-slot{display:flex}
.reading-controls{display:flex;flex-wrap:wrap;align-items:center;gap:.65rem;font-size:.8rem}
.reading-controls button{display:inline-flex;align-items:center;justify-content:center;min-width:2.3rem;min-height:2.3rem;padding:.35rem .6rem;font:inherit;color:var(--fg);background:color-mix(in srgb,var(--fg) 3%,var(--bg));border:1px solid var(--rule);border-radius:.3rem;cursor:pointer}
.reading-controls button[hidden]{display:none}
.reading-controls button:hover{border-color:var(--fg-muted)}
.reading-controls button:focus-visible{outline:2px solid var(--mh-color-focus);outline-offset:2px}
.reading-controls .reading-controls-size{min-height:2.52rem}
.reading-controls-size span{display:inline-flex;align-items:baseline;font-size:1.05rem}
.reading-controls-size small{font-size:.7rem}
.reading-controls-size[data-size="small"] span{font-size:.85rem}
.reading-controls-size[data-size="large"] span{font-size:1.3rem}
.reading-controls [data-icon="sun"]{display:none}
:root[data-theme="light"] .reading-controls [data-icon="sun"]{display:inline}
:root[data-theme="light"] .reading-controls [data-icon="moon"]{display:none}
:root[data-theme="light"]{--mh-color-background:${light.colorBackground};--mh-color-text:${light.colorText};--mh-color-text-muted:${light.colorTextMuted};--mh-color-rule:${light.colorRule};--mh-color-link:${light.colorLink};--mh-color-focus:${light.colorFocus}}`;


export const mastheadExtraCss = `${mastheadHeadCss}\n${mastheadLocalRowCss}\n${mastheadRuleCss}\n${footerRuleCss}\n${mastheadControlsCss}`;
// Presenting leaves the brand, the site links, the reading controls and the section links above the stage and
// drops the two taglines, so the stage keeps the height.
const mastheadPresentCss = `body:has(.deck[data-mode="present"]) .mh-masthead{padding-block:.6rem .4rem}
body:has(.deck[data-mode="present"]) .mh-masthead .mh-meta,body:has(.deck[data-mode="present"]) .mh-masthead .mh-slogan{display:none}
body:has(.deck[data-mode="present"]) .mh-masthead .mh-aside{flex-direction:row;align-items:center}
body:has(.deck[data-mode="present"]) .mh-masthead .mh-local{margin-top:.3rem}
body:has(.deck[data-mode="present"]) .mh-masthead .mh-rule{margin-top:.4rem}`;
export const investorsMastheadExtraCss = `${mastheadHeadCss}\n${mastheadLocalRowCss}\n${mastheadRuleCss}\n${mastheadControlsCss}\n${mastheadPresentCss}`;
