import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { bootstrapRecords, playbookRead, playbookStatus, playbookSearch, playbookValidate } from '../src/records.mjs';
import { treeSnapshot } from './tree-snapshot.mjs';
import { toolResult, MAX_MCP_RESULT_BYTES } from '../src/record-paging.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
async function fixture(t) {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-paging-'));
  t.after(async () => { assert.equal(path.dirname(target), os.tmpdir()); await rm(target, { recursive: true, force: true }); });
  await bootstrapRecords({ target, repoRoot });
  return target;
}
const wireBytes = (value) => Buffer.byteLength(JSON.stringify(toolResult(value)), 'utf8');

test('read continuation reconstructs long Unicode lines and original CRLF within the wire ceiling', async (t) => {
  const target = await fixture(t);
  const original = 'first\r\n' + '가😀"\\'.repeat(20000) + '\r\nlast\r\n';
  await writeFile(path.join(target, '.ai-agent-playbook/long.md'), original);
  const before = await treeSnapshot(target);
  let cursor, reconstructed = '', pages = 0;
  do {
    const result = await playbookRead({ target, path: 'long.md', maxChars: 100000, cursor });
    assert.ok(wireBytes(result) <= MAX_MCP_RESULT_BYTES);
    assert.ok(result.content.length > 0);
    assert.equal(result.position.offset, reconstructed.length);
    assert.doesNotMatch(result.content, /[\uD800-\uDBFF]$/);
    reconstructed += result.content; cursor = result.nextCursor ?? undefined;
    assert.ok(++pages < 20);
  } while (cursor);
  assert.equal(reconstructed, original);
  assert.ok(pages > 1);
  assert.deepEqual(await treeSnapshot(target), before);
});

test('read ranges continue without line arguments and reject changed files and foreign projects', async (t) => {
  const target = await fixture(t), foreign = await fixture(t);
  const content = 'one\r\ntwo😀three\r\nfour\r\n';
  for (const root of [target, foreign]) await writeFile(path.join(root, '.ai-agent-playbook/CURRENT.md'), content);
  const first = await playbookRead({ target, startLine: 2, endLine: 2, maxChars: 3 });
  assert.equal(first.content, 'two');
  const rest = await playbookRead({ target, cursor: first.nextCursor });
  assert.equal(first.content + rest.content, 'two😀three\r\n');
  assert.equal(rest.nextCursor, null);
  await assert.rejects(playbookRead({ target: foreign, cursor: first.nextCursor }), /Cursor/);
  await assert.rejects(playbookRead({ target, cursor: first.nextCursor, startLine: 2 }), /replaces/);
  await writeFile(path.join(target, '.ai-agent-playbook/CURRENT.md'), 'changed');
  await assert.rejects(playbookRead({ target, cursor: first.nextCursor }), /Cursor/);
});

test('a tiny read budget cannot split a Unicode pair or silently stall continuation', async (t) => {
  const target = await fixture(t);
  await writeFile(path.join(target, '.ai-agent-playbook/CURRENT.md'), '😀x');
  await assert.rejects(playbookRead({ target, maxChars: 1 }), /Unicode/);
  assert.equal((await playbookRead({ target, maxChars: 2 })).content, '😀');
});

test('status defaults to summary and pages stable record names without duplicates', async (t) => {
  const target = await fixture(t);
  for (let i = 0; i < 7; i++) await writeFile(path.join(target, `.ai-agent-playbook/note-${i}.md`), 'record');
  const summary = await playbookStatus({ target });
  assert.equal(summary.recordCount, 10);
  assert.equal(summary.items, undefined);
  const all = [];
  let cursor;
  do {
    const page = await playbookStatus({ target, view: 'records', pageSize: 2, cursor });
    assert.equal(page.page.totalItems, 10);
    all.push(...page.items); cursor = page.page.nextCursor ?? undefined;
  } while (cursor);
  assert.equal(all.length, 10);
  assert.equal(new Set(all).size, 10);
  assert.ok(all.includes('GUIDE.md'));
  const page = await playbookStatus({ target, view: 'records', pageSize: 1 });
  await writeFile(path.join(target, '.ai-agent-playbook/new.md'), 'new');
  await assert.rejects(playbookStatus({ target, view: 'records', cursor: page.page.nextCursor }), /Cursor/);
});

