# Project record layout

`CURRENT.md` is the place to find the current objective, constraints, verified state, and next action. It should link to detail when that detail matters. A minimal layout reduces duplicate record keeping; it does not require discarding useful history.

## Start by hand

Check for existing records and decide which files are private before writing. For a new project, save the [template](../templates/project-playbook/CURRENT.md) as `.ai-agent-playbook/CURRENT.md` and replace its prompts. Try the [handoff example](../examples/continuity/README.md) in a separate folder. Leave shared instructions alone if only you have access to the records. Otherwise you can add this to your project instructions:

> When earlier decisions matter, start at `.ai-agent-playbook/CURRENT.md`. Check the linked evidence against the work. If the goal, decision, result or next step changes, have one writer save evidence first, reread the current state and preserve other edits before updating it. Leave questions read-only unless asked to write.

## Files created for a new project

Quick setup starts with the first three files for a single project. This is `--records minimal`. Choose `--records standard` for two additional writing guides. A workspace also has a member registry. See [Setup options](commands.md).

```text
.ai-agent-playbook/
  CURRENT.md                        User-editable current state
  manifest.json                     Managed layout metadata
  .ai-agent-playbook-install.json    Managed ownership information
  worklogs/README.md                Standard record guide
  knowledge/README.md               Standard record guide
  workspace.json                    Workspace registration only
```

If setup updates an existing file such as Git’s local exclude file or writes a global exclusion, it also keeps a recovery journal under `archive/`. Keep this backup private. The searchable file count omits the ownership file and recovery journals.

If you started by hand, CURRENT.md alone is enough. Do not create the JSON files yourself. Run `aapb records status --json` from the project and check `playbook` and `entrypoint` before editing.

Bootstrap leaves source architecture and optional folders to the project. It preserves root instructions by default. With `--agents link` it can append a records link and brief update rules or create AGENTS.md if absent. The manifest and marker distinguish managed content from user files. You can edit `CURRENT.md` directly.

## What to write in CURRENT.md

| Section | Useful content | Example |
| --- | --- | --- |
| Goal and scope | Outcome, affected component and constraints | Export orders as CSV, keeping the existing column names and row order |
| Verified state | Current decision, linked evidence and test limits | Export unit tests pass. Browser download remains untested. |
| Next check | Action and expected result | Download a sample and compare the date column with the CSV contract |

A next action may be in the objective or its own section. Heading wording can follow the project's language. File paths and actual evidence matter more than a mandatory heading sequence.

For example, create `decisions/csv-export.md` only when the export decision needs detail. Link it from CURRENT.md as `[CSV export decision](decisions/csv-export.md)`. That path is illustrative: create the real document before adding the link. Keep requirements, rejected options, and detailed test output there instead of repeating them in every record.

## Supporting records and handoff

Keep current reusable rules and contracts in `knowledge/` with sources, applicable repositories, confirmation dates, and uncertainty. New worklogs live in `worklogs/YYYY-MM/`, with unique dated files containing detailed milestone evidence. Create months and topics when first needed. CURRENT.md links to the relevant records rather than repeating their histories. See [Durable records](durable-records.md) for `worklog new/list`, `knowledge new`, filters, and draft review.

Leave specifications, plans and test reports in their existing locations. You can keep private notes in `notes/`, reference material in `references/` and old files in `archive/legacy/`. These folders are optional. Ordinary searches may include them. `--scope working` narrows search, but anyone with file access can still read them.

A useful handoff records what changed, the evidence checked, uncertainty, and the next action. Preserve exact commands and source links when they let someone verify a fact. Label generated reports as evidence to review. A historical note is not automatically a current truth, and a successful configuration check is not runtime proof.

## Existing layouts

Registered workspace members share the ancestor workspace records by default. An explicit `--record-source repo:<id>` selects a member's existing local records without moving them. Unregistered descendants do not bind to that workspace. See [Workspaces](workspaces.md).

For legacy compatibility, within a selected record location the reader recognizes `.ai-agent-playbook/`, `.ai-playbook/`, and `ai-playbook/`. More than one existing root is ambiguous. It will not silently merge or choose between them.

Old `START_HERE.md`, `memory/`, `maps/`, `contracts/`, `workflows/`, and `runtime/` records remain readable when present. Status prefers CURRENT.md and can identify START_HERE.md when CURRENT.md is absent. The old full reading sequence is not required for every new task; follow existing project instructions and relevant links.

Read paths are relative to the selected playbook. Supported text extensions are Markdown, plain text, JSON/JSONL, YAML, and TOML. Linked paths, binary files, oversized files, and excluded directories are bounded or skipped with visible warnings. See [Response limits](record-responses.md).

## Validation and migration

If only `START_HERE.md` exists, bootstrap stops before creating a blank entrypoint. Read the original with `ai-agent-playbook records read --path START_HERE.md`. Use the [migration preview](migration.md) or write a reviewed CURRENT.md beside it and preview setup again. Default reads and validation expect CURRENT.md.

An existing inline playbook link stays in place. If the records markers are broken or duplicated, or the target is stale, inspect AGENTS.md manually. Keep the project rules and correct the link to the selected record root. If the old text only tells readers where to start, add the update rule above when appropriate.

`ai-agent-playbook records validate "<project>" --json` checks document structure, links, and managed-file hashes. A modified managed document in an older layout may be valuable customization. Inspect it; do not overwrite it to obtain a clean result.

Existing manual, minimal and standard projects with CURRENT.md normally need no conversion. Review any proposed metadata changes, keep the returned backup and check the [recovery procedure](migration.md) before applying a migration. AAPB cannot determine whether a historical statement is still correct.
