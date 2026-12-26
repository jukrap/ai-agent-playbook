<a name="write-a-worklog-or-a-decision"></a>

# Write a worklog or decision

[All guides](README.md) · [Korean](../translations/ko/docs/durable-records.ko.md)

Save test results and other evidence first, then update the handoff in `CURRENT.md`. Write a separate decision when its rationale or constraints will matter for future changes.

| Record | Include |
| --- | --- |
| `CURRENT.md` | Current goal, constraints, verified state and next action, with links to evidence |
| Worklog | Request, tested revision and local changes, checks and results, and work still outstanding |
| Knowledge document | The rule or decision, its scope, status and evidence |

For a small change, an update to `CURRENT.md` may be enough. Keep source materials in their [existing locations](structured-playbook-layout.md). Back up private files separately, including Git-ignored files.

## Save the evidence

From a project with records, create a worklog draft. Both `minimal` and `standard` layouts are supported. The date below is for practice. Omit `--date` to file the log under the current UTC date.

```sh
aapb worklog new --title "Session expiry check" --topic session-expiry --date 2026-09-01 --lang en --json
```

Open the returned `path` relative to the records folder. Replace the draft prompts with these details.

1. Record the request or acceptance criteria and the revision tested, including uncommitted changes that affect the result.
2. List each check you ran and its actual result. Include the inputs or environment needed to reproduce it. Link to supporting logs or artifacts where useful.
3. Identify failed, skipped or untested checks. Record the next action and any unresolved decision.

| Option or field | Behavior |
| --- | --- |
| `--dry-run` | Previews the draft. Use the path from the creation response with `"writes": true`, because a preview does not reserve its filename. |
| `--date` | Sets the filing date and `YYYY-MM/` subfolder. `createdAt` records when the draft was created. |
| `--lang` | Selects the template language. The default comes from the manifest, with English as the fallback. |

AAPB uses `recordPaths.worklogs` in `manifest.json` first, then an existing `workflows/worklogs/`, then `worklogs/`. An unsafe configured path stops creation. AAPB generates a unique filename for each worklog so parallel writers can save their evidence separately.

### When several people or agents work in parallel

A new Git worktree may lack ignored or other local records. Check which `CURRENT.md` each reader can open and, when using MCP, [verify the server's record location](mcp-permission-model.md#confirm-actual-loading-and-behavior). Share the relevant decisions and acceptance criteria. Summarize any evidence available only in a worktree before removing it.

Reuse earlier test results only while the relevant code and test environment match. Verify the combined changes after merging and have one person or agent update `CURRENT.md` with the combined result.

## Save a rule you expect to reuse

Follow the relevant links in `CURRENT.md`. If the links are missing or stale, search `knowledge/` before creating a document.

```sh
aapb records search --query "session-expiry" --path knowledge
```

Check each decision's status, replacement links and dated evidence against the implementation. An old decision under `knowledge/decisions/` can point to the current rule elsewhere in `knowledge/`.

If no document covers the rule, create a draft.

```sh
aapb knowledge new --title "Session expiry rules" --topic session-expiry --lang en --json
```

The command writes directly under `knowledge/` and derives the filename from `--topic` or, if omitted, the title. Preview and creation stop if the file already exists. Edit the existing document in that case.

Record the scope, source, date verified and any behavior that still disagrees with the rule. Link to the supporting worklog. When adopting a replacement, update the status on both documents and link them to each other. Preserve the leading `aapb-record` comment so topic and repository filters keep working. Older records can remain as written.

## Update the handoff last

Reread `CURRENT.md` before saving and preserve other edits. Have one writer summarize the verified result, link the supporting evidence or decision and give the next person a concrete action. If sources disagree, record the observation and leave the decision open. Leave the records unchanged when answering a question unless asked to document the answer.

## Find the evidence later

```sh
aapb worklog list --topic session-expiry --month 2026-09 --page-size 5 --json
aapb records search --query "session-expiry" --kind worklog --month 2026-09
```

`worklog list` matches topic information in worklog headers. Use text search for older logs without a topic. `records search` also accepts `current`, `knowledge` and `other` for `--kind`.

The default plain-text view (`--view files`) shows the first matching line and a count when several lines match. The `aapb-record` comment itself can match a query such as `session-expiry`. To see individual lines, narrow the path and start a new search with `--view results`.

```sh
aapb records search --query "session-expiry" --path knowledge/session-expiry.md --view results
```

CLI JSON and the 2.1 MCP server default to `results`. The [2.2.0 MCP server](record-responses.md#compact-mcp-responses) defaults to `files`.

| To find | Use |
| --- | --- |
| Current work | `--scope working` for `CURRENT.md`, `knowledge/` and the active worklog folder |
| A plan, source or report | `--path plans`, `--path references` or `--path artifacts/reports`. Use the actual path for custom folders. |
| Records related to a registered repository | `--repo web` to tag a new record or filter the selected source |
| A registered repository's own records | `--record-source repo:web` to select its [record location](workspaces.md) |
| More results | [Continue from the returned cursor](record-responses.md) with the same source, query and filters |

The month filter uses the date at the start of the filename, then the nearest `YYYY-MM` parent folder, then `createdAt`. A file named `2026-08-31-review.md` counts as August even if it was written in September. Keep filename and folder dates consistent. The scan can skip other months before reading files.

`worklog list` can inspect several worklog folders. [Working-scope search](record-responses.md) uses the active worklog folder. If results are missing, check filters, `scan.complete`, warnings and remaining pages. To search more broadly, start a new search without `--scope working` or `--path`.
