# AGENTS.md

AAPB keeps project records in portable files. Keep the workflow usable across editors and agents.

## Before editing

1. Read `docs/maintenance.md` before adding, moving or renaming content. Confirm the repository root, branch and working changes. Preserve user edits and existing worktrees.
2. For tasks that depend on prior work, start with `.ai-agent-playbook/CURRENT.md`. Follow relevant evidence and verify historical claims against the working tree. In a workspace, use only registered members and confirm the record source.
3. Keep project instructions in `templates/agents`, current-state templates in `templates/project-playbook` and fictional examples in `examples/`. Never publish real project records as examples.

## Documentation and records

- Update English sources and Korean translations together. Check behavior, paths and examples in both languages. Exclude personal paths, company names, credentials, internal URLs, branch names and PR numbers from public docs.
- Give shared state one writer. Save evidence first and reread the current note before editing it. Keep other edits intact. For questions or unchanged work, leave records alone unless asked.
- Make migrations explicit. Preview changes, preserve editable files and test rollback on disposable copies. Updating records must leave installed 1.x skills unchanged.

## Verification

Run the following PowerShell checks from the checkout after edits. The skill helpers detect retired content and preview a no-op. They never install or synchronize anything.

```powershell
.\scripts\validate-skills.ps1
.\scripts\validate-translations.ps1
.\scripts\sync-skills.ps1 -WhatIf
```

For integrated changes, also run `npm run check`, `npm run typecheck`, `npm test` and `npm run validate:all`. Report the checks you ran and any behavior you couldn't verify.

## Delivery

Use Conventional Commits with a type and scope for commits and PRs. Write in the user's or repository's working language. Include a body and actual verification results for nontrivial changes. Treat staging, publication and local installation as separate actions.
