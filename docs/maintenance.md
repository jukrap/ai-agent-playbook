# Maintenance

Before editing, check the project instructions, repository root, branch and working changes. Preserve unrelated work. Read code to establish current behavior and accepted specifications to establish intent. Update the Korean reading copies in the same change as the English source.

## Preserve the purpose of each document

Before a major rewrite, follow the old paths a beginner, returning user and maintainer would take. Retain README branding and language navigation, beginner instructions, worked examples and recovery guidance. Update or link each topic from its former entrypoint. Explain retired features in [migration](migration.md) and [lifecycle](lifecycle.md) guidance. Keep old commands out of the current setup path.

Check the rules in copyable instructions, including reading order, file paths in code spans and assumptions about the agent. A relative link can resolve while the procedure it describes is wrong. Compare commands, limits, results and uncertainty in both languages. Follow the [translation policy](translation-policy.md) and read Korean prose for clarity.

## Content placement

- Keep root policies for other projects in `templates/agents`, current-state templates in `templates/project-playbook` and [worked examples](../examples/continuity/README.md) in `examples/`.
- Use a fictional project to demonstrate how a new observation changes a decision. Do not copy private records, installation data, raw logs or backup files into public examples.
- Keep project work in the existing local record location. Save evidence before updating CURRENT.md. Do not create a duplicate history or add private paths to tracked instructions.

## Version history

When changing the version in `package.json`, add `docs/versions/<version>.md` and `translations/ko/docs/versions/<version>.ko.md`. Put the exact version in both page titles. Link each page and its [version index](versions/README.md) in both directions.

Summarize user-visible changes in the [changelog](../CHANGELOG.md). On the version page explain who needs to act, how to check the installed version and how to recover. Mark an unpublished candidate clearly. Keep older guidance tied to the version it describes.

Run `npm run validate:versions` to check the current version, page pairs and index links. Run `npm run validate:archive` to check that the same guides ship in the package. Both run under `npm run validate:all`.

## Verification after a coherent change

In a fresh checkout, run `npm ci --ignore-scripts --no-audit --no-fund` to install the locked development dependencies. This replaces the checkout's dependency directory. Commit deliberate dependency or version updates in `package.json` and `package-lock.json` together. For integrated changes on Windows, run these checks.

```powershell
npm run check
npm run typecheck
npm test
npm run validate:all
.\scripts\validate-skills.ps1
.\scripts\validate-translations.ps1
.\scripts\sync-skills.ps1 -WhatIf
```

The npm checks also run on Linux. The PowerShell skill helpers guard against reintroducing retired content and confirm that no synchronization takes place. AAPB 2 does not install, update or remove existing 1.x skills. Preserve the old installation if you need to inspect it.

Use focused checks for follow-up documentation edits. Repeat behavioral tests when behavior changes, a check fails or an assumption remains unverified. Run the [beginner walkthrough](quick-start.md) and changed examples in an isolated folder. Review command output and presentation in both languages.

When changing records or setup, include existing editable files, registered workspace members, path limits, interrupted writes and conflicting edits. Preview [migration](migration.md) separately. On disposable copies, check that unchanged files survive byte for byte and that rollback refuses to overwrite later edits. Keep Markdown and JSON in LF as declared by `.gitattributes`. Never adjust ownership hashes or normalize user files to hide a mismatch.

## Package and public artifacts

Keep Node ESM, the `ai-agent-playbook` package and primary executable, and the `aapb` alias. Both commands share one entrypoint. Test core record operations without third-party runtime packages. In a separate installation, supply the optional peers `@modelcontextprotocol/sdk` and `zod` and exercise the [MCP server](mcp-permission-model.md) over stdio. Development dependencies in the checkout can mask a missing package.

Inspect the actual npm archive with the [local package walkthrough](demo.md). Check the file list, linked guides, localized examples, images, Markdown links and HTML `src` and `href` paths. Keep private records, credentials, raw logs, backups, test installs and retired engines out of the archive. Investigate failures before changing validation rules. Preserve version-specific evidence and report what was tested on the current candidate.

## Git and release records

Use Conventional Commits with type and scope in the user's working language. For substantive changes include the purpose, behavior, limits and actual verification. Stage only related paths, review the staged diff and respect hooks.

Treat a commit, push, PR, merge, npm publication and local installation as distinct actions. Follow the user's authorization for each and report the actual outcome. See the [publishing checklist](publishing-checklist.md).
