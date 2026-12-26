<a name="where-should-i-put-this-note"></a>

# Organize project records

[All guides](README.md) · [Korean](../translations/ko/docs/structured-playbook-layout.ko.md)

Use `.ai-agent-playbook/CURRENT.md` as the handoff. Keep it short and link evidence from its existing location. Create the other records when you have material to save there.

<a name="one-task-three-kinds-of-information"></a>

## Choose the record

| Record | Contents |
| --- | --- |
| `CURRENT.md` | Goal, constraints, verified state, next action and links |
| `knowledge/` | Decisions, their rationale and rules that apply to future changes |
| `worklogs/YYYY-MM/` | Dated observations, checks and results, including evidence needed to reproduce a finding |

See [how to write a worklog or decision](durable-records.md) and the [worked example](../examples/continuity/README.md).

## Start with a text editor

1. Locate existing records and check who can read them.
2. For a new project, save the [handoff template](../templates/project-playbook/CURRENT.md) as `.ai-agent-playbook/CURRENT.md`. Replace the prompts with the goal, constraints, verified state and next action.
3. Optionally save the [folder guide](../templates/project-playbook/GUIDE.md) as `GUIDE.md` alongside `CURRENT.md`. If your project uses only `CURRENT.md`, remove its reference to `GUIDE.md`.
4. Link to supporting files as you add them. A link from `CURRENT.md` to a decision can use `[Session expiry](knowledge/session-expiry.md)`.

If the team can read the records, add the handoff procedure to the project instructions. Have readers start with `CURRENT.md` and verify linked evidence. Save new evidence first and ask one writer to reread and update the handoff while preserving other edits. Update records for questions only when asked to document the answer.

## What bootstrap creates

A new single project in the default `minimal` layout starts with these files and has no empty subfolders or per-folder guides.

```text
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

Update `CURRENT.md` as work progresses. Use `GUIDE.md` when choosing where to save a file. AAPB manages both JSON files. The text-editor setup can omit them.

Preview an existing project with `aapb bootstrap --dry-run` before applying setup again. Bootstrap preserves existing `CURRENT.md` and `GUIDE.md` and adds the guide if it is missing. Other existing records stay in place.

| Choice | Additional file or change |
| --- | --- |
| `--records standard` | Writing guides in `worklogs/README.md` and `knowledge/README.md` |
| `--agents link` | A record link in the project's `AGENTS.md`. The default preserves the file. |
| [Shared workspace](workspaces.md) | `workspace.json` lists registered repositories. |
| Change to an existing file or a global Git exclusion | A private recovery journal under `archive/` |

Search skips the ownership file and recovery journals. See [setup options](commands.md#setup-options).

## Choose a folder when you first save a file

The [17 suggested locations](../templates/project-playbook/GUIDE.md) are optional. Keep existing topic documents directly under `knowledge/`. Add specialized folders as needed.

| Material | Example location |
| --- | --- |
| Comparison or research | `knowledge/research/` |
| Adopted decision | `knowledge/decisions/` |
| Component diagram | `knowledge/architecture/` |
| Unfinished plan | `plans/` |
| Screenshot, state dump or finished report | `artifacts/screenshots/`, `artifacts/snapshots/` or `artifacts/reports/` |

Link decisions to supporting evidence. In the worklog, summarize what each artifact shows and link it using a relative path. Open images, CSV files and archives from those links or a file manager. Their contents are outside text search.

## Keep notes, references and old files

Keep useful material in place or use `notes/` for personal notes, `references/` for source materials and `archive/legacy/` or a custom archive folder for older files. Leave recovery journals in place. Keep private files out of shared repositories and back them up separately.

An ordinary search can find text in these folders. [Working scope](record-responses.md) skips them. Filesystem permissions still govern access.

## Project-only tools

Keep a reinstallable tool used only for project records, such as a report viewer, separate from records and artifacts. Declare tools the team needs to build or test in the project's normal dependency files.

```text
.ai-agent-playbook/
  knowledge/project-tools.md   Purpose and reinstall instructions
  cache/tools/                 Installations by tool and version
  tmp/                         Disposable inputs and outputs
  archive/legacy/              Older files to retain
```

Bootstrap does not set up these optional folders or install software. Check the record location and Git exclusions first. To create the disposable folders from a project root in PowerShell, run the following command.

```powershell
New-Item -ItemType Directory -Force -Path .ai-agent-playbook/cache/tools, .ai-agent-playbook/tmp
```

Verify the source and version before installation. Record the purpose, source, version, relative install path, reinstall command and a verification step in `knowledge/project-tools.md`. Run the project copy by its explicit path. Keep credentials and irreplaceable data out of disposable folders.

Record scans skip directories named `cache`, `tmp`, `node_modules` and `.venv`. An installer README or `package.json` under `archive/tools/` or `tools/` can appear in ordinary searches. Git, backups and other programs use their own exclusions. Test a replacement before moving a working installation.

## Find an existing record

```sh
aapb records status --json
```

Check `playbook` and `entrypoint` before editing.

| Situation | Action |
| --- | --- |
| Several repositories | Registered members read shared records by default. Use `--record-source repo:<id>` for a member's existing local records. Only registered folders join a workspace. |
| Legacy folder names | AAPB recognizes `.ai-agent-playbook/`, `.ai-playbook/` and `ai-playbook/`. If more than one exists at the same level, resolve the ambiguity before continuing. |
| Older files | Keep files in `memory/`, `maps/`, `contracts/`, `workflows/` and `runtime/` where they are. Follow relevant links, or pass the relative path inside the selected records folder to `records read`. |
| Only `START_HERE.md` exists | Bootstrap stops to protect the old handoff. Read it with `aapb records read --path START_HERE.md`. [Preview migration](migration.md) or write a reviewed `CURRENT.md` alongside it. Default reads and validation expect `CURRENT.md`. |

## Check links before handing off

```sh
aapb records validate --json
```

Review the document structure, links and hashes of managed files. Inspect any changed file before attempting to fix a reported mismatch. Setup preserves existing inline links in `AGENTS.md`. Correct stale paths or duplicate or incomplete markers by hand.

The reader supports Markdown, plain text, JSON, JSONL, YAML and TOML. Check [scan limits and warnings](record-responses.md) for skipped files. Verify active decisions against the current project.
