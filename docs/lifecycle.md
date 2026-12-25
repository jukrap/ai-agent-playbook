# Install, upgrade or remove AAPB

[All guides](README.md) · [Korean](../translations/ko/docs/lifecycle.ko.md)

**Install the CLI once. Run `bootstrap` in each new project that needs records.** You can also start with just the [CURRENT.md template](../templates/project-playbook/CURRENT.md) and a text editor.

| Goal | Where to start |
| --- | --- |
| Use `aapb` from any folder | Install globally below |
| Keep 1.x available while testing 2.x | [Install a separate copy](demo.md) |
| Continue an existing project | [Check the records before changing anything](migration.md) |
| Let an app read records through four tools | [Connect MCP separately](mcp-permission-model.md) |

## Install or update the global CLI

Use Node.js 18 or later and npm. Check your [version history](versions/README.md) if you rely on an older command. Installing globally can replace 1.x in the same npm location.

```sh
npm install -g ai-agent-playbook
aapb --version
ai-agent-playbook --version
```

Both names should print the same 2.x version. The command follows npm’s `latest` tag. Use `ai-agent-playbook@2` to stay on 2.x or `ai-agent-playbook@2.0.0` to pin this release.

### Which copy am I running?

If a command is missing or still shows 1.x, check `node --version` and `npm --version`. List the executable paths and compare them with the npm installation location.

**PowerShell**

```powershell
Get-Command aapb,ai-agent-playbook -All
npm prefix -g
```

**Bash**

```bash
type -a aapb ai-agent-playbook
npm prefix -g
```

Your app may point to its own copy. If you're working from the source checkout, use `node bin/aapb.mjs --version` at its root. To inspect a different project, run `node bin/aapb.mjs records status "<project>" --json` with its actual path.

## Set up a new project

Open a terminal **in the project folder**. Start the guided setup.

```sh
aapb bootstrap --interactive
```

Choose **Quick setup** to create CURRENT.md and two management files. This preserves AGENTS.md and uses a local Git exclusion inside a repository. Outside Git it skips exclusion.

Choose **Customize one project** to add writing guides and a link in AGENTS.md. Review the proposed files before applying. Check the result with `aapb records read`. The [first ten minutes](quick-start.md) walk through a complete example.

## Switch from 1.x

**Before replacing 1.x**, keep the old executable and a complete backup of your records. Check each part of your setup separately.

| Part | What to check |
| --- | --- |
| Records | [Rehearse migration and rollback](migration.md) on a copy. If CURRENT.md already works, you can often skip setup entirely. |
| Scripts and hooks | Look for retired skill management, Forge, AST search and writing checks in AGENTS.md, hooks and scheduled tasks. |
| Installed skills | 2.x leaves them in place. Follow the [1.3.0 guide](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/docs/lifecycle.md) to inspect or remove them. |
| MCP | Back up the registration. Install [the SDK and Zod](mcp-permission-model.md) alongside 2.x. Point the app at that executable, drop `--with-ast` and remove `aapb_ast_search` from the allowlist. Restart the connection and verify the four tools against the right project. |

To keep retired commands available, run this outside your projects using a fresh folder name.

```sh
npm install --prefix aapb-v1 ai-agent-playbook@1.3.0
node aapb-v1/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

## Remove the CLI

Remove the app's MCP registration separately if you set one up. Check which copy you're removing.

**Global installation**

```sh
npm uninstall --global ai-agent-playbook
```

**Separate installation** from the [lab](demo.md), run in `aapb-lab`

```sh
npm uninstall --prefix tools ai-agent-playbook
```

Use your actual folder in place of `tools` for a different installation. The Markdown records remain usable. Review references in AGENTS.md and keep private records excluded from Git.
