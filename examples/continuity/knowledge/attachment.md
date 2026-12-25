# D-8 · Protect attachment privacy

**Accepted for the API and web client.** A signed-in user requesting another team’s file must get the same 404 as for a missing file. Distinct responses could reveal that an attachment exists. The web client must remove the stale link and show the same message in both cases.

This replaces the D-7 proposal to return 403 for another team’s file. Unauthenticated requests still receive 401.

See the [test observations](../worklogs/2026-12/trace.md) for the behavior checked so far.
