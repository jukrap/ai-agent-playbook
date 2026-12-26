<a name="move-existing-records-to-aapb-2"></a>

# Migrate existing records to AAPB 2

[All guides](README.md) · [Korean](../translations/ko/docs/migration.ko.md)

Preview migration before applying it. A project with a readable `CURRENT.md` may already be ready to use. Handle [CLI updates, 1.x skills and MCP](lifecycle.md) separately.

[AAPB 2.2.0](versions/2.2.0.md) reads existing 2.0 records in place. To add a missing `GUIDE.md`, use the [bootstrap preview](lifecycle.md#keep-using-a-20-project).

<a name="1-find-out-what-would-change"></a>

**Upgrading from 2.3.0 to 2.4.0?** Keep your records in place. You can use the new validation options without rerunning migration. [Validation and rollback](versions/2.4.0.md)

## 1. Preview migration

Run AAPB 2.x from the project folder.

```sh
aapb --version
aapb records status --json
```

Check `layout` and `entrypoint`. If `layout` is `missing`, check the target path. Use [bootstrap](quick-start.md) to start a new set of records.

| Context | Command options |
| --- | --- |
| [Shared workspace](workspaces.md) | To use a registered repository's own records, add `--record-source "repo:<id>"` to every status, read, validation, migration and rollback command. Replace `<id>` with the registered ID. |
| [Practice folder](demo.md) | Stay in the lab and use `node tools/node_modules/ai-agent-playbook/bin/aapb.mjs` in place of `aapb`. Pass `old` as the project path, as in `migrate old --json` or `migrate rollback old --backup "<backup>" --json`. |

```sh
aapb migrate --json
```

Check `conflicts` first. If the list contains an entry, stop and inspect the originals. AAPB requires a readable UTF-8 entrypoint of at most 500,000 bytes and can report conflicts for unrecognized layouts or changed management files.

| Preview | Action |
| --- | --- |
| `current` with an empty `operations` list | Continue using `CURRENT.md`. This is typical for a handwritten record without a manifest and for 1.3 `minimal` and `standard` projects. If the first line has an `aapb-review` marker, finish reviewing it in step 3. |
| `entrypoint` | The project has `START_HERE.md`. Applying creates a draft `CURRENT.md` with a link to the original. A manifest with `"lang": "ko"` selects Korean. |
| `layout` with two operations | AAPB verified ownership and stored hashes for a legacy `structured` layout. Applying changes the layout to `minimal` in `manifest.json` and `.ai-agent-playbook-install.json`. |

The former `migrate layout` subcommand is retired. Migration preserves existing worklogs, references and notes, including `START_HERE.md` and `GUIDE.md`.

In [2.3.0](versions/2.3.0.md), `backupPlanned: true` means that applying the plan will also create a recovery file in `archive/`. Its path appears in `backup` after the write. If `reviewPending: true` appears, either the plan creates a draft or the existing `CURRENT.md` still has its review marker.

If you see `reviewMarkerInvalid: true`, check the incomplete review marker on the first line of `CURRENT.md`. Compare the draft with its source before correcting the marker. In this case, even `migrate --apply` leaves the files alone. The flag alone does not fail validation or change the exit code.

## 2. Apply the plan you reviewed

Run `aapb records validate --json` and keep the result privately for comparison. If `page.nextCursor` has a value, [read all pages](record-responses.md). A `managed-modified` issue means a file differs from its installation copy. Check those edits before continuing.

Back up the whole record folder, including hidden and Git-ignored files. Rehearse on a separate copy first. Pause other writers while applying or undoing a migration, since files can change between verification and a write.

```sh
aapb migrate --apply --json
```

When `applied` is true, save the exact `backup` path returned by the command. Each applied migration creates a recovery file under `archive/`.

## 3. Check the result

```sh
aapb records read
aapb records validate --json
```

Compare the validation results by `path` and `code`. For example, if the same four files still have `managed-modified` and one file now has `missing-link`, investigate the new link issue and preserve the four edits. Compare warning paths too. If either scan is incomplete, you can't establish that all other records are unchanged.

During a rollback rehearsal, go straight to step 4 before editing any files.

**Check the first line even if validation passes.** A new `CURRENT.md` can still be a draft when `aapb migrate --json` reports `"mode":"current"` and `records validate` reports `"ok":true`. Those checks can't tell whether someone has verified the decisions in the file.

If the first line of `CURRENT.md` is `<!-- aapb-review: ... -->`, compare the draft and `START_HERE.md` with the current project. Update the draft with verified decisions, links to evidence and the next action, then remove the review marker. If the layout also needs conversion, run `aapb migrate --json` again. AAPB waits until the review marker is removed before offering layout conversion.

## 4. Undo one migration

Use the same project directory and record source as the original migration. A 2.x recovery file is tied to the record directory where AAPB created it. Keep your rehearsal backup with the rehearsal copy.

Replace `<backup>` with the trusted relative path from step 2, including `archive/`. Preview rollback first.

```sh
aapb migrate rollback --backup "<backup>" --json
```

Continue when the preview lists the expected files and no conflicts.

```sh
aapb migrate rollback --backup "<backup>" --apply --json
```

Verify that the previous management files returned or that the untouched draft was removed and `START_HERE.md` was preserved. If later edits block rollback, keep both versions and compare them manually. If migration was interrupted, preview rollback with the backup path reported in the error.

### Other kinds of backup

| Backup | Recovery |
| --- | --- |
| Bootstrap recovery journal | Use `aapb migrate bootstrap-rollback`. See [bootstrap recovery](commands.md#migrate-and-recover). |
| Workspace registry backup | Follow [workspace membership guidance](workspaces.md#exclusions-and-recovery). |
| Numeric 1.3 layout backup | The original 1,000,000-byte recovery limit applies. |
