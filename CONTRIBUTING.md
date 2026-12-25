# Contributing to AI Agent Playbook

[Project overview](README.md) · [Korean guide](translations/ko/CONTRIBUTING.ko.md) · [Versions](docs/versions/README.md)

## Pick the right place

| You have | Start here |
| --- | --- |
| A question about setup or records | [Q&A](https://github.com/jukrap/ai-agent-playbook/discussions/categories/q-a) |
| A capability to explore | [Ideas](https://github.com/jukrap/ai-agent-playbook/discussions/categories/ideas) |
| Reproduction steps, a specific improvement or a translation correction | [Issue forms](https://github.com/jukrap/ai-agent-playbook/issues/new/choose) |
| A small correction with a clear test | Open a focused pull request directly |

Use fictional records. Remove absolute paths, credentials, transcripts and recovery files before sharing examples. **Never post a vulnerability in a public issue or discussion.** Use the repository's private reporting option under Security if available. If it is unavailable, request a private contact route without disclosing details.

## Prepare a change

1. Check [maintenance guidance](docs/maintenance.md) and the existing records workflow. State the user-visible problem and how to verify the fix.
2. Work on a short-lived branch. Keep unrelated changes separate. For command changes, check the terminal output, structured results and help. Exercise file changes on disposable records, including cancellation or recovery.
3. Change English and Korean guides together. For a version change, update the [version index](docs/versions/README.md) and changelog. Keep package metadata and the lockfile in sync.
4. Use a supported Node.js LTS release in a fresh checkout. Run the following commands. The clean install replaces the checkout's dependency directory.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npm run typecheck
npm test
npm run validate:all
```

On Windows, also run the [PowerShell checks](docs/maintenance.md). For a release, follow the [publishing checklist](docs/publishing-checklist.md).

## Submit and review

Use a Conventional Commit title such as `fix(bootstrap): preserve the reviewed workspace`. Explain the change, link any issue, and include test results and limits. Identify breaking changes, migration steps and rollback options. The maintainer can apply `bug`, `enhancement` or `documentation` to the pull request for release notes.

Review the actual diff and wait for **AAPB validation**. Merging a pull request does not publish a package.
