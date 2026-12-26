# MCP setup and permissions

[All guides](README.md) · [Korean](../translations/ko/docs/mcp-permission-model.ko.md)

**Want your agent to find a decision in your records?** An MCP connection gives the app four read-only tools. For example, ask it to read CURRENT.md and find the last check on CSV exports. If opening the files or using the [CLI](commands.md) is enough, skip this setup.

[Install](#install-in-one-place) · [Connect your app](#configure-the-host) · [Test the connection](#confirm-actual-loading-and-behavior) · [Troubleshooting](#writing-and-troubleshooting)

## Before connecting

In your **project folder**, check which records the app should see. Note the first line of CURRENT.md for comparison after setup.

```sh
aapb records status --json
aapb records read
```

If the project has no records yet, follow the [quick start](quick-start.md). Installing the CLI or running bootstrap does not register an MCP server in your app.

## Install in one place

Use a supported Node.js LTS release. The CLI runs on Node.js 18, but the MCP dependency tree tested for 2.2.0 includes `@hono/node-server` 2.2.0, which requires Node.js 22.12.0 or later.

Choose an **empty tools folder outside the project**. Its location must stay stable because your app will start the server from there. Run these commands in that folder, even if you already have a global CLI. Download `ai-agent-playbook-2.2.0.tgz` and `SHA256SUMS.txt` from the [2.2.0 release](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0) into this folder and verify the archive’s SHA-256 before installing.

```sh
node --version
npm init -y
npm install --ignore-scripts --save-exact ./ai-agent-playbook-2.2.0.tgz "@modelcontextprotocol/sdk@^1.29.0" "zod@^3.25.76"
node ./node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

Check that the last command prints `2.2.0`. The global `aapb` command can point to another installation. If the tools folder already has a package.json, skip `npm init -y`.

**Need the 2.1 response contract?** In a separate folder, replace `./ai-agent-playbook-2.2.0.tgz` with `ai-agent-playbook@2.1.0` in the install command. Using `@2` can select a later release. See the [2.2.0 changes and recovery steps](versions/2.2.0.md).

Still in the tools folder, print the two absolute paths you will need.

```sh
node -p "process.execPath"
node -p "require.resolve('./node_modules/ai-agent-playbook/bin/aapb.mjs')"
```

## Configure the host

Add one **stdio** server in your app's MCP settings. Enter each argument separately, even if a path contains spaces.

| Field | Value |
| --- | --- |
| Command | First path above, the Node executable |
| Argument 1 | Second path above, ending in `bin/aapb.mjs` |
| Argument 2 | `mcp` |
| Argument 3 | `--project` |
| Argument 4 | Absolute path to your **project folder** |

**Using one registration across projects?** If the app starts a fresh server in each project's folder, omit arguments 3 and 4. The server keeps its startup directory for its lifetime. Switching tabs or changing the terminal directory does not change the target. Start a new connection for a different project and avoid duplicate registrations for the same records.

Leave out `--json`. When upgrading from 1.x, remove `--with-ast` and the `aapb_ast_search` permission. Restart the connection after saving.

**Upgrading the server to 2.2.0?** Keep the same arguments and reconnect. A search that used to return 12 lines from one file now returns one excerpt and the count 12. If your client collects individual lines, send `"view":"results"` on every page. Check [which scan statistics remain](record-responses.md#compact-mcp-responses) before upgrading.

<details>
<summary>Check startup manually</summary>

From the tools folder, replace `<project>` with your absolute project path. The first command should find the same records as the earlier check. The second waits silently for an MCP client. Stop it with Ctrl+C before connecting your app.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs records status --project "<project>" --json
node ./node_modules/ai-agent-playbook/bin/aapb.mjs mcp --project "<project>"
```

</details>

## Confirm actual loading and behavior

Ask your app to call `aapb_read` and quote the first line. **Compare it with the project you checked earlier.** If they differ, check the startup path and workspace before trusting search results.

| Tool | What to check | Example input |
| --- | --- | --- |
| `aapb_status` | Layout, entrypoint and record count | `{}` |
| `aapb_read` | Contents of the current handoff | `{"path":"CURRENT.md"}` |
| `aapb_search` | A phrase in your records | `{"query":"CSV","scope":"working"}` |
| `aapb_validate` | JSON, links and managed files | `{}` |

Replace `CSV` with text you know appears in CURRENT.md. Unknown fields are rejected. Validation reports `runtimeVerified: false` because it does not run your application. Check the issue count, warnings and scan completeness together.

### Choose how to search

`aapb_search` defaults to one item per matching file in 2.2.0 and one per matching line in 2.1. To request up to three files per page on either version, use these arguments.

```json
{"query":"CSV","scope":"working","view":"files","maxResults":3}
```

Each item in `results` shows the first matching line and the file's `matchCount`. Across pages, `fileCount` counts matching files and `matchCount` counts matching lines. If `page.nextCursor` has a value, pass it as `cursor` on the same request for up to three more files. Start without a cursor when changing views. If `files` is missing from the server's schema, check the version in the tools folder.

In 2.2.0, `moreLines` points to other matches in the same file. If the file’s count exceeds eight, some line numbers are missing. To see individual lines, start a new search on the returned path. For example, if the file is `knowledge/export.md`, call `aapb_search` again.

```json
{"query":"CSV","scope":"working","path":"knowledge/export.md","view":"results"}
```

Follow `page.nextCursor` as needed, then use `aapb_read` to verify the decision in context. If CURRENT.md already links to the decision, read it directly.

## Workspace requests

In a [workspace](workspaces.md), `recordSource` selects the records to read. `repo` filters matches within those records. These examples assume a registered member named `web`.

| Task | Tool | Arguments |
| --- | --- | --- |
| List members | `aapb_status` | `{"view":"repositories","pageSize":10}` |
| Read an existing local file | `aapb_read` | `{"recordSource":"repo:web","path":"CURRENT.md"}` |
| Find web decisions in shared knowledge | `aapb_search` | `{"recordSource":"workspace","query":"CSV","path":"knowledge","repo":"web","kind":"knowledge"}` |
| Search one month of [worklogs](durable-records.md) | `aapb_search` | `{"query":"CSV","kind":"worklog","month":"2026-09"}` |
| Validate shared records | `aapb_validate` | `{"recordSource":"workspace"}` |

Choose `current`, `knowledge`, `worklog` or `other` for `kind`. The optional `"scope":"working"` limits search to CURRENT.md, knowledge and one worklog directory. Omit it for broader results. Within this scope, `path` must fall inside the returned `roots`. Older servers may lack `scope`, so check the tool's input schema.

This filter cannot hide private files, narrow validation or decide which of two conflicting records is correct.

## Read boundary and output

- Supply paths relative to the selected record folder. For `.ai-agent-playbook/CURRENT.md`, pass `{"path":"CURRENT.md"}` or simply `{}`. Copy other paths from status or search.
- Reads stay inside the startup project or registered workspace source. Absolute paths, links, junctions and unsuitable text can produce an error or a warning about skipped files.
- `"view":"files"` groups text matches. It cannot list attachments or read images, CSV files or archives. Follow links in the worklog to inspect those files with an authorized app.
- Content defaults to 12,000 UTF-16 units. Long results include a cursor for the next page. Repeat the same source and filters. The complete MCP result has a separate 256 KiB UTF-8 limit including text, structured content and metadata, excluding the JSON-RPC envelope. See [response limits](record-responses.md).

## Writing and troubleshooting

Edit records with an authorized editor or [CLI](commands.md). The four tools cannot change files or membership. Your app may have separate filesystem permissions.

| Symptom | Next step |
| --- | --- |
| Missing SDK or Zod | Check that argument 1 points to the tools folder, then check the Node version the app uses. |
| Missing or unrelated records | Check the project directory, membership and record source with the same executable. |
| Unknown argument or stale tool list | Restart the connection and check the schema in a new session. |
| More pages | Continue with the same view and filters. Restart the query if files changed. |
| `scan.complete` is false | Check `warnings` or request `"view":"warnings"` without a cursor. If a traversal limit was exceeded, narrow the search with `path` or `scope`. Pagination alone cannot recover skipped records. |
