import test from 'node:test';
import assert from 'node:assert/strict';
import fs, { mkdtemp, mkdir, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { reviewState, migrateRecords, rollbackRecordMigration } from '../src/migration.mjs';
import { bootstrapRecords, playbookRead, playbookValidate } from '../src/records.mjs';
import { sha256 } from '../src/fs-safety.mjs';
import { treeSnapshot } from './tree-snapshot.mjs';

const marker = '.ai-agent-playbook-install.json';
const manifest = 'manifest.json';
const source = 'START_HERE.md';
const entry = 'CURRENT.md';

async function fixture(t, files = {}) {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-migration-'));
  t.after(() => rm(target, { recursive: true, force: true }));
  const root = path.join(target, '.ai-agent-playbook');
  await mkdir(root);
  const get = (name) => readFile(path.join(root, name), 'utf8');
  const put = (name, content) => writeFile(path.join(root, name), content);
  for (const [name, bytes] of Object.entries(files)) await put(name, bytes);
  const migrate = (apply = false) => migrateRecords({ target, apply });
  const undo = (backup, apply = false) => rollbackRecordMigration({ target, backup, apply });
  return { target, root, get, put, migrate, undo };
}

const structured = () => {
  const body = '\uFEFF{"layoutKind":"structured","lang":"ko","custom":true}\r\n';
  const owner = JSON.stringify({ source: 'ai-agent-playbook', schemaVersion: 1, files: [
    { relativePath: '.ai-agent-playbook/manifest.json', sourceHash: sha256(body), owner: 'template' },
    { path: 'unrelated/policy.md', sourceHash: 'keep' }
  ] });
  return { [entry]: 'Preserve my decisions.', [manifest]: body, [marker]: owner };
};

test('current manual, minimal and standard records require no migration or ownership claim', async (t) => {
  for (const layoutKind of [null, 'minimal', 'standard']) {
    const f = await fixture(t, { [entry]: '# Current\n' });
    if (layoutKind) await f.put(manifest, JSON.stringify({ layoutKind }));
    const before = await treeSnapshot(f.target);
    const result = await f.migrate(true);
    assert.equal(result.ok, true);
    assert.equal(result.writes, false);
    assert.deepEqual(result.operations, []);
    assert.equal(result.backupPlanned, false);
    assert.equal(result.backup, null);
    assert.equal(Object.hasOwn(result, 'reviewPending'), false);
    assert.deepEqual(await treeSnapshot(f.target), before);
  }
});

test('the first line needs a complete review marker to report a pending review', async (t) => {
  const complete = '<!-- aapb-review: archive/migration-entrypoint-a.json -->';
  assert.deepEqual(reviewState(`${complete}\r\n# Draft`), { reviewPending: true });
  assert.deepEqual(reviewState(`# Current\n${complete}`), {});
  const f = await fixture(t, { ...structured(), [entry]: `${complete}\r\n# Draft` });
  const pending = await f.migrate();
  assert.equal(pending.mode, 'current');
  assert.equal(pending.reviewPending, true);
  assert.equal(pending.backupPlanned, false);
  await f.put(entry, `# Reviewed\n${complete}`);
  const plan = await f.migrate();
  assert.equal(plan.mode, 'layout');
  assert.equal(Object.hasOwn(plan, 'reviewPending'), false);
  assert.equal(Object.hasOwn(plan, 'reviewMarkerInvalid'), false);
});

test('a broken first-line marker still blocks layout migration and explains the no-op', async (t) => {
  for (const note of ['<!-- aapb-review: unfinished\n# Draft', '<!-- aapb-review:  -->', '<!-- aapb-review: ']) {
    assert.deepEqual(reviewState(note), { reviewMarkerInvalid: true });
    const f = await fixture(t, { ...structured(), [entry]: note });
    const before = await treeSnapshot(f.target);
    for (const apply of [false, true]) {
      const result = await f.migrate(apply);
      assert.equal(result.mode, 'current');
      assert.equal(result.ok, true);
      assert.equal(result.reviewMarkerInvalid, true);
      assert.equal(Object.hasOwn(result, 'reviewPending'), false);
      assert.equal(result.writes, false);
      assert.equal(result.backupPlanned, false);
      assert.deepEqual(result.operations, []);
    }
    assert.deepEqual(await treeSnapshot(f.target), before);
  }
});

test('a legacy entrypoint creates only an unverified review note and can be undone until edited', async (t) => {
  const old = '# Legacy\r\nUnverified: mark release ready.\r\n';
  const f = await fixture(t, { [source]: old, [manifest]: '{"lang":"ko"}' });
  const before = await treeSnapshot(f.target);
  const plan = await f.migrate();
  assert.deepEqual(plan.operations, [entry]);
  assert.equal(plan.writes, false);
  assert.equal(plan.backupPlanned, true);
  assert.equal(plan.backup, null);
  assert.equal(plan.reviewPending, true);
  assert.deepEqual(await treeSnapshot(f.target), before);
  const applied = await f.migrate(true);
  const { backup } = applied;
  assert.equal(applied.applied, true);
  assert.equal(applied.writes, true);
  assert.equal(applied.mode, 'entrypoint');
  assert.equal(applied.backupPlanned, false);
  assert.equal(applied.reviewPending, true);
  assert.equal(JSON.parse(await f.get(backup)).backup, backup);
  const note = (await playbookRead({ target: f.target })).content;
  assert.match(note, /검토 필요/);
  assert.match(note, /\]\(START_HERE\.md\)/);
  assert.doesNotMatch(note, /release ready/);
  assert.equal(await f.get(source), old);
  assert.equal((await playbookValidate({ target: f.target })).ok, true);
  const after = await treeSnapshot(f.target);
  const current = await f.migrate(true);
  assert.equal(current.mode, 'current');
  assert.equal(current.applied, false);
  assert.deepEqual(current.operations, []);
  assert.equal(current.backupPlanned, false);
  assert.equal(current.reviewPending, true);
  assert.equal((await f.undo(backup)).writes, false);
  assert.deepEqual(await treeSnapshot(f.target), after);
  assert.equal((await f.undo(backup, true)).applied, true);
  assert.equal((await f.undo(backup, true)).applied, false);
  await assert.rejects(f.get(entry), { code: 'ENOENT' });
  assert.equal(await f.get(source), old);
  const fresh = await f.migrate(true);
  assert.equal((await f.undo(backup, true)).ok, false);
  await f.put(entry, '# Reviewed\n');
  assert.equal(Object.hasOwn(await f.migrate(), 'reviewPending'), false);
  assert.equal((await f.undo(fresh.backup, true)).ok, false);
  assert.equal(await f.get(entry), '# Reviewed\n');
});

