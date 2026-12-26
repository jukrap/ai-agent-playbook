import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { testTransport } from './mcp-transport.mjs';
import { runCli } from '../src/cli.mjs';
import { treeSnapshot } from './tree-snapshot.mjs';
import { playbookSearch, playbookValidate } from '../src/records.mjs';

async function fixture(t) {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-working-'));
  t.after(() => rm(target, { recursive: true, force: true }));
  const root = path.join(target, '.ai-agent-playbook');
  async function put(relative, text = 'D-8\n') {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, text);
  }
  await put('CURRENT.md');
  await put('knowledge/web/rule.md');
  const search = (options = {}) => playbookSearch({ target, query: 'D-8', scope: 'working', ...options });
  return { target, root, put, search };
}

const paths = (result) => result.results.map(item => item.path).sort();

test('working search prunes archives before inspection without changing full search or validation', async (t) => {
  const { target, put, search } = await fixture(t);
  const active = ['CURRENT.md', 'knowledge/web/rule.md', 'worklogs/2026-12/check.md'];
  await put(active[2]);
  const other = ['START_HERE.md', 'memory/rule.md', 'knowledge-old/rule.md', 'notes/personal.md',
    'references/sample.md', 'runtime/report.md', 'repos/web/CURRENT.md', 'archive/CURRENT.md'];
  for (const file of other) await put(file);
  await put('archive/large.md', 'x'.repeat(500_001));
  await put('archive/broken.md', '[history](missing.md)');
  const full = await playbookSearch({ target, query: 'D-8' });
  assert.deepEqual(paths(full), [...active, ...other].sort());
  assert.equal(full.scan.complete, false);
  const result = await search();
  assert.equal(result.scope, 'working');
  assert.deepEqual([...result.roots].sort(), ['CURRENT.md', 'knowledge', 'worklogs']);
  assert.deepEqual(paths(result), active);
  assert.equal(result.scan.inspectedFiles, active.length);
  assert.equal(result.scan.recordCount, active.length);
  assert.equal(result.scan.complete, true);
  assert.equal(result.warnings.total, 0);
  const validation = await playbookValidate({ target });
  assert.ok(validation.issues.some(issue => issue.path === 'archive/broken.md' && issue.code === 'missing-link'));
  assert.equal(validation.complete, false);
});

test('working search uses one authoring root and intersects it with path, kind and month', async (t) => {
  const { put, search } = await fixture(t);
  const legacy = 'workflows/worklogs/2026-12/old.md', custom = 'team/logs/2026-12/now.md';
  await put('worklogs/2026-12/default.md');
  await put(legacy);
  await put('workflows/plans/task.md');
  assert.deepEqual(paths(await search({ kind: 'worklog' })), [legacy]);
  await put('manifest.json', JSON.stringify({ recordPaths: { worklogs: 'team/logs' } }));
  await put(custom, 'D-8\nD-8 again\n');
  await put('team/logs/2026-11/prior.md');
  await put('team/logs-other/private.md');
  const current = await search({ month: '2026-12', kind: 'worklog' });
  assert.ok(current.roots.includes('team/logs'));
  assert.deepEqual(paths(current), [custom, custom]);
  const grouped = await search({ view: 'files', path: 'team/logs', month: '2026-12', kind: 'worklog' });
  assert.deepEqual(grouped.roots, current.roots);
  assert.deepEqual(grouped.results, [{ ...current.results[0], matchCount: 2 }]);
  assert.deepEqual(paths(await search({ path: 'team/logs', view: 'files' })), ['team/logs/2026-11/prior.md', custom]);
  assert.deepEqual(paths(await search({ path: 'knowledge', kind: 'worklog' })), []);
  for (const outside of ['archive', 'worklogs', legacy, 'team/logs-other']) {
    await assert.rejects(search({ path: outside }), /outside the working scope/);
  }
  await assert.rejects(search({ path: 'knowledge/../notes' }));
  await assert.rejects(search({ scope: 'typo' }));
});

