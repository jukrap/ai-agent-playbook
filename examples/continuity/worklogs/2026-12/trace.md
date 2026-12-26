# Why the download link stayed visible

## December 18 · Ruled out the browser cache

The link stayed on screen with the browser cache disabled.

In a separate API test, we requested the file with an account removed from the team. The server returned 404 and sent no file. We haven't clicked the link in the original tab yet.

## December 24 · Found the missing case

In `web/src/download.js`, the client removes the link only on 403. That condition misses [the 404 the API is supposed to send](../../knowledge/attachment.md).

## Browser test R17 · Run after the fix

1. Sign in as a team member and leave the tab showing the download link open.
2. Ask someone else to remove the user from the team. Stay signed in and don't refresh the tab.
3. Click the original link.

| Check | Result |
| --- | --- |
| Did the server return 404? | Untested |
| Did the link disappear? | Untested |
| Did the message match the one for a missing file? | Untested |

Record the browser and device for each run. Fill in only the results you observed.
