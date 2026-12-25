# Command guide

`aapb` and `ai-agent-playbook` start the same CLI. Use the [quick start](quick-start.md) for installation and a practice project. If you have a checkout, use `node bin/aapb.mjs` from its root in place of `aapb`.

```sh
aapb --version
aapb records
aapb records search --help
```

Check for version `2.x`. Use `aapb --help` for the command list or `aapb help records search` for one command. Start in the project folder. The examples below leave files unchanged.

| Task | First command | Next step |
| --- | --- | --- |
| Resume work | `aapb records status` | Check the entrypoint in [Record layout](structured-playbook-layout.md) |
| Set up a new project | `aapb bootstrap --dry-run` | Review the target and exclusion rules before applying |
| Read the current state | `aapb records read` | Follow the links in CURRENT.md |
| Find a decision | `aapb records search --scope working --query "CSV"` | [Continue a result](record-responses.md) |
| Record evidence | `aapb worklog new --title "CSV" --dry-run` | [Fill in the worklog or update knowledge](durable-records.md) |
| Check links | `aapb records validate` | Review issues and skipped files |
| Identify a repository | `aapb workspace list` | [Check membership](workspaces.md) |
| Review an older layout | `aapb migrate` | [Inspect the migration plan](migration.md) |

## Read the syntax and choose the project

Replace `<project>` with an existing directory and quote paths containing spaces. Square brackets in help mark optional arguments. Omit the brackets. Use `--dry-run` by itself and give a value to options such as `--path CURRENT.md`.

**Project paths are optional.** Omitting the project uses the current terminal directory, just like writing `.`. Registered members can resolve an ancestor workspace and its common records. Otherwise playbook discovery stays at the selected directory. Git exclusion checks separately resolve the actual containing Git worktree; they do not relocate the records to its root. Change directories first, give a positional path, or use `--project`.

| Complete command | Meaning |
| --- | --- |
| `aapb bootstrap --local-only --dry-run` | Preview a local-only playbook in the current directory |
| `aapb bootstrap . --local-only --dry-run` | The same preview with the current directory written explicitly |
| `aapb bootstrap "<project>" --local-only --dry-run` | Preview the explicitly selected project's local-only playbook |
| `aapb bootstrap --project "<project>" --local-only --dry-run` | Select the same target using an option |

Use either a positional path or `--project`. Supplying both is an error, even for the same path. Project paths are resolved relative to the terminal directory.

## Shared options and results

| Option | Where it applies | Meaning |
| --- | --- | --- |
| `--help` | CLI | Show commands without performing the requested action |
| `--version` | CLI | Show the actual executable's package version |
| `--json` | Commands returning results | Retain structured fields such as warnings, totals, and cursors |
| `--project "<directory>"` | Project commands | Explicitly select a project instead of the current directory |
| `--dry-run` | Bootstrap, record creation, workspace changes and migration | Preview without writing |
| `--apply` | Workspace changes, migration and rollback | Apply a reviewed operation |
| `--local-only` | Bootstrap | Compatibility alias for `--exclude local`; without Git, records are created and the skipped exclusion is reported |

Bootstrap, `worklog new` and `knowledge new` write unless you specify `--dry-run`. Workspace changes and migration default to preview. Do not combine `--apply` and `--dry-run`.

Use normal output for a quick check. Use `--json` for scripts, exact fields and continuation values. It skips bootstrap questions. Exit codes are `0` for success, `1` for failure or conflict and `2` for a retired command. A cancelled setup can exit successfully without writing. Check warnings, scope and any completed changes before retrying.

## Create project records with bootstrap

In a new single project, run `aapb bootstrap`. Choose the language and **Quick setup**, then review the proposed changes. Confirm to create the [minimal files](structured-playbook-layout.md). This preserves AGENTS.md and uses local exclusion inside Git or no exclusion outside Git. Choose **Customize one project** to add guides or an instruction link. Choose **Shared workspace** for [multiple repositories](workspaces.md).

