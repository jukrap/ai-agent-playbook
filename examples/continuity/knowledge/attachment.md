# Return 404 for another team's file

**Accepted decision D-8** applies to the download API and web client.

A signed-in user shouldn't be able to discover another team's files by comparing responses.

| Requested file | API response | Web client |
| --- | --- | --- |
| Missing | 404 | Remove the link and show the file-not-found message. |
| Belongs to another team | 404 | Remove the link and show the same message. |

We rejected the earlier proposal (D-7) to return 403 for another team's file. That would reveal that the file exists.

Requests from signed-out users still return 401.

[What the team verified](../worklogs/2026-12/trace.md)
