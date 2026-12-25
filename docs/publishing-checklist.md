# Publishing checklist

The source version, tested archive and published npm tag are separate facts. Record each with its evidence. Test the exact archive before publishing and install the registry copy afterward.

## Prepare the release candidate

1. Inspect the branch, dirty state, intended diff, and preserved user changes.
2. Confirm that `src/version.mjs` reads the version in `package.json`. Add the candidate to both [version indexes](versions/README.md). Align the changelog, migration guidance, CLI output and release notes. Inspect registry tags separately.
3. Run the [maintenance checks](maintenance.md), including behavior, translation, public documentation and archive validation. Record which operating systems and Node versions passed.
4. Follow the beginner walkthrough and changed command examples in isolated folders. Review both README presentations and Korean clarity.
5. Inspect the archive for the CLI, migration code, templates, linked guides, examples and images. Exclude private records, backups, raw logs, test installs, retired skills, reference libraries and engines.

## Pack and install before publishing

```powershell
npm pack --dry-run --json
npm pack
npm install --prefix "<demo-prefix>" --ignore-scripts "<archive.tgz>"
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --version
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --help
```

Use a fresh prefix outside the source tree and record the archive checksum. Check both executable names in the installed package. Test without optional peers first. Create records in a disposable folder, read CURRENT.md, compare ordinary and scoped search, and run validation. Confirm that MCP reports how to enable it when dependencies are missing. Preview [migration](migration.md) and test apply and rollback on separate copies, including a later user edit.

In another fresh prefix, install the same archive with the optional peers `@modelcontextprotocol/sdk` and `zod` at compatible versions. Use a real stdio client to list and call all four [record tools](mcp-permission-model.md). Confirm that project files stay unchanged. See the [local package walkthrough](demo.md).

From the installed package, open `docs/versions/README.md` and `translations/ko/docs/versions/README.ko.md`. Follow each link to the candidate and compare its version with `--version`. Check relative Markdown links, HTML image/link attributes and paths in prose. A README image present in Git can still be missing from npm if the file allowlist excludes it.

## Publication and verification

Publish only the exact archive approved for release. A prerelease uses the `next` tag. Stable promotion to `latest` requires a separate decision.

```powershell
npm publish "<verified-archive.tgz>" --tag next --dry-run
```

This preview does not prove registry authentication, permissions, successful upload or public availability. Remove `--dry-run` only for an authorized publication. Use `latest` only for an explicitly approved stable archive.

After intentional publication, inspect the exact registry version and tag, install that version into a fresh prefix, and repeat the entrypoint smoke checks. Record publication, Git push/PR/merge, and local installation separately. Installation must leave existing records, host settings and 1.x skills untouched.

## GitHub release from the same artifact

After the release changes are merged, identify the verified source commit. Use the same archive and checksum file for GitHub and npm. Replace the placeholders in the command with the verified artifact names and commit.

```sh
gh release create "<release-tag>" "<verified-archive.tgz>" "<checksum-file>" --target "<verified-commit>" --title "AI Agent Playbook <version>" --notes-file "<release-notes.md>" --prerelease
```

Use the candidate tag and version for this prerelease example. Remove `--prerelease` and select `--latest` only for an approved stable release.

The explicit target binds an absent tag to that commit. If the tag already exists, inspect its target before proceeding. Keep the existing tag in place. Check both publication results separately. See [GitHub CLI release creation](https://cli.github.com/manual/gh_release_create) and [npm publication](https://docs.npmjs.com/cli/v10/commands/npm-publish/).

## Recovery and release notes

Record the previous installed version separately from the source tag. Preserve earlier skill backups and record archives. Use [Lifecycle](lifecycle.md) to change the installed version and [Migration](migration.md) for record recovery. Reinstalling a package does not undo a document edit.

Release notes should explain changed commands and tool names, retired behavior and pinned recovery, affected paths, completed checks and remaining limits. Keep private evidence local. Keep English and Korean release guidance aligned.
