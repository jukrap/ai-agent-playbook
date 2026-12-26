# AAPB benchmarks

[Documentation](README.md) · [Version history](versions/README.md) · [Korean](../translations/ko/docs/benchmarks.ko.md)

[2.0](#handoff) tested whether agents could resume work from files. [2.1](#cli-search) and [2.2](#mcp-search) changed how the CLI and MCP display matches. [2.3](#migration-checks) tested whether projects could migrate and roll back across versions. [2.4](#validation-24) compared changing the scan scope with filtering the results.

The search tests measured how soon a known file appeared. The [model sessions](#model-usage) measured what the agent actually consumed. A shorter response didn't always lead to a faster answer.

## Package size by release

| Release | Files | Unpacked bytes | Bundled skills |
| --- | ---: | ---: | ---: |
| 1.3.0 | 580 | 3,513,510 | 7 |
| 2.0.0 | 89 | 870,692 | 0 |
| 2.1.0 | 93 | 909,103 | 0 |
| 2.2.0 | 95 | 935,206 | 0 |
| 2.3.0 | 105 | 991,874 | 0 |

From 1.3.0 to 2.0.0, the number of files dropped by 84.7% and the unpacked size by 75.2%. [Version 2.0](versions/2.0.0.md) removed the bundled skills and optional AST engine. The core CLI runs without third-party runtime packages. MCP uses separate peer dependencies.

To check the file count and size, query the [npm registry](https://registry.npmjs.org/ai-agent-playbook) for each published version. The figures exclude dependencies installed separately.

```sh
npm view ai-agent-playbook@1.3.0 dist.fileCount dist.unpackedSize
npm view ai-agent-playbook@2.0.0 dist.fileCount dist.unpackedSize
npm view ai-agent-playbook@2.1.0 dist.fileCount dist.unpackedSize
npm view ai-agent-playbook@2.2.0 dist.fileCount dist.unpackedSize
npm view ai-agent-playbook@2.3.0 dist.fileCount dist.unpackedSize
```

From 2.2.0 to 2.3.0, the unpacked package grew by 56,668 bytes (6.1%). Markdown accounted for 87.5% of that increase.

| Package contents | 2.2.0 | 2.3.0 |
| --- | ---: | ---: |
| npm archive | 575,905 bytes | 591,620 bytes |
| Markdown | 74 files · 322,973 bytes | 84 files · 372,580 bytes |
| JavaScript | 17 files · 193,481 bytes | 17 files · 200,542 bytes |
| Other | 4 files · 418,752 bytes | 4 files · 418,752 bytes |

Run `npm pack ai-agent-playbook@2.3.0 --dry-run --json` to inspect the file list. Individual file sizes are unpacked bytes.

<a name="handoff"></a>

## 2.0 · Resuming work from files

Before developing 2.0, we gave six agents copies of the same fictional project and scored their work against predefined criteria. Each agent completed six tasks in one session, with two agents per configuration. Some tasks required the agent to use MCP when available.

| Tools available | Tasks passed | Mean tool output per session | Mean task time per session |
| --- | ---: | ---: | ---: |
| File listing, reading, text search and editing | 12/12 | 6,223 characters | 29.2 s |
| File tools and MCP | 12/12 | 9,592 characters | 26.0 s |
| The same tools plus the text of the project notes skill | 12/12 | 14,168 characters | 26.9 s |

The file-only sessions returned the least text and took the longest. Two sessions per configuration are too few to rank the tools by speed.

### Do you have to ask for an update every time?

Each of four project copies went through three edits and a read-only question. Each step started in a fresh chat. The user never asked the agent to save notes. We varied whether the project instructions specified where and when to update records and whether MCP was available.

| Record instructions | MCP available | Updates after edits | Files changed on the final question | MCP calls |
| --- | --- | ---: | ---: | ---: |
| No | No | 3/3 | 0 | 0 |
| Yes | No | 3/3 | 0 | 0 |
| No | Yes | 3/3 | 0 | 23 |
| Yes | Yes | 3/3 | 0 | 4 |

All four final answers distinguished the adopted policy from a check that still needed to run. We ran each sequence once. All copies had existing records. Agents saw the root listing and project instructions at the start, and the host's general instructions remained in effect.

AAPB doesn't save transcripts or update files in the background. To make record keeping a regular part of the agent's work, put the location and update policy in its [project instructions](../templates/agents/README.md).

## 2.1 · Where agents saved records

We compared four directory layouts. Each layout got three independent tasks covering nine items. The table shows the candidate retest, before a separate wording change. The location score counts items saved in a predefined directory. An item saved elsewhere could still be usable.

| Layout | Tasks passed | Expected locations | Uncached input tokens | Tool calls |
| --- | ---: | ---: | ---: | ---: |
| A · Minimal files | 3/3 | 4/9 | 15,501 | 27 |
| B · 17 directories | 3/3 | 8/9 | 9,040 | 14 |
| C · One GUIDE.md, directories as needed | 3/3 | 9/9 | 11,438 | 15 |
| D · 17 directories, each with a README | 3/3 | 9/9 | 9,817 | 13 |

B used the fewest uncached input tokens. D matched C's location score with fewer calls. We chose [layout C](structured-playbook-layout.md) because it placed all nine items correctly while leaving maintainers one guide to update. Instructions also varied between layouts, so the results reflect more than directory count.

<a name="cli-search"></a>

## 2.1 · CLI search

We ran the same 12 synthetic tasks twice, first across all records and then with a path restriction. Each task had a target path chosen in advance. We counted the text returned through the page containing that path.

| Output, estimated tokens for 12 tasks | 1.3.0 | 2.1.0 |
| --- | ---: | ---: |
| CLI text, all records | 19,234 | 2,306 |
| CLI text, restricted path | 7,454 | 1,184 |
| Default MCP response, all records | 12,892 | 13,092 |

Plain CLI output fell by 88.0% for unrestricted searches. First-page hits rose from 5 to 11 out of 12, and calls including pagination fell from 19 to 13. This comparison includes all changes since 1.3.0.

MCP already supported `view: "files"` in 2.1.0. In these 12 tasks, that option returned an estimated 6,061 tokens, compared with 13,092 for the default line view. File grouping became the default in 2.2.0.

### Did the search finish with thousands of images present?

In a separate test we added 2,001 empty PNG files and ran 12 unrestricted searches in line view. The 2.0 build reported `scan.complete` for 0 of 12 searches and the 2.1 candidate for all 12. Scan completion tells you how far the search ran. You still need to check whether it found the target.

<a name="mcp-search"></a>

## 2.2 · MCP search

We compared the 2.1.0 package with a packed 2.2.0 release candidate over stdio. Both servers used their defaults. In this run, 2.1.0 returned individual lines and 2.2.0 grouped them by file.

| Unrestricted search, 12 synthetic tasks | 2.1.0 | 2.2.0 candidate |
| --- | ---: | ---: |
| Target ranked first | 3/12 | 3/12 |
| Target on the first page | 5/12 | 11/12 |
| Calls including additional pages | 19 | 13 |
| Additional page requests | 7 | 1 |
| Estimated response tokens | 13,089 | 4,388 |

Unrestricted searches took 31.6% fewer calls and returned an estimated 66.5% fewer tokens. Providing the path in advance helped both versions surface the target.

| Path restricted, same 12 tasks | 2.1.0 | 2.2.0 candidate |
| --- | ---: | ---: |
| Target ranked first | 9/12 | 9/12 |
| Target on the first page | 11/12 | 12/12 |
| Calls including additional pages | 13 | 12 |
| Estimated response tokens | 4,994 | 2,784 |

Serializing all four tool definitions once took an estimated 1,029 tokens in 2.1.0 and 938 in the candidate. We didn't measure how often a host sends those definitions to the model. We measured the 2.1.0 baseline separately for the CLI and MCP comparisons.

A first-page hit means the path was visible. The agent still needs to check the source. A file summary lists up to eight matching positions, so the middle of a long record may be missing. [How to retrieve the remaining lines](versions/2.2.0.md)

### Try both views

This small example illustrates grouping. It doesn't reproduce the full benchmark. In an empty practice project, create two files under `.ai-agent-playbook/knowledge/`. Put the word `sample42` on three separate lines in `a.md` and one line in `b.md`.

```sh
aapb records search --path knowledge --query sample42 --max-results 2 --view results
aapb records search --path knowledge --query sample42 --max-results 2 --view files
```

The first command shows two lines from `a.md`. The second shows both files. The same views are available in [MCP](mcp-permission-model.md).

<a name="migration-checks"></a>

## 2.3 · Migration and recovery

### Can the previous CLI undo a migration?

All 12 combinations of the two published releases restored the original files byte for byte. The recovery file remained available after rollback.

| Migrated with | Rolled back with | Draft entry point | Layout metadata |
| --- | --- | ---: | ---: |
| 2.2.0 | 2.3.0 | 3/3 | 3/3 |
| 2.3.0 | 2.2.0 | 3/3 | 3/3 |

We tested all three supported record directory names in each direction. One scenario created a draft `CURRENT.md` alongside `START_HERE.md`. The other converted a managed `structured` layout to `minimal`. We switched CLI versions in the same project. The results don't establish that a backup can move between projects or overwrite subsequent edits.

### What changed on copies of existing records?

Before release, we tested the 2.3 candidate on five record directories copied from different projects. Two migrations each updated two managed files and created a recovery file. Two copies were already compatible. The fifth lacked proof of ownership in its installation metadata, so the CLI refused to write.

Repeating the two migrations made no further changes. We edited a managed file in each copy and verified that rollback stopped and preserved the edit. After we reversed the test edits, both rollbacks restored the originals. Copying only the record directory can break links to other project files. Compare [validation results](migration.md) before and after migration **on the same copy**.

### Release checks

- All 227 tests passed on Windows with Node.js 22. We reran 41 of those tests in a fresh installation using the lockfile.
- [Release CI](https://github.com/jukrap/ai-agent-playbook/actions/runs/51930299637) passed on Windows with Node.js 22 and on Ubuntu with Node.js 18, 22 and 26.
- We compared the 2.2.0 and 2.3.0 npm releases on the same fixture. Seven CLI cases and eight MCP calls covered status, reads, search, pagination and validation. The tested responses and MCP tool definitions matched. See the [2.3.0 guide](versions/2.3.0.md) for the new diagnostics.

These checks covered compatibility and preservation of existing records. We didn't measure model usage or answer accuracy for 2.3.0.

<a name="validation-24"></a>

## Record validation in 2.4.0

We compared 2.3.0 with a development build on the same 14 project copies. The full scan reported 296 issues, up from 294. Continuing past an unreadable managed file uncovered six more edits. Four false reports of broken links in code examples disappeared.

| Scan | Issues | Warnings | Complete scans | Projects passing |
| --- | ---: | ---: | ---: | ---: |
| 2.3.0, full | 294 | 9 | 11/14 | 3/14 |
| Development build, full | 296 | 9 | 11/14 | 3/14 |
| Development build, `--scope working` | 120 | 4 | 13/14 | 5/14 |

**Which files were checked?** The working scope covers `CURRENT.md`, `knowledge/` and the project's worklog directory. That includes old snapshots stored there. A lower count after narrowing the scope says nothing about issues outside those directories.

**Which issues were displayed?** Across all pages, `--view other-issues` showed 84 of the 120 working issues. The 36 managed edits still counted toward `issueCount`. In the full scan, changing only the UTF-8 BOM or line endings reproduced the installation hash for 41 of 126 managed edits. Those still counted as edits.

**What about large files?** In a separate test, we copied 197 selected files from three projects. Seven JSON files exceeded the text limit. One was listed in the installation metadata. With `--hash-large` the validator confirmed that file had changed. The warnings about skipped text checks remained. [Limits and response fields](record-responses.md#compare-oversized-managed-files)

### What we tested

The 14 copies contained 102,086 record files. For links to other locations within a project, we reproduced whether the targets existed. We used empty directories for Git internals and junctions. The table predates final fixes for conflicting hashes, fenced code in lists and mixed-case extensions. We didn't rerun the 14-copy comparison on the final archive.

We separately tested the candidate code against 2.3.0 in both migration and rollback directions. Three record folder names and two migration paths gave 12 combinations. All 66 original files were restored byte for byte. In 24 cases with later edits, rollback stopped and preserved the edits. All 241 tests passed on Windows with Node.js 22. [Upgrade and rollback](versions/2.4.0.md)

## Model usage

### Precomputed CLI results

In two paired tasks we supplied the CLI output to the model. It didn't choose the search or request pages itself. Both versions produced correct answers with sources for both tasks.

| Session totals | 1.3.0 | 2.1.0 |
| --- | ---: | ---: |
| Input tokens | 31,818 | 30,796 |
| Cached input | 14,848 | 14,848 |
| Uncached input | 16,970 | 15,948 |
| Output tokens | 148 | 146 |

Uncached input fell from 10,887 to 7,970 on one task and rose from 6,083 to 7,978 on the other. Rerunning one baseline task changed total input by 2,978 tokens, more than the 1,022-token difference across the original two pairs.

We excluded one session that stopped at an approval request. In the baseline rerun, cached input fell from 7,424 tokens to zero.

### Agent-directed MCP calls

During 2.2 development, the agent chose how to search and read through MCP. Direct file access wasn't a competing option in this test. Across the initial three pairs, uncached input changed from 30,533 to 30,205. We then revised the tool descriptions and shortened some responses in the candidate before repeating two tasks.

| Two-task comparison | 2.1 baseline | Revised candidate |
| --- | ---: | ---: |
| Input tokens | 166,268 | 145,944 |
| Cached input | 145,110 | 126,626 |
| Uncached input tokens | 21,158 | 19,318 |
| Output tokens | 622 | 542 |
| MCP calls | 9 | 9 |
| Elapsed time | 41.5 s | 44.6 s |

One task accounted for 1,835 of the 1,840 fewer tokens. Both tasks took longer. These tasks helped tune the candidate, so the figures don't predict savings on new projects or measure the final release on an independent workload.

## Methods and limitations

- The main tests ran on Windows with Node.js 22.22.3 and PowerShell 7.7. The layout retest and CLI session comparison used GPT-6.3 Astra at high reasoning effort.
- Output estimates use `o200k_base`. For MCP, we counted one serialized JSON result per page, excluding the duplicate representation and transport overhead.
- Uncached input equals reported input minus cached input. The session tables exclude experiment coordination. They don't measure subscription usage, credits or prices.
- Search and model usage tests used synthetic tasks. Migration checks also used copies of existing project records. The original sessions and fixtures aren't distributed with the package. To evaluate a change on your project, fix the starting records and target paths, then compare retrieval, the final answer and the time to complete the task separately.
