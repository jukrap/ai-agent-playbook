# Share records across repositories

A workspace keeps common project records above explicitly registered member directories. It can include web, service, Android, and iOS repositories without moving their code or existing records. The workspace folder itself does not need Git.

## Hand off one change

For web and API folders in a single repository, one current document usually suffices. Keep a short reminder for any paused work. For separate repositories, confirm membership and select the code target before editing. Shared records identify the agreement, while each member's tests show what it actually implements.

Two apps opening the same directory see the same files. Assign one writer for CURRENT.md. A new worktree may have no local records, and a copied record can go stale. Pass only an approved summary with the target, base revision, uncommitted changes, next check and limits. Recheck the destination and return evidence to the original writer. Do not copy private history by default.

## Choose the members

For example, an existing project folder might contain:

```text
product/
  apps/web/
  services/api/
  mobile/android/
  notes/
```

Run `ai-agent-playbook bootstrap` in `product/` from an interactive terminal and choose **Shared workspace**. For a new workspace, folder preparation shows the parent folder and intended shared record location. Prepare or clone the child repositories yourself in that parent folder, using another terminal or file manager if needed, then choose **Find repositories**. AAPB creates `product/.ai-agent-playbook/` after final apply; you do not need to create the record folder, and AAPB does not move or clone repositories.

Select `apps/web` and `services/api`. Space checks a repository and Enter confirms the checked set. Discovery skips links and junctions and only scans a limited area. It never registers every candidate automatically. If the list is empty, prepare folders and rescan with `r`, or explicitly confirm an empty workspace. See [Keyboard controls](commands.md) for search and navigation.

Alternatively, run this preview from `product/`. Both member directories must exist. Explicit paths also work for folders without Git. Check the proposed members and the change to AGENTS.md. Replace `link` with `preserve` to leave that file alone.

```sh
ai-agent-playbook bootstrap --kind workspace --repo-path apps/web --repo-path services/api --records standard --exclude none --agents link --lang en --dry-run --json
```

When you rerun bootstrap, `--exclude none` can remove unchanged Git ignore rules that AAPB added for this target. Review the preview before applying it. Apply by repeating the first command without `--dry-run`. Then verify the registration.

```sh
ai-agent-playbook workspace list --json
ai-agent-playbook workspace check --json
```

Repeat `--repo-path` for each member. Bootstrap derives IDs from directory names. Look for `web` and `api` and verify their paths, especially if directory names repeat. `notes/` and `mobile/android/` are still outside this workspace.

The registry is `.ai-agent-playbook/workspace.json`. It records each member's ID, workspace-relative path, role, and existing local record location when present. An unrelated folder such as `notes/` does not become a member merely because it is below the workspace. Existing membership is preserved when bootstrap runs again; the guide does not offer a replacement registry or conversion to a single project. Use the management commands to change membership. When starting the guide from a registered member, confirm the shared workspace location before configuring its records.

## Manage membership

To register `mobile/android/`, preview the addition. Then repeat with `--apply` and check `aapb workspace list` for the new `android` entry.

```sh
ai-agent-playbook workspace add --id android --path mobile/android --role mobile --json
```

To remove the registration later, preview it separately.

```sh
ai-agent-playbook workspace remove --id android --json
```

`list` and `check` are read-only. `add` and `remove` preview by default. Review the result and repeat with `--apply` to make the change. Do not combine it with `--dry-run`. Use a unique lowercase hyphenated ID and an existing directory inside the workspace. Keep the returned registry backup. Review later membership changes before restoring anything. Removing registration preserves the repository and its records.

`workspace list` reports availability and warnings; `workspace check` fails for unavailable registered members. Correct moved paths deliberately, preserving local records and user edits. Links, junctions, overlapping members, and paths outside the workspace are not a way to extend membership.

## Select records separately from code

Starting at the workspace root or within a registered member resolves the common records by default. AAPB checks explicit registration while looking for an ancestor workspace; it does not treat every ancestor playbook as a project root.

```sh
ai-agent-playbook records status --view repositories --json
ai-agent-playbook records read --path CURRENT.md --record-source workspace --json
```

The next command only works if `apps/web/` already contains a local playbook with CURRENT.md. Registration alone creates no member files. Skip this step in a new workspace with only shared records.

```sh
ai-agent-playbook records read --path CURRENT.md --record-source repo:web --json
```

`--record-source repo:web` selects the existing local records of that registered member. No records are created or moved. A missing local source is an error. Use `workspace` for shared records. Repeat the same source with `migrate`, `migrate rollback` or `migrate bootstrap-rollback` when working with a [migration or backup](migration.md). Without a registered workspace, records are discovered in the exact project directory.

To find web decisions in **shared** records, use `aapb records search --query "CSV" --repo web --record-source workspace`. The `--repo` filter recognizes member tags, entries under `repos/web/` or the selected `repo:web` source. It may miss untagged older records. To search the member’s own folder, use `--record-source repo:web` instead. See [Durable records](durable-records.md) and [Response limits](record-responses.md).

## Select the repository for code and Git

Shared records do not select a code target. Before editing or running Git commands, choose a registered member and check its instructions, Git root, branch, local edits and remote. Review one repository at a time.

With [MCP](mcp-permission-model.md), use `recordSource` on the four record tools, `view: "repositories"` on status and `repo` on search. Requests remain within the registered workspace.

## Exclusions and recovery

Choose `local`, `shared`, `global`, or `none` for the location of the records. A common record folder outside a child Git repository does not need an ignore rule in that child. `shared` shares an ignore rule, not the record contents; `none` adds no rule. Existing tracked files remain tracked.

Local exclusion uses `info/exclude` in the Git repository containing the setup root, including nested folders and linked worktrees. Availability does not depend on a `.git` directory directly inside that root. If the parent folder is outside Git, the guide still shows local exclusion, disabled with a reason, and recommends no exclusion. Recommendations and current saved settings are separate from menu selection. Explicit `--exclude local` or `--local-only` retains its warning-and-skip behavior outside Git. Linked worktrees may share the exclude file.

Keep any journal returned after an exclusion or AGENTS change for [bootstrap rollback](migration.md). Preserve the workspace registry backup separately. Never pass that registry backup as the journal.
