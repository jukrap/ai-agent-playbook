# Share records across repositories

[All guides](README.md) · [Korean](../translations/ko/docs/workspaces.ko.md)

**One repository with web and API folders?** Use [single-project setup](commands.md#setup-options). A workspace helps when separate repositories need one place to record a decision and link evidence from each team.

[Choose members](#choose-the-members) · [Read shared or local notes](#select-records-separately-from-code) · [Add or remove a member](#manage-membership)

## Hand off one change

Suppose a CSV export with no rows should still include the header. Put that decision in the shared CURRENT.md, link the API test that checks the header, then leave a next step for the web app to verify the download.

The example uses two existing repositories, `apps/web` and `services/api`. The parent directory can be outside Git. Only the two selected folders will share the records.

```text
product/
  apps/web/
  services/api/
  mobile/android/
  notes/
```

## Choose the members

Start in `product/`. Choose **one** of the two setup methods below. Both create `product/.ai-agent-playbook/` after you confirm. AAPB leaves child repositories in place. Prepare or clone the repositories yourself.

### Use the interactive guide

```sh
aapb bootstrap --interactive --lang en
```

1. Choose **Shared workspace** and confirm the parent and record folders.
2. Choose **Find repositories**. Press Space on `apps/web` and `services/api`, then Enter. Only checked folders count.
3. Review the two members, Git rules and AGENTS.md instructions before applying. [2.1.0](versions/2.1.0.md) includes one shared GUIDE.md and skips the layout question.

If a folder is missing, prepare it in another terminal and press `r` to rescan. Discovery skips links and junctions and has a scan limit. You can confirm an empty workspace and register members later. See [keyboard controls](commands.md#keyboard-controls).

### Use explicit paths

Preview first. Explicit paths can also select existing folders without Git. This example assumes the parent is outside Git and adds a link to the shared records in the parent AGENTS.md. Switch `link` to `preserve` to leave it alone.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang en --dry-run
```

If the preview matches your intent, apply the same choices. Repeat any edits you made above.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang en
```

### Verify either setup

```sh
aapb workspace list
aapb workspace check
```

Look for `web` → `apps/web` and `api` → `services/api`. Check the paths when two folders have the same name. AAPB derives IDs from directory names. Neither `notes/` nor `mobile/android/` is registered yet.

`.ai-agent-playbook/workspace.json` stores the IDs, paths, roles and any existing local record locations. Running bootstrap again preserves the registry. Starting the guide in a member can take you to the shared setup, so confirm the location before changing settings.

## Select records separately from code

Run these from `product/` or inside either registered member. Both start with shared records. Outside a registered workspace, AAPB checks the directory you selected.

```sh
aapb records status --view repositories --json
aapb records read --record-source workspace
```

**Find web decisions in shared records**

Follow the links in CURRENT.md first. If a decision is missing, search shared knowledge.

```sh
aapb records search --query "CSV" --path knowledge --repo web --record-source workspace
```

`--repo web` filters by member tags or the `repos/web/` path. It also recognizes records from a selected `repo:web` source. If older entries lack tags, remove `--repo web`. Remove `--path knowledge` to include other paths such as `repos/web/`.

**Open the web repository's own records**

Only try this if `apps/web/` already has a local playbook with CURRENT.md. Registering a member creates no files there. A missing local source returns an error.

```sh
aapb records read --record-source repo:web
aapb records search --record-source repo:web --query "CSV"
```

Keep the same `--record-source` on each [migration or rollback](migration.md). In [MCP](mcp-permission-model.md), use `recordSource` on all four tools, `view: "repositories"` on status and `repo` on search. See [filing records](durable-records.md) and [continuing results](record-responses.md).

## Manage membership

To register `mobile/android/`, preview the change from `product/`. Give each member a unique lowercase ID. Use hyphens between words. Paths must be existing directories inside the workspace. Links, junctions and overlapping members are rejected.

```sh
aapb workspace add --id android --path mobile/android --role mobile --json
```

Check the proposed path and ID, then apply.

```sh
aapb workspace add --id android --path mobile/android --role mobile --apply --json
aapb workspace list
```

To preview removing this registration later, run the following command. Add `--apply` only if you want to unregister it. The code and records stay in place.

```sh
aapb workspace remove --id android --json
```

`list` shows availability and warnings. `check` fails when a registered member is unavailable. Both are read-only. Check for moved folders before changing membership.

## Select the repository for code and Git

To fix the API in this example, open `services/api/`. Check its instructions, Git root, branch, local edits and remote before changing code. Reading shared records does not authorize work in every member.

If two apps work on the same folder, choose one writer for CURRENT.md. A new worktree may lack local records. Share only an approved summary of the target, base revision, local edits, next check and limits. Recheck the destination and return test results to the writer.

## Exclusions and recovery

- Shared records outside the child repositories need no ignore rule in those repositories. If the parent itself uses Git, review [all four exclusion modes](commands.md#setup-options) before choosing `none`. It can remove unchanged rules previously added by AAPB.
- Keep the registry backup returned by a membership change. Check later edits before restoring it. [Bootstrap rollback](migration.md) uses its own journal for exclusion or AGENTS.md changes. The two backup formats are separate.
