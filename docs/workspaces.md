# Share records across repositories

[All guides](README.md) · [Korean](../translations/ko/docs/workspaces.ko.md)

A workspace gives registered repositories one shared `CURRENT.md` and one place to store decisions and evidence. For a project in one repository, use [single-project setup](commands.md#setup-options).

[Set up members](#choose-the-members) · [Select a record source](#select-records-separately-from-code) · [Manage membership](#manage-membership)

<a name="hand-off-one-change"></a>

## Prepare existing repositories

This example shares records between `apps/web/` and `services/api/`. Prepare those repositories before setup. The parent `product/` can be outside Git. The other directories remain outside the workspace until registered.

```text
product/
  apps/web/
  services/api/
  mobile/android/
  notes/
```

## Choose the members

From `product/`, use one of the following methods to create `product/.ai-agent-playbook/`. Setup uses the repositories in their existing locations.

### Use the interactive guide

```sh
aapb bootstrap --interactive --lang en
```

1. Choose **Shared workspace** and confirm the parent and record folders.
2. Choose **Find repositories**. Press Space on `apps/web` and `services/api` to check them, then press Enter. AAPB registers the checked folders.
3. Review the members, Git exclusions and `AGENTS.md` changes before applying. Since [2.1.0](versions/2.1.0.md), the wizard skips the layout question and includes a shared `GUIDE.md`.

Discovery is bounded and skips symlinks and junctions. If a folder is missing, prepare it in another terminal and press `r` to rescan. You can also confirm an empty workspace and register members later. See [keyboard controls](commands.md#keyboard-controls).

### Use explicit paths

An explicit path can point to an existing folder without Git. This example assumes the parent folder is outside Git and adds the shared record link to the parent `AGENTS.md`. Use `--agents preserve` to keep the parent instructions as written.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang en --dry-run
```

Check the preview, then apply the same options. Repeat any options you changed in the preview.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang en
```

### Verify either setup

```sh
aapb workspace list
aapb workspace check
```

Check that `web` points to `apps/web` and `api` to `services/api`. Verify both the ID and path when folder names repeat. This example registers those two folders.

`.ai-agent-playbook/workspace.json` stores IDs, relative paths, roles and existing member-local record locations, if found. Bootstrap preserves an existing registry. Starting setup from a registered member can open the parent workspace setup. Check the target before applying.

## Select records separately from code

Run these commands from `product/` or a registered member. The default source is the shared record folder. Outside a registered workspace, AAPB looks for records at the selected project path.

```sh
aapb records status --view repositories --json
aapb records read --record-source workspace
```

| Option | Effect |
| --- | --- |
| `--record-source workspace` | Selects the shared record folder. |
| `--repo web` | Filters search results by the `web` tag or the `repos/web/` record path. It also accepts records from the selected `repo:web` source. |
| `--record-source repo:web` | Selects existing local records for `web`. AAPB reports an error when a read targets a missing local source. |

Follow links in the shared `CURRENT.md` first. To find a web-related decision, search for a term used by that decision.

```sh
aapb records search --query "session-expiry" --path knowledge --repo web --record-source workspace
```

Remove `--repo web` to include older records without a repository tag. Remove `--path knowledge` to cover other paths such as `repos/web/`.

To read a member's existing `CURRENT.md`, select its local source. Registering a member creates no record files in that repository.

```sh
aapb records read --record-source repo:web
aapb records search --record-source repo:web --query "session-expiry"
```

Use the same record source for every [migration and rollback](migration.md). [MCP](mcp-permission-model.md) uses `recordSource` across all four tools, `view: "repositories"` on status and `repo` on search. See [worklogs and decisions](durable-records.md) and [paging through results](record-responses.md).

## Manage membership

Run membership commands from `product/`. Give each member a unique lowercase ID of up to 64 characters, starting with a letter or digit. Use hyphens between words. The path must point to an existing folder inside the workspace. AAPB rejects links, junctions and duplicate or overlapping member paths.

Preview adding `mobile/android/`.

```sh
aapb workspace add --id android --path mobile/android --role mobile --json
```

Check the path and ID, then apply and list the registry.

```sh
aapb workspace add --id android --path mobile/android --role mobile --apply --json
aapb workspace list
```

Preview removing the member with the following command. To apply, repeat it with `--apply`. The command removes the registration and preserves the member's code and records.

```sh
aapb workspace remove --id android --json
```

`list` reports availability and warnings. `check` fails when it reports warnings, for example because a member directory or a registered local record folder is missing. Both commands are read-only. Check whether a directory moved before changing the registry.

## Select the repository for code and Git

For an API change in this example, work in `services/api/`. Before editing, check that repository's instructions, Git root, branch, local changes and remote. Shared records describe the work. Apply changes only to the repository in scope.

Choose one writer for the shared `CURRENT.md`. A new worktree may lack local records. Share the approved summary of the target, base revision, local changes, next check and constraints. Verify the destination and send test results to the writer.

## Exclusions and recovery

- When the shared record folder is outside the child repositories, their ignore rules need no change. If the parent is inside Git, review the [four exclusion modes](commands.md#setup-options) before choosing `none`. That choice can remove unchanged rules previously added by AAPB.
- Keep the registry backup returned by a membership change under `archive/`. Compare it with the current `workspace.json` and preserve later changes when manually restoring the relevant entries. Then run `aapb workspace check`.
- To recover changes to exclusions or `AGENTS.md`, use the separate [bootstrap recovery journal](migration.md#other-kinds-of-backup).
