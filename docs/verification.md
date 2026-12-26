# Verify a 2.x candidate

Run the [maintenance checks](maintenance.md) on the candidate you intend to ship. Record the operating system, Node and npm versions, test totals, failures, archive digest and any untested integrations. A passing link check cannot confirm that a command does what the reader expects.

| Exercise | Evidence to collect |
| --- | --- |
| [Version history](versions/README.md) | Both installed indexes lead to the matching guide. Check its status against the source and registry separately |
| [Fresh handoff](../examples/continuity/README.md) | A new reader can identify the current decision and pending check, including in Korean |
| [Setup](quick-start.md) and workspace selection | Preview writes nothing, existing edits survive, and unregistered repositories are excluded |
| [Search](record-responses.md) | Compare full and working searches, page boundaries, filters and incomplete results |
| [Recovery](migration.md) | Compare original bytes after rollback. A later edit must survive an attempted rollback |
| [Archive](demo.md) | Inspect the packed contents, run both executables outside the checkout, check core commands with no peers |
| [MCP](mcp-permission-model.md) | Check the missing-peer diagnostic and call all four tools in a separate installation with peers |

## Compare MCP behavior in 2.1.0 and 2.2.0

Start each version’s `mcp` server separately on the same disposable project. Put a decision in the middle of 12 matching lines in one file. Search without `view`. Expect 12 items in 2.1.0 and one item with `matchCount: 12` in 2.2.0. Check that `line` and `moreLines` in 2.2.0 identify the first four and last four matches. Follow the [2.2.0 example](versions/2.2.0.md) to retrieve the middle decision with `"view":"results"` and confirm both versions read the same source text.

Check a clipped excerpt and a full line in each view. Compare a complete scan with CLI JSON, then add an oversized record. Check `scan.complete`, warnings, issue counts and page continuation. For tool responses from AAPB, compare `structuredContent` with the parsed JSON text. Check `isError` separately for invalid input.

## Check the 2.1 changes

Use disposable projects with fictional records. Repeat the setup and handoff in both languages.

1. **New setup.** Confirm the wizard skips the layout question. In a fresh single project, check for `CURRENT.md`, `GUIDE.md`, `manifest.json` and `.ai-agent-playbook-install.json`. The default creates no empty evidence folders. Verify that `--records standard` adds just the two folder READMEs to this layout.
2. **Existing projects.** Rerun setup with a saved `standard` setting and a custom worklog path. Compare edited guides, CURRENT.md and existing instructions byte for byte. Check that a missing GUIDE.md can be added without moving records.
3. **Handoff.** Place a decision directly in `knowledge/` and its replacement in a subfolder. Follow the current links, then repeat with a stale link. Check that the reader compares evidence and identifies the decision in force. Verify that `working` selects the configured worklog path.
4. **Search pages.** Put 24 matching lines in one file and one in another. Expect two files and 25 matching lines. Try `--max-results 1` in both views. Compare plain text, JSON and MCP defaults, follow each cursor and confirm a change of view rejects the old cursor.
5. **Attachments and boundaries.** Place 2,001 PNG files in a folder before a searchable record. Confirm the record remains searchable and the files count toward `scan.unsupportedFiles`. Exceed 10,000 unsupported files and check for `traversal-limit` and `scan.complete: false` in status, search and validation. Verify a narrower search can still find the record. Test the 2,000-entry limit separately and confirm links and paths outside the selected source remain blocked.

The [publication checklist](publishing-checklist.md) covers release decisions. Keep [1.3.0 evidence](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/docs/verification.md) separate. Retired engines and their tests are outside the 2.x scope.
