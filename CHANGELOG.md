# Changelog

[Version guides](docs/versions/README.md) · [Installation](docs/lifecycle.md) · [Korean](translations/ko/CHANGELOG.ko.md)

Dates follow the [npm registry](https://registry.npmjs.org/ai-agent-playbook) in UTC.

## 2.2.0

[Update an MCP integration or restore 2.1.0](docs/versions/2.2.0.md) · [Version policy](docs/versions/README.md#version-and-compatibility-policy)

- **Breaking MCP change within 2.x.** The same `mcp` command now returns one search result per file by default, with up to eight line numbers. Set `"view":"results"` for individual matching lines. Restart searches without old cursors.
- Completed scans return fewer statistics. Search excerpts include clipping fields only when shortened. Check clients that read those fields even with `results`. Warnings, incomplete scan details, exact reads, CLI defaults and project records are unchanged.

## 2.1.0

[What changed in 2.1.0 and how to undo setup changes](docs/versions/2.1.0.md)

- **Setup** adds an editable GUIDE.md alongside CURRENT.md. The wizard skips the layout question. A saved `standard` layout or `--records standard` still includes both extra writing guides. Existing 2.0 records need no migration.
- **Plain-text search** shows the first matching line per file and a count when several lines match. Use `--view results` for individual lines. JSON and MCP still return lines by default.
- **Large collections of screenshots** no longer consume the 2,000-entry traversal allowance. Regular files with unsupported extensions have a separate limit of 10,000. Check `scan.complete` before relying on the counts.

## 2.0.0 · 2026-12-25

AAPB now focuses on the project records you take from one session to the next. **Upgrading the CLI leaves your records, installed skills and app settings in place.**

[Why 2.0 changed](docs/versions/2.0.0.md) · [Migration and rollback](docs/migration.md) · [Release files](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.0.0)

### Breaking changes

| If you used… | What to change |
| --- | --- |
| `bootstrap --yes` | New projects default to `minimal`. Add `--records standard` for both writing guides. Git exclusions default to local inside Git and none outside it. |
| `migrate layout` | Run `aapb migrate --json` for a preview. Review the plan before adding `--apply`. |
| MCP with code search | Install the [MCP dependencies](docs/mcp-permission-model.md) alongside AAPB. Remove `--with-ast` and `aapb_ast_search`. Four read-only record tools remain. |
| 1.x skills or automation | Keep [1.3.0 separately](docs/lifecycle.md) for skill management, bundled references, adapters, Python and AST tools, Forge, writing checks or UI diagnostics. |

### Added

- **Quick setup** for new single projects. You can review changes before applying them. Existing projects open with their saved settings.
- **Focused search** with `--scope working` for CURRENT.md, knowledge and worklogs. Omit the option to include older material.
- **Migration preview and rollback** for older handoffs and managed layouts. Rollback checks for edits made after migration.
- **Command help and readable summaries.** Try `aapb records search --help`. In a terminal, `--lang ko` alone still allows questions. Use `--json` for scripts.

## 1.x

| Version | Date | Highlights |
| --- | --- | --- |
| [1.3.0](docs/versions/1.3.0.md) | 2026-09-19 | Added the single-skill `light` profile and checked replacements before removing old copies. |
| [1.2.2](docs/versions/1.2.x.md) | 2026-09-09 | Added an editable setup review. Fixed worklog filters and Windows path matching. |
| [1.2.1](docs/versions/1.2.x.md) | 2026-09-08 | Fixed checks for Windows short paths during setup and recovery. |
| [1.2.0](docs/versions/1.2.x.md) | 2026-09-08 | Added shared workspaces, guided setup, monthly worklogs and topic notes. |
| [1.1.0](docs/versions/1.1.0.md) | 2026-09-06 | Restored optional read-only code search using syntax trees. |
| [1.0.0](docs/versions/1.0.0.md) | 2026-09-05 | Introduced portable records and four MCP tools. Retired the built-in task runner and scheduler. |

[Full history through 1.3.0](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/CHANGELOG.md) · [All releases](https://github.com/jukrap/ai-agent-playbook/releases)
