import test from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, writeFile, rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { testTransport } from './mcp-transport.mjs';
import { bootstrapRecords } from '../src/records.mjs';
import { treeSnapshot } from './tree-snapshot.mjs';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('MCP defaults to files and keeps evidence, scope, failures and continuation', async (t) => {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-search-'));
  const client = new Client({ name: 'search-test', version: '1.0.0' });
  t.after(async () => {
    await client.close();
    await rm(target, { recursive: true, force: true });
  });
  await bootstrapRecords({ target, repoRoot });
  const file = (name) => path.join(target, '.ai-agent-playbook', name);
  await writeFile(file('CURRENT.md'), 'X9 초안\r\n확인 필요\r\nx9 채택\r\nX9 변경 보류');
  await writeFile(file('extra.md'), 'X9 archived');
  await client.connect(testTransport([path.join(repoRoot, 'bin/aapb.mjs'), 'mcp', '--project', target]));
  const tools = (await client.listTools()).tools;
  assert.equal(tools.length, 4);
  assert.match(tools.find((tool) => tool.name === 'aapb_search').description, /files \(default\)/);
  const call = async (tool, args = {}) => {
    const result = await client.callTool({ name: 'aapb_' + tool, arguments: args });
    const body = result.structuredContent;
    assert.deepEqual(JSON.parse(result.content[0].text), body);
    assert.equal(result.isError, !body.ok);
    assert.equal(body.writes, false);
    return body;
  };
  const before = await treeSnapshot(target);
  const status = await call('status');
  assert.equal(status.validation.runtimeVerified, false);
  assert.equal(status.scan.complete, true);
  assert.equal(status.scan.limits, undefined);
  const query = 'X9';
  const page = await call('search', { query, maxResults: 1 });
  assert.equal(page.view, 'files');
  assert.equal(page.scan.complete, true);
  assert.equal(page.scan.limits, undefined);
  assert.equal(page.fileCount, 2);
  assert.equal(page.matchCount, 4);
  assert.equal(page.page.totalItems, 2);
  assert.deepEqual(page.results, [{ path: 'CURRENT.md', line: 1, column: 1, text: 'X9 초안', matchCount: 3, moreLines: [3, 4] }]);
  const cursor = page.page.nextCursor;
  assert.ok(cursor);
  const last = await call('search', { query, cursor });
  assert.equal(last.results[0].path, 'extra.md');
  assert.equal(last.results[0].moreLines, undefined);
  assert.equal(last.truncated, false);
  assert.equal((await call('search', { query, view: 'results', cursor })).code, 'aapb.cursor-invalid');
  const rows = await call('search', { query, view: 'results', scope: 'working' });
  assert.deepEqual(rows.roots, ['CURRENT.md', 'knowledge', 'worklogs']);
  assert.deepEqual(rows.results.map((r) => r.line), [1, 3, 4]);
  assert.equal(rows.page.totalItems, 3);
  assert.equal(rows.results[0].moreLines, undefined);
  assert.equal(rows.results[0].excerptTruncated, undefined);
  const read = await call('read', { startLine: 3, endLine: 3 });
  assert.equal(read.content, 'x9 채택\r\n');
  assert.equal(read.sha256.length, 64);
  assert.equal(read.position.line, 3);
  const complete = await call('validate');
  assert.equal(complete.runtimeVerified, false);
  assert.equal(complete.scan.complete, true);
  assert.equal(complete.scan.limits, undefined);
  assert.deepEqual(await treeSnapshot(target), before);

  // The first and last four locations omit the accepted rule in the middle.
  await writeFile(file('history.md'), 'X9 draft\n'.repeat(5) + 'X9 accepted\n' + 'X9 deferred\n'.repeat(6));
  const history = { query, path: 'history.md' };
  const summary = await call('search', history);
  assert.equal(summary.results[0].matchCount, 12);
  assert.deepEqual(summary.results[0].moreLines, [2, 3, 4, 9, 10, 11, 12]);
  assert.equal(summary.page.nextCursor, null);
  const lines = { ...history, view: 'results', maxResults: 5 };
  const first = await call('search', lines);
  assert.ok(first.page.nextCursor);
  assert.equal(first.page.totalItems, 12);
  assert.equal((await call('search', { ...history, cursor: first.page.nextCursor })).code, 'aapb.cursor-invalid');
  const second = await call('search', { ...lines, cursor: first.page.nextCursor });
  assert.equal(second.results[0].line, 6);
  assert.equal(second.results[0].text, 'X9 accepted');

  await writeFile(file('large.json'), ' '.repeat(500001));
  const partial = await call('search', { query: 'absent' });
  assert.equal(partial.matchCount, 0);
  assert.equal(partial.truncated, false);
  assert.equal(partial.scan.complete, false);
  assert.equal(partial.scan.uninspectedFiles, 1);
  assert.equal(partial.scan.limits.fileBytes, 500000);
  assert.equal(partial.warnings.total, 1);
  const warnings = await call('search', { query: 'absent', view: 'warnings' });
  assert.deepEqual(warnings.results, partial.warnings.sample);
  const validation = await call('validate');
  assert.equal(validation.ok, false);
  assert.equal(validation.complete, false);
  assert.equal(validation.scan.uninspectedFiles, 1);
  assert.equal(validation.scan.limits.fileBytes, 500000);
  assert.equal(validation.warnings.total, 1);
  assert.equal(validation.runtimeVerified, false);
});