test('a changed original blocks review-note rollback and binary history never becomes active', async (t) => {
  const f = await fixture(t, { [source]: Buffer.from([0xff]) });
  const before = await treeSnapshot(f.target);
  const blocked = await f.migrate(true);
  assert.equal(blocked.ok, false);
  assert.equal(blocked.writes, false);
  assert.equal(blocked.backupPlanned, false);
  assert.equal(blocked.backup, null);
  assert.equal(Object.hasOwn(blocked, 'reviewPending'), false);
  assert.deepEqual(await treeSnapshot(f.target), before);
  await assert.rejects(f.get(entry), { code: 'ENOENT' });
  await f.put(source, 'Old notes');
  const { backup } = await f.migrate(true);
  assert.match(await f.get(entry), /review needed/);
  await f.put(source, 'More recent notes');
  const after = await treeSnapshot(f.target);
  const rollback = await f.undo(backup, true);
  assert.equal(rollback.ok, false);
  assert.equal(rollback.writes, false);
  assert.deepEqual(rollback.operations, [entry]);
  assert.equal(rollback.backup, backup);
  assert.deepEqual(await treeSnapshot(f.target), after);
});

test('later setup adopting the review note prevents its removal', async (t) => {
  const f = await fixture(t, { [source]: 'Old notes' });
  const { backup } = await f.migrate(true);
  await bootstrapRecords({ target: f.target, agents: 'link' });
  const before = await treeSnapshot(f.target);
  const result = await f.undo(backup, true);
  assert.equal(result.ok, false);
  assert.ok(result.conflicts.some(({ path }) => path === marker));
  assert.deepEqual(await treeSnapshot(f.target), before);
});

