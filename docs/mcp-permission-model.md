# MCP setup and permissions

[All guides](README.md) · [Korean](../translations/ko/docs/mcp-permission-model.ko.md)

Connect AAPB to an MCP client to inspect, read, search and validate project records. The stdio server provides four read-only tools. You can also work with the records directly or through the [CLI](commands.md).

[Install](#install-in-one-place) · [Connect](#configure-the-host) · [Verify](#test-the-connection) · [Permissions](#read-boundary-and-output) · [Troubleshoot](#troubleshooting)

## Before connecting

Check the absolute path of your project in the terminal. Run these commands there and keep the `sha256` value and a distinctive passage from `CURRENT.md` for comparison.

```sh
aapb records status --json
aapb records read --json
```

If the project has no records, follow the [quick start](quick-start.md). Configure the app separately after installing the CLI and running bootstrap.

## Install in one place

Use a supported Node.js LTS release. The CLI requires Node.js 18 or later. The MCP dependencies tested for 2.2.0 include `@hono/node-server` 2.2.0, which requires Node.js 22.12.0 or later.

Create a tools folder outside the project at a path you can keep. Download `ai-agent-playbook-2.2.0.tgz` and `SHA256SUMS.txt` into that folder. Compare the archive's SHA-256 with the entry in the checksum file before installing. [AAPB 2.2.0 release](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0)

From the tools folder, run the following commands even if the global CLI is already installed. Skip `npm init -y` if the folder has a package.json.

```sh
node --version
npm init -y
npm install --ignore-scripts --save-exact ./ai-agent-playbook-2.2.0.tgz "@modelcontextprotocol/sdk@^1.29.0" "zod@^3.25.76"
node ./node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

The last command should print `2.2.0`. It identifies this local installation, while a global `aapb` can resolve to a different one.

To retain the 2.1 response format, run the install command in a separate tools folder with `ai-agent-playbook@2.1.0` in place of the archive path. The `@2` range can select a later release. See the [2.2.0 changes and recovery steps](versions/2.2.0.md).

Run both commands below to get the executable paths for your app.

```sh
node -p "process.execPath"
node -p "require.resolve('./node_modules/ai-agent-playbook/bin/aapb.mjs')"
```

## Configure the host

Add a stdio server in the app's MCP settings. Enter the arguments separately, with each path occupying one argument even if it contains spaces.

| Field | Value |
| --- | --- |
| Command | The absolute Node executable path from the first command |
| Argument 1 | The absolute `bin/aapb.mjs` path from the second command |
| Argument 2 | `mcp` |
| Argument 3 | `--project` |
| Argument 4 | The absolute path to the project folder |

Omit arguments 3 and 4 only if the app starts a fresh server in each project's directory. The server resolves its target on startup. Changing a tab or terminal directory leaves the current target in use. Reconnect when you switch projects.

Leave out `--json`. When moving from 1.x, remove `--with-ast` and any allowlist entry for `aapb_ast_search`. Save the configuration and restart the connection.

### Upgrading to 2.2.0

Keep the same startup arguments and reconnect. The default search now returns one item per matching file, with a match count and the first excerpt. If your client consumes individual lines, pass `"view":"results"` on every page. Restart searches without old cursors. Review [which scan statistics are returned](record-responses.md#compact-mcp-responses) before upgrading clients that use them.

### Check startup from a terminal

From the tools folder, replace `<project>` with the absolute project path. The first command should find the same records you checked earlier. The second waits silently for an MCP client. Stop it with Ctrl+C before connecting the app.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs records status --project "<project>" --json
node ./node_modules/ai-agent-playbook/bin/aapb.mjs mcp --project "<project>"
```

<a name="confirm-actual-loading-and-behavior"></a>

## Test the connection

1. Check the absolute `--project` path in the app's server settings. In a workspace, check which [record source](workspaces.md) you want. Both the CLI and MCP default to shared records.
2. Call `aapb_read` with `{"path":"CURRENT.md"}`. For a member's own records, use the same member on both sides, for example `--record-source repo:web` in the CLI and `"recordSource":"repo:web"` in the request.
3. Compare `sha256` and the passage in `content` with the CLI output. If they differ, check the server path, source and any recent edits before continuing.

The first line often comes from a template. Even identical file hashes can't tell two copies of a project apart.

| Tool | Result to check | Example arguments |
| --- | --- | --- |
| `aapb_status` | Record folder, layout, entrypoint and record count | `{}` |
| `aapb_read` | Text from the selected record | `{"path":"CURRENT.md"}` |
| `aapb_search` | Records containing a known phrase | `{"query":"login","scope":"working"}` |
| `aapb_validate` | Issues with JSON, links or managed files | `{}` |

Replace `login` with text you see in CURRENT.md. The tool schema rejects unknown arguments. For validation, read the issue count, warnings and `scan.complete` together. `runtimeVerified: false` indicates that the result covers record checks. Application behavior is outside that scope.

### Choose how to search

To get up to three matching files per page in 2.1 or 2.2.0, call `aapb_search` with these arguments.

```json
{"query":"login","scope":"working","view":"files","maxResults":3}
```

Each item in `results` gives the first matching line and the number of matching lines in that file (`matchCount`). The top-level `fileCount` and `matchCount` count matching files and lines across pages. Continue by adding `page.nextCursor` as `cursor` to the same request. Start a new search without the cursor when changing views. If the server schema lacks `files`, check the version installed in the tools folder.

In 2.2.0, `moreLines` lists additional locations in the same file. A file with more than eight matching lines shows the first four and last four locations. To inspect all matches, start a new line search using the returned path, for example `knowledge/decisions/authentication.md` from the [login example](../examples/continuity/README.md#try-the-records-locally).

```json
{"query":"login","scope":"working","path":"knowledge/decisions/authentication.md","view":"results"}
```

Continue with `page.nextCursor` as needed. Use `aapb_read` to check the surrounding text. If CURRENT.md already links to the decision, open the linked file directly.

## Workspace requests

In a [workspace](workspaces.md), `recordSource` selects the records to read and `repo` filters matches there. The examples assume a registered member named `web`.

| Task | Tool | Arguments |
| --- | --- | --- |
| List members | `aapb_status` | `{"view":"repositories","pageSize":10}` |
| Read the member's existing local record | `aapb_read` | `{"recordSource":"repo:web","path":"CURRENT.md"}` |
| Search shared knowledge for web decisions | `aapb_search` | `{"recordSource":"workspace","query":"login","path":"knowledge","repo":"web","kind":"knowledge"}` |
| Search one month of [worklogs](durable-records.md) | `aapb_search` | `{"query":"login","kind":"worklog","month":"2026-09"}` |
| Validate shared records | `aapb_validate` | `{"recordSource":"workspace"}` |

Choose `current`, `knowledge`, `worklog` or `other` for `kind`. The optional `"scope":"working"` limits search to the root CURRENT.md, the knowledge folder and one worklog folder. With this option, `path` must fall within the returned `roots`. For a wider search, omit `scope`. Check the input schema on older servers.

Validation defaults to the full selected record source. The server's read permissions apply across that source. For conflicting records, verify the decision against its sources.

## Validate active records

With [AAPB 2.4.0](versions/2.4.0.md), call `aapb_validate` with these arguments to check the working scope and page through issues other than `managed-modified`.

```json
{"scope":"working","view":"other-issues"}
```

The response's `scope` and `roots` identify the same selection as working search. `issues` and `page.totalItems` reflect the filtered list. Validation totals, warnings, completeness and `isError` still reflect the checks across the selected scope. Continue with the same arguments and pass `page.nextCursor` as `cursor`. Omit the cursor when changing scope or view. These options affect the request and leave the server's read permissions unchanged. See [validation response fields](record-responses.md#validation-scope-and-issue-pages).

To check large managed files for changes, pass `{"hashLarge":true}` to `aapb_validate`. This allows up to 1,000,000 extra bytes per file and 4,000,000 per request for hash comparison only. Search and text read limits stay the same. See `scan.largeManaged` for the counts. Omit the cursor when changing this option.

## Read boundary and output

- A path is relative to the selected record folder. Read `.ai-agent-playbook/CURRENT.md` with `{"path":"CURRENT.md"}` or `{}`. For other files, copy the path from status or search.
- The startup project and registered workspace sources define the available records. AAPB rejects absolute and parent-relative paths, symbolic links and junctions. An unsafe or unreadable entry can produce an error or a warning when skipped.
- Review [warnings and errors](record-responses.md) before sharing results. They can include absolute paths on the server.
- Search filters and exclusions can hide files that a client can still read by path. Keep sensitive material outside the record sources you expose to the client.
- `"view":"files"` groups text matches by file. Open attachments such as images, CSVs and archives with an authorized app using links from your records.
- The default content limit is 12,000 UTF-16 units. Use the returned cursor to continue with the same source and filters. The full MCP result has a separate 256 KiB UTF-8 limit for text, structured data and metadata, excluding the JSON-RPC envelope. See [response fields and limits](record-responses.md).
- Use an authorized editor or the [CLI](commands.md) to change records or membership. The MCP tools are read-only. The app can have separate filesystem permissions.

<a name="writing-and-troubleshooting"></a>

## Troubleshooting

| Symptom | Check or action |
| --- | --- |
| Missing SDK or Zod | Confirm argument 1 points to the installation in the tools folder and check the Node version the app uses. |
| Missing or unrelated records | Use the same executable to check the project directory, registered membership and record source. |
| Unknown argument or stale tool list | Reconnect and inspect the tool schema in a new session. |
| More pages | Continue with the same view and filters. Start again if the files changed. |
| `scan.complete` is false | Check `warnings` or request `"view":"warnings"` without a cursor. If the scan hit a traversal limit, use `scope` in search or validation, or use `path` in search. Continuation only pages through the results already found. |
