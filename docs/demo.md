# Try AAPB 2 alongside 1.x

[All guides](README.md) · [Korean](../translations/ko/docs/demo.ko.md)

This exercise keeps the CLI in `tools/`, a new project in `project/` and a migration example in `old/`. All three live inside a disposable folder. Your global commands and app settings stay as they are.

## 1. Install a private copy

Use Node.js 18+ and npm. From outside your projects, create a fresh folder. If the name is taken, choose a different one.

```sh
mkdir aapb-lab
cd aapb-lab
```

**From npm**, run this in the lab. If you're testing an archive, use the alternative below instead.

```sh
npm install --prefix tools --ignore-scripts ai-agent-playbook@2.0.0
```

<details>
<summary>Install a GitHub download or a package built from source</summary>

Put the trusted [2.0.0 archive](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.0.0) in the lab. To build it yourself, open another terminal in the AAPB checkout and run `npm pack --ignore-scripts --pack-destination "<lab>"` with the absolute path to your lab.

Back in the lab, use the exact filename you downloaded or packed.

```sh
npm install --prefix tools --ignore-scripts ./ai-agent-playbook-2.0.0.tgz
```

Running outside the checkout keeps development dependencies from hiding missing files. For a quick source check only, run `node bin/aapb.mjs --version` in the checkout.

</details>

**Check the local command.** It should print `2.0.0`. Keep this path throughout the exercise. Typing `aapb` alone could run 1.x.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

## 2. Preview, then create the records

Stay in `aapb-lab`.

```sh
mkdir project
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records status project --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --dry-run --json
```

Look for `"layout": "missing"` and then `"writes": false`. The project should still be empty. Now apply the plan.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records read project
```

Open `project/.ai-agent-playbook/CURRENT.md`. Replace its prompts with the [empty CSV example](quick-start.md). Leave the two JSON files alone. Try finding your note, then check whether the new project needs migration.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate project --json
```

The search should find CURRENT.md. The preview should show `"mode": "current"` with empty `operations` and `conflicts`. No conversion is needed.

## 3. Practice migration with one old note

Create an empty `old/.ai-agent-playbook/` directory. In a text editor, save `START_HERE.md` there with the line “Check the empty CSV in the browser.” Keep both folders in the lab.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate old --json
```

Expect `"mode": "entrypoint"` and just one proposed file, `CURRENT.md`. To [practice applying and undoing the change](migration.md), keep using the local command and pass `old` as the project. Roll back before editing CURRENT.md. Verify that your original sentence survives.

[Install globally](lifecycle.md) · [Try MCP in a separate installation](mcp-permission-model.md) · [Explore a larger example](../examples/continuity/README.md)
