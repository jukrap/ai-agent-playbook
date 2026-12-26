# Markdown templates

[Quick start](../docs/quick-start.md) · [Korean](../translations/ko/templates/README.ko.md)

To start without the CLI, create `.ai-agent-playbook/` at the project root. Decide who can read the folder before adding project details. Copy [CURRENT.md](project-playbook/CURRENT.md) into it and replace the prompts with your own note. You don't need a manifest for a handwritten note.

| Template | When to use it |
| --- | --- |
| [GUIDE.md](project-playbook/GUIDE.md) | Put this beside `CURRENT.md` to help contributors choose where to save new records. If you skip it, remove the reference from your note. |
| [Project instructions](agents/README.md) | Tell an agent how to find and update the note. Keep existing project rules. |
| [Work log](record-artifacts/worklog.md) | Document a change and the checks you ran. |
| [Knowledge record](record-artifacts/knowledge.md) | Explain a decision, its scope and the evidence behind it. |

The CLI fills in `{{metadata}}` and `{{title}}` when you run `aapb worklog new` or `aapb knowledge new`. For a handwritten file, omit the metadata placeholder and supply your own heading. [Login example](../examples/continuity/README.md) · [Record locations](../docs/structured-playbook-layout.md)
