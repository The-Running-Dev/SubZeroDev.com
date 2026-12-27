// Presentation — the slides' stylesheet: the presentation package's own, with its SubZeroDev preset.
// Every rule in it begins at `[data-deck]`, so it is safe in the one sheet every page shares (`P6`).

import { presentationCss } from "subzerodev-platform-ui-presentation";
import { subZeroDevTheme } from "subzerodev-platform-ui-presentation/presets/subzerodev";

const light = Object.entries(subZeroDevTheme.light)
  .map(([name, value]) => `  ${name}: ${value};`)
  .join("\n");

export const deckCss = `${presentationCss(subZeroDevTheme.dark)}
:root[data-theme="light"] [data-deck] {
${light}
}`;
