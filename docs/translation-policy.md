# Translation policy

English is the canonical functional source. Korean documents are human reading copies, maintained in the same change when English behavior or guidance changes.

## Functional parity and localized presentation

Commands, filenames, numeric limits, supported behavior, migration rules, and verification claims must agree. If a factual mismatch exists, compare the English source with current code and intended specifications, then correct both as needed.

Parity does not require identical introductions or page structure. Preserve the README's logo, badges, and language selector, and respect intentional Korean explanations or feature summaries. Translate for the reader: a Korean user should not need the English page to decipher mixed technical shorthand.

| Preserve exactly when applicable | Localize for comprehension |
| --- | --- |
| Command names, options, JSON fields, paths, URLs, numbers | Surrounding explanation, examples' prose, headings, and navigation labels |
| Functional conditions and uncertainty | Sentence order and natural Korean phrasing |
| Intentional tone and emphasis | Wording appropriate to the document's audience |

For example, explain `metadata` as management information and `cursor` as the value used to fetch the next result before relying on those terms. Keep the actual result field names in code formatting.

## Files and generated text

- Keep canonical templates, docs and examples in English.
- Put Korean copies under `translations/ko`, preserving source paths where possible.
- Use the `.ko.md` suffix. In a project that uses the Korean current-state template, the entrypoint is still `CURRENT.md`. Keep links to accompanying evidence valid when demonstrating the rename.
- Compare both languages of generated instructions, prompts, record drafts and warnings. Changing a translated guide alone does not change the CLI.
- Keep translated files in the repository. Do not synchronize them into user skill directories.
- The root README language selector may use native language names, including the Korean-language label.
- Keep translated links in the Korean reading path when a counterpart exists. Adjust image and license paths for the deeper directory.

## Review meaning and coverage

Compare both [version indexes](versions/README.md) and their linked guides. Keep version ranges, dates, publication status, migration steps and recovery options consistent. Preserve the distinction between behavior in an older release and instructions for the current candidate.

Run translation and public-document checks. Then compare changed commands, conditions, and results, and read Korean paragraphs for clarity. A checker confirming one translated file per source does not verify completeness, tone, or preserved reader journeys.

Keep beginner examples, prerequisites and recovery instructions complete even when the current-state template is short. If a section moves, preserve its discovery path in both languages. See [Maintenance](maintenance.md).
