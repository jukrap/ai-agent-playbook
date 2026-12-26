# Changelog

[Version guides](docs/versions/README.md) · [Installation](docs/lifecycle.md) · [Korean](translations/ko/CHANGELOG.ko.md)

Release dates use the UTC publication date in the [npm registry](https://registry.npmjs.org/ai-agent-playbook).

## 2.4.0 · 2026-12-26

- Validate active records with `--scope working`, or page through issues other than `managed-modified` with `--view other-issues`. Both options are available in the CLI and MCP.
- Continue checking managed files after a read failure. Flag managed edits that match the saved hash after changing only the UTF-8 BOM or LF/CRLF line endings.
- Compare oversized managed files with their installation hashes using `--hash-large` or MCP `hashLarge`. Skipped text checks still produce warnings.
- Skip link examples in Markdown code and check links after fenced blocks in lists. Recognize Markdown and JSON extensions regardless of case.
- Report conflicting installation hashes for the same path as `invalid-marker` and mark the scan incomplete.
- Explain how to refresh a handoff and check links before moving old records.

[Read the 2.4.0 guide](docs/versions/2.4.0.md) · [Validation results](docs/benchmarks.md#validation-24)

## 2.3.0 · 2026-12-26

- Preview recovery file creation and see which drafts still need review.
- Locate older decisions from the record inventory. Search defaults stay the same.
- See managed edits separately in the CLI and get clearer file access errors in CLI and MCP results.

[Read the 2.3.0 guide](docs/versions/2.3.0.md)

<a name="220"></a>

## 2.2.0 · 2026-12-26

- **Breaking MCP change within 2.x.** Search over the existing `aapb mcp` command defaults to one result per file with up to eight matching line numbers. For individual lines, pass `"view":"results"` and start the query again without its old cursor.
- **Compact MCP responses.** Complete scans return fewer statistics, and search excerpts include clipping fields only when shortened. These rules apply to both search views. Incomplete scans retain detailed diagnostics. Warnings, exact reads, CLI defaults and project records keep their existing behavior.

[Update an MCP integration or restore 2.1.0](docs/versions/2.2.0.md) · [Version policy](docs/versions/README.md#version-and-compatibility-policy)

<a name="210"></a>

## 2.1.0 · 2026-12-25

- **Setup.** Creates an editable `GUIDE.md` next to `CURRENT.md` and skips layout selection in the wizard. A saved `standard` layout or explicit `--records standard` includes the two extra writing guides. Existing 2.0 records require no migration.
- **Plain-text search.** Shows the first matching line per file and counts matching lines when there is more than one. Use `--view results` for individual matches. In 2.1.0, JSON and MCP default to individual lines.
- **Search limits.** Regular files with unsupported extensions, including screenshots, count toward a separate 10,000-file limit. The general traversal allowance is 2,000 entries. Check `scan.complete` before relying on counts.

[Preview the guide and undo a trial setup](docs/versions/2.1.0.md)

## 2.0.0 · 2026-12-25

AAPB 2 uses `CURRENT.md` as the entry point for resuming work. Upgrading the CLI preserves project records, installed skills and app settings.

[2.0 upgrade guide](docs/versions/2.0.0.md) · [Migration and rollback](docs/migration.md) · [Release files](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.0.0)

### Breaking changes

| Previous workflow | Upgrade action |
| --- | --- |
| `bootstrap --yes` | New projects default to `minimal`. Add `--records standard` for both writing guides. By default, setup uses local exclusions inside Git and creates no exclusion outside it. |
| `migrate layout` | Run `aapb migrate --json` to preview the plan. After review, add `--apply` to apply it. |
| MCP with code search | Install the [MCP dependencies](docs/mcp-permission-model.md) alongside AAPB. Remove the `--with-ast` argument and the `aapb_ast_search` permission. Four read-only record tools are available. |
| 1.x skills and automation | Keep [1.3.0 separately](docs/lifecycle.md) for skill management, bundled references, adapters, Python and AST tools, Forge, writing checks and UI diagnostics. |

### Added

- **Quick setup** previews changes for new single projects. Existing projects open with their saved settings.
- **Working search scope** covers `CURRENT.md`, knowledge and worklogs when you pass `--scope working`. Omit the option to search older material too.
- **Migration and rollback previews** cover older handoffs and managed layouts. Rollback checks for later edits.
- **Command help and text summaries.** See `aapb records search --help`. In a terminal, `--lang ko` alone still allows prompts. Use `--json` for scripts.

## 1.x

| Version | Date | Highlights |
| --- | --- | --- |
| [1.3.0](docs/versions/1.3.0.md) | 2026-09-19 | Added the single-skill `light` profile. Profile migration verified replacements before removing old copies. |
| [1.2.2](docs/versions/1.2.x.md) | 2026-09-09 | Made the final setup review editable and fixed worklog filters and Windows path matching. |
| [1.2.1](docs/versions/1.2.x.md) | 2026-09-08 | Fixed checks for Windows short paths during setup and recovery. |
| [1.2.0](docs/versions/1.2.x.md) | 2026-09-08 | Added shared workspaces, guided setup, monthly worklogs and topic notes. |
| [1.1.0](docs/versions/1.1.0.md) | 2026-09-06 | Restored optional read-only code search using syntax trees. |
| [1.0.0](docs/versions/1.0.0.md) | 2026-09-05 | Introduced portable records and four MCP tools. Retired the built-in task runner and scheduler. |

[Full history through 1.3.0](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/CHANGELOG.md) · [All releases](https://github.com/jukrap/ai-agent-playbook/releases)
