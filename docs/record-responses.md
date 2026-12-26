<a name="continue-a-long-read-or-search"></a>

# Record responses and pagination

[All guides](README.md) · [Korean](../translations/ko/docs/record-responses.ko.md)

Use `--json` to inspect pagination and scan fields. To keep the plain-text search's file grouping in JSON, add `--view files`.

| Response field | Next action |
| --- | --- |
| `nextCursor` has a value | Continue reading the same file. |
| `page.nextCursor` has a value | Fetch the next page of list or search results. |
| `scan.complete` is `false` | Check the warnings for records AAPB could not inspect. The next page continues the available results. |

A cursor is the value for resuming a request. In the examples below, run the CLI from the project folder and replace the angle-bracketed placeholder with the value from the preceding response. A null cursor ends the sequence.

## Continue a CLI read

```sh
aapb records read --path CURRENT.md --max-chars 700 --json
```

Pass `nextCursor` with the same path. The content limit can change between requests.

```sh
aapb records read --path CURRENT.md --cursor "<nextCursor>" --max-chars 2000 --json
```

- For lines 10–40, add `--start-line 10 --end-line 40` to the first request only. The cursor carries the range into subsequent requests.
- Stop when `truncated` is false and there's no next cursor. To reconstruct the text, join the `content` values without adding line breaks.

## Continue a list or search

