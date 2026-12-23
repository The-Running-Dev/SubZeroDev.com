// Presentation — the colour palette (contract's `palette`, `themeColor`).
//
// The only file in this module permitted to carry a six-digit hex literal
// (S4.2): every other colour reference in Presentation reads `palette` back
// rather than re-typing a value, so one colour has exactly one spelling.

import type { HexColor, Palette } from "./types";

const hex = (value: string): HexColor => value as HexColor;

export const palette: Palette = {
  bg: hex("#111113"),
  fg: hex("#F3F1EC"),
  "fg-muted": hex("#9A989F"),
  rule: hex("#2B2B31"),
  link: hex("#6FD3FF"),
};

// The preset's `lightTheme`, by value (S27.4): a test holds the two equal.
export const lightPalette: Palette = {
  bg: hex("#FFFFFF"),
  fg: hex("#20242A"),
  "fg-muted": hex("#535B66"),
  rule: hex("#D5DAE0"),
  link: hex("#006A96"),
};

export const contactErrorColors = { dark: hex("#FFABA5"), light: hex("#A4262C") };

// Derived from `--bg` rather than chosen separately (U2's ruling): the
// document's background colour and the browser chrome colour are the same
// fact, not two.
export const themeColor: HexColor = palette.bg;
