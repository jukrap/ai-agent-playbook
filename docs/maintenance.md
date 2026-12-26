# Maintenance

Before editing, read the project instructions and confirm the repository root, branch, and working changes. Preserve unrelated work and existing worktrees. Check current behavior in the code and intended behavior in the accepted specification. Update the English source and Korean guide in the same change.

## Preserve the purpose of each document

Follow the existing paths for a first-time user, a returning user, and a maintainer before a substantial rewrite. Keep the README branding and language navigation, beginner instructions, worked examples, and recovery steps. When moving a topic, leave a link from its former entry point. Route legacy commands and retired features through [migration](migration.md) and [lifecycle](lifecycle.md) guidance. Use current commands in setup instructions.

For instructions that readers copy into a project, verify the reading order, paths in code spans, and assumptions about the agent. Compare commands, limits, results, and unverified cases in both languages. Apply the [translation policy](translation-policy.md) and read the Korean prose as a standalone guide.

## Content placement

| Content | Location |
| --- | --- |
| Instructions to copy to another project's root | `templates/agents` |
| Current-state templates | `templates/project-playbook` |
| [Worked examples](../examples/continuity/README.md) | `examples/` |

Use fictional projects to show how a new observation changes a decision. Keep private records, installation data, raw logs, and backups out of public examples. Keep repository work in the established local record location. Save evidence first, then update `CURRENT.md`. Keep a single history and leave private paths out of tracked instructions.

## Version history

When changing the version in `package.json`, add `docs/versions/<version>.md` and `translations/ko/docs/versions/<version>.ko.md`. Put the exact version in both page titles. Link each guide from its language's [version index](versions/README.md) and link back from the guide.

Summarize user-visible changes in the [changelog](../CHANGELOG.md). Use the version guide to explain who needs to act, how to check the installed version, and how to recover. Mark unpublished candidates and keep historical instructions tied to their releases.

Run `npm run validate:versions` to verify the current version, guide pairs, and index links. Run `npm run validate:archive` to check that the guides ship in the package. Both checks are part of `npm run validate:all`.

## Verification after a coherent change

In a fresh checkout, run `npm ci --ignore-scripts --no-audit --no-fund` to install the locked development dependencies. This replaces the checkout's dependency directory. Commit deliberate dependency and version updates in `package.json` and `package-lock.json` together.

Run the npm checks on Windows or Linux for an integrated change. On Windows, also run the three PowerShell checks from the checkout.

```powershell
npm run check
npm run typecheck
npm test
npm run validate:all
.\scripts\validate-skills.ps1
.\scripts\validate-translations.ps1
.\scripts\sync-skills.ps1 -WhatIf
```

The PowerShell helpers check for retired assets and preview the no-op sync. AAPB 2 leaves existing 1.x skill installations untouched. Preserve any old installation you need to inspect.

Use focused checks for a documentation-only follow-up. Repeat behavioral tests when behavior changes, a check fails, or an assumption remains unverified. Run the [beginner walkthrough](quick-start.md) and changed examples in an isolated folder, then review their output and presentation in both languages.

For changes that affect records or setup, include existing editable files, registered workspace members, path limits, interrupted writes, and edit conflicts. Preview [migration](migration.md) separately. On disposable copies, compare files that should remain untouched byte for byte and confirm that rollback refuses to overwrite a later edit. Keep Markdown and JSON in LF as specified by `.gitattributes`. Investigate mismatches before changing anything. Preserve ownership hashes and user file line endings.

## Package and public artifacts

Keep Node ESM, the `ai-agent-playbook` package and primary executable, and the `aapb` alias. Both commands use the same entry point. Test core record operations without third-party runtime packages. In a separate installation, add the optional peers `@modelcontextprotocol/sdk` and `zod`, then exercise the [MCP server](mcp-permission-model.md) over stdio. A successful run from the checkout can pick up development dependencies.

Inspect the actual npm archive using the [local package walkthrough](demo.md). Verify the file list, linked guides, localized examples, images, Markdown links, and HTML `src` and `href` paths. Exclude private records, credentials, raw logs, backups, test installations, and retired engines. Investigate failures before changing validation rules. Preserve release-specific evidence and report the checks run on the candidate.

## Git and release records

Use Conventional Commits with a type and scope in the user's working language. For a substantive change, include the purpose, behavior, limits, and actual verification. Stage only related paths, review the staged diff, and respect hooks.

A commit, push, pull request, merge, npm publication, and local installation each require their own authorization. Follow the user's authorization and report what happened. See the [publishing checklist](publishing-checklist.md).
