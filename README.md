<p align="center">
  <img src="docs/assets/logo-wide.png" alt="AI Agent Playbook" width="520">
</p>

<h1 align="center">AI Agent Playbook</h1>

<p align="center">
  Pick up a project in a new session with the current decision, the evidence and the next check.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f9e44?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/ai-agent-playbook"><img alt="npm package" src="https://img.shields.io/npm/v/ai-agent-playbook?style=flat-square"></a>
  <img alt="Node 18 plus" src="https://img.shields.io/badge/node-18%2B-1c7ed6?style=flat-square">
  <img alt="npm installation" src="https://img.shields.io/badge/install-npm-cb3837?style=flat-square">
  <img alt="Agent agnostic" src="https://img.shields.io/badge/agents-Codex%20%7C%20Claude%20Code%20%7C%20more-e03131?style=flat-square">
</p>

<p align="center">
  English · <a href="translations/ko/README.ko.md">Korean (한국어)</a>
</p>

## Pick up where you left off

AI Agent Playbook (AAPB) keeps project decisions in Markdown. A teammate or a new agent session can follow the same evidence without access to the original chat.

> **Decision** Return 404 when a download is unavailable.
>
> **Verified** The server blocks access. The browser still shows the link.
>
> **Next** Revoke access with the tab open and check that the link disappears.

[See the full example](examples/continuity/README.md) · [First ten minutes](docs/quick-start.md)

## Start a project

**With an editor** — Save the [template](templates/project-playbook/CURRENT.md) as `.ai-agent-playbook/CURRENT.md`. Check who can see the file, replace the prompts and point the next session to it. No installation is required.

**With the CLI** — Download [2.0.0](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.0.0) or use the source. Try the guide in an empty practice folder from the checkout root with Node.js 18+.

```sh
mkdir aapb-demo
node bin/aapb.mjs bootstrap aapb-demo --dry-run
```

Choose your language, **Quick setup** and **Finish preview**. Remove `--dry-run` to set up the folder. With a verified 2.x installation, run `aapb bootstrap` in your project. The CLI also searches and checks records. MCP is optional.

**Already using AAPB?** Read your existing record first. Check [what changed in your version](docs/versions/README.md) before switching tools.

[All guides](docs/README.md) · [Installation](docs/lifecycle.md) · [Commands](docs/commands.md) · [Migration](docs/migration.md) · [MIT license](LICENSE)
