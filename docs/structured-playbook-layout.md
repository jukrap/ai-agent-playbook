# Where should I put this note?

[All guides](README.md) · [Korean](../translations/ko/docs/structured-playbook-layout.ko.md)

Start with `.ai-agent-playbook/CURRENT.md`. Write what the next person needs to know before they touch the project. Leave detailed evidence where it already lives and link to it.

## One task, three kinds of information

Suppose a customer downloads an empty CSV. Each new fact has a natural home.

| What you learned | Where it belongs |
| --- | --- |
| The API returns rows. The browser download still needs a test. | `CURRENT.md` — the next step |
| The export must preserve column names and row order. | `knowledge/csv-export.md` — the rule future changes must respect |
| Which request you sent, what came back and why you ruled out a filter bug | A dated file in `worklogs/YYYY-MM/` — evidence from this investigation |

Only create the last two files when you have something to put in them. [Write a worklog or decision](durable-records.md) · [See a complete example](../examples/continuity/README.md)

## Start with a text editor

1. Check for existing records and decide who should see them.
2. For a new project, save the [template](../templates/project-playbook/CURRENT.md) as `.ai-agent-playbook/CURRENT.md`. Replace the prompts with your goal, constraints, verified result and next action.
3. To keep a [folder guide](../templates/project-playbook/GUIDE.md), save it as `GUIDE.md` beside CURRENT.md. If you keep only CURRENT.md, remove the sentence about GUIDE.md.
4. Link to a decision once the file exists. From CURRENT.md, a relative link looks like `[CSV export rules](knowledge/csv-export.md)`.

If the whole team can read the records, consider adding this to your project instructions.

> When earlier decisions matter, open `.ai-agent-playbook/CURRENT.md` and verify the linked evidence. Save new evidence first. Have one person reread and update CURRENT.md, preserving other edits. Leave questions read-only unless asked to document them.

## What bootstrap creates

A new single project starts with four files. Edit CURRENT.md as work progresses. Consult GUIDE.md only when choosing a location. AAPB manages the two JSON files. You can skip them when writing by hand.

```text
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

The default is still called `minimal` in the manifest. It creates no empty folders or per-folder guides. Running setup again preserves existing CURRENT.md and GUIDE.md files and adds a missing guide. Preview with `aapb bootstrap --dry-run` first. Existing records stay in place.

| Choice | Additional files |
| --- | --- |
| `--records standard` | Two writing guides in `worklogs/README.md` and `knowledge/README.md` |
| `--agents link` | Guidance in the project's `AGENTS.md`. The default leaves it alone. |
| [Shared workspace](workspaces.md) | `workspace.json` lists registered repositories. |
| A change to an existing file or a global Git exclusion | A private recovery journal under `archive/` |

The ownership file and recovery journals don't count as searchable records. See [setup options](commands.md#setup-options) for details.

## Choose a folder when you first save a file

The [17 suggested locations](../templates/project-playbook/GUIDE.md) are optional. Add your own subfolders as needed. Keep existing topic files directly under `knowledge/`. For example, you can put a comparison in `knowledge/research/`, a decision in `knowledge/decisions/` and a component map in `knowledge/architecture/`. Link the decision to the evidence that led to it.

Use `plans/` for unfinished work. Keep a screenshot in `artifacts/screenshots/`, a state dump in `artifacts/snapshots/` and a finished report in `artifacts/reports/`. Summarize what each proves in the worklog. Use a relative link from the log to the file. Find images, CSV files and archives through those links or your file manager. AAPB doesn't search their contents.

## Keep notes, references and old files

Keep useful files where they are. If you want separate folders, try `notes/` for personal thoughts, `references/` for sources and `archive/legacy/` or your own archive subfolder for old versions. Leave recovery journals untouched. Keep private files out of shared repositories and back them up separately.

Ordinary searches can find these files. [Working scope](record-responses.md) skips them when you only want current work. Anyone with filesystem access may still read them.

## Project-only tools

A helper you can reinstall, such as a one-off report viewer, can live inside the records folder. Keep its installation separate from the files you want to preserve. If the team needs the tool to build or test the project, declare it in the project's normal dependency files instead.

```text
.ai-agent-playbook/
  knowledge/project-tools.md   Why the tool is here and how to reinstall it
  cache/tools/                 Reinstallable tools, one folder per tool and version
  tmp/                         Disposable inputs and output
  archive/legacy/              Material you intend to keep
```

These paths are optional. Bootstrap does not install programs or create this whole tree. After checking the record location and Git exclusions, you can create the two disposable folders from the project root.

```powershell
New-Item -ItemType Directory -Force -Path .ai-agent-playbook/cache/tools, .ai-agent-playbook/tmp
```

Before installing anything, verify the source and version. Record the purpose, source, version, relative install path, reinstall command and a test in `knowledge/project-tools.md`. Run the project's copy by its explicit path. Keep credentials and irreplaceable data out of both folders.

**Why avoid `archive/tools/`?** AAPB skips directories named `cache`, `tmp`, `node_modules` and `.venv` during record scans. Ordinary searches can still find an installer's README or package.json under `archive/` or `tools/`. Scan exclusions don't prevent Git, backups or other programs from reading those files. Check your backup rules separately. Leave working installations in place until you've tested a replacement.

## Find an existing record

```sh
aapb records status --json
```

Check `playbook` and `entrypoint` before editing.

- **Several repositories.** Registered members read shared records by default. Use `--record-source repo:<id>` for a member's existing local records. Unregistered folders do not join a workspace automatically.
- **Legacy folder names.** AAPB recognizes `.ai-agent-playbook/`, `.ai-playbook/` and `ai-playbook/`. If more than one exists at the same level, resolve the ambiguity before continuing. The reader doesn't merge them.
- **Older files.** Keep useful material under `memory/`, `maps/`, `contracts/`, `workflows/` and `runtime/`. Follow relevant links as needed. Paths for `records read` start inside the selected records folder.
- **Only START_HERE.md exists.** Bootstrap stops to protect the old handoff. Read it with `aapb records read --path START_HERE.md`. [Preview migration](migration.md) or write a reviewed CURRENT.md alongside it. Default reads and validation expect CURRENT.md.

## Check links before handing off

```sh
aapb records validate --json
```

Review the reported links, document structure and hashes of managed files. A changed file may contain valuable edits. If the instructions point to an old path or contain duplicate or incomplete markers, fix the link in AGENTS.md by hand. Setup preserves existing inline links.

The reader supports Markdown, plain text, JSON, JSONL, YAML and TOML. Check [limits and warnings](record-responses.md) for skipped files. You still need to check whether each decision applies today.
