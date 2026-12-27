// Presentation — the slides' stylesheet: the presentation package's own, with its SubZeroDev preset.
// Every rule in it begins at `[data-deck]`, so it is safe in the one sheet every page shares (`P6`).

import { presentationCss } from "subzerodev-platform-ui-presentation";
import { subZeroDevTheme } from "subzerodev-platform-ui-presentation/presets/subzerodev";

const light = Object.entries(subZeroDevTheme.light)
  .map(([name, value]) => `  ${name}: ${value};`)
  .join("\n");

// The slides use the site's four text sizes (`N12`), in place of the package's own, which grow with
// the window. The id outranks every size rule the package writes.
const small = "max(14px, .85rem)";
const sizes = `
#app [data-deck] > section, #app [data-deck] > section :is([data-part="lead"], [data-part="links"], [data-part="links"] a) { font-size: 1rem; }
#app [data-deck] > section > :is(h1, h2) { font-size: 1.5rem; }
#app [data-deck][data-fit] > section[data-current] { gap: calc(var(--u) * .9); padding-top: calc(var(--u) * 2.2); }
#app [data-deck] > section li > :is(h2, h3) { font-size: 1.1rem; }
#app [data-deck] > section :is([data-part="version"], [data-part="part"], [data-part="closing"], [data-status], [data-part="steps"] > li, li > p, li > ul),
#app [data-deck] > [data-part="controls"] :is(button, [data-position]), #app [data-deck] > [data-part="status"] { font-size: ${small}; }`;

// Space a slide has to spare is shared above and below its body, and one with plenty of it also gets
// more room between blocks and inside cards. The heading keeps its place, and the type its size. The
// page's script marks a slide `data-roomy` when it still fits that way (`investorsScript`).
const slide = "#app [data-deck][data-fit] > section[data-current]";
const roomy = `${slide}[data-roomy]`;
const spacing = `
${slide} > :is(h1, h2) { max-width: none; margin-bottom: auto; }
${slide}::after { content: ""; margin-top: auto; }
${roomy} { gap: 1.6rem; }
${roomy} [data-part="items"] { gap: 1.2rem; }
${roomy} [data-part="items"] > li { row-gap: .8rem; padding: 1.3rem 1.4rem; }
${roomy} [data-part="steps"] > li { padding-block: 1.1rem; }
${roomy} :is(ul, ol):not([data-part="links"], [data-part="items"], [data-part="steps"]) > li + li { margin-top: .55rem; }`;

export const deckCss = `${presentationCss(subZeroDevTheme.dark)}
:root[data-theme="light"] [data-deck] {
${light}
}
${sizes}
${spacing}`;
