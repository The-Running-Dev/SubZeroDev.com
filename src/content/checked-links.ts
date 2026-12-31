// Content — `checkedLinks` (contract's Content § derived shapes / C17, C19).
//
// The single enumeration of `V4`'s target set: the inventory's resolved
// homes, `sourceUrl`, the redirect documents' targets and the masthead
// package's preset ecosystem list, the deck's addresses and `pitchDeckUrl` — less the
// addresses `linkCheckExemptions` names. An enabled contact channel adds its own,
// and so does each site In the Wild lists that the inventory does not.
//
// Deliberately does not deduplicate: two records naming the same URL yield
// two entries, because both are places an author would need to edit.
//
// The subtraction happens here and nowhere else (C17) — replacing the
// informal `.filter()` accepted in session on 2026-08-21 and recorded
// nowhere. See design/20-contract.md and design/90-decisions.md.

import { ecosystem } from "subzerodev-platform-ui-masthead/presets/subzerodev";

import type { ContactChannels } from "./contact-channels";
import { contaminationStories, projectAtlas } from "./contamination";
import { deckAbsoluteAddresses } from "./pitch-deck-baseline";
import type { PitchDeck } from "./pitch-deck";
import { patentUrl, pipelineTemplatesUrl, pitchDeckUrl, redirectDocuments, sourceUrl } from "./links";
import { resolvedHomes } from "./resolved-homes";
import type { AbsoluteUrl, CheckedLink, Inventory, LinkCheckExemption } from "./types";

// Empty since S22: the one address that was exempt, https://derivco.com
// (bot-blocking, not a dead link), was carried only by the CV, and C19's
// liveness clause forbids an exemption nothing carries.
export const linkCheckExemptions: readonly LinkCheckExemption[] = [];

// From S30 the second argument is the pitch deck of the validated baseline (C17): every absolute
// address in it, and `pitchDeckUrl`. Only the baseline's deck is covered here; a live document's links
// are checked by `Data`'s own release.
//
// The chat is checked by its origin: every request for the widget's own address creates a contact in
// Chatwoot, so a gate must never make one.
export function checkedLinks(
  inventory: Inventory,
  deck: PitchDeck,
  channels: ContactChannels,
  sites: Readonly<Record<string, { readonly url: string }>>,
): readonly [CheckedLink, ...CheckedLink[]] {
  const fromHomes: CheckedLink[] = resolvedHomes(inventory).map((home) => ({
    label: home.projectId,
    url: home.url,
  }));

  const exempt = new Set(linkCheckExemptions.map((e) => e.url));
  const fromRedirects: CheckedLink[] = redirectDocuments.map((redirect) => ({
    label: redirect.path,
    url: redirect.target,
  }));
  // The masthead's ecosystem row, read from the export the masthead is rendered from (C17).
  const fromEcosystem: CheckedLink[] = ecosystem.map((entry) => ({
    label: entry.label,
    url: entry.href as AbsoluteUrl,
  }));
  const fromDeck: CheckedLink[] = [
    { label: "pitchDeckUrl", url: pitchDeckUrl },
    ...deckAbsoluteAddresses(deck).map((url) => ({ label: "pitch deck", url })),
  ];
  const fromChannels: CheckedLink[] = [
    ...(channels.chat ? [{ label: "chat", url: channels.chat.origin }] : []),
    ...(channels.whatsapp ? [{ label: "whatsapp", url: channels.whatsapp.url }] : []),
    ...(channels.booking ? [{ label: "booking", url: channels.booking.url }] : []),
  ];
  // `sites` in site/live-projects.json: the published sites with no inventory record.
  const fromSites: CheckedLink[] = Object.entries(sites).map(([id, site]) => ({
    label: id,
    url: site.url as AbsoluteUrl,
  }));
  const all = [
    { label: "sourceUrl", url: sourceUrl },
    ...fromHomes,
    ...fromRedirects,
    ...fromEcosystem,
    ...fromDeck,
    ...fromChannels,
    ...fromSites,
    projectAtlas,
    { label: "pipelineTemplatesUrl", url: pipelineTemplatesUrl },
    { label: "patentUrl", url: patentUrl },
    ...contaminationStories.flatMap((story) => story.sources),
  ];

  // sourceUrl is unconditional and no exemption may name it (C19), so the
  // subtraction can never empty the tuple.
  return all.filter((link) => !exempt.has(link.url)) as [CheckedLink, ...CheckedLink[]];
}
