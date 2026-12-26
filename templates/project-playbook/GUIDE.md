# Where to keep project records

Start with `CURRENT.md` and follow its links. Use this guide when saving new material. Paths are relative to this folder. Keep existing files in place and create only the directories you need. You can add your own subdirectories.

## Decisions and work in progress

| Directory | Contents |
| --- | --- |
| `knowledge/` | Shared rules, terminology and existing topic documents |
| `knowledge/decisions/` | Accepted decisions, alternatives and rationale |
| `knowledge/architecture/` | Components, interfaces and dependencies |
| `knowledge/research/` | Research and comparisons |
| `worklogs/` | Dated changes and checks grouped by `YYYY-MM/` |
| `plans/` | Work still to do |
| `notes/` | Personal notes and drafts |
| `references/` | Original reference material |

For work logs, use the valid `recordPaths.worklogs` path in `manifest.json` if set. Otherwise keep using `workflows/worklogs/` if it exists. New projects use `worklogs/`.

Look across `knowledge/` for past decisions. Mark each as proposed, accepted or retired. Link replacements and dated evidence. If records disagree, check the code and report unresolved differences. A recent date or directory name alone can't establish approval.

## When the current note gets long

Keep the next action, constraints and open questions easy to find in `CURRENT.md`. Save the history in a dated work log and link to it from the note. If two checks disagree, say what each one tested and what still needs confirmation.

If you need a snapshot, keep the original intact. Relative links resolve from the file's location. Before moving a note, try the move on a copy. Check links from the new location and links pointing to the old one. Reopen the note and follow the links you need to resume work.

## Outputs, archives and temporary files

| Directory | Contents |
| --- | --- |
| `artifacts/` | Outputs worth keeping |
| `artifacts/screenshots/` | Screenshots |
| `artifacts/snapshots/` | Saved state for reproduction or recovery |
| `artifacts/reports/` | Reports |
| `archive/` | Long-term records grouped by topic. Preserve recovery journals. |
| `archive/legacy/` | Older versions and packages |
| `cache/` | Files you can regenerate |
| `cache/tools/` | Reinstallable personal tools under `<tool>/<version>/` |
| `tmp/` | Temporary working files |

Summarize large files in the work log and link to them with relative paths. Leave out secrets. Back up private records separately. Check the source and version before installing tools. Manage shared tools as project dependencies.
