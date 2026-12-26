<p align="center">
  <img src="docs/assets/logo-wide.png" alt="AI Agent Playbook" width="520">
</p>

<h1 align="center">AI Agent Playbook</h1>

<p align="center">
  Keep decisions, test results and next steps in a Markdown file any agent can read.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f9e44?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/ai-agent-playbook"><img alt="npm package" src="https://img.shields.io/npm/v/ai-agent-playbook?style=flat-square"></a>
  <img alt="Node 18 plus" src="https://img.shields.io/badge/node-18%2B-1c7ed6?style=flat-square">
</p>

<p align="center">
  English · <a href="translations/ko/README.ko.md">Korean (한국어)</a>
</p>

[Quick setup](#set-up-a-project) · [Custom setup](#customize-setup) · [Commands](#everyday-commands) · [Update](docs/lifecycle.md) · [Migration](#upgrade-from-1x)

## Install or update

Use Node.js 18+ and npm. **Still using 1.x?** [Check the upgrade steps](#upgrade-from-1x) before replacing your global CLI.

**Using MCP?** [AAPB 2.2.0](docs/versions/2.2.0.md) changes the default search unit from lines to files and omits some response fields. Pin the server to `ai-agent-playbook@2.1.0` if your integration needs the previous response.

```sh
npm install -g ai-agent-playbook
aapb --version
```

This installs the published CLI as both `aapb` and `ai-agent-playbook`. Your project files stay untouched. [Connecting an app via MCP](docs/mcp-permission-model.md) is optional.

**[Install 2.2.0 from GitHub](docs/demo.md)** · The npm `latest` tag can differ from the GitHub release. For exactly 2.2.0, install the release archive in a separate folder. Existing 2.x projects need no migration.

## Set up a project

Run this in a new project folder. Use the arrow keys or a number, then press Enter. Choose **English → Quick setup** to keep your existing `AGENTS.md`. Review the proposed files before applying.

```sh
aapb bootstrap
```

Open `.ai-agent-playbook/CURRENT.md` and replace the prompts with a short note. For example, you might leave this after investigating a download bug.

> **Decision** — Return 404 when the user loses access to a file.<br>
> **Verified** — The server sends 404. The browser hides the link only on 403.<br>
> **Next** — Fix the client, then revoke access with the tab open and check that the link disappears.

In a new session, ask *“Read .ai-agent-playbook/CURRENT.md. What still needs a browser test?”* [Follow the evidence](examples/continuity/README.md) or [try a ten-minute walkthrough](docs/quick-start.md).

**Prefer plain Markdown?** Save the [template](templates/project-playbook/CURRENT.md) at the same path. Open [GUIDE.md](templates/project-playbook/GUIDE.md) only when you need help choosing a location. No installation is required. AAPB does not capture chats automatically.

## Customize setup

For a guided setup in English, run this in a terminal and choose **Customize one project**. Choose **Shared workspace** to [manage several repositories](docs/workspaces.md).

```sh
aapb bootstrap --interactive --lang en
```

For a **new Git project**, preview adding a record link to `AGENTS.md` and excluding untracked records locally.

```sh
aapb bootstrap --yes --lang en --kind single --agents link --exclude local --dry-run
```

Apply after reviewing the paths.

```sh
aapb bootstrap --yes --lang en --kind single --agents link --exclude local
```

The local rule ignores untracked records. It won't untrack files already in Git. **`AGENTS.md` can still be committed.** If teammates won't have the records, use `--agents preserve`. Outside Git, use `--exclude none`. [All setup options](docs/commands.md#setup-options)

## Everyday commands

Check the record location and read the handoff.

```sh
aapb records status
aapb records read
```

Follow the links in CURRENT.md first. For a decision, search `knowledge/`. If you don't know where to look, search CURRENT.md, knowledge and worklogs together.

```sh
aapb records search --query "404" --path knowledge
aapb records search --query "404" --scope working
```

Since 2.1, text output groups matches by file. Add `--view results` for individual lines. Check [warnings and remaining pages](docs/record-responses.md) before dropping the filter to widen the search.

Create an editable worklog. Open the file shown in the output and record what you actually tested.

```sh
aapb worklog new --title "Verify download permissions" --topic downloads
```

List recent worklogs and check records for broken links.

```sh
aapb worklog list
aapb records validate
```

[Command reference](docs/commands.md) · [Notes and archives](docs/structured-playbook-layout.md) · [Project-only tools](docs/structured-playbook-layout.md#project-only-tools) · [Optional read-only MCP setup](docs/mcp-permission-model.md)

## Upgrade from 1.x

Version 2 focuses on project records. If you rely on bundled skills or AST search, [keep a separate 1.3.0 installation](docs/lifecycle.md). [Why 2.0 changed](docs/versions/2.0.0.md)

1. Back up the whole records folder, including ignored files. Install the CLI above or [try it in isolation](docs/demo.md).
2. In a copy of the project, use the 2.x CLI to inspect the layout and preview any changes.

```sh
aapb records status
aapb migrate --json
```

**Check the plan.** If it reports `current` with no operations or conflicts, keep your files. Otherwise [review the migration and rollback steps](docs/migration.md). Resolve conflicts before applying. Run `aapb migrate --apply --json` only for a reviewed plan and save the returned `backup` path.

[All guides](docs/README.md) · [Version history](docs/versions/README.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