test('a configured worklog path cannot silently opt private or archived material into working search', async (t) => {
  const { put, search } = await fixture(t);
  for (const worklogs of ['archive/legacy', 'notes', 'references', 'runtime', 'repos/web']) {
    await put('manifest.json', JSON.stringify({ recordPaths: { worklogs } }));
    await assert.rejects(search(), /conflicts with the working scope/);
  }
});

test('a cursor binds the search scope and selected worklog root even for identical matches', async (t) => {
  const { target, put, search } = await fixture(t);
  const first = await search({ maxResults: 1 });
  const cursor = first.page.nextCursor;
  assert.ok(cursor);
  const all = await playbookSearch({ target, query: 'D-8', maxResults: 1 });
  assert.deepEqual(all.results, first.results);
  const mismatch = { code: 'aapb.cursor-invalid' };
  await assert.rejects(playbookSearch({ target, query: 'D-8', cursor }), mismatch);
  await assert.rejects(search({ cursor: all.page.nextCursor }), mismatch);
  await put('archive/old.md');
  assert.deepEqual(paths(await search({ cursor })), ['knowledge/web/rule.md']);
  await put('manifest.json', JSON.stringify({ recordPaths: { worklogs: 'different' } }));
  await assert.rejects(search({ cursor }), mismatch);
});

test('working search reports unreadable records and skips linked directories inside its roots', async (t) => {
  const { root, put, search } = await fixture(t);
  await put('knowledge/large.md', 'x'.repeat(500_001));
  await put('archive/old.md');
  await symlink(path.join(root, 'archive'), path.join(root, 'knowledge/link.png'), process.platform === 'win32' ? 'junction' : 'dir');
  const result = await search({ view: 'warnings' });
  assert.equal(result.scan.complete, false);
  assert.deepEqual(result.results.map(w => w.code).sort(), ['linked-record', 'unreadable-record']);
  assert.deepEqual(paths(await search()), ['CURRENT.md', 'knowledge/web/rule.md']);
  const grouped = await search({ view: 'files' });
  assert.equal(grouped.scan.complete, false);
  assert.equal(grouped.scan.unsupportedFiles, 0);
  assert.deepEqual(grouped.warnings, result.warnings);
});

test('filtered search cursors expire when the workspace registry changes outside the filter', async (t) => {
  const { put, search } = await fixture(t);
  await put('knowledge/second.md');
  const registry = (repositories) => put('workspace.json', JSON.stringify({ schemaVersion: 1, repositories }));
  for (const view of ['files', 'results']) {
    await registry([]);
    const options = { view, path: 'knowledge', maxResults: 1 };
    const cursor = (await search(options)).page.nextCursor;
    assert.ok(cursor);
    assert.equal((await search({ ...options, cursor })).results.length, 1);
    await registry([{ id: 'api', path: 'api' }]);
    await assert.rejects(search({ ...options, cursor }), { code: 'aapb.cursor-invalid' });
  }
});

test('file summaries respect workspace repository filters and explicit record sources', async (t) => {
  const { target, put, search } = await fixture(t);
  await put('workspace.json', JSON.stringify({ schemaVersion: 1, repositories: [{ id: 'web', path: 'web' }] }));
  const meta = { kind: 'knowledge', id: 'rule', topic: '', createdAt: '2026-12-25T00:00:00Z', repos: ['web'] };
  await put('knowledge/web/rule.md', '<!-- aapb-record ' + JSON.stringify(meta) + ' -->\nD-8\nD-8\n');
  const local = path.join(target, 'web', '.ai-agent-playbook');
  await mkdir(local, { recursive: true });
  await writeFile(path.join(local, 'CURRENT.md'), 'D-8 local\n');
  const options = { view: 'files', repo: 'web' };
  const shared = await search(options);
  assert.equal(shared.recordSource, 'workspace');
  assert.deepEqual(paths(shared), ['knowledge/web/rule.md']);
  assert.equal(shared.results[0].matchCount, 2);
  const member = await search({ ...options, recordSource: 'repo:web' });
  assert.equal(member.recordSource, 'repo:web');
  assert.deepEqual(paths(member), ['CURRENT.md']);
  assert.equal(member.matchCount, 1);
  await assert.rejects(search({ ...options, repo: 'unknown' }), /registered/);
  await assert.rejects(search({ ...options, recordSource: 'repo:unknown' }), /Unknown repository/);

  const client = new Client({ name: 'workspace-files', version: '1' });
  t.after(() => client.close());
  const bin = fileURLToPath(new URL('../bin/aapb.mjs', import.meta.url));
  await client.connect(testTransport([bin, 'mcp', '--project', target]));
  const request = (args) => client.callTool({ name: 'aapb_search', arguments: { query: 'D-8', scope: 'working', repo: 'web', ...args } });
  const overview = (await request({})).structuredContent;
  assert.deepEqual(overview.workspace, shared.workspace);
  assert.equal(overview.recordSource, shared.recordSource);
  assert.equal(overview.scan.filteredFiles, 1);
  assert.deepEqual(overview.results[0].moreLines, [3]);
  const scoped = (await request({ recordSource: 'repo:web' })).structuredContent;
  assert.equal(scoped.recordSource, member.recordSource);
  assert.deepEqual(paths(scoped), paths(member));
  assert.equal((await request({ recordSource: 'repo:unknown' })).isError, true);
  assert.equal((await request({ compact: false })).isError, true);
  assert.equal((await request({ channel: 'cli' })).isError, true);
});

