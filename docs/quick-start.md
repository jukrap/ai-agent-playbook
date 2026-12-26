# Quick start

[Documentation](README.md) · [Korean](../translations/ko/docs/quick-start.ko.md)

Set up AAPB in one project, save your first note and use it to resume work in a new chat. You'll need Node.js 18 or later, npm and a coding agent that can read and edit the project.

Already using AAPB? Check [upgrade compatibility](lifecycle.md) and [existing records](migration.md) before you replace a command or run setup again.

## 1. Install the CLI

```sh
npm install -g ai-agent-playbook
aapb --version
```

The second command prints the installed version. The steps are the same for 2.2.0, 2.3.0 and 2.4.0. If you see an older version, [check your executable path](lifecycle.md). To keep your current CLI, [install a second copy locally](demo.md).

## 2. Set up the project

Open a terminal at the project root. You can also use a new, empty directory for practice.

```sh
aapb bootstrap --interactive --lang en
```

| Option | Use it to |
| --- | --- |
| Quick setup | Create the default files in one project |
| Customize one project | Choose a Git ignore rule or add instructions to `AGENTS.md` |
| Shared workspace | Use shared records across [multiple repositories](workspaces.md) |

Select **Quick setup** with the arrow keys or a number and press Enter. Check the target path and file list, then choose **Apply these changes**. Add `--dry-run` to the command to preview without writing. For scripts, see [noninteractive setup](commands.md#skip-prompts-in-scripts). The `--json` option alone still allows writes.

```text
.ai-agent-playbook/
├── CURRENT.md
├── GUIDE.md
├── manifest.json
└── .ai-agent-playbook-install.json
```

Write your current status in `CURRENT.md`. Use `GUIDE.md` to choose locations for new records. The CLI manages the project settings in `manifest.json` and installation details in `.ai-agent-playbook-install.json`. If the folder is missing in your editor, enable hidden files. Version 2.0 didn't include `GUIDE.md`.

Quick setup leaves `AGENTS.md` and `.gitignore` alone. In Git it adds a local exclusion for the records directory. The rule can affect linked worktrees. Files already tracked stay tracked. Outside Git, setup skips this step.

You may also see `archive/`. For example, if setup edits an existing `.git/info/exclude`, it saves recovery files there. Keep them private.

## 3. Save your first note

In your project, ask the agent to document how to run the tests.

> Check the README and project configuration for the test command. Save the command and its source in `.ai-agent-playbook/CURRENT.md`. Don't run the tests. If you can't find a command, record that as an open question.

For an existing codebase, you can also ask for a short project overview.

> Document the directory layout, main dependencies and build steps under `.ai-agent-playbook/knowledge/architecture/`. Link to existing guides and add a link to the overview in `CURRENT.md`.

In an empty practice directory, replace the template prompts in `CURRENT.md` with a short note instead.

```md
# Test setup

No test command is documented yet. No tests have run.
Next, check the build configuration and ask the maintainer if needed.
```

Read the saved note from the project root.

```sh
aapb records read
```

Check that the note distinguishes finding a command from running it.

## 4. Record a change

After completing a task, ask the agent to save the details and update the note.

> Write a work log under `.ai-agent-playbook/` using `GUIDE.md` to choose the location. Include the files changed, checks run and any failures. Link to it from `CURRENT.md` and list the remaining tasks. Preserve existing notes.

Small changes may only need an update to `CURRENT.md`. See [how to write a work log](durable-records.md) for longer tasks.

```sh
aapb records status
aapb records validate
```

Check the current directory with `pwd` (PowerShell or a Unix shell). Compare it with the project you meant to open. The status summary alone can't distinguish folders with the same name. Review any warnings or broken links. An incomplete scan can miss records. [Reading validation results](record-responses.md)

## 5. Resume in a new chat

Open the same project in a fresh session.

> Read `.ai-agent-playbook/CURRENT.md` and follow the relevant links. Compare the note with the current files. What did we verify and what's still open? Leave the files unchanged.

For the practice note, the agent should report that the test command is unknown and no tests have run. [Follow a login feature across two sessions](../examples/continuity/README.md) for a complete example.

### Moving to another computer or handing off to a teammate

Cloning the repository leaves local notes behind. With `--exclude shared`, committing `.gitignore` shares only the ignore rule. Review `CURRENT.md` and its linked files for sensitive content before sharing. Keep their relative paths under `.ai-agent-playbook/`. Merge any existing notes at the destination, then run `aapb records read` and `aapb records validate` there.

## Optional setup

- **Project instructions.** Run the interactive setup again and choose **Customize one project** to link `AGENTS.md`. Review existing rules and protect any recovery files. [Instructions and settings](../templates/agents/README.md)
- **MCP.** Connect the [read-only server](mcp-permission-model.md) for lookup and validation. The agent uses its own file editor to write changes.
- **Markdown only.** Copy [the templates](../templates/README.md) directly. You can read and write the files without installing AAPB. Install the CLI for setup, search, validation or migration.