test('MCP has one server command and rejects unsupported mode switches', () => {
  const run = (...args) => spawnSync(process.execPath, ['bin/aapb.mjs', ...args],
    { cwd: repoRoot, encoding: 'utf8', windowsHide: true, timeout: 10000 });
  const help = run('mcp', '--help');
  assert.equal(help.status, 0);
  assert.doesNotMatch(help.stdout, /--compact/);
  assert.equal(run('records', 'search', '--json', '--query', 'test', '--compact').status, 1);
  const invalid = run('mcp', '--compact');
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Unknown option: --compact/);
});

test('an isolated copy can read records without MCP dependencies and reports how to enable MCP', async (t) => {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-core-only-'));
  t.after(() => rm(target, { recursive: true, force: true }));
  for (const file of ['package.json', 'src', 'bin']) {
    await cp(path.join(repoRoot, file), path.join(target, file), { recursive: true });
  }
  const run = (...args) => spawnSync(process.execPath, ['bin/aapb.mjs', ...args],
    { cwd: target, windowsHide: true, encoding: 'utf8', timeout: 10000 });
  const before = await treeSnapshot(target);
  const status = run('records', 'status', '--json');
  assert.equal(status.status, 0, status.stderr);
  assert.equal(JSON.parse(status.stdout).exists, false);
  const mcp = run('mcp');
  assert.equal(mcp.status, 1, mcp.stderr);
  assert.equal(mcp.stdout, '');
  assert.match(mcp.stderr, /@modelcontextprotocol\/sdk.*zod.*same npm prefix/);
  assert.deepEqual(await treeSnapshot(target), before);
});

test('MCP exposes only four bound read-only tools and tool calls do not change files', async () => {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-mcp-'));
  const client = new Client({ name: 'record-test', version: '1.0.0' });
  const transport = testTransport([path.join(repoRoot, 'bin/aapb.mjs'), 'mcp', '--project', target]);
  try {
    await bootstrapRecords({ target, repoRoot });
    await writeFile(path.join(target, '.ai-agent-playbook/CURRENT.md'), '# State\nKeep the contract.\nReview the contract.\n');
    await writeFile(path.join(target, '.ai-agent-playbook/example.md'), 'Another contract.\n');
    const before = await treeSnapshot(target);
    await client.connect(transport);
    const tools = (await client.listTools()).tools;
    assert.deepEqual(tools.map((t) => t.name).sort(), ['aapb_read','aapb_search','aapb_status','aapb_validate']);
    assert.ok(tools.every((t) => t.annotations.readOnlyHint && !t.annotations.openWorldHint));
    for (const name of ['aapb_status', 'aapb_validate']) assert.notEqual((await client.callTool({ name, arguments: {} })).isError, true);
    const search = await client.callTool({ name: 'aapb_search', arguments: { query: 'contract', view: 'results' } });
    assert.match(JSON.stringify(search), /CURRENT.md/);
    assert.equal(search.structuredContent.view, 'results');
    assert.equal(search.structuredContent.results.length, 3);
    const grouped = { query: 'contract', view: 'files', maxResults: 1 };
    const first = (await client.callTool({ name: 'aapb_search', arguments: grouped })).structuredContent;
    assert.equal(first.fileCount, 2);
    assert.equal(first.results[0].matchCount, 2);
    const cursor = first.page.nextCursor;
    assert.ok(cursor);
    const more = await client.callTool({ name: 'aapb_search', arguments: { ...grouped, cursor } });
    assert.equal(more.structuredContent.results[0].path, 'example.md');
    assert.equal(more.structuredContent.page.nextCursor, null);
    const continued = await client.callTool({ name: 'aapb_search', arguments: { query: 'contract', cursor } });
    assert.deepEqual(continued.structuredContent, more.structuredContent);
    assert.equal((await client.callTool({ name: 'aapb_read', arguments: { path: '../AGENTS.md' } })).isError, true);
    assert.deepEqual(await treeSnapshot(target), before);
    await writeFile(path.join(target, '.ai-agent-playbook/large.md'), '"\\quoted\\"\n'.repeat(5000));
    const largeBefore = await treeSnapshot(target);
    const large = await client.callTool({ name: 'aapb_read', arguments: { path: 'large.md', maxChars: 15000 } });
    assert.equal(large.structuredContent.truncated, true);
    assert.equal(large.structuredContent.path, 'large.md');
    assert.ok(large.structuredContent.content.length > 12000);
    assert.ok(large.structuredContent.nextCursor);
    assert.ok(Buffer.byteLength(JSON.stringify(large), 'utf8') <= 256 * 1024);
    assert.deepEqual(await treeSnapshot(target), largeBefore);
  } finally {
    await client.close(); await transport.close();
    assert.equal(path.dirname(target), os.tmpdir()); await rm(target, { recursive: true, force: true });
  }
});