test('CLI and MCP expose the same working scope and reject an invalid scope without writes', async (t) => {
  const { target, put } = await fixture(t);
  await put('CURRENT.md', 'D-8\nD-8 again\n');
  await put('archive/old.md');
  const before = await treeSnapshot(target);
  async function cli(scope, command = 'search') {
    let output = '';
    const args = command === 'search' ? ['--query', 'D-8'] : [];
    const code = await runCli(['records', command, ...args, '--scope', scope, '--json'],
      { cwd: target, stdout: { write: text => { output += text; } } });
    return { code, body: JSON.parse(output) };
  }
  const client = new Client({ name: 'working-search-test', version: '1' });
  const bin = fileURLToPath(new URL('../bin/aapb.mjs', import.meta.url));
  const transport = testTransport([bin, 'mcp', '--project', target]);
  try {
    await client.connect(transport);
    const mcp = scope => client.callTool({ name: 'aapb_search', arguments: { query: 'D-8', scope } });
    const { code, body } = await cli('working');
    assert.equal(code, 0);
    assert.equal(body.scope, 'working');
    assert.equal(body.view, 'results');
    assert.deepEqual(paths(body), ['CURRENT.md', 'CURRENT.md', 'knowledge/web/rule.md']);
    assert.equal(body.scan.inspectedFiles, 2);
    assert.equal(body.results[0].excerptTruncated, false);
    const files = (await mcp('working')).structuredContent;
    assert.equal(files.view, 'files');
    assert.deepEqual(paths(files), ['CURRENT.md', 'knowledge/web/rule.md']);
    assert.deepEqual(files.roots, body.roots);
    assert.equal(files.scope, body.scope);
    assert.equal(files.matchCount, body.matchCount);
    assert.equal(files.scan.complete, body.scan.complete);
    assert.equal(files.scan.inspectedFiles, undefined);
    assert.deepEqual(files.warnings, body.warnings);
    assert.notEqual((await cli('typo')).code, 0);
    assert.equal((await mcp('typo')).isError, true);
    const validation = await cli('working', 'validate');
    const validate = scope => client.callTool({ name: 'aapb_validate', arguments: { scope } });
    assert.equal(validation.code, 0);
    assert.deepEqual(validation.body.roots, body.roots);
    assert.equal(validation.body.scan.inspectedFiles, 2);
    const validated = await validate('working');
    assert.equal(validated.isError, false);
    assert.deepEqual(validated.structuredContent.roots, body.roots);
    assert.equal(validated.structuredContent.scope, 'working');
    assert.notEqual((await cli('typo', 'validate')).code, 0);
    assert.equal((await validate('typo')).isError, true);
    assert.notEqual((await cli('working', 'status')).code, 0);
  } finally { await client.close(); await transport.close(); }
  assert.deepEqual(await treeSnapshot(target), before);
});
