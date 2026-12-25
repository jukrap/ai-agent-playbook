# Use existing records with AAPB 2

**Already have CURRENT.md?** A manual file without a manifest and the 1.3 minimal and standard layouts usually work unchanged. Preview before running bootstrap or converting anything. For old skills, hooks and MCP settings, see [switch from 1.x](lifecycle.md).

## 1. Identify the records

Use a verified 2.x executable throughout. For the [local package exercise](demo.md), stay in the lab and replace `aapb` with `node tools/node_modules/ai-agent-playbook/bin/aapb.mjs`. Replace `<project>` with `old` for the exercise or the actual project directory for your own records.

```sh
aapb --version
aapb records status "<project>" --json
```

Check `layout` and `entrypoint`. If `layout` is `missing`, confirm the path and [workspace selection](workspaces.md) first. A registered member can resolve to common records. For its own existing records, add `--record-source repo:<id>` to every record, migration and rollback command. Only use [bootstrap](quick-start.md) if you intend to set up records.

## 2. Preview

```sh
aapb migrate "<project>" --json
```

The preview writes nothing. Read `mode`, `operations` and `conflicts`. The old `migrate layout` command is retired.

| Result | Next step |
| --- | --- |
| `current`, no operations or conflicts | Stop here. Continue using CURRENT.md. If it still has a review marker, finish the review below. |
| `entrypoint` | Only START_HERE.md serves as the handoff. Applying adds a provisional CURRENT.md linked to it. A manifest with `lang: "ko"` selects Korean. |
| `layout` with two proposed files | For a managed structured layout, AAPB verifies ownership and the stored hash, then changes only `manifest.json` and `.ai-agent-playbook-install.json` to describe a minimal layout. |
| Conflict or error | Inspect the originals. Check for unknown layouts, ownership mismatches or unreadable files. The entrypoint must be UTF-8 within 500,000 bytes. |

## 3. Apply a reviewed change

First copy the whole record directory, including hidden and ignored files. Rehearse on a disposable copy. Pause other writers during migration and rollback because checking a file and replacing it are separate operations.

```sh
aapb migrate "<project>" --apply --json
```

When `applied` is true, save the returned `backup` path. Each operation creates its own recovery file under `archive/`. Existing worklogs, knowledge, old files and references stay in place.

```sh
aapb records read "<project>"
aapb records validate "<project>" --json
```

For the rollback exercise, go straight to step 4 before editing. Otherwise compare any provisional CURRENT.md with START_HERE.md and current evidence. Write the verified decision, evidence and next check. Remove the review marker on the first line. Preview migration again if the layout also needs conversion. The review marker pauses layout conversion. Validation checks documents and cannot confirm that older decisions still apply.

## 4. Undo a change

Use the same project, record source and exact relative `backup` value, including `archive/`. Use only trusted backups from that project. A 2.x migration backup is tied to the original record directory path. A rehearsal backup belongs to the rehearsal copy.

```sh
aapb migrate rollback "<project>" --backup "<backup>" --json
```

If the preview lists the expected changes with no conflicts, apply it.

```sh
aapb migrate rollback "<project>" --backup "<backup>" --apply --json
```

Rollback restores unchanged migration output or removes an untouched provisional entry. Check the original files afterward. Later edits, changed setup or a changed handoff can block recovery. Keep both versions and reconcile them manually. If interrupted, preview rollback with the backup named in the error.

Numeric 1.3 layout backups retain their 1,000,000-byte recovery limit. For a journal returned by bootstrap, use [bootstrap recovery](commands.md) with `aapb migrate bootstrap-rollback`. Workspace registry backups have a separate purpose.
