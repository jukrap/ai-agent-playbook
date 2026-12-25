# Choose your AAPB version

**Starting a project?** The [first ten minutes](../quick-start.md) start with a Markdown handoff. You can try it without installing a CLI. The [2.0.0 guide](2.0.0.md) covers the changes from 1.x.

**Returning to an existing project?** Run `aapb --version` in the terminal you use for that project. If an app launches its own MCP server, check the executable and arguments in its settings too. The two versions can differ.

| Version | What changed | First thing to check |
| --- | --- | --- |
| [2.0.0 · 2026-12-25](2.0.0.md) | Records-only CLI, optional MCP, focused search and separate migration | Try the [local package](../demo.md) and preview any record changes |
| [1.3.0](1.3.0.md) | Light skill profile and safer profile transitions | Check for previously installed skills before changing tools |
| [1.2.0–1.2.2](1.2.x.md) | Shared workspaces, durable records and guided setup | Confirm whether the records belong to a workspace or one member |
| [1.1.0](1.1.0.md) | Optional structural code search | Inspect MCP arguments and any fifth tool in the allowlist |
| [1.0.0](1.0.0.md) | Portable project records and four read-only MCP tools | Locate the current entrypoint and preserve any older handoff |

## Decide whether to migrate

- **Keeping ordinary files?** Continue editing them. A project with CURRENT.md and a supported layout usually needs no conversion.
- **Trying 2.0 with older records?** Back up the complete record folder, including ignored files. Follow [migration and rollback](../migration.md) on a copy first.
- **Still using 1.x tools?** Keep a separate [1.x installation](../lifecycle.md) for those tasks. The 2.x migration command never removes installed skills or rewrites host settings.

For older automation, consult the [0.5.11 source](https://github.com/jukrap/ai-agent-playbook/tree/v0.5.11) and the [1.0.0 transition notes](1.0.0.md) before changing schedules or hooks.

[Changelog](../../CHANGELOG.md) · [All guides](../README.md)