test('structured migration retains ownership entries and rollback handles a partially applied transaction', async (t) => {
  const originals = structured();
  const f = await fixture(t, originals);
  const before = await treeSnapshot(f.target);
  const plan = await f.migrate();
  assert.deepEqual(plan.operations, [manifest, marker]);
  assert.equal(plan.writes, false);
  assert.equal(plan.backupPlanned, true);
  assert.equal(plan.backup, null);
  assert.equal(Object.hasOwn(plan, 'reviewPending'), false);
  assert.deepEqual(await treeSnapshot(f.target), before);
  const { backup } = await f.migrate(true);
  assert.equal(JSON.parse(await f.get(manifest)).layoutKind, 'minimal');
  const files = JSON.parse(await f.get(marker)).files;
  assert.equal(files[0].owner, 'template');
  assert.equal(files[0].sourceHash, sha256(await f.get(manifest)));
  assert.deepEqual(files[1], JSON.parse(originals[marker]).files[1]);
  await f.put(marker, originals[marker]);
  const rollback = await f.undo(backup, true);
  assert.deepEqual(rollback.operations, [manifest]);
  for (const [name, bytes] of Object.entries(originals)) assert.equal(await f.get(name), bytes);
});

test('an ownership conflict prevents both record edits and a new recovery file', async (t) => {
  const f = await fixture(t, structured());
  await f.put(manifest, '{"layoutKind":"structured","custom":"edited"}');
  const before = await treeSnapshot(f.target);
  for (const apply of [false, true]) {
    const blocked = await f.migrate(apply);
    assert.equal(blocked.ok, false);
    assert.equal(blocked.writes, false);
    assert.deepEqual(blocked.operations, []);
    assert.equal(blocked.backupPlanned, false);
    assert.equal(blocked.backup, null);
  }
  assert.deepEqual(await treeSnapshot(f.target), before);
});

test('migration diagnostics identify the failed record without exposing local paths or JSON text', async (t) => {
  const f = await fixture(t, structured());
  const backup = 'archive/migration-layout-a.json';
  const check = (name, reason) => (error) => {
    assert.ok(error.message.startsWith(name + ' · '));
    assert.match(error.message, reason);
    assert.ok(!error.message.includes(path.basename(f.target)));
    assert.ok(!error.message.includes('private-value'));
    return true;
  };
  await assert.rejects(f.undo(backup), check(backup, /ENOENT/));
  await mkdir(path.join(f.root, 'archive'));
  await f.put(backup, 'private-value');
  await assert.rejects(f.undo(backup), check(backup, /Invalid JSON/));
  await f.put(marker, Buffer.from([0xff]));
  await assert.rejects(f.migrate(), check(marker, /UTF-8/));
  await f.put(marker, JSON.stringify({ source: 'ai-agent-playbook', files: [null] }));
  const before = await treeSnapshot(f.target);
  await assert.rejects(f.migrate(true), check(marker, /Invalid file entry/));
  assert.deepEqual(await treeSnapshot(f.target), before);
  const result = await playbookValidate({ target: f.target });
  assert.equal(result.scan.complete, false);
  assert.ok(result.issues.some((issue) => issue.code === 'invalid-marker' && /Invalid file entry/.test(issue.message)));
  await f.put(manifest, ' '.repeat(500001));
  await assert.rejects(f.migrate(), check(manifest, /500001 bytes.*500000 bytes/));
});

test('a failed second replacement keeps a usable backup path and a relative error', async (t) => {
  const originals = structured();
  const f = await fixture(t, originals);
  const rename = fs.rename;
  let backup;
  try {
    fs.rename = async (from, to) => {
      if (path.basename(to) === marker) {
        throw Object.assign(new Error('Cannot rename ' + from + ' to ' + to), { path: from, dest: to, syscall: 'rename', code: 'EACCES' });
      }
      return rename(from, to);
    };
    syncBuiltinESMExports();
    await assert.rejects(f.migrate(true), (error) => {
      assert.ok(!error.message.includes(path.basename(f.target)));
      assert.ok(error.message.includes(marker));
      assert.match(error.message, /Permission denied.*EACCES/);
      backup = error.message.match(/--backup (archive\/migration-layout-[a-f0-9-]+\.json)/)[1];
      return true;
    });
  } finally { fs.rename = rename; syncBuiltinESMExports(); }
  assert.deepEqual((await f.undo(backup)).operations, [manifest]);
  assert.equal((await f.undo(backup, true)).applied, true);
  for (const [name, bytes] of Object.entries(originals)) assert.equal(await f.get(name), bytes);
});

