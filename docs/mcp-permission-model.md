# MCP setup and permissions

MCP lets an agent app call AAPB's record tools. It is optional: the CLI and direct file editing work without it. Package installation does not register or enable a server.

## Before connecting

First run `aapb records status --json` and `aapb records read` in the intended project. Check the record location and compare the text with CURRENT.md. If your app already reads those files directly, you can stop here. Add MCP when you want the same scoped search, validation and continuation controls inside the app.

## Install in one place

Use a supported Node.js LTS release for MCP. The core CLI runs on Node.js 18, but the SDK dependency tree tested for 2.0 includes `@hono/node-server` 2.2.0, which requires Node.js 22.12.0 or later. Check the Node executable used by your host as well as your terminal.

In a dedicated tools folder with its own `package.json`, install AAPB, the SDK and Zod together. In an empty folder, create the manifest with `npm init -y` first. For a GitHub download, substitute the [local archive path](demo.md) for `ai-agent-playbook@2`.

```sh
npm install ai-agent-playbook@2 "@modelcontextprotocol/sdk@^1.29.0" "zod@^3.25.76"
node ./node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

On POSIX systems, `./node_modules/.bin/aapb` runs this installation. PowerShell can use `.\node_modules\.bin\aapb.cmd`. The following commands use the same entrypoint directly. Replace `<project>` with an absolute project directory.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs records status --project "<project>" --json
```

For an optional manual check, start the server. It waits for a client on standard input and output. A quiet terminal is normal. Stop it with Ctrl+C before configuring the app.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs mcp --project "<project>"
```

## Configure the host

Set the host's stdio command to `node` and supply these separate arguments, replacing placeholders with absolute paths.

1. `<tools>/node_modules/ai-agent-playbook/bin/aapb.mjs`
2. `mcp`
3. `--project`
4. `<project>`

Without an explicit project path the server binds to its starting directory. Changing the host's active editor or terminal later does not retarget an existing process. Use a separate connection for an independent project. Do not register two connections for the same record source. Remove old flags and check any tool allowlist before restarting the host.

Keep each argument separate, even for paths with spaces. Do not add `--json`. If the app cannot find `node`, use the executable path reported by `node -p "process.execPath"`.

## Confirm actual loading and behavior

After reloading the host's MCP connection, inspect the tool list. The default connection advertises exactly these four AAPB tools:

| Tool | Purpose | First request arguments |
| --- | --- | --- |
| `aapb_status` | Layout, entrypoint, and record totals | `{}` |
| `aapb_read` | Read one record | `{"path":"CURRENT.md"}` |
| `aapb_search` | Literal text search within records | `{"query":"CSV","scope":"working"}` |
| `aapb_validate` | JSON, links, and managed integrity | `{}` |

Replace `CSV` with a phrase from your own CURRENT.md. Send only fields supported by each tool. Unknown arguments are rejected. Compare the text returned by `aapb_read` with the earlier CLI output. A visible tool name alone cannot confirm access. `runtimeVerified: false` is expected because record validation does not run your application.

## Workspace requests

The examples below assume a registered member named `web`. Its own CURRENT.md is only available if that member already has local records.

| Tool | Example arguments | Meaning |
| --- | --- | --- |
| `aapb_status` | `{"view":"repositories","pageSize":10}` | Page registered members |
| `aapb_read` | `{"recordSource":"repo:web","path":"CURRENT.md"}` | Read the existing local records of member web |
| `aapb_search` | `{"recordSource":"workspace","query":"CSV","path":"knowledge","repo":"web","kind":"knowledge"}` | Filter common record text by path, repository metadata, and kind |
| `aapb_search` | `{"query":"CSV","kind":"worklog","month":"2026-09"}` | Search the selected month's worklogs |
| `aapb_search` | `{"query":"D-8","scope":"working"}` | Search the current entrypoint, knowledge and one worklog directory |
| `aapb_validate` | `{"recordSource":"workspace"}` | Validate the common record source |

Search kinds are `current`, `knowledge`, `worklog`, and `other`. `repo` filters a registered member's records; `recordSource` selects the record source. Repeat the same source and filters with continuation. Neither argument authorizes writes or membership changes. See [Workspaces](workspaces.md) and [Durable records](durable-records.md).

Check the connected server's `aapb_search` input schema for `scope` before relying on it. Older servers lack this option. Omission keeps the existing search behavior. With `"scope":"working"`, `path` may narrow the search within the returned `roots`. Paths outside them are rejected. This filter leaves read permissions and `aapb_validate` coverage unchanged. It cannot protect private files or determine which decision is current.

## Read boundary and output

Requests stay within the startup project or a registered workspace source. Use playbook-relative paths. Unsupported absolute paths, links, junctions and unsuitable text are rejected or reported as skipped. Check warnings before relying on the results.

For `.ai-agent-playbook/CURRENT.md`, pass `{"path":"CURRENT.md"}` or `{}` to read the default entrypoint. Do not include `.ai-agent-playbook/` in the tool argument. Use the relative paths returned by status or search for other records.

Content defaults to 12,000 characters and can be adjusted. Long text and lists return continuation cursors. The complete MCP result has a separate 256 KiB UTF-8 ceiling, including text and structured representations and metadata but excluding the JSON-RPC transport envelope. See [Response limits](record-responses.md) for practical sizing and examples.

## Writing and troubleshooting

All four tools are read-only. To change a record, use an authorized editor or the [CLI](commands.md). Changing the connection does not grant or remove your host's other filesystem permissions.

| Symptom | Check |
| --- | --- |
| SDK or Zod missing | Confirm the executable points to the tools directory with both packages. A global CLI may use a different path. |
| Wrong or missing records | Verify the project path, workspace membership and record source with the same CLI installation. |
| Unknown field or tool | Refresh the server catalog and compare request arguments with its schema. |
| Truncated results | Continue with the same source and filters. Restart the request if the files have changed. |
