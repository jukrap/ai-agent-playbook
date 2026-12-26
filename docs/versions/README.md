# AAPB version guides

[Changelog](../../CHANGELOG.md) · [All guides](../README.md) · [Korean](../../translations/ko/docs/versions/README.ko.md)

**New to AAPB?** Start with the [quick start](../quick-start.md) or [try a separate installation](../demo.md). See [what changed in 2.2.0](2.2.0.md). See [2.0.0](2.0.0.md) for the earlier setup and search behavior.

## Which version are you coming from?

Run this in the terminal you use for the project.

```sh
aapb --version
```

An app can launch its own copy of AAPB. If you use MCP, check the executable and arguments in the app settings too.

| Version | Open this guide if you need to… |
| --- | --- |
| [2.2.0](2.2.0.md) | Check the breaking changes to MCP search defaults and response fields. |
| [2.1.0](2.1.0.md) | Preview GUIDE.md, check the new file summaries or keep line-by-line search. |
| [2.0.0](2.0.0.md) | Start a project, update a script or decide whether your records need migration. |
| [1.3.0](1.3.0.md) | Switch from the `light` profile or keep using previously installed skills. |
| [1.2.0–1.2.2](1.2.x.md) | Choose between shared workspace records and a repository’s own notes. |
| [1.1.0](1.1.0.md) | Update a server that still uses `--with-ast` for code search. |
| [1.0.0](1.0.0.md) | Resume from an older handoff or check scheduled jobs inherited from 0.5. |
| [0.5.11 source](https://github.com/jukrap/ai-agent-playbook/tree/v0.5.11) | Inspect the original task runner or hooks before changing old automation. |

## Version and compatibility policy

**2.2.0 is a one-time exception.** The [MCP changes](2.2.0.md) break parts of the documented 2.1 response contract even though the package stays on 2.x. Pin the server to `ai-agent-playbook@2.1.0` if you depend on that contract. A range such as `@2` can select a later 2.x release.

For releases after 2.2.0, use [Semantic Versioning](https://semver.org/). A patch fixes a bug compatibly. A minor release can add compatible features or announce a deprecation. An incompatible change to the guarantees below requires a major release. Document the impact, upgrade steps and recovery in the version guide.

| Surface | What stays compatible within a major version after 2.2.0 |
| --- | --- |
| Records | Existing supported layouts and Markdown remain readable. Conversions are explicit. An update alone never rewrites project records. |
| CLI | Documented commands, options, defaults, exit status meanings and JSON field types, presence rules and meanings. |
| MCP | Documented tool names, arguments, defaults, read-only scope, record sources and response field contracts. This includes search units, exact reads, errors, warnings, scan completeness and continuation rules. |

Clients should ignore new fields, tolerate new diagnostic codes and check optional fields before using them. Human-readable wording, tool descriptions, internal modules, JSON key order and the exact split between pages can change. Treat cursors as opaque. Restart after changing versions, sources or search views. The package version and the record schema version are separate.

## Do I need to convert my records?

- **CURRENT.md with a minimal or standard layout** — Keep your files. Check the [record source](../workspaces.md) if several repositories share notes.
- **Only START_HERE.md, or a managed `structured` layout** — Back up the entire record folder, including ignored files. [Preview migration and practice rollback](../migration.md) on a copy.
- **A script still calls a 1.x command** — [Keep 1.3.0 separately](../lifecycle.md). Migrating records leaves installed skills and app settings in place.