Plain-text CLI search and the [2.2.0 MCP server](#compact-mcp-responses) group matches by file. CLI JSON and the 2.1 MCP server return individual lines by default. Choose a view before requesting the first page.

| Search view | One item in `results` | What `maxResults`, `page.returned` and `page.totalItems` count |
| --- | --- | --- |
| `files` | First matching line with its location, excerpt and the file's `matchCount` | Matching files |
| `results` | One matching line with its location and excerpt | Matching lines |
| `warnings` | One warning with its path, code and message | Warnings |

The top-level `matchCount` counts matching lines across all pages. Repeated matches on one line count once. The `files` view also includes a top-level `fileCount`. When `scan.complete` is false, counts can be partial.

A search that matches 24 lines in one file and one line in another returns two `files` items, with `matchCount` values of 24 and 1. The top-level fields show `fileCount: 2` and `matchCount: 25`. The `results` view returns 25 items.

To read up to three files per page, request the file view explicitly.

```sh
aapb records search --query "login" --scope working --view files --max-results 3 --json
```

If you see a `page.nextCursor`, repeat the search with the returned value.

```sh
aapb records search --query "login" --scope working --view files --max-results 3 --cursor "<page.nextCursor>" --json
```

For individual lines, start a new search with `--view results` and omit the cursor. For lists such as the following status request, `page.returned` counts items on the current page and `page.totalItems` counts all available items. Pass `page.nextCursor` as `--cursor` to continue.

```sh
aapb records status --view records --page-size 5 --json
```

| Command | Available `--view` values |
| --- | --- |
| `records status` | `summary` (default), `records`, `warnings`, `repositories` |
| `records search` | `files` (plain text default), `results` (JSON default), `warnings` |
| `records validate` | `issues` (default), `summary`, `warnings`, `other-issues` (2.4.0) |

Keep the project, record source, view, query, scope and filters unchanged. For `worklog list`, repeat the repository, topic and month. If a file or workspace registration changes, start again.

## Check which records were searched

In [2.3.0](versions/2.3.0.md), `records status` and `aapb_status` include `legacyDecisionPath` when the inventory finds Markdown under `memory/decisions/`. A complete `working` search can still miss those files. To look for an older decision, start a new search without `--scope working` or the old cursor.

`records validate` and `aapb_validate` return `reviewPending: true` for a review marker on the first line of `CURRENT.md`. A malformed marker with the expected prefix produces `reviewMarkerInvalid: true` instead. Neither flag affects the validation outcome.

```sh
aapb records search --query "authentication" --path memory/decisions
```

With `records search --scope working` or `aapb_search` with `"scope":"working"`, look for two top-level fields in the response. For example, a project using the default worklog folder returns these fields alongside the search results.

```json
{"scope":"working","roots":["CURRENT.md","knowledge","worklogs"]}
```

Within the selected record source, the search covers the root `CURRENT.md`, the `knowledge` tree and **one** worklog directory. The worklog path comes from `manifest.recordPaths.worklogs` when configured. Otherwise AAPB uses `workflows/worklogs` if it exists and `worklogs` if it does not. A conflicting or unsafe configured path raises an error. The response lists the selected paths even if some are missing. A `path` filter must fall inside those roots.

Repeat the same scope on every page. Start a new search if you add or drop it. A complete scan here covers only this selection. Use unscoped `records validate` or `aapb_validate` separately to check links across the record source, including archived records.

## Validation scope and issue pages

In [AAPB 2.4.0](versions/2.4.0.md), `records validate --scope working` and `aapb_validate` with `"scope":"working"` use the same root selection and return the same top-level `scope` and `roots` fields as working search. Only those roots are scanned for records and managed files. AAPB still reads the manifest and installation list as needed for configuration and ownership checks. Omit `scope` for the full-source validation used by default.

Use `--view other-issues` or `"view":"other-issues"` to exclude only `managed-modified` from the `issues` page. `page.totalItems` counts the filtered list. `issueCount`, `issueCounts`, `warnings`, `complete` and `scan.complete` still describe all checks in the selected scope. The `ok` verdict, CLI exit status and MCP `isError` follow the same rules as in the default view. An empty filtered list can accompany a failing verdict. Start a new request without a cursor when changing scope or view.

A `managed-modified` issue can include `formatOnly: true` if changing only the UTF-8 BOM or LF/CRLF line endings reproduces the stored hash. The optional top-level `formatOnlyCount` counts all such issues in scope, including issues hidden by the current view, and is omitted when the count is zero. These flags leave the validation verdict unchanged.

If AAPB cannot read a managed file, it reports `invalid-marker` with the managed file's relative path in the message and continues checking the remaining files. `complete` and `scan.complete` are then false. File size and scan limits still apply. Markdown link checks skip same-line backtick code spans and ordinary fenced code blocks. These checks cover a limited set of Markdown syntax.

Conflicting hashes for the same managed path produce `invalid-marker` and leave the scan incomplete, including paths written with different slash directions. Markdown and JSON extensions are case-insensitive. Check reference links, multiline links and deeply nested lists separately.

### Compare oversized managed files

In 2.4.0, use `records validate --hash-large` or pass `{"hashLarge":true}` to `aapb_validate`. For regular files over 500,000 bytes listed in the selected scope's installation metadata, AAPB compares SHA-256 hashes. The extra read budget is 1,000,000 bytes per file and 4,000,000 bytes per request. Raw byte comparisons count encoding and line-ending changes as edits. The response omits file contents and digests.

- `scan.largeManaged` counts matches (`matched`), differences (`modified`) and oversized files identified but left unverified (`skipped`). `fileBytes` and `totalBytes` are the per-file and total limits. `reservedBytes` includes the space charged for reads that later failed.
- Differences produce `managed-modified`. Budget limits, invalid hashes and hard links can prevent comparison and leave an `invalid-marker` issue. Unlisted files are outside this comparison.
- A match says nothing about JSON syntax or links. Skipped text checks still produce warnings and leave `complete` and `ok` false. Start without a cursor when changing the option.

## Equivalent MCP requests

Call `aapb_search` with these arguments. To continue, repeat them and add `"cursor":"<page.nextCursor>"`.

```json
{"query":"login","scope":"working","view":"files","maxResults":3}
```

To read the current record, call `aapb_read` with the following arguments.

```json
{"path":"CURRENT.md","maxChars":700}
```

Then use the returned cursor.

```json
{"path":"CURRENT.md","cursor":"<nextCursor>","maxChars":2000}
```

MCP uses camelCase arguments (`maxChars`, `pageSize`, `maxResults`, `startLine`, `endLine`, `recordSource`). CLI options use hyphens. The same paging rules apply to detailed views of `aapb_status` and `aapb_validate`.

## Compact MCP responses

In [AAPB 2.2.0](versions/2.2.0.md), `aapb_search` defaults to `files`. Each item gives the first matching line’s `line`, `column` and `text`. If you previously relied on the 2.1 default, send `"view":"results"` to get one item per matching line. Start without a cursor after changing server versions.

In the `files` view, `moreLines` lists additional line numbers when several lines match. Together, `line` and `moreLines` show up to eight locations. For example, if lines 1–12 all match, the file entry contains `line: 1`, `moreLines: [2,3,4,9,10,11,12]` and `matchCount: 12`.

For a file with more than eight matching lines, `files` keeps the first four and last four locations. To see the middle matches, search the returned `path` again with `"view":"results"` and omit the cursor. Read the surrounding text with `aapb_read`, `startLine` and `endLine` to confirm whether a decision still applies.

In both MCP views, only a shortened excerpt includes `excerptTruncated: true` and `excerptStartColumn`. When those fields are absent, `text` is the full line starting at column 1.

When `scan.complete` is true, `aapb_status`, `aapb_search` and `aapb_validate` keep only `complete`, `unsupportedFiles`, `excludedDirectories` and any nonzero `filteredFiles` inside `scan`. Incomplete scans keep all diagnostics. Warning and issue views, pagination and `aapb_read` keep their existing fields.

For detailed statistics on a completed scan, use the equivalent CLI command with `--json` and the same project, record source, view and filters. For example, use `aapb records search --query "login" --scope working --view files --json` for a file search. An MCP client that requires the full 2.1 response can [pin the server to 2.1.0](mcp-permission-model.md#install-in-one-place) until updated.

Check `isError` before reading the result. The SDK may return only a text message for invalid input. An AAPB handler returns the same data in `structuredContent` and as JSON text in `content`. Model input and cost depend on which fields the client forwards.

## Exact text and changed sources

Reads preserve source text and line endings. A UTF-8 BOM is omitted from text output, while the source hash still identifies the original bytes. Positions and character budgets use JavaScript UTF-16 units. Some emoji occupy two units, and the reader avoids splitting the pair. Search returns the source path, line number, and text around each match.

Keep the source, operation, filters, query and view unchanged. In a workspace, `repo` filters matches and `recordSource` selects the records to read. Restart after a change to the source or workspace registration, even if the server accepts the old cursor. For example, a role change alone can leave a read cursor valid. Pass the cursor back unchanged. Each request checks the same filesystem boundaries, including requests with a cursor.

## Content and transport limits

| Limit | Value | Meaning |
| --- | --- | --- |
| Default content | 12,000 UTF-16 units | Adjustable with `maxChars` or `--max-chars` |
| Maximum content | 100,000 UTF-16 units | Counts text or the serialized list |
| List page | 20 default, 100 maximum | Complete items. Search uses `maxResults` |
| Complete MCP result | 256 KiB UTF-8 | Text and structured representations plus metadata. Excludes JSON-RPC envelope |
| One file | 500,000 bytes | Maximum file size for text inspection |
| Record traversal | 2,000 entries | Directories, links, files with supported extensions and other entries. Full scan reports include `scan.visitedEntries` |
| Other regular files | 10,000 files | Separate count in `scan.unsupportedFiles`. Full scan reports include `scan.limits.unsupportedFiles` |
| Record search and validation | 32,000,000 bytes per request | Total text inspection |
| `worklog list` | 8,000,000 bytes per request | Inspect up to 16,384 bytes per header, maximum directory depth 16 |
| Matching lines / validation issues | 10,000 each | Exceeding either limit makes that scan incomplete, even in file view |

A valid JSON file of 500,001 bytes can trigger an `unreadable-record` warning. In that case, validation can return `issueCount: 0` with `scan.complete: false` and `ok: false`. A successful `working` search or validation only covers its selected paths. Check the file size and inspect large reports separately. Increasing `--max-chars` won't raise the file size limit.

**Before sharing output**, remove private text and local paths. CLI and MCP warnings and errors can include an absolute path in the message even when `path` is relative.

Status, search and validation recognize `.md`, `.txt`, `.json`, `.jsonl`, `.yaml`, `.yml` and `.toml`. A folder with 2,001 PNG screenshots uses one directory entry and 2,001 of the separate file allowance. Their contents are skipped. Use worklog links or a file browser for screenshots, CSV files and archives. Exceeding either traversal limit produces a `traversal-limit` warning and `scan.complete: false`.

Reads and paged results also use the MCP result limit when sizing CLI output. The limit includes both representations of a result and its metadata. If a full list item cannot fit, AAPB returns an error. Increase `--max-chars` (`maxChars`) if the content limit is too small, or narrow the query. `--page-size` changes the number of items the response can return. For scan warnings, inspect the reported paths or narrow `--scope` or `--path` where supported.

Use the cursors defined by the AAPB tool to continue a `tools/call` result. MCP list pagination is a separate protocol feature. See [MCP setup](mcp-permission-model.md) and [the demonstration guide](demo.md) for verification boundaries.
