# Private application preview — source and rendered parity

This is a local review path, not a release or submission workflow.

1. Keep the candidate Markdown, projection specification, and all generated documents outside the public checkout. The specification provides the application metadata, the exact version-heading boundaries, optional ranges, private register boundary, explicitly excluded private ranges/paragraphs, expected counts, and any human-authored requirement-to-source associations. Refer to `ImportSpec` in `src/content/application-markdown.ts` and the wholly fictional fixture in `tests/content/application-markdown.test.tsx` for the format.
2. Run `npm run applications:import -- --source <private.md> --spec <private-spec.json> --out <new-private-directory>`. The output is divided into `applications/` (validated candidate-copy JSON) and `audit/` (private source-register rows, requirement/reference records, per-line coverage, normalization receipts and source hash). Never pass the audit directory to the renderer or publish it.
3. Build the private tree with `node tools/check-pitch-deck-baseline.mjs`, then `node tools/build-app.mjs --preview --applications <new-private-directory>/applications`. The output is `site/generated/application-preview/site/dist`. The ordinary preview and release trees remain separate.
4. With Playwright installed, run `npm run applications:verify -- --application <new-private-directory>/applications/<slug>.json --audit <new-private-directory>/audit/<slug>.json --source <private.md> --dist site/generated/application-preview/site/dist`. It reads direct prerendered pages at all three depths, checks source hash, complete source-line ledger, DOM headings, paragraphs, ordered lists, tables, links, visual diagrams, exact numeric series and graph topology, and rechecks structured requirement/reference rows. Ordinary CI tests use only synthetic documents for application hydration and build isolation.
5. For interactive inspection, run `npm run preview -- --applications <new-private-directory>/applications`. The private preview binds loopback and is not a Docker/publishing context.

The build draws each diagram with Mermaid. The importer accepts only source whose data it can also read
out exactly: flowchart/graph TD/TB/LR/RL/BT with one statement per line, rectangular and decision nodes,
solid or dotted arrows with optional labels; `xychart-beta` with title, labelled x-axis, numeric y-axis
range and bar or line series; pie with title and non-negative slices. Numbers keep their source spelling
in the data tables. Anything else is refused at import.

To hold a preview to one exact document, for instance one reviewed in `Data`, add
`--applications-pin <private-pin.json>` to step 3. The file has the form of `site/applications.pin.json`
(`{"<slug>": {"commit": "...", "sha256": "..."}}`), kept outside this repository; the build refuses a
document that is missing, has other bytes, or is not named for its slug. Its values are never copied
into the release pin, which names only the public repository's commit after publication.

Besides the text, step 4 reads each drawing back against its source (words, bar, point and slice sizes,
and which boxes each arrow joins), checks the header, sources and embedded document, and loads each page
with scripts on to see that hydration changes nothing.

Without `--audit` and `--source`, step 4's command reads the built pages back against the document alone,
which is how a document published by `Data` is checked.

No conversion, review reference, test result, or unlisted address constitutes public disclosure approval. Original candidate-provided references and qualifications are retained; the audit does not infer a classified claim or an approved source from a link. Explicitly approve any release projection separately.