| Invocation | Selection and questions |
| --- | --- |
| `aapb bootstrap` in an interactive terminal | Opens the guide. Existing projects use their saved settings in custom setup. |
| `aapb bootstrap --interactive` | Explicitly asks for choices and a final review; requires usable interactive input/output |
| `aapb bootstrap --yes` | Skips questions. A new project uses `single`, `minimal`, `preserve`, `en` and Git-dependent `local` or `none`. Saved settings override defaults. Explicit choices take priority. |
| Non-interactive setup without `--yes` | New projects default to `single`, `minimal`, `en` and `preserve`. Omit `--exclude` and `--local-only` to leave ignore rules untouched. |
| `--json` | Never asks; `--interactive --json` is rejected, while `--yes --json` uses defaults without questions |

A project path, `--dry-run` or `--lang ko` alone can still open the guide. With an explicit language, the guide skips the language question. For automation, preview with `--dry-run --json`. Use `--yes --dry-run --json` to inspect the choices that `--yes` would apply.

### Keyboard controls

Use the controls shown in each menu. Search, selection and rescan are particularly useful when choosing workspace members.

| Key | Action |
| --- | --- |
| Arrow keys or a number, then Enter | Choose a single item explicitly |
| Space, then Enter | Toggle the focused repository checkbox; Enter confirms only the checked items |
| `/` | Search labels; Enter keeps the filter, while Esc clears and leaves search input. Checked items survive filtering |
| `a` | Toggle all available items on the displayed page only |
| `r` | Rescan repository candidates after preparing more folders, outside search input |
| Esc or `b` | Return to the previous step when available, outside search input |
| `q` or Ctrl+C | Cancel. Use Ctrl+C while typing a search. Closed input cancels without writes |

If raw keyboard input is unavailable, the guide accepts line input: a number, multiple numbers or ranges such as `1,3-5`, or name aliases. Repository names and quotes are not required. Use `n`/`p` for pages and `/text` to filter. Invalid input asks again; blank input cannot accept a single-choice default. At final review, choose Change a setting to revisit a field and review the result before applying. Cancellation and `--dry-run` never write.

### Setup options

| Option | Values and effect |
| --- | --- |
| `--kind` | `single` or `workspace`; workspace uses an explicit member registry |
| `--exclude` | `local`, `shared`, `global`, or `none`; select where an ignore rule belongs |
| `--records` | `minimal` for CURRENT.md and metadata; `standard` also adds worklog and knowledge guides when absent |
| `--agents` | `preserve` leaves root instructions intact. `link` adds a current-state link and brief update rules if missing. Inspect warnings about stale paths or damaged markers before editing manually. |
| `--lang` | `en` or `ko` for newly created documents and the guide |
| `--repo-path` | Repeat workspace-relative member directories; IDs are derived from directory names. Not `--repo` |
| `--preserve-agents` | Compatibility alias for `--agents preserve`; conflicts with `--agents link` |
| `--local-only` | Compatibility alias for `--exclude local`; conflicts with a different explicit exclusion mode |

The following preview adds the standard guides and an AGENTS.md link. Inspect the paths first. To apply, repeat the command without `--dry-run`, then check `aapb records read`.

```sh
aapb bootstrap --kind single --records standard --exclude local --agents link --lang en --dry-run --json

```

`local` and `--local-only` use Git's `info/exclude`. The menu label is Local only (info/exclude), including when disabled. Availability depends on the Git repository containing the setup root, not on whether that folder has its own `.git` directory; nested project folders and linked worktrees are supported. Linked worktrees may share the exclude file. Outside Git, the guide keeps local exclusion visible but disabled and explains why. An explicit `--exclude local` or `--local-only` still skips exclusion with a warning and permits record creation. No Git repository is initialized.

`shared` writes a shared `.gitignore` rule; `global` affects repositories using the user's Git exclude file; `none` adds no rule and can remove unchanged AAPB-owned rules for this target. Common records outside child repositories need no ignore rule in those children.

