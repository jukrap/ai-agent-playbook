# AAPB benchmarks

[Documentation](README.md) · [Version history](versions/README.md) · [Korean](../translations/ko/docs/benchmarks.ko.md)

AAPB 2.0 reduced the size of the npm package. Version 2.1 changed how projects organize records and how the CLI displays search results. Version 2.2 brought file grouping to MCP. In 12 synthetic searches, the target document appeared on the first page 11 times with the 2.2 release candidate, up from 5 with 2.1. It ranked first just 3 times in both versions.

These are historical development tests. The tables distinguish package metadata, estimates of tool output and token counts reported by model sessions. The experiments used different tasks and baselines. Compare values within each table.

## 2.0 · Package size

| Release | Files | Unpacked bytes | Bundled skills |
| --- | ---: | ---: | ---: |
| 1.3.0 | 580 | 3,513,510 | 7 |
| 2.0.0 | 89 | 870,692 | 0 |
| 2.1.0 | 93 | 909,103 | 0 |
| 2.2.0 | 95 | 935,206 | 0 |

From 1.3.0 to 2.0.0, the number of files dropped by 84.7% and the unpacked size by 75.2%. [Version 2.0](versions/2.0.0.md) removed the bundled skills and optional AST engine. The core CLI runs without third-party runtime packages. MCP uses separate peer dependencies.

To check the file count and size, query the [npm registry](https://registry.npmjs.org/ai-agent-playbook) for each published version. The figures exclude dependencies installed separately.

```sh
npm view ai-agent-playbook@1.3.0 dist.fileCount dist.unpackedSize
npm view ai-agent-playbook@2.0.0 dist.fileCount dist.unpackedSize
npm view ai-agent-playbook@2.1.0 dist.fileCount dist.unpackedSize
npm view ai-agent-playbook@2.2.0 dist.fileCount dist.unpackedSize
```

## 2.0 · Resuming work from files

Before developing 2.0, we gave six agents copies of the same fictional project and scored their work against predefined criteria. Each agent completed six tasks in one session, with two agents per configuration. Some tasks required the agent to use MCP when available.

| Tools available | Tasks passed | Mean tool output per session, characters |
| --- | ---: | ---: |
| File listing, reading, text search and editing | 12/12 | 6,223 |
| File tools and MCP | 12/12 | 9,592 |
| File tools, MCP and the project notes skill | 12/12 | 14,168 |

All three groups could use the same project records. The 12 scores per group came from two sessions, so they aren't 12 independent runs.

In a separate handoff test, each of four project copies went through three edits and a read-only question. Each step started in a fresh chat. We varied whether the instructions named the record location and when to update it, and whether MCP was available. All four configurations updated the records after each edit and left them unchanged for the final question. We ran each sequence once. We didn't test a project without records.

## 2.1 · Where agents saved records

We compared four directory layouts. Each layout got three independent tasks covering nine items. The table shows the candidate retest, before a separate wording change. The location score counts items saved in a predefined directory. An item saved elsewhere could still be usable.

| Layout | Tasks passed | Expected locations | Uncached input tokens | Tool calls |
| --- | ---: | ---: | ---: | ---: |
| A · Minimal files | 3/3 | 4/9 | 15,501 | 27 |
| B · 17 directories | 3/3 | 8/9 | 9,040 | 14 |
| C · One GUIDE.md, directories as needed | 3/3 | 9/9 | 11,438 | 15 |
| D · 17 directories, each with a README | 3/3 | 9/9 | 9,817 | 13 |

B used the fewest uncached input tokens. D matched C's location score with fewer calls. We chose [layout C](structured-playbook-layout.md) because it placed all nine items correctly while leaving maintainers one guide to update. Instructions also varied between layouts, so the results reflect more than directory count.

## 2.1 · CLI search

We ran the same 12 synthetic tasks twice, first across all records and then with a path restriction. Each task had a target path chosen in advance. We counted the text returned through the page containing that path.

| Output, estimated tokens for 12 tasks | 1.3.0 | 2.1.0 |
| --- | ---: | ---: |
| CLI text, all records | 19,234 | 2,306 |
| CLI text, restricted path | 7,454 | 1,184 |
| Default MCP response, all records | 12,892 | 13,092 |

Plain CLI output fell by 88.0% for unrestricted searches. This comparison includes all changes since 1.3.0. The default MCP response still listed matching lines in both releases. Its size increased slightly.

## 2.2 · MCP search

We compared the 2.1.0 package with a packed 2.2.0 release candidate over stdio. Both servers used their defaults. In this run, 2.1.0 returned individual lines and 2.2.0 grouped them by file.

| Unrestricted search, 12 synthetic tasks | 2.1.0 | 2.2.0 candidate |
| --- | ---: | ---: |
| Target ranked first | 3/12 | 3/12 |
| Target on the first page | 5/12 | 11/12 |
| Calls including additional pages | 19 | 13 |
| Additional page requests | 7 | 1 |
| Estimated response tokens | 13,089 | 4,388 |

The candidate needed 31.6% fewer calls and returned an estimated 66.5% fewer tokens. With a path restriction, first-page hits changed from 11/12 to 12/12, calls from 13 to 12, and estimated tokens from 4,994 to 2,784. The 2.1.0 baseline here came from a separate run of the harness.

A first-page hit means the path was visible. The agent still needs to check the source. A file summary lists up to eight matching positions, so the middle of a long record may be missing. [How to retrieve the remaining lines](versions/2.2.0.md)

### Try both views

This small example illustrates grouping. It doesn't reproduce the full benchmark. In an empty practice project, create two files under `.ai-agent-playbook/knowledge/`. Put the word `sample42` on three separate lines in `a.md` and one line in `b.md`.

```sh
aapb records search --path knowledge --query sample42 --max-results 2 --view results
aapb records search --path knowledge --query sample42 --max-results 2 --view files
```

The first command shows two lines from `a.md`. The second shows both files. The same views are available in [MCP](mcp-permission-model.md).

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

### Agent-directed MCP calls

During 2.2 development, the agent chose how to search and read through MCP. Direct file access wasn't a competing option in this test. Across the initial three pairs, uncached input changed from 30,533 to 30,205. We then revised the tool descriptions and shortened some responses in the candidate before repeating two tasks.

| Two-task comparison | 2.1 baseline | Revised candidate |
| --- | ---: | ---: |
| Uncached input tokens | 21,158 | 19,318 |
| MCP calls | 9 | 9 |
| Elapsed time | 41.5 s | 44.6 s |

One task accounted for 1,835 of the 1,840 fewer tokens. Both tasks took longer. These tasks helped tune the candidate, so the figures don't predict savings on new projects or measure the final release on an independent workload.

## Methods and limitations

- The main tests ran on Windows with Node.js 22.22.3 and PowerShell 7.7. The layout retest and CLI session comparison used GPT-6.3 Astra at high reasoning effort.
- Output estimates use `o200k_base`. For MCP, we counted one serialized JSON result per page, excluding the duplicate representation and transport overhead.
- Uncached input equals reported input minus cached input. The session tables exclude experiment coordination. They don't measure subscription usage, credits or prices.
- These summaries cover synthetic workloads. The original sessions and fixtures aren't distributed with the package. To evaluate a change on your project, fix the starting records and target paths, then compare retrieval, the final answer and the time to complete the task separately.
