# Try AAPB 2 without replacing your CLI

[All guides](README.md) · [Korean](../translations/ko/docs/demo.ko.md)

This exercise keeps the CLI in `tools/`, a new project in `project/` and a migration example in `old/`. All three live inside a disposable folder. Your global commands and app settings stay as they are.

## 1. Install a private copy

Use Node.js 18+ and npm. From outside your projects, create a fresh folder. If the name is taken, choose a different one.

```sh
mkdir aapb-lab
cd aapb-lab
```

Download `ai-agent-playbook-2.2.0.tgz` and `SHA256SUMS.txt` from the [2.2.0 release](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0) into this folder. Check the SHA-256 of the archive against the list before installing.

```sh
npm install --prefix tools --ignore-scripts ./ai-agent-playbook-2.2.0.tgz
```

**Check the local command.** It should print the version you chose. Keep this path throughout the exercise. Typing `aapb` alone could run your global CLI.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

## 2. Preview, then create the records

Stay in `aapb-lab`.

```sh
mkdir project
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records status project --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang en --dry-run --json
```

Look for `"layout": "missing"` and then `"writes": false`. The project should still be empty. Now apply the plan.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang en
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records read project
```

Open `project/.ai-agent-playbook/CURRENT.md`. Replace its prompts with the [empty CSV example](quick-start.md). Leave the two JSON files alone. Try finding your note, then check whether the new project needs migration.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate project --json
```

The search should find CURRENT.md. The preview should show `"mode": "current"` with empty `operations` and `conflicts`. No conversion is needed.

**In 2.2.0**, look for GUIDE.md next to CURRENT.md. Quick setup creates no empty folders. The CSV example gives one file above and two matching lines below.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working --view results
```

## 3. Practice migration with one old note

Create an empty `old/.ai-agent-playbook/` directory. In a text editor, save `START_HERE.md` there with the line “Check the empty CSV in the browser.” Keep both folders in the lab.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate old --json
```

Expect `"mode": "entrypoint"` and just one proposed file, `CURRENT.md`. To [practice applying and undoing the change](migration.md), keep using the local command and pass `old` as the project. Roll back before editing CURRENT.md. Verify that your original sentence survives.

[Install globally](lifecycle.md) · [Try MCP in a separate installation](mcp-permission-model.md) · [Explore a larger example](../examples/continuity/README.md)
