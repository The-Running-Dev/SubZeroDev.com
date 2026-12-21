// Artifact — `redirectDocumentFor` (contract's Artifact § Public signatures, `R8`).
//
// Pure and total. The one interpolated value, the target, is HTML-escaped
// wherever it appears. No marker: the marker pass that follows marks it like
// every other document.

import type { RedirectDocument } from "../content";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function redirectDocumentFor(redirect: RedirectDocument): string {
  const target = escapeHtml(redirect.target);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${target}">
<meta name="robots" content="noindex">
<title>${target}</title>
</head>
<body>
<a href="${target}">${target}</a>
</body>
</html>
`;
}