test('recovery rejects unrelated or tampered backups and preserves subsequent metadata edits', async (t) => {
  const f = await fixture(t, structured());
  const { backup } = await f.migrate(true);
  const saved = await f.get(backup);
  const other = await fixture(t);
  await mkdir(path.join(other.root, 'archive'));
  await other.put(backup, saved);
  await assert.rejects(other.undo(backup, true), /Invalid layout recovery/);
  await assert.rejects(f.undo('../' + backup, true));
  const archive = JSON.parse(saved);
  archive.files[manifest].before = Buffer.from('{}').toString('base64');
  await f.put(backup, JSON.stringify(archive));
  await assert.rejects(f.undo(backup, true), /Invalid layout recovery/);
  await f.put(backup, saved);
  await f.put(marker, '{"changed":true}');
  const edited = await treeSnapshot(f.target);
  assert.equal((await f.undo(backup, true)).ok, false);
  assert.deepEqual(await treeSnapshot(f.target), edited);
});

test('rollback accepts an actual v1 layout journal shape and restores its old ownership array', async (t) => {
  const old = structured();
  const backup = 'archive/migration-layout-1000000000000.json';
  const after = { [manifest]: JSON.stringify({ layoutKind: 'minimal', lang: 'ko', custom: true,
    schemaVersion: '2', legacyRecordsPreserved: true }, null, 2) + '\n' };
  after[marker] = JSON.stringify({ source: 'ai-agent-playbook', schemaVersion: 2,
    files: { [manifest]: sha256(after[manifest]) }, legacyManifest: backup }, null, 2) + '\n';
  const f = await fixture(t, { ...after, [entry]: old[entry] });
  await mkdir(path.join(f.root, 'archive'));
  const files = Object.fromEntries([manifest, marker].map((name) => [name, {
    before: Buffer.from(old[name]).toString('base64'), afterHash: sha256(after[name])
  }]));
  await f.put(backup, JSON.stringify({ schemaVersion: 1, kind: 'playbook.layout-backup', files }));
  assert.ok((await f.undo(backup, true)).applied);
  assert.equal(await f.get(marker), old[marker]);
  assert.equal(await f.get(manifest), old[manifest]);
});

test('v1 rollback retains the old metadata and journal limits without enlarging new migrations', async (t) => {
  const backup = 'archive/migration-layout-1000000000000.json';
  const old = { [manifest]: '{"layoutKind":"structured"}\n' };
  const owner = { source: 'ai-agent-playbook', schemaVersion: 1,
    files: { [manifest]: sha256(old[manifest]) }, extra: 'x'.repeat(510_000) };
  old[marker] = JSON.stringify(owner) + '\r\n';
  const after = { [manifest]: JSON.stringify({ layoutKind: 'minimal', schemaVersion: '2',
    legacyRecordsPreserved: true }, null, 2) + '\n' };
  after[marker] = JSON.stringify({ ...owner, schemaVersion: 2, files: { [manifest]: sha256(after[manifest]) },
    legacyManifest: backup }, null, 2) + '\n';
  const files = Object.fromEntries([manifest, marker].map((name) => [name, {
    before: Buffer.from(old[name]).toString('base64'), afterHash: sha256(after[name])
  }]));
  const journal = JSON.stringify({ schemaVersion: 1, kind: 'playbook.layout-backup', files });
  const f = await fixture(t, { ...after, [entry]: 'Reviewed' });
  await mkdir(path.join(f.root, 'archive'));
  await f.put(backup, journal.padEnd(1_000_001));
  await assert.rejects(f.undo(backup, true), /1000001 bytes exceeds the read limit of 1000000 bytes/);
  assert.equal(await f.get(marker), after[marker]);
  await f.put(backup, journal.padEnd(1_000_000));
  const before = await treeSnapshot(f.target);
  assert.equal((await f.undo(backup)).writes, false);
  assert.deepEqual(await treeSnapshot(f.target), before);
  assert.equal((await f.undo(backup, true)).applied, true);
  assert.equal(await f.get(marker), old[marker]);
  assert.equal((await f.undo(backup, true)).applied, false);
  await assert.rejects(f.migrate(true), new RegExp(Buffer.byteLength(old[marker]) + ' bytes exceeds the read limit of 500000 bytes'));
  assert.equal(await f.get(manifest), old[manifest]);
});

test('linked backup folders are refused without touching the destination', async (t) => {
  const f = await fixture(t, { [source]: 'Earlier work' });
  const outside = await fixture(t);
  const before = await treeSnapshot(outside.root);
  await symlink(outside.root, path.join(f.root, 'archive'), process.platform === 'win32' ? 'junction' : 'dir');
  await assert.rejects(f.migrate(true), /symbolic link|junction/);
  await assert.rejects(f.get(entry), { code: 'ENOENT' });
  assert.deepEqual(await treeSnapshot(outside.root), before);
});
