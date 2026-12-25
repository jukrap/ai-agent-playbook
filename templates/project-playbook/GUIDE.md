# Where to keep records

Start with `CURRENT.md` and follow the relevant links. Use these suggestions only when choosing a location. Paths start in this records folder. Keep existing files in place and create folders as needed. Custom subfolders are welcome.

| Folder | What belongs here |
| --- | --- |
| `knowledge/` | Reusable rules and terms, including existing topic files |
| `knowledge/decisions/` | Adopted decisions and their rationale |
| `knowledge/architecture/` | Components, boundaries and dependencies |
| `knowledge/research/` | Open investigations and comparisons |
| `worklogs/` | Dated work and verification results under `YYYY-MM/` |
| `plans/` | Work still to do |
| `notes/` | Personal ideas and drafts |
| `references/` | Original sources to reuse |
| `artifacts/` | Outputs worth keeping |
| `artifacts/screenshots/` | Screen captures |
| `artifacts/snapshots/` | State dumps for reproduction or recovery |
| `artifacts/reports/` | Finished reports |
| `archive/` | Long-term storage in a separate subfolder. Preserve recovery journals. |
| `archive/legacy/` | Old versions and packages |
| `cache/` | Material you can regenerate |
| `cache/tools/` | Reinstallable personal tools under `<tool>/<version>/` |
| `tmp/` | Disposable intermediate files |

For worklogs, use the valid `recordPaths.worklogs` in `manifest.json` first. If unset, use an existing `workflows/worklogs/`, otherwise `worklogs/`.

Check all of `knowledge/` for relevant decisions. Mark proposals, adopted and retired decisions. Link replacements and dated evidence. Compare with the code and report unresolved conflicts. A folder name or timestamp cannot settle them.

Summarize large files in the worklog and link them with relative paths. Keep secrets out of records and back up private files separately. Verify tool sources and versions before installation. Manage shared tools as project dependencies.
