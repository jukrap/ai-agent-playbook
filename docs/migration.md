# Move existing records to AAPB 2

[All guides](README.md) · [Korean](../translations/ko/docs/migration.ko.md)

**Start with a preview.** If your project already has CURRENT.md, you may be done after step 1. Applying a migration is a separate decision from [updating the CLI, old skills or MCP](lifecycle.md).

**Using 2.0 already?** [2.1.0](versions/2.1.0.md) reads your records as they are. To add a missing GUIDE.md, [preview setup](lifecycle.md#keep-using-a-20-project). Migration leaves that file alone.

## 1. Find out what would change

Open a terminal in the project folder. Use AAPB 2.x throughout. The commands below only read files.

```sh
aapb --version
aapb records status --json
```

Check `layout` and `entrypoint`. If `layout` is `missing`, verify the path before continuing. Use [bootstrap](quick-start.md) only if you want to start a new set of records.

- **[Shared workspace](workspaces.md)** — A registered repository can use shared records. To select its own existing records, add `--record-source "repo:<id>"` to every records, migration and rollback command, replacing `<id>` with the registered ID.
- **[Practice exercise](demo.md)** — Stay in the lab. Replace `aapb` with `node tools/node_modules/ai-agent-playbook/bin/aapb.mjs` and pass `old` after the command, as in `migrate old --json` or `migrate rollback old --backup "<backup>" --json`.

```sh
aapb migrate --json
```

Read `conflicts` first. If it contains anything, **stop**. Check the original files for unknown layouts, changed management files or unreadable text. The starting note must be UTF-8 and at most 500,000 bytes.

If there are no conflicts, compare `mode` and `operations`.

| Mode | What to do |
| --- | --- |
| `current` with no operations | Keep using CURRENT.md. This is typical for a handwritten note without a manifest and for 1.3 minimal or standard projects. If the first line contains `aapb-review`, finish reviewing it in step 3. |
| `entrypoint` | You have START_HERE.md but no CURRENT.md. Applying creates a draft CURRENT.md with a link to the original. A manifest with `"lang": "ko"` selects Korean. |
| `layout` with two files | AAPB checked ownership and the stored hash for an older `structured` layout. Applying updates `manifest.json` and `.ai-agent-playbook-install.json` to describe a `minimal` layout. |

The old `migrate layout` command is retired. Existing notes, references and worklogs stay where they are.

## 2. Apply the plan you reviewed

**Back up the entire record folder**, including hidden and Git-ignored files. Rehearse on a separate copy first. Pause other writers during migration and rollback because files can change between the check and the write.

```sh
aapb migrate --apply --json
```

When `applied` is true, **save the exact `backup` value**. Each change gets a separate recovery file under `archive/`.

## 3. Check the result

```sh
aapb records read
aapb records validate --json
```

**Practicing rollback?** Go straight to step 4 before editing anything.

If CURRENT.md begins with `<!-- aapb-review: ... -->`, it is a draft. Check START_HERE.md against the current work. For example, an old note about an empty CSV still needs a browser test, even if the API test passed.

Record the verified decision, evidence and next check. Remove the review marker on the first line. Run `aapb migrate --json` again if you also need to convert the layout. AAPB waits until that marker is gone before offering the conversion.

## 4. Undo one migration

Use the **same project directory and record source**. A 2.x backup belongs to the directory where AAPB created it. Never use a rehearsal backup on the original project.

Replace `<backup>` with the trusted relative path from step 2, including `archive/`. Preview first.

```sh
aapb migrate rollback --backup "<backup>" --json
```

Continue only when the preview lists the expected files and no conflicts.

```sh
aapb migrate rollback --backup "<backup>" --apply --json
```

Check that the previous settings are back or that AAPB removed the untouched draft and kept START_HERE.md. If later edits block rollback, preserve both versions and compare them manually. If migration was interrupted, preview rollback with the backup named in the error.

### Other kinds of backup

- A backup from initial setup uses [bootstrap recovery](commands.md) with `aapb migrate bootstrap-rollback`.
- A workspace registry backup is for [workspace membership](workspaces.md).
- Numeric 1.3 layout backups retain their 1,000,000-byte recovery limit.