test('search keeps late-line match context and rejects changed-query or changed-content cursors', async (t) => {
  const target = await fixture(t);
  await writeFile(path.join(target, '.ai-agent-playbook/search.md'), ['İ'.repeat(4) + 'x'.repeat(700) + 'needle', 'needle two', 'needle three'].join('\n'));
  const first = await playbookSearch({ target, query: 'needle', maxResults: 1 });
  assert.match(first.results[0].text, /needle/);
  assert.equal(first.results[0].column, 705);
  const rest = await playbookSearch({ target, query: 'needle', maxResults: 5, cursor: first.page.nextCursor });
  assert.deepEqual(rest.results.map((r) => r.line), [2, 3]);
  assert.equal(rest.page.nextCursor, null);
  await assert.rejects(playbookSearch({ target, query: 'different', cursor: first.page.nextCursor }), /Cursor/);
  await assert.rejects(playbookSearch({ target, query: 'needle', maxChars: 1 }), /complete item/);
  await writeFile(path.join(target, '.ai-agent-playbook/search.md'), 'needle changed');
  await assert.rejects(playbookSearch({ target, query: 'needle', cursor: first.page.nextCursor }), /Cursor/);
});

test('file pages retain the first matching line and count matching lines independently of pagination', async (t) => {
  const target = await fixture(t);
  const query = '[group]';
  const firstPath = path.join(target, '.ai-agent-playbook/first.md');
  await writeFile(firstPath, 'heading\r\n' + '😀'.repeat(300) + '[GROUP] [group]\r\n' + '[group]\n'.repeat(24));
  await writeFile(path.join(target, '.ai-agent-playbook/second.md'), 'last [group]\n');
  const lines = await playbookSearch({ target, query });
  assert.equal(lines.view, 'results');
  assert.equal(lines.matchCount, 26);
  assert.equal(lines.fileCount, undefined);
  assert.equal(lines.page.totalItems, 26);
  assert.equal(lines.results.length, 20);
  assert.equal(lines.results[0].matchCount, undefined);

  const options = { target, query, view: 'files' };
  const files = await playbookSearch(options);
  assert.equal(files.view, 'files');
  assert.equal(files.fileCount, 2);
  assert.equal(files.matchCount, 26);
  assert.equal(files.results[0].excerptTruncated, true);
  assert.deepEqual(files.results[0], { ...lines.results[0], matchCount: 25 });
  assert.equal(files.results[1].path, 'second.md');
  assert.equal(files.results[1].matchCount, 1);
  assert.equal(files.truncated, false);
  const first = await playbookSearch({ ...options, maxResults: 1 });
  const cursor = first.page.nextCursor;
  assert.ok(cursor);
  assert.equal(first.page.totalItems, 2);
  assert.equal(first.truncated, true);
  const last = await playbookSearch({ ...options, cursor });
  assert.deepEqual([...first.results, ...last.results], files.results);
  assert.equal(last.page.nextCursor, null);
  assert.equal(last.fileCount, 2);
  assert.equal(last.matchCount, 26);
  const maxChars = JSON.stringify(first.results).length;
  assert.deepEqual(await playbookSearch({ ...options, maxChars }), first);
  await assert.rejects(playbookSearch({ ...options, maxChars: maxChars - 1 }), { code: 'aapb.page-budget-too-small' });
  const mismatch = { code: 'aapb.cursor-invalid' };
  await assert.rejects(playbookSearch({ target, query, cursor }), mismatch);
  await assert.rejects(playbookSearch({ ...options, cursor: lines.page.nextCursor }), mismatch);
  await assert.rejects(playbookSearch({ ...options, cursor, view: 'warnings' }), mismatch);
  await writeFile(firstPath, '[group] changed');
  await assert.rejects(playbookSearch({ ...options, cursor }), mismatch);
});

