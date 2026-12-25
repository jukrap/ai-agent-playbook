# Try 2.0 without replacing your installed CLI

Use Node.js 18+ and npm. Start in the AAPB source checkout. Choose a new empty directory outside it and substitute its absolute path for `<lab>`. Keep your real project and any installed 1.x tools separate.

## 1. Choose what to test

To run the source directly, use `node bin/aapb.mjs --version` from the checkout. For other commands, pass the project path explicitly. To verify what a user receives, **test the package** below. It runs outside the checkout, where development dependencies cannot hide missing files.

```sh
npm pack --ignore-scripts --pack-destination "<lab>"
cd "<lab>"
npm install --prefix tools --ignore-scripts --no-audit --no-fund ./ai-agent-playbook-2.0.0.tgz
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

Use the filename printed by `npm pack` if it differs. If you already have a trusted local archive, put it in the lab and start at `cd`. Expect `2.0.0` for this release. A bare `aapb` may still point to 1.x. Keep using the explicit path below. For installation from npm, see [installation and upgrades](lifecycle.md).

## 2. Set up one practice project

Stay in the lab. Installation placed the CLI in `tools/`. The next commands create an empty project and preview its records.

```sh
mkdir project
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records status project --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --records minimal --agents preserve --exclude none --dry-run --json
```

Expect `layout: "missing"` and then `writes: false`. Confirm that `project/` is empty. Remove `--dry-run` to create the records.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --records minimal --agents preserve --exclude none --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records read project
```

Check `project/.ai-agent-playbook/` for `CURRENT.md`, `manifest.json` and `.ai-agent-playbook-install.json`. Edit only `CURRENT.md`. Record a decision and the remaining test from the [worked example](../examples/continuity/README.md). In a fresh terminal, return to the lab and repeat the read command. Can you identify the next test?

## 3. Rehearse an upgrade

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate project --json
```

Expect `mode: "current"` and empty `operations` and `conflicts`. To practice a change, create a second folder containing only `old/.ai-agent-playbook/START_HERE.md` with one fictional note. Run the following preview.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate old --json
```

Expect `mode: "entrypoint"` and one proposed file, `CURRENT.md`. Follow [apply and rollback](migration.md) using the same executable with `old` as the project. Test rollback before editing the new file. Check that the original note is intact.

No global CLI or MCP registration is needed. To test [MCP](mcp-permission-model.md), use another installation with both optional dependencies.
