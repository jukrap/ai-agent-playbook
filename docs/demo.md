<a name="try-aapb-2-without-replacing-your-cli"></a>

# Try AAPB 2 in a separate installation

[All guides](README.md) · [Korean](../translations/ko/docs/demo.ko.md)

Use a new folder to install and test AAPB 2.2.0 alongside your global CLI. The exercise uses `tools/` for the installation, `project/` for a new record and `old/` for migration practice.

<a name="1-install-a-private-copy"></a>

## 1. Install in the lab

With Node.js 18 or later and npm available, run these commands outside your projects. Use a fresh folder name if `aapb-lab` already exists.

```sh
mkdir aapb-lab
cd aapb-lab
```

Save `ai-agent-playbook-2.2.0.tgz` and `SHA256SUMS.txt` from the [2.2.0 release](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0) in the lab folder. Compare the archive's SHA-256 with its entry in `SHA256SUMS.txt` before installing. Use `Get-FileHash ./ai-agent-playbook-2.2.0.tgz -Algorithm SHA256` in PowerShell or `shasum -a 256 ./ai-agent-playbook-2.2.0.tgz` where available.

```sh
npm install --prefix tools --ignore-scripts ./ai-agent-playbook-2.2.0.tgz
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

The command should print `2.2.0`. Use this explicit path throughout the exercise so the shell selects the lab copy.

## 2. Preview, then create the records

Run these commands from `aapb-lab`.

```sh
mkdir project
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records status project --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang en --dry-run --json
```

Status should report `"layout": "missing"`. The preview should report `"writes": false` and leave `project/` empty. Apply the plan and read the new handoff.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang en
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records read project
```

In `project/.ai-agent-playbook/`, look for `CURRENT.md`, `GUIDE.md` and two CLI-managed JSON files. Quick setup creates these files without empty subfolders. Replace the contents of `CURRENT.md` with the following note and save it.

```markdown
# Check an empty CSV export

- Verified that the API returns rows for the selected filter.
- Next, download the CSV in the browser and check its contents.
```

Run both search views and preview migration.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working --view results
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate project --json
```

| Command | Expected result |
| --- | --- |
| Search with the plain-text default | One result for `CURRENT.md`, reporting two matches |
| Search with `--view results` | Two separate matching lines from `CURRENT.md` |
| Migration preview | `"mode": "current"`, with empty `operations` and `conflicts` arrays |

<a name="3-practice-migration-with-one-old-note"></a>

## 3. Rehearse migration and rollback

Inside the lab, create `old/.ai-agent-playbook/START_HERE.md` in a text editor and save this line.

```text
Check the empty CSV in the browser.
```

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate old --json
```

Expect `"mode": "entrypoint"` and `CURRENT.md` as the only proposed file. Follow the [migration and rollback steps](migration.md) using the lab executable and `old` as the project path. Roll back before editing the new `CURRENT.md`, then verify that `START_HERE.md` still contains the original sentence.

[Install globally](lifecycle.md) · [Connect MCP separately](mcp-permission-model.md) · [View example records](../examples/continuity/README.md)
