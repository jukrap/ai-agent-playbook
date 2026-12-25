# DL-41 · Download investigation

**December 18.** The link remained visible with the browser cache disabled. The API denied a request for another team’s file. Seeing the link does not establish that the user could download the file.

**December 24.** The web client removed the link only on 403. A test that supplies only 403 misses the [404 case specified in D-8](../../knowledge/attachment.md).

**Untested at handoff.** R17 keeps the user signed in and the original tab open while a reviewer removes their team membership. Retry the link and compare the result with a request for a missing file.

Record the result for each browser and device tested. If you checked only the status and link removal, leave the message comparison open. A scheduled test or a result on one device cannot confirm another device.