Existing records and user instructions are preserved. Rerunning bootstrap can add missing standard guides or an explicitly selected link and change managed exclusions, but does not regenerate documents or replace membership. Only unchanged AAPB-owned ignore rules are migrated; user rules, tracked files, and Git history remain intact. Keep any returned recovery journal. If only START_HERE.md exists, review [Migration](migration.md) before creating CURRENT.md.

## Inspect status and validate records

| Complete command | Meaning |
| --- | --- |
| `aapb records status --json` | Show layout, entrypoint, record count, and scan summary for the current directory |
| `aapb records status --view records --page-size 10 --json` | List up to 10 complete record entries |
| `aapb records status --view repositories --page-size 10 --json` | Page registered workspace members |
| `aapb records status --view warnings --page-size 10 --json` | Page through inspection warnings |
| `aapb records status --view records --cursor "<cursor>" --json` | Continue the same record listing using `page.nextCursor` |
| `aapb records validate --json` | Check record JSON, links, and managed integrity; return the first issue page |
| `aapb records validate --view summary --json` | Return validation totals without a detailed issue page |
| `aapb records validate --view issues --page-size 5 --json` | Show up to five complete issues |
| `aapb records validate --view warnings --json` | Inspect skipped/unreadable scope and other warnings |
| `aapb records validate --view issues --cursor "<cursor>" --json` | Continue issues while preserving overall failure and totals |

All are read-only. Validation never runs application tests or verifies the truth of historical prose. `runtimeVerified: false` is expected. A `managed-modified` issue can reflect useful customization; inspect it rather than overwrite it for a clean report.

## Read and search records

`--record-source workspace` selects common records by default; `--record-source repo:<id>` selects a registered member's existing local records. The same option applies to status, read, search, and validation. Read/search paths stay inside that selected playbook. `--path CURRENT.md` means its CURRENT.md, not a root README or an arbitrary source file.

| Complete command | Meaning |
| --- | --- |
| `aapb records read` | Print the current playbook's CURRENT.md with the default content budget |
| `aapb records read --path decisions/api.md --json` | Read an existing record and include source/continuation metadata |
| `aapb records read --path CURRENT.md --start-line 10 --end-line 30 --json` | Read the inclusive range from line 10 through 30 |
| `aapb records read --path CURRENT.md --max-chars 2000 --json` | Read at most the requested content amount |
| `aapb records read --path CURRENT.md --cursor "<cursor>" --json` | Continue with the returned `nextCursor`; omit line options |
| `aapb records search --query "API decision" --json` | Literal, case-insensitive search within record text |
| `aapb records search --query "D-8" --scope working --json` | Find a decision in the current entrypoint, knowledge and worklogs |
| `aapb records search --query "API decision" --max-results 5 --max-chars 3000 --json` | Return up to five complete matches within the content budget |
| `aapb records search --query "API decision" --cursor "<cursor>" --json` | Continue with `page.nextCursor`, repeating the same query |
| `aapb records search --query "API decision" --view warnings --json` | Inspect search warnings for that query |

| Option | Default / limit | Use |
| --- | --- | --- |
| `--path` | Read defaults to CURRENT.md; search is unfiltered | Read one existing playbook-relative file, or narrow search by file/directory prefix |
| `--repo` | Optional search filter | Registered member filter using metadata, `repos/<id>/`, or the selected member-local source; does not change the source |
| `--month` | Optional search filter | `YYYY-MM`. Add `--kind worklog` to restrict results to worklogs. |
| `--kind` | Optional search filter | `current`, `knowledge`, `worklog`, or `other` |
| `--scope working` | Optional, search only | Limit search to the root `CURRENT.md`, `knowledge/` and one worklog directory |
| `--record-source` | `workspace` | Common records or `repo:<id>` for existing member-local records |
| `--query` | Required for search | Literal text, up to 1,000 UTF-16 units. One result per matching line. |
| `--start-line`, `--end-line` | Optional; lines start at 1 | Initial inclusive read range |
| `--max-chars` | 12,000 default; 100,000 maximum | Content size in UTF-16 units, not host tokens |
| `--page-size` | 20 default, 100 maximum | Status, validation and worklog lists |
| `--max-results` | 20 default; 100 maximum | Search page items |
| `--cursor` | Returned value | Continue without editing the cursor |
| `--view` | Operation-specific | Choose summary, detailed items, or warnings |

