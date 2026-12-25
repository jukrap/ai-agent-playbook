# Repository context

AAPB helps a new session resume a project from ordinary files. Start with the [README](README.md) or choose a task in the [documentation map](docs/README.md).

## Terms

| Term | Meaning |
| --- | --- |
| CURRENT.md | The current goal, verified scope, next check and links to evidence |
| Knowledge | A reusable decision with its sources, limits and exceptions |
| Worklog | A dated account of a significant change, test, failure or handoff |
| Workspace | A shared record location with explicitly registered repositories |
| Managed file | A file whose ownership and expected hash are recorded by AAPB |
| Host | The application that runs the agent, edits files and schedules work |

## Design intent

The basic workflow needs only an editor. The Node CLI adds setup, workspace registration, record authoring, search, validation and [migration](docs/migration.md). It has no required third-party runtime packages. The [optional MCP server](docs/mcp-permission-model.md) exposes four read-only record tools.

Keep evidence close to the decision it supports. Distinguish a setting from an observed result, and a scoped search from a full check. Preserve existing records and test recovery before changing a layout. [Maintenance](docs/maintenance.md) covers repository changes and release checks.
