<a name="command-guide"></a>

# Command reference

[All guides](README.md) · [Korean](../translations/ko/docs/commands.ko.md)

From a project with AAPB records, run these read-only commands to find the record location, open CURRENT.md and search for a task. Replace `login` with a term from your records.

```sh
aapb records status
aapb records read
aapb records search --scope working --query "login"
```

[Read and search](#read-and-search-records) · [Write records](#create-durable-records) · [Validate](#inspect-status-and-validate-records) · [Set up a project](#create-project-records-with-bootstrap) · [Migrate](#migrate-and-recover)

To create records in a project, install the CLI once and run [bootstrap](#create-project-records-with-bootstrap) from that project's directory. For a walkthrough, see the [quick start](quick-start.md).

```sh
npm install -g ai-agent-playbook
aapb --version
```

`aapb` and `ai-agent-playbook` run the same CLI. The core commands below work in 2.1 and 2.2.0. For differences in GUIDE.md and file summaries in 2.0.x, check the [version history](versions/README.md). For 1.x upgrades, see [installation and recovery](lifecycle.md). From a source checkout, use `node bin/aapb.mjs` in place of `aapb` and specify the project path.

## Read and search records

Read CURRENT.md first and follow its links. If you need to search, choose the scope by the type of record. Queries match literal text without regard to case.

| To find | Command |
| --- | --- |
| A decision | `aapb records search --query "login" --path knowledge` |
| A check or change | `aapb records search --query "login" --scope working --kind worklog` |
| An active record at an unknown path | `aapb records search --query "login" --scope working` |
| Older records, plans or reports | `aapb records search --query "login" --path archive` |

The decision search covers all of `knowledge/`, including files directly in the folder. Check the source for adoption, later replacements and any unresolved conflict. Replace `archive` with the actual path. Omit scope and path to search all eligible text records. Open attachments such as images and CSV files from worklog links or a file browser.

Plain-text output groups matches by file and shows the first matching line. If several lines match, it also shows the count. CLI JSON defaults to one item per matching line. Set the view explicitly when you need the other format.

```sh
aapb records search --query "login" --scope working --view results
aapb records search --query "login" --scope working --view files --json
```

Read the source using the path returned by search. Paths start at the record folder. For example, use `CURRENT.md` for `.ai-agent-playbook/CURRENT.md`. To try the searches against real files, use the sample records in the [login example](../examples/continuity/README.md#try-the-records-locally).

```sh
aapb records read --path CURRENT.md --start-line 1 --end-line 10
```

In a workspace, specify `--record-source workspace` for shared records (the default) or `--record-source repo:web` for the registered web member's existing records. Apply the same choice to status, read, search and validation. `--repo web` only filters results within a source.

<details>
<summary>Examples for line ranges, search filters and the next page</summary>

| Command | Meaning |
| --- | --- |
| `aapb records read` | Print the current playbook's CURRENT.md with the default content limit |
| `aapb records read --path knowledge/decisions/authentication.md --json` | Read an existing record and include source and continuation fields |
| `aapb records read --path CURRENT.md --start-line 10 --end-line 30 --json` | Read the inclusive range from line 10 through 30 |
| `aapb records read --path CURRENT.md --max-chars 2000 --json` | Read at most the requested content amount |
| `aapb records read --path CURRENT.md --cursor "<cursor>" --json` | Continue with the returned `nextCursor`. Omit line options |
| `aapb records search --query "API decision" --json` | Literal, case-insensitive search within record text |
| `aapb records search --query "D-8" --scope working --json` | Find a decision in the current entrypoint, knowledge and worklogs |
| `aapb records search --query "API decision" --max-results 5 --max-chars 3000 --json` | Return up to five complete matches within the content budget |
| `aapb records search --query "API decision" --cursor "<cursor>" --json` | Continue with `page.nextCursor`, repeating the same query |
| `aapb records search --query "API decision" --view warnings --json` | Inspect search warnings for that query |

| Option | Default / limit | Use |
| --- | --- | --- |
| `--path` | Read defaults to CURRENT.md, search is unfiltered | Read one existing playbook-relative file, or narrow search by file/directory prefix |
| `--repo` | Optional search filter | Match a registered member by file tag, `repos/<id>/` path or selected member source. |
| `--month` | Optional search filter | `YYYY-MM`. Add `--kind worklog` to restrict results to worklogs. |
| `--kind` | Optional search filter | `current`, `knowledge`, `worklog`, or `other` |
| `--scope working` | Optional for search and validation | Limit the scan to the root `CURRENT.md`, `knowledge/` and one worklog directory |
| `--record-source` | `workspace` | Common records or `repo:<id>` for existing member-local records |
| `--query` | Required for search | Literal text, up to 1,000 UTF-16 units. Repeated matches on one line count once. |
| `--start-line`, `--end-line` | Optional, 1–1,000,000 | Inclusive line range for the first read |
| `--max-chars` | 12,000 default, 100,000 maximum | Content size in UTF-16 units |
| `--page-size` | 20 default, 100 maximum | Status, validation and worklog lists |
| `--max-results` | 20 default, 100 maximum | Files, matching lines or warnings per search page, depending on the view |
| `--cursor` | Returned value | Continue without editing the cursor |
| `--view` | Operation-specific | Choose summary, detailed items, or warnings |

With working search scope, `--path` accepts paths only within the [selected roots](record-responses.md). When continuing a result, reuse the source, query, scope, view and filters with the returned cursor. Restart if the files, scope or view change. If results seem incomplete, check `scan.complete`, warnings and the next page before widening the search. See [response fields and limits](record-responses.md), including the separate 256 KiB MCP result limit.

</details>

## Create durable records

Use a worklog for a check, change or handoff. Each run creates a new draft. Open the returned path and record the command, observed result and next step.

```sh
aapb worklog new --title "Verify login redirect" --topic login --lang en
aapb worklog list --topic login
```

Use a knowledge document for a decision you expect to reuse. If the topic already has a file, edit it directly. AAPB refuses to overwrite it.

```sh
aapb knowledge new --title "Login redirect rules" --topic login --lang en
```

Both `new` commands write immediately. Add `--dry-run --json` to preview the draft content and path. The knowledge example creates `knowledge/login.md`. You can also write a decision directly under `knowledge/decisions/` with your editor. Once you have filled it in, link the evidence from CURRENT.md. See [worklogs and knowledge](durable-records.md) for examples.

<details>
<summary>Dates, topics and repository tags</summary>

- `--title` is required. `--topic` labels a worklog and sets the knowledge filename. For knowledge, omitting the topic uses the title. `--lang en` or `--lang ko` overrides the saved language.
- Use `--date YYYY-MM-DD` on a new worklog. List it with `--month YYYY-MM`. Listing and search check the date at the start of a filename, then its enclosing month folder, then `createdAt`. Other months can be skipped before reading. Scan and result limits still apply.
- `--repo <id>` tags a member or filters the list. `--record-source` selects the shared or existing member records. Continue lists with `--page-size`, `--max-chars` and `--cursor`.

</details>

## Inspect status and validate records

```sh
aapb records status --json
aapb records validate
aapb records validate --view warnings --json
```

`records status` identifies the record folder, entrypoint and inventory. `records validate` checks links, JSON and managed files. Check `scan.complete` alongside the issue count. Even a zero-issue scan can be incomplete if AAPB skipped an oversized file. Compare any `managed-modified` file with the expected content before replacing it. `runtimeVerified: false` indicates a record check, with application behavior and historical claims outside its scope.

In [AAPB 2.4.0](versions/2.4.0.md), add `--scope working` to validate `CURRENT.md`, `knowledge/` and the selected worklog folder, including managed files within those roots. Omit it to check the full record source. Use `--view other-issues` to page through issues excluding `managed-modified`. Totals, warnings, completeness and exit status still describe the selected scope. Start without a cursor when changing scope or view. See [validation response fields](record-responses.md#validation-scope-and-issue-pages).

If a managed file exceeds the text limit, try `aapb records validate --hash-large --json`. Check `scan.largeManaged` for counts of matches, changes and skipped comparisons. A match still leaves text validation incomplete.

<details>
<summary>List records, members, issues and warnings</summary>

| Command | Meaning |
| --- | --- |
| `aapb records status --json` | Show layout, entrypoint, record count, and scan summary for the current directory |
| `aapb records status --view records --page-size 10 --json` | List up to 10 complete record entries |
| `aapb records status --view repositories --page-size 10 --json` | Page registered workspace members |
| `aapb records status --view warnings --page-size 10 --json` | Page through inspection warnings |
| `aapb records status --view records --cursor "<cursor>" --json` | Continue the same record listing using `page.nextCursor` |
| `aapb records validate --json` | Check record JSON, links, and managed integrity and return the first issue page |
| `aapb records validate --view summary --json` | Return validation totals without a detailed issue page |
| `aapb records validate --view issues --page-size 5 --json` | Show up to five complete issues |
| `aapb records validate --scope working --view other-issues --json` | Inspect active-record issues and leave `managed-modified` out of the issue list |
| `aapb records validate --hash-large --json` | Check `scan.largeManaged` for oversized managed file comparisons |
| `aapb records validate --view warnings --json` | Inspect skipped/unreadable scope and other warnings |
| `aapb records validate --view issues --cursor "<cursor>" --json` | Continue issues while preserving overall failure and totals |

</details>

## Create project records with bootstrap

Run the setup guide in the project root. Check [migration](migration.md) first if the project already has records.

```sh
aapb bootstrap --interactive --lang en
```

| Setup mode | Result |
| --- | --- |
| **Quick setup** | Create CURRENT.md, GUIDE.md and two setup files. Use local exclusion inside Git or no exclusion outside Git. Preserve AGENTS.md. |
| **Customize one project** | Choose the Git rule and whether to link AGENTS.md. |
| **Shared workspace** | Select existing folders that will share records in a parent directory. See [workspaces](workspaces.md). |

Review the target and planned changes at the confirmation screen. Use **Change a setting** to go back or add `--dry-run` to preview without writing.

### Setup options

To add the record links to AGENTS.md in a single Git project, use **Add instructions to AGENTS.md** in the guide or preview this command.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang en --dry-run
```

A new setup creates four files in the record folder. `--agents link` can also update a tracked AGENTS.md, even with local exclusion. Keep the recovery journal if setup returns one.

```text
AGENTS.md
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

To apply the previewed settings, run the command without `--dry-run`. It writes without another prompt.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang en
aapb records read
```

CURRENT.md is the entrypoint. GUIDE.md describes where to save evidence. Create additional folders as needed. See the [record layout](structured-playbook-layout.md). Skill installation and MCP startup are separate from bootstrap.

If `recordPaths.worklogs` in manifest.json names `GUIDE.md` or a path under it, setup stops before writing. Back up your records and resolve the directory conflict before retrying. This check also covers a worklog directory you have yet to create.

| To change | Use |
| --- | --- |
| Number of projects | `--kind single` or `--kind workspace`. Repeat `--repo-path apps/web` with each workspace-relative directory. |
| Record layout | `--records minimal` is the new-project default and includes GUIDE.md. A saved `standard` setting or explicit `--records standard` also adds missing `worklogs/README.md` and `knowledge/README.md`. The wizard skips this choice. |
| Agent instructions | `--agents preserve` leaves AGENTS.md alone. `--agents link` adds links to CURRENT.md and GUIDE.md when no records guidance exists. Existing 2.0 links stay unchanged. |
| Language | `--lang en` or `--lang ko` for the guide and new documents. Existing notes keep their language. |
| Git rules | Choose a [Git exclusion](#git-exclusion) mode. |

The aliases `--preserve-agents` and `--local-only` mean `--agents preserve` and `--exclude local`. Do not combine an alias with a conflicting choice.

<a name="which-git-rule-should-i-use"></a>

#### Git exclusion

| Option | Effect |
| --- | --- |
| `--exclude local` | Use Git's `info/exclude` in the containing worktree. Linked worktrees may share the file. |
| `--exclude shared` | Put the rule in `.gitignore`. Committing it shares the rule with the team. |
| `--exclude none` | Add no rule. This may remove an unchanged rule AAPB previously added for this target. |
| `--exclude global` | Edit the user exclude file. Every repository using that file can be affected. |

Use `none` outside Git. The menu disables local exclusion there. An explicit `local` still lets you create records but skips the rule with a warning. AAPB does not initialize Git. Inside Git, the rule can cover a nested project even if it has no `.git` of its own.

Setup reruns preserve notes, custom GUIDE.md files, membership and user rules. AAPB can move its own unchanged rules. Git continues tracking files already in its index. Repair damaged or misdirected AGENTS.md markers manually after checking the warning.

### Keyboard controls

| Key | Action |
| --- | --- |
| Arrow keys or a number, then Enter | Choose a single item explicitly |
| Space, then Enter | Toggle the focused repository checkbox. Enter confirms only the checked items |
| `/` | Search labels. Enter keeps the filter, while Esc clears and leaves search input. Checked items survive filtering |
| `a` | Toggle all available items on the displayed page only |
| `r` | Rescan repository candidates after preparing more folders, outside search input |
| Esc or `b` | Return to the previous step when available, outside search input |
| `q` or Ctrl+C | Cancel. Use Ctrl+C while typing a search. Closed input cancels without writes |

If your terminal asks for a line of input, enter a number, a range like `1,3-5` or a name alias. Use `n` and `p` to change pages and `/text` to filter. A blank line cannot confirm a single choice. Cancelling leaves files untouched.

### Skip prompts in scripts

Preview the defaults, then run the second command only if you want to apply them.

```sh
aapb bootstrap --yes --dry-run --json
```

```sh
aapb bootstrap --yes --json
```

- `--yes` uses explicit options first, then saved settings, then defaults. On a new project the defaults are `single`, `minimal`, `preserve`, `en` and `local` inside Git or `none` outside it.
- With `--json` or piped input or output, setup can write files without prompting. If you omit both `--yes` and the exclusion option, setup leaves Git rules unchanged and your new records may appear in `git status`.
- In a terminal, a path, `--lang` or `--dry-run` alone can still open the guide. Supplying a setup choice such as `--records` skips the guide unless you add `--interactive`. This requires a working terminal and conflicts with `--yes` and `--json`.

## Manage a workspace

Run the preview from the parent of the existing `apps/web` and `services/api` directories. The [workspace guide](workspaces.md) covers applying setup, checking registration and adding or removing members. Removing a member updates the registry and leaves its files in place.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --dry-run --json
```

## Migrate and recover

Review [the migration guide](migration.md) and back up your files first. Each route previews by default. Add `--apply` only after reviewing that route's preview. Use the returned backup for the same project and record source.

| Preview | Purpose |
| --- | --- |
| `aapb migrate "<project>" --json` | Inspect existing records and identify any required changes |
| `aapb migrate rollback "<project>" --backup "<backup>" --json` | Review restoration of an earlier record migration |
| `aapb migrate bootstrap-rollback "<project>" --backup "<journal>" --json` | Review recovery from a bootstrap journal |

For member-local records, repeat `--record-source repo:<id>` on every operation. For project folders named `layout`, `rollback` or `bootstrap-rollback`, pass the path with `--project`. Keep workspace registry backups separate.

## Optional MCP

Follow [MCP setup](mcp-permission-model.md) to install AAPB, the SDK and Zod in one tools folder. Point your app at that installation. It can then call `aapb_status`, `aapb_read`, `aapb_search` and `aapb_validate` over stdio. Set the project at startup and leave out `--json`.

[AAPB 2.2.0](versions/2.2.0.md) keeps the `aapb mcp` command. In 2.2.0, MCP search defaults to one item per file and completed scans include a subset of statistics. If your client needs one item per matching line, send `"view":"results"` explicitly. CLI JSON defaults to matching lines.

## Read the syntax and choose the project

- Omit the project or write `.` to use the terminal's current folder. Use `aapb records status "<project>"` or `aapb records status --project "<project>"` for another directory. Replace `<project>` with a real path and use only one form. Relative paths start at the terminal directory.
- Inside a registered member, AAPB finds the shared workspace. Otherwise it looks in the exact directory you selected. Git exclusion checks do not move records to the Git root.
- In help, brackets indicate optional text. Leave out the brackets. A switch like `--dry-run` takes no value. An option like `--path CURRENT.md` takes one.

## Shared options and results

```sh
aapb --help
aapb records
aapb records search --help
```

Use `aapb help records search` for the same search help. For structured fields such as totals, warnings and next-page cursors, add `--json`.

| Operation | Preview | Write |
| --- | --- | --- |
| `bootstrap`, `worklog new`, `knowledge new` | Add `--dry-run` | Omit `--dry-run` |
| `workspace add`, `workspace remove`, migration and rollback | Default | Add `--apply` |
| `records`, `worklog list`, `workspace list`, `workspace check` | Read-only | Never |

Do not combine `--apply` and `--dry-run`. Exit codes are `0` for success, `1` for a failure or conflict, and `2` for a retired command. A cancelled setup can return `0` with no writes. Check the output before retrying.

## Earlier versions

2.x leaves installed 1.x skills untouched. Check [version history](versions/README.md) and [installation and recovery](lifecycle.md) before using an older release.
