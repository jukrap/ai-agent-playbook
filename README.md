<p align="center">
  <img src="docs/assets/logo-wide.png" alt="AI Agent Playbook" width="520">
</p>

<h1 align="center">AI Agent Playbook</h1>

<p align="center">
  Keep a record of your work with AI coding agents.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f9e44?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/ai-agent-playbook"><img alt="npm package" src="https://img.shields.io/npm/v/ai-agent-playbook?style=flat-square"></a>
  <img alt="Node 18 plus" src="https://img.shields.io/badge/node-18%2B-1c7ed6?style=flat-square">
</p>

<p align="center">
  English · <a href="translations/ko/README.ko.md">Korean (한국어)</a>
</p>

[Install](#installation) · [Quick start](docs/quick-start.md) · [Examples](examples/continuity/README.md) · [CLI](docs/commands.md) · [MCP](docs/mcp-permission-model.md) · [Benchmarks](docs/benchmarks.md) · [Documentation](docs/README.md)

AI Agent Playbook (AAPB) helps you document changes, design decisions and test results in Markdown. When you switch agents or start a new chat, the next agent can pick up the work from the files in your project.

- Keep the current goal and next steps in `CURRENT.md`.
- Link to work logs and decisions so you can check what was tested and why an approach was chosen.
- Search past work with the CLI or connect your agent to the read-only MCP server.

Your records live in `.ai-agent-playbook/`. You can edit them with any text editor. AAPB doesn't require a database or save chat transcripts.

<a name="install-or-update"></a>
<a name="install-the-cli"></a>

## Installation

Requires Node.js 18 or later and npm. If you're running 1.x or have an existing MCP integration, [check compatibility](#upgrading) before replacing your CLI.

```sh
npm install -g ai-agent-playbook
aapb --version
```

`aapb` and `ai-agent-playbook` run the same command. You can also [try a local installation](docs/demo.md) or [use the Markdown templates](templates/README.md) without the CLI.

<a name="set-up-a-project"></a>
<a name="customize-setup"></a>

## Quick start

### 1. Set up your project

Run the following command at the root of a project that doesn't have AAPB records yet.

```sh
aapb bootstrap --interactive --lang en
```

Choose **Quick setup** and review the file list before applying. This creates `CURRENT.md`, `GUIDE.md` and two JSON files managed by the CLI.

Quick setup preserves `AGENTS.md`. In a Git repository it adds a local ignore rule for the records directory. Files already tracked stay tracked. New clones and worktrees won't include your local notes.

[Set up a project in a script](docs/commands.md#skip-prompts-in-scripts) · [Use multiple repositories](docs/workspaces.md)

### 2. Save your first note

Ask an agent with write access to your project to find the test command.

> Check the README and project configuration. Save the test command and its source in `.ai-agent-playbook/CURRENT.md`. If you can't find it, leave a note. Don't run the tests.

If you've just finished a task, you can start with a work log instead.

> Use `.ai-agent-playbook/GUIDE.md` to find where work logs go. Write up our changes and test results. Link to the log from `.ai-agent-playbook/CURRENT.md` and list what's left to do.

To avoid repeating the request, add a rule to your agent’s [project instructions](templates/agents/README.md). For example, “After a significant change, record what you verified and what remains in `CURRENT.md`. Leave files alone when answering a question.” The agent needs permission to edit the files.

### 3. Resume in a new chat

Open the same project and point your agent to the note.

> Read `.ai-agent-playbook/CURRENT.md` and the linked records. Check them against the code and tell me where to pick up.

[Follow the quick start](docs/quick-start.md) · [See a complete example](examples/continuity/README.md)

## Project records

| Path under `.ai-agent-playbook/` | What to keep there |
| --- | --- |
| `CURRENT.md` | Current status, constraints and next steps |
| `GUIDE.md` | Where to put new material |
| `knowledge/decisions/` | Decisions, alternatives and rationale |
| `worklogs/` | Dated changes and test results |
| `artifacts/` | Reports, screenshots and other outputs |

Create directories as you need them. Existing projects may use a [different work log location](docs/structured-playbook-layout.md). [Writing a work log or decision](docs/durable-records.md)

<a name="everyday-commands"></a>

## CLI

```sh
aapb records status
aapb records read
aapb records search --query "login" --scope working
aapb records validate
```

Text search groups matches by file. Use `--view results` to see individual lines. Check warnings and subsequent pages before concluding that a record is missing.

[Command reference](docs/commands.md) · [Search results and limits](docs/record-responses.md)

## MCP

The optional MCP server provides four read-only tools. Your agent needs separate file access to write records.

| Tool | Purpose |
| --- | --- |
| `aapb_status` | Check the project and its records |
| `aapb_read` | Read a file or a line range |
| `aapb_search` | Search the records |
| `aapb_validate` | Check records and links |

[Connect an MCP client](docs/mcp-permission-model.md)

## Benchmarks

**Validation in 2.4.0** · In tests on copies of 14 projects during development, the validator found six previously missed edits to managed files and stopped reporting four broken links in code examples. [Results by scope and limits](docs/benchmarks.md#validation-24)

**Migration in 2.3.0** · We migrated records with 2.2.0 and rolled them back with 2.3.0, then tested the reverse. All 12 combinations restored the original files byte for byte. [What we tested and when migration stopped](docs/benchmarks.md#migration-checks)

| Measurement | Earlier version | Later version |
| --- | ---: | ---: |
| Unpacked npm package | 1.3 · 3.51 MB | 2.0 · 0.87 MB |
| CLI output, estimated tokens | 1.3 · 19,234 | 2.1 · 2,306 |
| MCP output, estimated tokens | 2.1 · 13,089 | 2.2 · 4,388 |
| MCP searches with the target on page one | 2.1 · 5/12 | 2.2 · 11/12 |

Token estimates cover the text returned across 12 synthetic tasks. The 2.2 MCP results come from a release candidate. The target ranked first in 3 of 12 searches in both versions. [Methods, model usage and limitations](docs/benchmarks.md)

<a name="upgrade-from-1x"></a>

## Upgrading

**2.x** · Keep your existing records. [MCP in 2.2.0](docs/versions/2.2.0.md) groups results by file and omits some fields. Pin the server to `ai-agent-playbook@2.1.0` if a client needs the previous full response.

[AAPB 2.4.0](docs/versions/2.4.0.md) adds `aapb records validate --scope working` for checking active records. Existing records need no migration.

[2.3.0](docs/versions/2.3.0.md) shows whether migration will create a recovery file and which drafts need review.

**1.x** · Back up the whole records directory, including ignored files. Keep a [separate 1.3.0 installation](docs/lifecycle.md) if you need bundled skills or AST search. Preview the migration in a project copy with the 2.x CLI.

```sh
aapb records status
aapb migrate --json
```

A `current` plan with no operations or conflicts needs no action. Otherwise, follow the [migration and recovery guide](docs/migration.md).

[Documentation](docs/README.md) · [Version history](docs/versions/README.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
