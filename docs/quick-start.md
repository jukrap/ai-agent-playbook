# Your first ten minutes with AAPB

[All guides](README.md) · [Korean](../translations/ko/docs/quick-start.ko.md)

A customer downloaded an empty CSV. You've checked the API and have to stop for the day. What would let someone else pick up the investigation tomorrow?

In this exercise you'll save three lines in `.ai-agent-playbook/CURRENT.md`, then open a fresh session and see if it can find the next test.

- **Already have records?** Read your existing CURRENT.md and [check whether anything needs migrating](migration.md).
- **Prefer a text editor?** Save the [template](../templates/project-playbook/CURRENT.md) at the path above in an empty practice folder. Skip to step 3. You can do the reading exercise without installing anything.
- **Keeping your current CLI?** [Try 2.2.0 in a separate folder](demo.md). A global install may replace 1.x.

## 1. Install the command once

You'll need Node.js 18 or later and npm. If you've already installed 2.x, just check the version.

```sh
npm install -g ai-agent-playbook
aapb --version
```

Expect `2.x.x`. If you see [another version](versions/README.md) or a command error, [check the executable path](lifecycle.md) first. Installing the CLI leaves your project alone.

## 2. Set up a practice folder

Start outside any existing project. Pick a fresh folder name if `aapb-demo` already exists.

```sh
mkdir aapb-demo
cd aapb-demo
aapb bootstrap --interactive
```

Choose **English → Quick setup**. Check the folder and proposed files, then choose **Apply these changes**. To skip the language question next time, add `--lang en` or `--lang ko`.

- Use the arrows or a number, then Enter. Enter alone won't select a single choice. Press `b` to go back or `q` to cancel.
- To rehearse, use `aapb bootstrap --interactive --dry-run` and choose **Finish preview**. Run again without `--dry-run` to apply.
- Use **Change a setting** at review to adjust one choice. If someone edits the files during setup, inspect their changes before trying again.

Starting in 2.1, quick setup creates these four files. In 2.0 you'll see the same list without GUIDE.md. Your editor may hide names starting with a dot.

```text
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

Edit **CURRENT.md**. Open **GUIDE.md** only if you need help choosing where to save evidence. Create folders as you need them. AAPB manages the two JSON files and leaves AGENTS.md unchanged in quick setup.

## 3. Leave the next test in writing

In your practice folder, replace the prompts in CURRENT.md with this fictional report.

```md
# Empty CSV export
A customer downloaded a zero-byte CSV for March.
The API returned 12 rows for March in our test account.
Next, export March in the browser with that account and compare the response with the saved file.
```

If the original test is hard to repeat, put the steps in a [worklog](durable-records.md) and link it here. Keep private notes and reference files where they belong. Only link material your reader can access.

## 4. Pick it up in a new session

If you installed the CLI, open the same folder in a new terminal. If you used only the template, skip to the question below.

```sh
aapb records read
aapb records search --query "CSV" --scope working
aapb records validate
```

The first command should print your note. Search should find CURRENT.md. Since 2.1, text search shows one item per file. Add `--view results` for matching lines. Validation checks the records and links. The browser test is still open.

Give a new assistant access to the folder, or paste the note, and ask the following question.

> What did we check? What should I compare next? Leave the files unchanged.

A useful answer mentions the **12 API rows** and the **browser response versus the saved file**. The cause is still unknown. See [a longer example with evidence and a decision](../examples/continuity/README.md).

## Use it on your own project

| Situation | Choose |
| --- | --- |
| One repository, even with a frontend and backend | **Quick setup** |
| Choose a Git rule or link AGENTS.md | **Customize one project** |
| Separate repositories sharing one set of records | **Shared workspace** in their [parent folder](workspaces.md) |

In a Git repository, quick setup adds a local exclusion. Outside Git it skips that step. An ignore rule can affect linked worktrees and won't untrack files already committed. Check visibility before writing private details. If setup changes an existing file, keep the [recovery backup](commands.md) under `archive/` private.

### Repeat setup without prompts

In a new project, preview the quick defaults. In an existing setup, `--yes` reuses saved choices. Review the file list and Git settings.

```sh
aapb bootstrap --yes --dry-run --json
```

To apply those choices, run this separately.

```sh
aapb bootstrap --yes --json
```

**Keep `--dry-run` for previews.** `--json` skips questions and can still write files. Without `--yes`, noninteractive setup leaves Git rules alone unless you specify a mode.

[All commands](commands.md) · [Optional MCP connection](mcp-permission-model.md)
