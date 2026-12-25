# Write a worklog or a decision

[All guides](README.md) · [Korean](../translations/ko/docs/durable-records.ko.md)

The API returned three orders, but the CSV download was empty. What should the next session know?

| File | Question | Example |
| --- | --- | --- |
| `CURRENT.md` | Where should I start? | Compare the browser download with the API response. |
| Worklog | What did we try? | The same filter returned three rows from the API. We haven't inspected the downloaded bytes. |
| Knowledge | Which rule still applies? | Keep the original column names and row order. |

For a small change, updating CURRENT.md may be enough. Keep private notes and source material in their [existing locations](structured-playbook-layout.md). A Git ignore rule won't back them up.

## Save the evidence

Run this in a project that already has records. Both minimal and standard layouts work. Use a practice folder for the sample date, or omit `--date` to file today's work in UTC.

```sh
aapb worklog new --title "CSV export check" --topic csv-export --date 2026-09-01 --lang en --json
```

Open the returned `path` inside the records folder. Replace the prompts with the exact request, what you observed and what remains untested. AAPB creates a draft. It cannot infer test results from the chat.

- Add `--dry-run` to preview a draft. A preview doesn't reserve a filename. Use the path returned when `writes` is true.
- New logs normally go under `worklogs/YYYY-MM/`. A configured path or an existing `workflows/worklogs/` takes precedence. Each log gets a unique name so parallel writers can save separate evidence.
- `--date` sets the filing date. The `createdAt` field records when you created the file. Without `--lang` the template uses the manifest language, falling back to English.

## Save a rule you expect to reuse

Check for an existing topic before creating another.

```sh
aapb records search --query "CSV" --kind knowledge
```

If `knowledge/csv-export.md` doesn't exist, create it.

```sh
aapb knowledge new --title "CSV export rules" --topic csv-export --lang en --json
```

The filename comes from `--topic` or, if omitted, the title. Creation and preview both stop at an existing file. Edit that file to update the rule.

Record who or what the rule applies to, its source, when it was confirmed and any behavior that still disagrees with it. Link to the worklog. Preserve the `aapb-record` comment at the top so topic and repository filters keep working. Older notes can stay as they are.

## Update the handoff last

Reread CURRENT.md before saving. Keep edits from other people. One writer can now summarize the result and link the rule.

> The API returned three orders. Download the CSV with the same filter and compare its columns with the `[export rules](knowledge/csv-export.md)`.

If two sources disagree, record the observation and leave the decision open. For a question alone, leave the files unchanged unless asked to document the answer.

## Find the evidence later

```sh
aapb worklog list --topic csv-export --month 2026-09 --page-size 5 --json
aapb records search --query "CSV" --kind worklog --month 2026-09
```

The first command checks worklog headers. The second searches the body. If an old log has no topic, try the text search. Search also accepts `current`, `knowledge` and `other` for `--kind`.

| If you need… | Use |
| --- | --- |
| Files related to a registered member | `--repo web` to tag a new record or filter the current source |
| The member's own records | `--record-source repo:web` to select that [record location](workspaces.md) |
| More results | [Continue the page](record-responses.md) with the same source, query and filters |

The month filter uses the date at the start of the filename, then the nearest `YYYY-MM` folder, then `createdAt`. A file named `2026-08-31-review.md` counts as August even if it was written in September. Keep folders and dates consistent because other months can be skipped before the file is opened.

Worklog listing can inspect several historical log directories. A [working search](record-responses.md) uses one. Check the reported scope and warnings before concluding that a record is missing.
