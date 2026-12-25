import test from 'node:test';
import assert from 'node:assert/strict';
import { appendFile, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { treeSnapshot } from './tree-snapshot.mjs';
import { createWorklog } from '../src/record-authoring.mjs';
import { bootstrapRecords, playbookRead, playbookSearch, playbookValidate } from '../src/records.mjs';

const repoRoot = fileURLToPath(new URL('../', import.meta.url));

async function copyExample(t, lang) {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-continuity-'));
  t.after(async () => {
    assert.equal(path.dirname(target), os.tmpdir());
    assert.match(path.basename(target), /^aapb-continuity-/);
    await rm(target, { recursive: true, force: true });
  });
  const source = path.join(repoRoot, lang === 'ko' ? 'translations/ko' : '', 'examples/continuity');
  const records = path.join(target, '.ai-agent-playbook');
  const suffix = lang === 'ko' ? '.ko.md' : '.md';
  const decision = 'knowledge/attachment' + suffix;
  const evidence = 'worklogs/2026-12/trace' + suffix;
  for (const name of ['CURRENT' + suffix, decision, evidence]) {
    // Keep relative links intact. Only the localized entrypoint needs its canonical name.
    const destination = path.join(records, name === 'CURRENT' + suffix ? 'CURRENT.md' : name);
    await mkdir(path.dirname(destination), { recursive: true });
    await copyFile(path.join(source, name), destination);
  }
  return { target, records, decision, evidence };
}

for (const lang of ['en', 'ko']) {
  test(`manual ${lang} handoff supports read-only discovery and a localized draft without setup`, async (t) => {
    const { target, records, decision, evidence } = await copyExample(t, lang);
    const before = await treeSnapshot(target);
    const current = await playbookRead({ target });
    assert.equal(current.content, await readFile(path.join(records, 'CURRENT.md'), 'utf8'));
    // The 400-character goal applies only to this worked example.
    const firstScreen = current.content.slice(0, 400);
    for (const id of ['D-8', '404', '403', 'R17', 'Q38']) assert.ok(firstScreen.includes(id), id);
    assert.match(firstScreen, lang === 'ko' ? /R17 미실시/ : /R17 pending/);
    assert.match(firstScreen, lang === 'ko' ? /승인 전 배포 금지/ : /No release without approval/);
    for (const [kind, query, file] of [['knowledge', 'D-8', decision], ['worklog', 'R17', evidence]]) {
      assert.ok(current.content.includes(`](${file})`), file);
      const result = await playbookSearch({ target, kind, query });
      assert.deepEqual([...new Set(result.results.map((hit) => hit.path))], [file]);
    }
    assert.equal((await playbookValidate({ target })).ok, true);
    const draft = await createWorklog({ target, lang, title: 'R17', dryRun: true });
    assert.equal(draft.lang, lang);
    assert.match(draft.content, lang === 'ko' ? /## 배경/ : /## Background/);
    assert.deepEqual(await treeSnapshot(target), before);
  });

  test(`minimal bootstrap adopts ${lang} records and preserves edits made after preview`, async (t) => {
    const { target, records } = await copyExample(t, lang);
    await writeFile(path.join(target, 'AGENTS.md'), 'Team policy\r\n[Current](.ai-agent-playbook/CURRENT.md)\r\n');
    const options = { target, repoRoot, lang, records: 'minimal', agents: 'link' };
    const before = await treeSnapshot(target);
    const preview = await bootstrapRecords({ ...options, dryRun: true });
    assert.deepEqual(preview.operations.sort(), ['.ai-agent-playbook-install.json', 'GUIDE.md', 'manifest.json']);
    assert.deepEqual(await treeSnapshot(target), before);

    await appendFile(path.join(records, 'CURRENT.md'), '\nQ39 · QA 일정 변경 / QA rescheduled\n');
    const edited = await treeSnapshot(target);
    const applied = await bootstrapRecords(options);
    assert.equal(applied.applied, true);
    const after = await treeSnapshot(target);
    for (const [file, hash] of Object.entries(edited.files)) assert.equal(after.files[file], hash, file);
    const marker = JSON.parse(await readFile(path.join(records, '.ai-agent-playbook-install.json'), 'utf8'));
    assert.deepEqual(Object.keys(marker.files), ['manifest.json']);
    assert.ok(marker.userFiles.includes('CURRENT.md'));
    assert.ok(marker.userFiles.includes('GUIDE.md'));
    const draft = await createWorklog({ target, title: 'R17', dryRun: true });
    assert.equal(draft.lang, lang);
    assert.equal((await bootstrapRecords(options)).applied, false);
    assert.equal((await playbookValidate({ target })).ok, true);
    assert.deepEqual(await treeSnapshot(target), after);
  });
}
