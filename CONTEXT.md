# Repository context

AI Agent Playbook (AAPB) gives a new session a place to find the current decision, the evidence behind it, and the next check. Start with the [README](README.md) or find a guide in the [documentation index](docs/README.md).

## Terms

| Term | Meaning |
| --- | --- |
| `CURRENT.md` | The entry point for the current goal, verified scope, next check, and links to evidence |
| `GUIDE.md` | A guide to choosing where to save a record, available since 2.1 |
| Knowledge | A decision worth reusing, with its sources, scope, and exceptions |
| Worklog | A dated record of a significant change, test, failure, or handoff |
| Workspace | A shared record location for explicitly registered repositories |
| Managed file | A file whose ownership and expected hash AAPB records |
| Host | The application that runs the agent, edits files, and schedules work |

## Design intent

An editor is enough to read and maintain project records. The Node CLI handles setup, workspace registration, record authoring, search, validation, and [migration](docs/migration.md). The core CLI has no required third-party runtime packages. An [optional MCP server](docs/mcp-permission-model.md) gives a connected host four read-only record tools.

Open `CURRENT.md` and follow its evidence links. If a link is missing, [search the records](docs/commands.md) and verify that the decision still applies. Before changing the layout, preserve the records and test recovery on a copy. See [Maintenance](docs/maintenance.md) for changes to this repository and the checks to run before release.
