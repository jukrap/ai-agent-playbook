# Install, upgrade or stop using AAPB

If you only need a handoff, edit [CURRENT.md](../templates/project-playbook/CURRENT.md) in a text editor. The CLI is optional.

| Goal | Action | What changes |
| --- | --- | --- |
| Run AAPB commands | Install the package or run the source | The executable becomes available. Your project stays untouched. |
| Prepare a project | Preview `aapb bootstrap --dry-run` in that folder | Applying setup creates missing records and can change selected instructions or Git exclusions. |
| Reuse existing records | Check `aapb records status --json`, then [preview migration](migration.md) | Most 1.3 projects with CURRENT.md need no changes. |
| Give an app read-only record tools | [Configure MCP](mcp-permission-model.md) separately | The app launches the server for a particular project. |

## Choose a CLI

Use Node.js 18+ and npm. Check [your version](versions/README.md) first, especially if another project uses 1.x.

- **Source checkout.** Run `node bin/aapb.mjs --version` at the source root. Use `node bin/aapb.mjs records status "<project>" --json` to inspect a different project.
- **From an archive or alongside 1.x.** Follow the [isolated archive walkthrough](demo.md). Keep using the exact local executable instead of relying on the shell to choose a version.
- **From npm.** Confirm availability with `npm view ai-agent-playbook@2.0.0 version`. If you want both commands available globally, run the following. This can replace an older global installation in the same npm prefix.

```sh
npm install --global ai-agent-playbook@2
ai-agent-playbook --version
aapb --version
```

Both names should report the same 2.x version. In PowerShell check `Get-Command aapb,ai-agent-playbook -All`, or in Bash `type -a aapb ai-agent-playbook`, if the version is unexpected. An app may launch a different copy.

## Start a new project

From the project folder, run `aapb bootstrap` in an interactive terminal. Choose the language, select quick setup for a single project and review before applying. Quick setup creates minimal records, preserves agent instructions and uses local Git exclusion where available. Outside Git it skips exclusion. For custom settings or several repositories, see the [quick start](quick-start.md). Check `aapb records read` before writing your first handoff.

## Switch from 1.x

1. Keep the old executable and a separate copy of your records. Test the [migration and recovery](migration.md) instructions on a copy using 2.x. You can skip bootstrap when the records already meet your needs.
2. Check project instructions, hooks and scheduled jobs for skill installation, Forge, AST search, writing checks and other retired commands. The 2.x package leaves installed skills and app settings in place. Use the [1.3.0 lifecycle guide](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/docs/lifecycle.md) to inspect or remove those skills. To keep 1.x tools separately, run `npm install --prefix "<separate-directory>" ai-agent-playbook@1.3.0` and verify the version with `node "<separate-directory>/node_modules/ai-agent-playbook/bin/aapb.mjs" --version`.
3. If you used MCP, install [both optional dependencies](mcp-permission-model.md) beside 2.x. Save the old registration. Change the executable, remove `--with-ast` from its arguments and remove `aapb_ast_search` from the allowlist. Restart and verify the four record tools against the intended project before retiring the old setup.

## Stop using the CLI

Remove any MCP registration separately. For a global npm installation, verify the path and run `npm uninstall --global ai-agent-playbook`. For an isolated installation, run `npm uninstall --prefix "<tools>" ai-agent-playbook` using its actual prefix. Review links in instructions and keep private records excluded from Git. The Markdown files remain usable.
