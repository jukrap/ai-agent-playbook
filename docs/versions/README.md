# AAPB version guides

[Changelog](../../CHANGELOG.md) · [All guides](../README.md) · [Korean](../../translations/ko/docs/versions/README.ko.md)

Use the [quick start](../quick-start.md) to set up a project, or try the CLI in a [separate installation](../demo.md). If you maintain an MCP integration, review the [2.2.0 compatibility changes](2.2.0.md) before upgrading.

<a name="which-version-are-you-coming-from"></a>

## Check the installed version

See the [benchmarks](../benchmarks.md) for package sizes, handoff tests, search results and model usage. Before migrating records, check the [rollback tests between 2.2.0 and 2.3.0](../benchmarks.md#migration-checks).

Run this in the terminal you use for the project.

```sh
aapb --version
```

Your app can launch a separate copy. If you use MCP, check the executable and launch arguments in the app settings as well.

| Version | Changes and upgrade guidance |
| --- | --- |
| [2.4.0](2.4.0.md) | Working-scope validation, filtered issue pages and optional hashes for large managed files. [Test results](../benchmarks.md#validation-24) |
| [2.3.0](2.3.0.md) | Migration previews, record diagnostics and older decisions. |
| [2.2.0](2.2.0.md) | MCP search defaults, response changes and restoring a 2.1.0 server. |
| [2.1.0](2.1.0.md) | Record guide, file-based text search and setup rollback. |
| [2.0.0](2.0.0.md) | Project setup, script updates and migration from 1.x. |
| [1.3.0](1.3.0.md) | The `light` profile and existing skill installations. |
| [1.2.0–1.2.2](1.2.x.md) | Shared workspace records and repository-specific notes. |
| [1.1.0](1.1.0.md) | MCP servers configured with `--with-ast`. |
| [1.0.0](1.0.0.md) | Older handoffs and scheduled jobs inherited from 0.5. |
| [0.5.11 source](https://github.com/jukrap/ai-agent-playbook/tree/v0.5.11) | Original task runner and automation hooks. |

## Version and compatibility policy

**2.2.0 is a one-time exception.** Several [MCP changes](2.2.0.md) break the documented 2.1 response contract within 2.x. If you need the complete 2.1 response, pin the server to `ai-agent-playbook@2.1.0`. A range such as `@2` can select a later release.

Releases after 2.2.0 follow [Semantic Versioning](https://semver.org/). Patches fix bugs compatibly. Minor releases can add compatible features or announce deprecations. Breaking a guarantee below requires a major release. Version guides document the impact, upgrade steps and recovery.

| Surface | Compatibility within a major version after 2.2.0 |
| --- | --- |
| Records | Supported layouts and Markdown remain readable. Conversions require an explicit command. Updating the package alone leaves project records intact. |
| CLI | Documented commands, options, defaults, exit status meanings and JSON field types, presence rules and meanings. |
| MCP | Documented tool names, arguments, defaults, read-only scope, record sources and response field contracts. These cover search units, exact reads, errors, warnings, scan completeness and continuation rules. |

Clients should ignore new fields, tolerate new diagnostic codes and check whether optional fields are present. Human-readable text, tool descriptions, internal modules, JSON key order and page boundaries can change. Pass cursors through without inspecting them. Start at the first page when changing the version, record source, scope or view. The package and record schema have separate versions.

<a name="do-i-need-to-convert-my-records"></a>

## When to migrate records

- **`minimal` or `standard` with `CURRENT.md`.** Keep the files. If several repositories share records, verify the [record source](../workspaces.md).
- **`START_HERE.md` only, or a managed `structured` layout.** Back up the entire record directory, including ignored files. [Preview migration and rehearse rollback](../migration.md) on a copy.
- **A script still calls a 1.x command.** Keep [1.3.0 separately](../lifecycle.md). Record migration leaves installed skills and app settings in place.
