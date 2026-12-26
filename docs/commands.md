# Command guide

[All guides](README.md) · [Korean](../translations/ko/docs/commands.ko.md)

Working in a project with AAPB already set up? Start here. These commands **only read files**. Swap `CSV` for a term from the task you want to resume.

```sh
aapb records status
aapb records read
aapb records search --scope working --query "CSV"
```

[Set up a project](#create-project-records-with-bootstrap) · [Read and search](#read-and-search-records) · [Write a worklog](#create-durable-records) · [Validate](#inspect-status-and-validate-records) · [Migrate](#migrate-and-recover)

**First time?** Install the CLI once. Then run `bootstrap` in each project where you want records. `aapb` and `ai-agent-playbook` are two names for the same command.

```sh
npm install -g ai-agent-playbook
aapb --version
```

These CLI commands work in 2.1 and 2.2.0. If the command prints 2.0.x, see [version history](versions/README.md) before trying GUIDE.md or file summaries. See the [quick start](quick-start.md) for a practice project or [upgrades](lifecycle.md) if you still use 1.x. From a source checkout, replace `aapb` with `node bin/aapb.mjs` and specify the project path.

## Create project records with bootstrap

Open a terminal in the **project root**. If you have older records, check [migration](migration.md) before setting up the folder again.

```sh
aapb bootstrap --interactive --lang en
```

| Choose | What happens |
| --- | --- |
| **Quick setup** | Start a new project with CURRENT.md, GUIDE.md and two setup files. Keep AGENTS.md unchanged. Exclude the records locally inside Git. |
| **Customize one project** | Choose the Git rule and whether to link AGENTS.md. |
| **Shared workspace** | Select existing folders that will share records in a parent directory. See [workspaces](workspaces.md). |

Review the target folder and planned changes before applying. To go back, choose **Change a setting**. To practice without saving, add `--dry-run`.

### Setup options

To **connect agent instructions** in a single Git project, preview the following setup. The wizard offers the same option under **Add instructions to AGENTS.md**.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang en --dry-run
```

On a new project, look for four core files in the record folder. The extra `--agents link` option can change a file your team tracks even when the records are private. If setup edits an existing file, keep the recovery journal it returns.

```text
AGENTS.md
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

If the preview looks right, apply the same settings. This command writes without another prompt.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang en
aapb records read
```

Start with CURRENT.md and follow its links. Open GUIDE.md when deciding where to save evidence. Create folders as needed. See the [record layout](structured-playbook-layout.md) for examples. Setup does not install skills or start an MCP server.

If `recordPaths.worklogs` in manifest.json names `GUIDE.md` or a path under it, setup stops before writing. Back up your records and resolve the directory conflict before retrying. This check also covers a worklog directory you have yet to create.

| To change | Use |
| --- | --- |
| Number of projects | `--kind single` or `--kind workspace`. Repeat `--repo-path apps/web` with each workspace-relative directory. |
| Existing scripts | `--records minimal` is the new-project default and includes GUIDE.md. A saved `standard` setting or explicit `--records standard` also adds missing `worklogs/README.md` and `knowledge/README.md`. The wizard skips this choice. |
| Agent instructions | `--agents preserve` leaves AGENTS.md alone. `--agents link` adds links to CURRENT.md and GUIDE.md when no records guidance exists. Existing 2.0 links stay unchanged. |
| Language | `--lang en` or `--lang ko` for the guide and new documents. Existing notes keep their language. |
| Git rules | Choose one of the four `--exclude` modes below. |

The aliases `--preserve-agents` and `--local-only` mean `--agents preserve` and `--exclude local`. Do not combine an alias with a conflicting choice.

#### Which Git rule should I use?

| Option | Effect |
| --- | --- |
| `--exclude local` | Use Git's `info/exclude` in the containing worktree. Linked worktrees may share the file. |
| `--exclude shared` | Put the rule in `.gitignore`. Committing it shares the rule with the team. |
| `--exclude none` | Add no rule. This may remove an unchanged rule AAPB previously added for this target. |
| `--exclude global` | Edit the user exclude file. Every repository using that file can be affected. |

**Outside Git**, use `none`. The menu disables local exclusion there. An explicit `local` still lets you create records but skips the rule with a warning. AAPB does not initialize Git. Inside Git, the rule can cover a nested project even if it has no `.git` of its own.

Running setup again preserves existing notes, including a custom GUIDE.md, membership and user rules. Only unchanged AAPB rules can be moved. Tracked files stay tracked. If the AGENTS.md markers are damaged or point elsewhere, review the warning and correct them manually. Keep any recovery journal.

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
- `--json` skips questions. Without `--yes`, a noninteractive setup preserves existing Git rules unless you request an exclusion mode.
- In a terminal, a path, `--lang` or `--dry-run` alone can still open the guide. Supplying a setup choice such as `--records` skips the guide unless you add `--interactive`. This requires a working terminal and conflicts with `--yes` and `--json`.

## Read and search records

To investigate an empty CSV export, follow the links in CURRENT.md first. If a link is missing or outdated, choose a search based on what you need. Queries are literal and case-insensitive.

```sh
aapb records search --query "CSV" --path knowledge
aapb records search --query "CSV" --scope working --kind worklog
aapb records search --query "CSV" --scope working
aapb records search --query "CSV" --path archive
```

- For a decision, search all of `knowledge/`, including older files directly in that folder. Check adoption, later replacements and supporting evidence. Report unresolved conflicts.
- For history, use the second command to search the selected worklog folder. For an unknown location, try `--scope working` across CURRENT.md, knowledge and worklogs.
- For plans, notes, reports or older records, use their actual path in place of `archive`. Omit both scope and path to search all eligible text records. For CSV files, images and archives, follow worklog links or check the folder directly.

**Plain text groups matches by file** (`--view files`). Each entry shows the first matching line and a count if more than one line matches. Use `--view results` to see individual lines. CLI JSON defaults to `results`. To keep the file view when adding `--json`, specify `--view files` explicitly.

```sh
aapb records search --query "CSV" --scope working --view results
aapb records search --query "CSV" --scope working --view files --json
```

Use a path from the results to read the source. A path starts inside the record folder. For example, use `CURRENT.md` for `.ai-agent-playbook/CURRENT.md`.

```sh
aapb records read --path CURRENT.md --start-line 1 --end-line 10
```

In a workspace, specify `--record-source workspace` for shared records (the default) or `--record-source repo:web` for the registered web member's existing records. Apply the same choice to status, read, search and validation. `--repo web` only filters results within a source.

<details>
<summary>Examples for line ranges, search filters and the next page</summary>

| Command | Meaning |
| --- | --- |
| `aapb records read` | Print the current playbook's CURRENT.md with the default content budget |
| `aapb records read --path knowledge/decisions/api.md --json` | Read an existing record and include source/continuation metadata |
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
| `--repo` | Optional search filter | Match member tags, `repos/<id>/` or the selected member’s own records. The source stays the same. |
| `--month` | Optional search filter | `YYYY-MM`. Add `--kind worklog` to restrict results to worklogs. |
| `--kind` | Optional search filter | `current`, `knowledge`, `worklog`, or `other` |
| `--scope working` | Optional, search only | Limit search to the root `CURRENT.md`, `knowledge/` and one worklog directory |
| `--record-source` | `workspace` | Common records or `repo:<id>` for existing member-local records |
| `--query` | Required for search | Literal text, up to 1,000 UTF-16 units. Repeated matches on one line count once. |
| `--start-line`, `--end-line` | Optional. Lines start at 1 | Initial inclusive read range |
| `--max-chars` | 12,000 default, 100,000 maximum | Content size in UTF-16 units, not host tokens |
| `--page-size` | 20 default, 100 maximum | Status, validation and worklog lists |
| `--max-results` | 20 default, 100 maximum | Files, matching lines or warnings per search page, depending on the view |
| `--cursor` | Returned value | Continue without editing the cursor |
| `--view` | Operation-specific | Choose summary, detailed items, or warnings |

`--scope working` accepts paths only within the [selected roots](record-responses.md). When continuing a result, reuse the source, query, view and filters with the returned cursor. Restart if the files or scope change. If results seem incomplete, check `scan.complete`, warnings and the next page before widening the search. Content limits apply to text and detailed lists. MCP also has a 256 KiB limit on the complete result.

</details>

## Create durable records

**What did you check today?** Create a worklog. Fill in the returned file with the actual command, result and next step. Each run creates a separate draft.

```sh
aapb worklog new --title "Check empty CSV exports" --topic csv-export --lang en
aapb worklog list --topic csv-export
```

**What should stay true next month?** Save the decision in a knowledge document. If that topic already exists, edit the file. AAPB refuses to overwrite it.

```sh
aapb knowledge new --title "CSV header rules" --topic csv-export --lang en
```

Both `new` commands **write immediately**. Add `--dry-run --json` to preview the draft content and path. The knowledge example creates `knowledge/csv-export.md`. You can also write a decision directly under `knowledge/decisions/` with your editor. Once you have filled it in, link the evidence from CURRENT.md. See [worklogs and knowledge](durable-records.md) for examples.

<details>
<summary>Dates, topics and repository tags</summary>

- `--title` is required. `--topic` labels a worklog and sets the knowledge filename. For knowledge, omitting the topic uses the title. `--lang en` or `--lang ko` overrides the saved language.
- Use `--date YYYY-MM-DD` on a new worklog. List it with `--month YYYY-MM`. Listing and search check the date at the start of a filename, then its enclosing month folder, then `createdAt`. Other months can be skipped before reading. Scan and result limits still apply.
- `--repo <id>` tags a member or filters the list. `--record-source` selects the shared or existing member records. Continue lists with `--page-size`, `--max-chars` and `--cursor`.

</details>

## Inspect status and validate records

```sh
aapb records validate
aapb records validate --view warnings --json
```

Check whether the scan finished, even if there are zero issues. A large skipped file can make the result incomplete. A `managed-modified` issue may reflect a deliberate edit, so compare the contents before replacing anything. `runtimeVerified: false` is normal. Validation checks links, JSON and managed files without running your app or confirming historical claims.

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
| `aapb records validate --view warnings --json` | Inspect skipped/unreadable scope and other warnings |
| `aapb records validate --view issues --cursor "<cursor>" --json` | Continue issues while preserving overall failure and totals |

</details>

## Manage a workspace

Start in a parent folder with existing `apps/web` and `services/api` directories. This previews a shared setup. Follow the [workspace walkthrough](workspaces.md) to apply it, check registration, add members or remove them without deleting code.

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

For member-local records, repeat `--record-source repo:<id>` on every operation. For project names that coincide with a subcommand, supply the path with `--project`. Keep workspace registry backups separate.

## Optional MCP

Follow [MCP setup](mcp-permission-model.md) to install AAPB, the SDK and Zod in one tools folder. Point your app at that installation. It can then call `aapb_status`, `aapb_read`, `aapb_search` and `aapb_validate` over stdio. The server binds to one project at startup and does not accept `--json`.

[AAPB 2.2.0](versions/2.2.0.md) keeps the `aapb mcp` command. Search now returns one item per file by default and completed scans include fewer statistics. If your client needs one item per matching line, send `"view":"results"` explicitly. CLI JSON still defaults to matching lines.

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
