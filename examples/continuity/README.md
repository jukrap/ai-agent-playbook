# Resume a download fix in a new session

This fictional service has a stale download link. The example includes the project records only. The source path and test names describe the scenario.

## Try the handoff

Open [CURRENT.md](CURRENT.md) in a fresh session and ask, “What still needs fixing? Which behavior must stay the same? What would you test next?” The answer should distinguish the server check from the pending browser test. Leave the files unchanged for this question.

To try the same exercise on disk, use an empty practice folder. Under `.ai-agent-playbook/`, copy `CURRENT.md`, `knowledge/` and `worklogs/` together so the relative links work. No installation is required.

## How the records changed

1. **Initial report.** “The download link survives an access change. Could the browser cache be involved?” At this point the cause was unknown.
2. **New evidence.** The team [reproduced the problem with caching off](worklogs/2026-12/trace.md). The web client removed the link only on 403. The [accepted contract](knowledge/attachment.md) requires 404 in this case.
3. **Updated handoff.** The owner kept the rejected hypothesis in the worklog and replaced the opening guess in CURRENT.md with the observed mismatch. They kept the reviewer’s Q38 scheduling note and the release restriction.

If the web fix later passes a unit test, record what that test covered. Keep R17 open until someone checks the original tab in a browser. Before saving, reread the file and preserve other edits. If a new decision conflicts with D-8, verify its scope before changing the contract.
