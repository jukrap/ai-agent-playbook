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
    const search = await client.callTool({ name: 'aapb_search', arguments: { query: 'contract' } });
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
    const invalid = await client.callTool({ name: 'aapb_search', arguments: { query: 'contract', cursor } });
    assert.equal(invalid.isError, true);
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