For other search options, run `aapb records search --help`. Omit `--scope working` to search more broadly. With this scope, `--path` must stay inside the [selected roots](record-responses.md).

Content size applies to read/search and detailed list views. Summary metadata is not a text slice. Repeat source selection and filters when continuing. If a source or scope changes, restart rather than reuse an invalid cursor. See [Response limits](record-responses.md) for reconstruction and the separate 256 KiB complete-MCP-result ceiling.

## Create durable records

Preview each document, then repeat without `--dry-run` to create it. The listing shows only worklogs you have actually created.

```sh
aapb worklog new --title "CSV export verification" --topic csv-export --lang en --date 2026-09-01 --dry-run --json

aapb worklog list --topic csv-export --month 2026-09 --page-size 5 --json
aapb knowledge new --title "CSV export contract" --topic csv-export --lang en --dry-run --json

```

Creation writes unless `--dry-run` is present; listing is read-only. `--title` is required for creation. `--topic` labels a worklog and selects the knowledge filename; knowledge defaults its topic to the title. `--lang en|ko` overrides the selected manifest language. `--date YYYY-MM-DD` is for log creation; `--month YYYY-MM` filters listing. `--repo <id>` tags or filters a registered member. `--record-source workspace|repo:<id>` selects common or existing member-local records for these commands.

`worklog list` and `records search --month` use the same month rule: a valid date at the start of the filename, then an enclosing `YYYY-MM` folder, then metadata `createdAt`. An undated legacy file without a month folder can therefore match by metadata. Other-month filenames and folders are pruned before reading; traversal, byte, and result limits remain in force. See [Durable records](durable-records.md) for filing-date examples.

`worklog list` supports `--page-size`, `--max-chars`, and `--cursor`. Creation returns the actual `path`, template `content`, metadata, and write state. Fill the template with evidence; creation does not infer facts or run commands. Unique worklog names permit concurrent creation; existing knowledge topics are never overwritten. [Durable records](durable-records.md) covers monthly storage, old locations, draft review, and continuation.

## Manage a workspace

Run the first preview in a parent directory containing `apps/web` and `services/api`. Apply it by omitting `--dry-run` before listing members. The last two commands are independent previews. Adding `worker` needs an existing `services/worker` folder. Removing it requires prior registration.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --records standard --exclude none --dry-run --json

aapb workspace list --json
aapb workspace check --json
aapb workspace add --id worker --path services/worker --role background --json

aapb workspace remove --id worker --json

```

`list` and `check` are read-only. Repeat `add` or `remove` with `--apply` to change registration. Keep the returned backup. Removing a member preserves code and records. See [Workspaces](workspaces.md) for a complete example.

## Migrate and recover

Review [the migration guide](migration.md) and back up your files first. Each route previews by default. Add `--apply` only after reviewing that route's preview. Use the returned backup for the same project and record source.

| Preview | Purpose |
| --- | --- |
| `aapb migrate "<project>" --json` | Inspect existing records and identify any required changes |
| `aapb migrate rollback "<project>" --backup "<backup>" --json` | Review restoration of an earlier record migration |
| `aapb migrate bootstrap-rollback "<project>" --backup "<journal>" --json` | Review recovery from a bootstrap journal |

For member-local records, repeat `--record-source repo:<id>` on every operation. For project names that coincide with a subcommand, supply the path with `--project`. Keep workspace registry backups separate.

## Optional MCP

Install the [MCP dependencies](mcp-permission-model.md) alongside the executable before running `aapb mcp --project "<project>"`. The host uses stdio to call `aapb_status`, `aapb_read`, `aapb_search` and `aapb_validate`. The server binds to one project and accepts no `--json` switch.

## Earlier versions

2.x leaves installed 1.x skills untouched. Check [version history](versions/README.md) and [installation and recovery](lifecycle.md) before using an older release.
