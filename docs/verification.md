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

The [publication checklist](publishing-checklist.md) covers release decisions. Keep [1.3.0 evidence](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/docs/verification.md) separate. Retired engines and their tests are outside the 2.x scope.
