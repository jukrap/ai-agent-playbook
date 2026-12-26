# Stale download link

The API returned 404 per [decision D-8](knowledge/attachment.md). Fix `web/src/download.js` to hide the link on 404 as well as 403.

**Browser test R17 pending.** Revoke access with the tab open. Click the link. Check for 404, link removal and the missing-file message.

Friday's test was canceled. Reschedule with QA (Q38). No release without approval.

[Cache test](worklogs/2026-12/trace.md)
