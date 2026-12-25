# Your first ten minutes with AAPB

When you open a project next week, which decision should you keep, what evidence supports it, and what should you check first? The [download example](../examples/continuity/README.md) shows a handoff that answers all three.

**Already have records?** Open the existing CURRENT.md first. If you only have START_HERE.md, [preview migration](migration.md). You can skip initial setup.

## 1. Choose how to start

| What you need | What to do |
| --- | --- |
| Just a handoff | Save the [template](../templates/project-playbook/CURRENT.md) as `.ai-agent-playbook/CURRENT.md` and go to step 3 |
| Setup, search and validation | Try the [local package](demo.md) with Node.js 18+ and npm, or use a verified 2.x installation |
| One record for several repositories | Start in their parent folder and follow [Workspaces](workspaces.md) |

Check Git tracking and visibility before adding private details. Installing the CLI puts a program on your machine. Running `bootstrap` prepares a specific project's record folder. Neither registers an MCP server.

These examples use 2.0.0. The rest of the guide uses `aapb` for the 2.x executable. If you are using the source, run `node bin/aapb.mjs` from the checkout and add the same practice directory to each command. If you installed the [local package](demo.md), use its full executable path. Verify the version first.

```sh
aapb --version
aapb bootstrap --help
```

If you see 1.x, use the [version guide](versions/README.md) before proceeding. If the command is missing, check `node --version`, `npm --version` and the [executable location](lifecycle.md).

## 2. Set up an empty practice project

Run these commands in a terminal with the 2.x CLI available. Choose a fresh name if this directory exists.

```sh
mkdir aapb-demo
cd aapb-demo
aapb bootstrap --interactive
```

| Screen | Choose | What to check |
| --- | --- | --- |
| Language | English | Language for the guide and new documents |
| Setup | Quick setup | One new project, local Git exclusion inside a repository, no Git changes outside Git |
| Review | Apply these changes | Confirm the record path and each file. Choose **Change a setting** to adjust one choice |

Use arrow keys or a number followed by Enter. If you provide `--lang en` or `--lang ko`, the guide skips the language question. An empty Enter never accepts a single choice. Press `b` to go back or `q` to cancel. For a rehearsal, add `--dry-run` and choose **Finish preview**. Run again without that flag to apply. If another writer changes the reviewed files, inspect the changes before trying again.

Quick setup leaves AGENTS.md untouched. The record folder contains one editable note and two management files.

```text
.ai-agent-playbook/
  CURRENT.md
  manifest.json
  .ai-agent-playbook-install.json
```

When setup edits an existing file such as Git’s local exclusion list, it also keeps a private [recovery backup](commands.md) in `archive/`. Do not share the backup.

Choose **Customize one project** for writing guides, different Git rules or an AGENTS.md link. For a frontend and backend in the same repository, one project is enough. Choose **Shared workspace** for separate repositories that share a record. Existing setups use the custom flow and show saved choices.

## 3. Write the first handoff

Open `.ai-agent-playbook/CURRENT.md` in your editor. Replace the prompts with the example below in the practice folder only.

```md
# CSV export
Keep the original column order. The API test passed.
Next, download a sample from the browser and compare its header with the original.
```

Save longer test evidence in a [worklog](durable-records.md) when you need to reproduce it. Keep useful references and personal notes in place. Link only evidence the intended reader can access.

## 4. Try a new session

```sh
aapb records read
aapb records search --query "CSV" --scope working
aapb records validate
```

Expect the text above and a match in CURRENT.md. Validation checks record structure and links. It cannot prove the browser download works. Ask a fresh session to read the file and identify the next test. It should point to the browser and the header comparison.

## Repeat without prompts

Use a new practice project for this alternative. `--yes` selects the quick defaults on a new project and reuses saved choices on existing setups. `--json` suppresses questions. **It can still write.** Keep `--dry-run` on the first command and inspect the proposed files and Git settings.

```sh
aapb bootstrap --yes --dry-run --json
aapb bootstrap --yes --json
```

Without `--yes`, noninteractive setup leaves Git rules untouched unless you select a mode. A local ignore rule can affect linked worktrees and never untracks files. Read the [command guide](commands.md) before changing rules on an existing project.

[All guides](README.md) · [Troubleshooting and upgrades](lifecycle.md) · [Optional MCP](mcp-permission-model.md)
