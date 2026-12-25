# Changelog

[Find your version](docs/versions/README.md) · [2.0.0 setup and upgrade guide](docs/versions/2.0.0.md)

## 2.0.0 · 2026-12-25

Start with [one current note](README.md). Existing records stay in place. Preview [migration and rollback](docs/migration.md) before changing an older project.

### Records

- Added a worked handoff, a short project instruction and an optional `--scope working` search over current state, knowledge and worklogs.
- Kept the two CLI names, bootstrap, workspace membership, writing templates, search, paging and validation. Core operations have no required third-party runtime packages.
- Separated migration from everyday commands. A legacy handoff can create a review copy that links to the original. Managed layout changes and rollback check for later edits.

### Setup and command output

- Added Quick setup for new single projects. Select a language, choose Quick setup and review before applying. Existing projects open custom setup with saved choices.
- Added command-specific help and human-readable summaries. Use `--json` for automation. In a terminal, `--lang ko` alone keeps setup interactive.

### Breaking changes

- New projects using `bootstrap --yes` now default to `minimal`. Add `--records standard` to include worklog and knowledge guides. Quick setup and `--yes` default to local exclusion inside Git and no exclusion outside Git.
- Removed skill bundles, nested references, catalogs, installation and synchronization commands, host adapters, Python and AST tooling, Forge automation, writing checks and UI diagnostics.
- MCP now exposes four read-only record tools. Install its optional peers separately. Remove AST arguments and permissions when switching servers.
- Use `migrate` for a preview and `migrate --apply` for an explicit change. Removed `migrate layout`. See [upgrade instructions](docs/lifecycle.md) for running 1.3.0 separately.

## 1.x

[1.3.0 skill profiles](docs/versions/1.3.0.md) · [1.2.x workspaces and setup](docs/versions/1.2.x.md) · [1.1.0 code search](docs/versions/1.1.0.md) · [1.0.0 project records](docs/versions/1.0.0.md)

[Complete 1.x release history](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/CHANGELOG.md)
