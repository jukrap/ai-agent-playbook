<a name="install-upgrade-or-remove-aapb"></a>

# Install, update or remove AAPB

[All guides](README.md) · [Korean](../translations/ko/docs/lifecycle.ko.md)

The CLI can serve multiple projects. Run `bootstrap` in each new project that needs a record folder, or start with the [CURRENT.md template](../templates/project-playbook/CURRENT.md) in a text editor.

| Task | Instructions |
| --- | --- |
| Run `aapb` from any folder | [Install globally](#install-or-update-the-global-cli) |
| Test 2.x alongside an existing CLI | [Install in a separate folder](demo.md) |
| Continue using 2.0 records | [Review setup and search behavior](#keep-using-a-20-project) |
| Convert older records | [Preview migration](migration.md) |
| Read records from an app | [Connect the four MCP tools](mcp-permission-model.md) |

## Install or update the global CLI

Use Node.js 18 or later and npm. A global install can replace 1.x at the same npm prefix. Check the [version history](versions/README.md) if you depend on earlier commands.

```sh
npm install -g ai-agent-playbook
aapb --version
ai-agent-playbook --version
```

Both executables should print the same version. An install without a version specifier uses npm's `latest` tag. To install within the 2.x series, run the following instead. Use `@2.0.0` in place of `@2` to pin that release.

```sh
npm install -g ai-agent-playbook@2
aapb --version
```

The [2.2.0 package walkthrough](demo.md) uses a separate installation path.

<a name="which-copy-am-i-running"></a>

### Locate the executable

If the shell cannot find a command or reports an unexpected version, check `node --version` and `npm --version`. List the executable paths and compare them with the global npm prefix.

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

An app may use a separate installation. From a source checkout, run `node bin/aapb.mjs --version` to check that copy. To read another project's status with the source copy, replace `<project>` with its actual path.

```sh
node bin/aapb.mjs records status "<project>" --json
```

## Set up a new project

Run the setup wizard from the project folder.

```sh
aapb bootstrap --interactive
```

- **Quick setup** creates `CURRENT.md`, two CLI-managed files and, since 2.1, `GUIDE.md`. It preserves `AGENTS.md` and adds a local exclusion when the project is inside Git. Outside Git, it skips the exclusion.
- **Customize one project** lets you select a Git exclusion or link `AGENTS.md` to the records.

Review the proposed files before applying. Run `aapb records read` to verify the handoff opens. See [Quick start](quick-start.md) for the full setup and handoff procedure.

## Keep using a 2.0 project

Your existing records remain available after a CLI update. Since 2.1, plain-text search defaults to `files`. CLI JSON defaults to `results`. Use `--view results` in either format for individual matching lines.

Check the MCP server separately. [AAPB 2.2.0](versions/2.2.0.md) defaults to file summaries and omits some response fields. Pin the server to `ai-agent-playbook@2.1.0` if your integration requires the earlier response.

To add a missing `GUIDE.md`, run the following from the project or shared workspace root with AAPB 2.1 or later. In the [lab](demo.md), use the separate executable with the project path.

```sh
aapb --version
aapb records status --json
aapb bootstrap --dry-run --json
```

Check the target, `operations`, `preserved` and `warnings`. Setup preserves existing `CURRENT.md` and `GUIDE.md`. The wizard skips the layout question in 2.1 and later. A saved `standard` layout or an explicit `--records standard` also adds missing worklog and knowledge READMEs.

Apply the reviewed plan and validate the result. If you supplied options during the preview, repeat them here, omitting `--dry-run`.

```sh
aapb bootstrap --json
aapb records validate --json
```

## Switch from 1.x

Before replacing the CLI, retain the 1.x executable and back up the complete records folder.

| Component | Migration step |
| --- | --- |
| Project records | [Rehearse migration and rollback](migration.md) on a copy. Projects with a readable `CURRENT.md` can often continue without setup. |
| Scripts and hooks | Check `AGENTS.md`, hooks and scheduled tasks for retired skill management, Forge, AST search and writing checks. |
| Installed skills | AAPB 2.x leaves existing skills in place. To inspect or remove them, use the [1.3.0 lifecycle guide](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/docs/lifecycle.md). |
| MCP | Back up the registration and install [the SDK and Zod alongside 2.x](mcp-permission-model.md). Set the app's executable path to that copy, remove `--with-ast` from the arguments and remove `aapb_ast_search` from the allowlist. Restart the connection and check that the four tools read the intended project. |

To keep retired commands available, install a separate 1.x copy in a fresh folder outside your projects.

```sh
npm install --prefix aapb-v1 ai-agent-playbook@1.3.0
node aapb-v1/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

## Remove the CLI

Remove any associated MCP registration in the app. Check the installation path before uninstalling the CLI.

**Global installation**

```sh
npm uninstall --global ai-agent-playbook
```

**Separate installation** from the [lab](demo.md). Run from `aapb-lab`.

```sh
npm uninstall --prefix tools ai-agent-playbook
```

For a different installation, use its folder in place of `tools`. The Markdown records remain usable. Review any CLI references in `AGENTS.md` and keep private records excluded from Git.
