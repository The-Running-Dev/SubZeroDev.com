import { contaminationStories, projectAtlas } from "../content";
import { primitives } from "../presentation";
import { escapeHtml } from "./escape-html";

function storyAnchor(id: string): string {
  return `contamination-${id}`;
}

export function renderContaminationStories(): string {
  const linkClass = primitives.link.className;
  const choices = contaminationStories.map(({ id, label }) =>
    `<a href="#${storyAnchor(id)}">${escapeHtml(label)}</a>`,
  );
  const stories = contaminationStories.map((story, index) => {
    const anchor = storyAnchor(story.id);
    const crossovers = story.crossovers.map(([from, verb, to]) => [
      `<li><strong>${escapeHtml(from)}</strong>`,
      `<span data-contamination-verb>${escapeHtml(verb)} <span aria-hidden="true">→</span></span>`,
      `<strong>${escapeHtml(to)}</strong></li>`,
    ].join(""));
    const sources = story.sources.map(({ label, url }) =>
      `<a class="${linkClass}" href="${escapeHtml(url)}">${escapeHtml(label)}</a>`,
    );
    return [
      `<details name="contamination-stories"${index === 0 ? " open" : ""}>`,
      `<summary>${escapeHtml(story.title)}</summary>`,
      `<article id="${anchor}" data-contamination-panel aria-labelledby="${anchor}-title">`,
      `<h2 id="${anchor}-title" tabindex="-1">${escapeHtml(story.title)}</h2>`,
      `<div data-contamination-columns>`,
      `<ul data-contamination-map role="list" aria-label="Project crossovers">${crossovers.join("")}</ul>`,
      `<div data-contamination-copy>`,
      ...story.paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`),
      story.related
        ? `<p><a class="${linkClass}" href="#${storyAnchor(story.related.id)}" data-contamination-related>${escapeHtml(story.related.label)} <span aria-hidden="true">→</span></a></p>`
        : "",
      `<div data-contamination-sources>${sources.join("")}</div>`,
      `</div></div></article></details>`,
    ].join("");
  });
  return [
    `<div data-contamination-intro>`,
    `<p><strong>Ideas are not isolated. They spread.</strong></p>`,
    `<p>A blog post becomes dialogue. Dialogue becomes a game. A game needs documentation. Documentation becomes a publishing platform. Publishing requires automation. Automation becomes another product. This is expected.</p>`,
    `</div>`,
    `<div data-contamination-stories>`,
    `<nav class="${primitives["section-tabs"].className}" data-contamination-choices aria-label="Crossover stories" hidden>${choices.join("")}</nav>`,
    ...stories,
    `</div>`,
    `<div data-contamination-atlas><a class="${linkClass}" href="${projectAtlas.url}">${projectAtlas.label} <span aria-hidden="true">→</span></a><p>The Journal maps the wider connections across games, desktop apps, publishing, infrastructure and developer tools.</p></div>`,
  ].join("");
}
