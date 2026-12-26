# Contributing to AI Agent Playbook

[Project overview](README.md) · [Korean guide](translations/ko/CONTRIBUTING.ko.md) · [Versions](docs/versions/README.md)

## Pick the right place

| You have | Start here |
| --- | --- |
| A question about setup or records | [Q&A](https://github.com/jukrap/ai-agent-playbook/discussions/categories/q-a) |
| An idea you want to discuss | [Ideas](https://github.com/jukrap/ai-agent-playbook/discussions/categories/ideas) |
| A reproducible bug, a specific improvement, or a translation correction | [Issue forms](https://github.com/jukrap/ai-agent-playbook/issues/new/choose) |
| A small fix with a clear way to verify it | Open a focused pull request |

Use fictional records when sharing a reproduction. Remove absolute paths, credentials, transcripts, and recovery files.

**Report vulnerabilities privately.** Use private vulnerability reporting under the repository's Security tab if available. Otherwise, request a private contact route and keep the details private.

## Prepare a change

1. Read the [maintenance guide](docs/maintenance.md) and check how the existing workflow handles your case. Describe what the user sees and how to verify the fix.
2. Use a short-lived branch for the change. Keep unrelated work separate. For CLI changes, check terminal output, structured results, and help. For file changes, use disposable records and exercise cancellation or recovery.
3. Update English and Korean documentation together. For a version change, update the [version history](docs/versions/README.md) and [changelog](CHANGELOG.md). Keep `package.json` and `package-lock.json` in sync.
4. Use a supported Node.js LTS release and run these checks from a fresh checkout. The first command replaces the checkout's dependency directory.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npm run typecheck
npm test
npm run validate:all
```

On Windows, also run the [PowerShell checks](docs/maintenance.md#verification-after-a-coherent-change). For release work, follow the [publishing checklist](docs/publishing-checklist.md).

## Submit and review

Use a Conventional Commits title with a type and scope, such as `fix(bootstrap): preserve the reviewed workspace`. In the pull request, link related issues and describe what changed, what you tested, and what remains unverified. Include migration steps and rollback options for breaking changes.

Review the pull request diff and check the result of **AAPB validation**. Maintainers can label the PR `bug`, `enhancement`, or `documentation` to categorize the release notes. Publishing the package is a separate release step.
