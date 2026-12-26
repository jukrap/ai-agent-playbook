# Install, upgrade or remove AAPB

[All guides](README.md) · [Korean](../translations/ko/docs/lifecycle.ko.md)

**Install the CLI once. Run `bootstrap` in each new project that needs records.** You can also start with just the [CURRENT.md template](../templates/project-playbook/CURRENT.md) and a text editor.

| Goal | Where to start |
| --- | --- |
| Use `aapb` from any folder | Install globally below |
| Keep 1.x available while testing 2.x | [Install a separate copy](demo.md) |
| Continue a 2.0 project | [Keep existing records and preview GUIDE.md](#keep-using-a-20-project) |
| Convert older records | [Check the records before changing anything](migration.md) |
| Let an app read records through four tools | [Connect MCP separately](mcp-permission-model.md) |

## Install or update the global CLI

Use Node.js 18 or later and npm. Check your [version history](versions/README.md) if you rely on an older command. Installing globally can replace 1.x in the same npm location.

```sh
npm install -g ai-agent-playbook
aapb --version
ai-agent-playbook --version
```

Both names should print the same version. The command follows npm’s `latest` tag. To update within 2.x, use this instead. Replace `@2` with `@2.0.0` to pin that release.

```sh
npm install -g ai-agent-playbook@2
aapb --version
```

To test [2.2.0](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0), use the [isolated package walkthrough](demo.md) without replacing your global CLI.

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

Choose **Quick setup** for CURRENT.md, two management files and, since 2.1, GUIDE.md. This preserves AGENTS.md and uses a local Git exclusion inside a repository. Outside Git it skips exclusion.

Choose **Customize one project** to select a Git rule or link AGENTS.md. Review the proposed files before applying. Check the result with `aapb records read`. The [first ten minutes](quick-start.md) walk through a complete example.

## Keep using a 2.0 project

Updating the CLI leaves your records in place. From 2.1, plain-text searches default to `--view files`. CLI JSON still defaults to `results`. Use `--view results` for individual lines in either format.

**Check your MCP server separately.** [AAPB 2.2.0](versions/2.2.0.md) changes the MCP default from lines to files and omits some response fields. Pin the server to `ai-agent-playbook@2.1.0` if an integration requires the old response.

**Want GUIDE.md?** With the CLI from 2.1 or later, preview setup in the project or shared workspace root. In the [lab](demo.md), use the local executable and pass the project path.

```sh
aapb --version
aapb records status --json
aapb bootstrap --dry-run --json
```

Check the target, `operations`, `preserved` and `warnings`. Setup keeps your existing CURRENT.md and GUIDE.md. Since 2.1, the wizard skips the layout question. A saved `standard` setting or explicit `--records standard` also adds any missing worklog and knowledge READMEs. To apply the reviewed plan, run this separately.

```sh
aapb bootstrap --json
aapb records validate --json
```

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
