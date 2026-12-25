import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { migrateRecords, rollbackRecordMigration } from '../src/migration.mjs';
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
  assert.deepEqual(await treeSnapshot(f.target), before);
  const { backup, applied, mode } = await f.migrate(true);
  assert.ok(applied);
  assert.equal(mode, 'entrypoint');
  const note = (await playbookRead({ target: f.target })).content;
  assert.match(note, /검토 필요/);
  assert.match(note, /\]\(START_HERE\.md\)/);
  assert.doesNotMatch(note, /release ready/);
  assert.equal(await f.get(source), old);
  assert.equal((await playbookValidate({ target: f.target })).ok, true);
  const after = await treeSnapshot(f.target);
  assert.equal((await f.migrate(true)).applied, false);
  assert.equal((await f.undo(backup)).writes, false);
  assert.deepEqual(await treeSnapshot(f.target), after);
  assert.equal((await f.undo(backup, true)).applied, true);
  assert.equal((await f.undo(backup, true)).applied, false);
  await assert.rejects(f.get(entry), { code: 'ENOENT' });
  assert.equal(await f.get(source), old);
  const fresh = await f.migrate(true);
  assert.equal((await f.undo(backup, true)).ok, false);
  await f.put(entry, '# Reviewed\n');
  assert.equal((await f.undo(fresh.backup, true)).ok, false);
  assert.equal(await f.get(entry), '# Reviewed\n');
});

test('a changed original blocks review-note rollback and binary history never becomes active', async (t) => {
  const f = await fixture(t, { [source]: Buffer.from([0xff]) });
  assert.equal((await f.migrate(true)).ok, false);
  await assert.rejects(f.get(entry), { code: 'ENOENT' });
  await f.put(source, 'Old notes');
  const { backup } = await f.migrate(true);
  assert.match(await f.get(entry), /review needed/);
  await f.put(source, 'More recent notes');
  const after = await treeSnapshot(f.target);
  assert.equal((await f.undo(backup, true)).ok, false);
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
  await assert.rejects(f.undo(backup, true), /bounded regular file/);
  assert.equal(await f.get(marker), after[marker]);
  await f.put(backup, journal.padEnd(1_000_000));
  const before = await treeSnapshot(f.target);
  assert.equal((await f.undo(backup)).writes, false);
  assert.deepEqual(await treeSnapshot(f.target), before);
  assert.equal((await f.undo(backup, true)).applied, true);
  assert.equal(await f.get(marker), old[marker]);
  assert.equal((await f.undo(backup, true)).applied, false);
  await assert.rejects(f.migrate(true), /bounded regular file/);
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
