# Publishing checklist

Record the source version and commit, the tested npm archive and its checksum, and the published registry version and tag. Test the archive that will ship. After publication, repeat the smoke checks with the registry copy.

## Prepare the release candidate

1. Check the repository, branch, working changes, and release diff. Preserve unrelated user changes.
2. Confirm that `src/version.mjs` reads the version in `package.json`. Add the candidate to both [version indexes](versions/README.md). Align the changelog, migration guide, CLI output, and release notes. Check registry tags separately.
3. Run the [maintenance checks](maintenance.md), including behavior tests and validation of translations, public documentation, and the archive. Record which operating systems and Node versions passed.
4. Follow the [beginner walkthrough](quick-start.md) and the changed command examples in isolated folders. Review both README presentations and check that the Korean instructions are clear.
5. Verify the package contents. Include the CLI, migration code, templates, and linked guides, examples, and images. Exclude private records, backups, raw logs, test installations, retired skills, reference libraries, and engines.

## Pack and install before publishing

Run the first two commands from the checkout. Replace `<archive.tgz>` with the path printed by `npm pack` and choose a fresh `<demo-prefix>` outside the source tree.

```powershell
npm pack --dry-run --json
npm pack
Get-FileHash -LiteralPath "<archive.tgz>" -Algorithm SHA256
npm install --prefix "<demo-prefix>" --ignore-scripts "<archive.tgz>"
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --version
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --help
```

Record the SHA-256 and smoke-test both installed executables, `ai-agent-playbook` and `aapb`. Test the archive in two fresh installations.

| Installation | What to verify |
| --- | --- |
| Without optional peers | Set up a disposable project, read `CURRENT.md`, compare full and scoped searches, and run record validation. Check that the MCP missing-dependency message explains how to enable the server. Preview [migration](migration.md), then test apply and rollback on separate copies, including an attempted rollback after a later user edit. |
| With compatible `@modelcontextprotocol/sdk` and `zod` peers | Install the same archive. In a real stdio client, list and call all four [record tools](mcp-permission-model.md). Compare the project files before and after the calls. |

Open `docs/versions/README.md` and `translations/ko/docs/versions/README.ko.md` inside the installation. From each index, open the candidate's guide and compare the version with `--version`. Check relative Markdown links, HTML image and link attributes, and paths written in prose. Check images in the archive as well as in Git. See the [local package walkthrough](demo.md).

## Publication and verification

Publish only the exact archive approved for release. Use `next` for a prerelease. Promotion to `latest` requires separate approval for the stable archive.

```powershell
npm publish "<verified-archive.tgz>" --tag next --dry-run
```

The dry run previews the publication. After authorization, remove `--dry-run` to publish. Confirm registry authentication, permissions, upload, and public availability through the actual publication and registry checks. Use `latest` only for an explicitly approved stable archive.

After publication, verify the exact version and tag in the registry. Use a new prefix to install that version and repeat the executable smoke checks.

```powershell
npm view "ai-agent-playbook@<version>" version
npm view ai-agent-playbook dist-tags --json
npm install --prefix "<registry-check-prefix>" --ignore-scripts "ai-agent-playbook@<version>"
```

Record npm publication, Git push, PR, merge, and local installation as separate actions. Verify that installation preserves existing records, host settings, and 1.x skills.

## GitHub release from the same artifact

Once the release changes are merged, identify the verified source commit. Attach the same archive tested for npm and its checksum file to the GitHub release. Replace the placeholders with the verified artifact names and commit.

```sh
gh release create "<release-tag>" "<verified-archive.tgz>" "<checksum-file>" --target "<verified-commit>" --title "AI Agent Playbook <version>" --notes-file "<release-notes.md>" --prerelease
```

Use the candidate tag and version for this prerelease example. For an approved stable release, remove `--prerelease` and select `--latest`.

If the release tag is absent, `--target` creates it at the verified commit. For an existing tag, verify its target and preserve it. Check the GitHub release and npm publication separately. See [GitHub CLI release creation](https://cli.github.com/manual/gh_release_create) and [npm publication](https://docs.npmjs.com/cli/v10/commands/npm-publish/).

## Recovery and release notes

Record the previous installed version separately from the source tag. Preserve existing skill backups and record archives. Reinstall or pin the CLI using [Lifecycle](lifecycle.md). Recover changed records using [Migration](migration.md).

In the release notes, list changed commands and tools, retired behavior, pinned recovery versions, affected paths, verification results, and remaining limits. Keep private evidence local and align the English and Korean release guidance.
