# Continue a long read or search

[All guides](README.md) · [Korean](../translations/ko/docs/record-responses.ko.md)

**Did the output stop early?** Add `--json` to inspect the response. For the default plain-text search in 2.1, add `--view files --json` to keep the same view. Check whether there's another page and whether AAPB could inspect all the files.

| What you see | What to do |
| --- | --- |
| A value in `nextCursor` | Read the next part of the document. |
| A value in `page.nextCursor` | Fetch the next page of results. |
| `scan.complete` is `false` | Check the warnings for files that couldn't be inspected. Fetching every page won't fill that gap. |

A cursor marks where to resume. Run these examples from the project folder. Replace the text in angle brackets with the value from the previous response. If that value is null, stop there.

## Continue a CLI read

```sh
aapb records read --path CURRENT.md --max-chars 700 --json
```

If you see a `nextCursor`, continue with the same path. You can change the amount of text requested.

```sh
aapb records read --path CURRENT.md --cursor "<nextCursor>" --max-chars 2000 --json
```

- For lines 10–40, add `--start-line 10 --end-line 40` to the first request only. The cursor remembers the range.
- Stop when `truncated` is false and there's no next cursor. To reconstruct the text, join the `content` values without adding line breaks.

## Continue a list or search

In 2.1, plain-text CLI search groups matches by file. CLI JSON and MCP keep the line-by-line default. Choose a view before requesting the first page.

| Search view | One item in `results` | What `maxResults`, `page.returned` and `page.totalItems` count |
| --- | --- | --- |
| `files` | First matching line with its location, excerpt and the file's `matchCount` | Matching files |
| `results` | One matching line with its location and excerpt | Matching lines |
| `warnings` | One warning with its path, code and message | Warnings |

The top-level `matchCount` counts matching lines across all pages. Repeated matches on one line count once. Only `files` includes a top-level `fileCount`. When `scan.complete` is false, counts can be partial.

Suppose 24 lines match in one file and one in a second file. The `files` view has two items with individual counts of 24 and 1. The top-level counts are `fileCount: 2` and `matchCount: 25`. In `results`, the same search has 25 items.

To read up to three files per page, request the file view explicitly.

```sh
aapb records search --query "CSV" --scope working --view files --max-results 3 --json
```

If you see a `page.nextCursor`, repeat the search with the returned value.

```sh
aapb records search --query "CSV" --scope working --view files --max-results 3 --cursor "<page.nextCursor>" --json
```

To see individual lines, start again with `--view results` and **omit the cursor**. For lists, compare `page.returned` with `page.totalItems`. You can add `--cursor` to the next command too.

```sh
aapb records status --view records --page-size 5 --json
```

| Command | Available `--view` values |
| --- | --- |
| `records status` | `summary` (default), `records`, `warnings`, `repositories` |
| `records search` | `files` (plain text default), `results` (JSON and MCP default), `warnings` |
| `records validate` | `issues` (default), `summary`, `warnings` |

Keep the project, record source, view, query, scope and filters unchanged. For `worklog list`, repeat the repository, topic and month. If a file or workspace registration changes, start again.

## Check which records were searched

With `records search --scope working` or `aapb_search` with `"scope":"working"`, look for two top-level fields in the response. For example, a project using the default worklog folder returns these fields alongside the search results.

```json
{"scope":"working","roots":["CURRENT.md","knowledge","worklogs"]}
```

Within the selected record source, the search covers the root `CURRENT.md`, the `knowledge` tree and **one** worklog directory. The worklog path comes from `manifest.recordPaths.worklogs` when configured. Otherwise AAPB uses `workflows/worklogs` if it exists and `worklogs` if it does not. A conflicting or unsafe configured path raises an error. The roots describe the selection even when some files do not exist.

Repeat the same scope on every page. Start a new search if you add or drop it. A complete scan here covers only this selection. Check the decision's source to confirm it still applies. Use `records validate` or `aapb_validate` separately to check links across the record source, including archived records.

## Equivalent MCP requests

Request a first page from `aapb_search`. On the next call, repeat these arguments and add `"cursor":"<page.nextCursor>"` if a cursor was returned.

```json
{"query":"CSV","scope":"working","view":"files","maxResults":3}
```

To read the current record, call `aapb_read` with the following arguments.

```json
{"path":"CURRENT.md","maxChars":700}
```

Then use the returned cursor.

```json
{"path":"CURRENT.md","cursor":"<nextCursor>","maxChars":2000}
```

MCP uses camelCase arguments (`maxChars`, `pageSize`, `maxResults`, `startLine`, `endLine`, `recordSource`). CLI options use hyphens. The other public tools are `aapb_status` and `aapb_validate`.

## Exact text and changed sources

Reads preserve source text and line endings. A UTF-8 BOM is omitted from text output, while the source hash still identifies the original bytes. Positions and character budgets use JavaScript UTF-16 units. Some emoji occupy two units, and the reader avoids splitting the pair. Search returns the source path, line number, and text around each match.

Cursors bind the selected workspace/record source, operation, filters and query/view, and inspected content. Workspace registration changes or a switch between common and member-local records require a new request. Selecting `repo` for record search filters a member's records. Selecting `recordSource` changes the source. If a source changes or the request no longer matches, restart the operation. Do not edit a cursor or use it to switch projects. Each request enforces the same filesystem boundaries. A cursor does not grant permission.

## Content and transport limits

| Limit | Value | Meaning |
| --- | --- | --- |
| Default content | 12,000 characters | Adjustable with `maxChars` |
| Maximum content | 100,000 characters | Requested text/list content, not tokens |
| List page | 20 default, 100 maximum | Complete items. Search uses `maxResults` |
| Complete MCP result | 256 KiB UTF-8 | Text and structured representations plus metadata. Excludes JSON-RPC envelope |
| One file | 500,000 bytes | Maximum readable record file |
| Record traversal | 2,000 entries | Directories, links, files with supported extensions and other entries in `scan.visitedEntries` |
| Other regular files | 10,000 files | Separate count in `scan.unsupportedFiles`, with its limit in `scan.limits.unsupportedFiles` |
| Record search and validation | 32,000,000 bytes per request | Total text inspection |
| `worklog list` | 8,000,000 bytes per request | Inspect up to 16,384 bytes per header, maximum directory depth 16 |
| Matching lines / validation issues | 10,000 each | Exceeding either limit makes that scan incomplete, even in file view |

Status, search and validation recognize `.md`, `.txt`, `.json`, `.jsonl`, `.yaml`, `.yml` and `.toml`. A folder with 2,001 PNG screenshots uses one directory entry and 2,001 of the separate file allowance. Their contents are skipped. Use worklog links or a file browser for screenshots, CSV files and archives. Exceeding either traversal limit produces a `traversal-limit` warning and `scan.complete: false`.

The complete-result ceiling is a defensive bound. Because MCP can carry text and structured representations together, it is separate from the content budget. It does not mean every result should approach 256 KiB. If one complete list item cannot fit, the tool returns an actionable error instead of a broken JSON fragment. Narrow the request or adjust the relevant size.

When a page cannot hold a single item, increase `--max-chars` or narrow the query. A small `--page-size` alone cannot shrink that item. To address scan warnings, inspect the reported paths or narrow `--scope` or `--path` where supported.

Continuation is part of AAPB's tool arguments and results. MCP's protocol-level list pagination does not automatically paginate `tools/call` results. See [MCP setup](mcp-permission-model.md) and [the demonstration guide](demo.md) for verification boundaries.
