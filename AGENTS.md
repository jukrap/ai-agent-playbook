# AGENTS.md

AAPB maintains project records in portable files. Keep the workflow independent of any particular editor or agent.

## Working rules

- Read `docs/maintenance.md` before adding, moving or renaming content. Confirm the target repository, branch and working changes. Preserve existing user edits and worktrees.
- Keep project instructions in `templates/agents`, current-state templates in `templates/project-playbook` and record examples in `examples/`. Never use real project records as public examples.
- Keep personal paths, company names, credentials, internal URLs, branch names and PR numbers out of public documentation.
- Update Korean translations in the same change as their English sources. Check behavior, paths and examples in both languages.
- Use Conventional Commits with type and scope for commits and PRs. Write in the user's or repository's working language. Include a body and actual verification for nontrivial changes. Treat staging, publication and local installation as separate actions.

## Project records

- When prior work matters, read CURRENT.md and relevant evidence. Check the working tree before relying on a historical claim. In a workspace, operate only on registered members and confirm the intended record source.
- Keep one writer for shared state. Save evidence first, reread before updating and preserve other edits. For questions or unchanged work, leave records untouched unless asked.
- Keep migration explicit. Preview changes, preserve editable files and test rollback on disposable copies. Never alter installed 1.x skills as a side effect of updating records.

## Verification

After edits, run these PowerShell checks from the checkout. The skill helpers check for retired content and preview a no-op. They do not install or synchronize anything.

```powershell
.\scripts\validate-skills.ps1
.\scripts\validate-translations.ps1
.\scripts\sync-skills.ps1 -WhatIf
```

For integrated changes, also run `npm run check`, `npm run typecheck`, `npm test` and `npm run validate:all`. Report the checks performed and any untested behavior.