test('MCP file locations are bounded, counted before paging and preserve clipped excerpts', async (t) => {
  const target = await fixture(t);
  const query = 'clip-test';
  const file = path.join(target, '.ai-agent-playbook/clip.md');
  const options = { target, query, channel: 'mcp', view: 'files' };
  for (const count of [2, 8, 9, 10001]) {
    await writeFile(file, '😀'.repeat(300) + (query + ' ' + query + '\n.\n').repeat(count));
    const page = await playbookSearch(options);
    const n = Math.min(count, 10000);
    const hit = page.results[0];
    assert.equal(hit.matchCount, n);
    assert.equal(page.scan.complete, count === n);
    assert.equal(hit.column, 601);
    assert.equal(hit.excerptTruncated, true);
    assert.equal(hit.excerptStartColumn, 441);
    if (count === 2) {
      const rows = await playbookSearch({ ...options, view: 'results' });
      assert.equal(rows.results[0].excerptTruncated, true);
      assert.equal(rows.results[0].excerptStartColumn, hit.excerptStartColumn);
      assert.equal(rows.results[1].excerptTruncated, undefined);
      assert.equal(rows.results[1].excerptStartColumn, undefined);
    }
    const all = Array.from({ length: n }, (_, i) => 2 * i + 1);
    assert.deepEqual([hit.line, ...hit.moreLines], n <= 8 ? all : [...all.slice(0, 4), ...all.slice(-4)]);
    const maxChars = JSON.stringify(page.results).length;
    assert.deepEqual((await playbookSearch({ ...options, maxChars })).results, page.results);
    await assert.rejects(playbookSearch({ ...options, maxChars: maxChars - 1 }), { code: 'aapb.page-budget-too-small' });
  }
});

test('search views share the matching line limit and report partial counts', async (t) => {
  const target = await fixture(t), query = 'match-probe';
  await writeFile(path.join(target, '.ai-agent-playbook/many.md'), (query + '\n').repeat(10001));
  for (const view of ['results', 'files', 'warnings']) {
    const page = await playbookSearch({ target, query, view });
    assert.equal(page.matchCount, 10000);
    assert.equal(page.scan.complete, false);
    assert.equal(page.warnings.sample[0].code, 'match-limit');
    if (view === 'files') {
      assert.equal(page.fileCount, 1);
      assert.equal(page.results[0].matchCount, 10000);
    }
    if (view === 'warnings') assert.deepEqual(page.results, page.warnings.sample);
  }
});

test('every validation page retains global failures and scan completeness', async (t) => {
  const target = await fixture(t);
  for (let i = 0; i < 5; i++) await writeFile(path.join(target, `.ai-agent-playbook/bad-${i}.json`), '{invalid');
  const before = await treeSnapshot(target);
  let cursor, count = 0;
  do {
    const result = await playbookValidate({ target, pageSize: 2, cursor });
    assert.equal(result.ok, false); assert.equal(result.complete, true);
    assert.equal(result.runtimeVerified, false); assert.equal(result.issueCount, 5);
    assert.equal(result.issueCounts['invalid-json'], 5);
    assert.ok(wireBytes(result) <= MAX_MCP_RESULT_BYTES);
    count += result.issues.length; cursor = result.page.nextCursor ?? undefined;
  } while (cursor);
  assert.equal(count, 5);
  assert.deepEqual(await treeSnapshot(target), before);
});

test('skipped records remain visible through paged warning views and cannot yield a passing validation', async (t) => {
  const target = await fixture(t), outside = await fixture(t);
  for (let i = 0; i < 5; i++) await symlink(outside, path.join(target, `.ai-agent-playbook/linked-${i}`), process.platform === 'win32' ? 'junction' : 'dir');
  const summary = await playbookStatus({ target });
  assert.equal(summary.warnings.total, 5); assert.equal(summary.warnings.hasMore, true); assert.equal(summary.scan.complete, false);
  let cursor, count = 0;
  do {
    const result = await playbookValidate({ target, view: 'warnings', pageSize: 2, cursor });
    assert.equal(result.ok, false); assert.equal(result.issueCount, 0); assert.equal(result.complete, false);
    count += result.issues.length; cursor = result.page.nextCursor ?? undefined;
  } while (cursor);
  assert.equal(count, 5);
});

test('malformed cursors and incompatible views fail without writes', async (t) => {
  const target = await fixture(t), before = await treeSnapshot(target);
  for (const cursor of ['', '%%%invalid', Buffer.from('{"v":1,"offset":-1}').toString('base64url')]) {
    await assert.rejects(playbookRead({ target, cursor }), /Cursor/);
  }
  await assert.rejects(playbookStatus({ target, view: 'other' }), /view/);
  await assert.rejects(playbookValidate({ target, cursor: 'unused', view: 'summary' }), /cursor/);
  assert.deepEqual(await treeSnapshot(target), before);
});
