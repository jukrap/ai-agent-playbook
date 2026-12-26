import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, realpath, rm, truncate, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { runCli } from '../src/cli.mjs';
import { PLAYBOOK_NAMES, recordErrorMessage } from '../src/records.mjs';
import { testTransport } from './mcp-transport.mjs';

async function fixture(t, folder = '') {
  const parent = await realpath(os.tmpdir());
  const root = await mkdtemp(path.join(parent, 'aapb-private-project-'));
  const target = path.join(root, folder);
  const client = new Client({ name: 'diagnostics-test', version: '1.0.0' });
  t.after(async () => {
    await client.close();
    assert.equal(path.dirname(root), parent);
    await rm(root, { recursive: true, force: true });
  });
  const file = (name) => path.join(target, '.ai-agent-playbook', name);
  await mkdir(file('knowledge'), { recursive: true });
  await writeFile(file('CURRENT.md'), 'Current state');
  const bin = fileURLToPath(new URL('../bin/aapb.mjs', import.meta.url));
  await client.connect(testTransport([bin, 'mcp', '--project', target]));

  async function cli(command, args, json = false) {
    let out = '', err = '';
    const flags = Object.entries(args).flatMap(([name, value]) => ['--' + name.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), value]);
    const exit = await runCli(['records', command, ...flags, ...(json ? ['--json'] : [])], {
      cwd: target, stdout: { write: (s) => { out += s; } }, stderr: { write: (s) => { err += s; } }
    });
    if (json) assert.equal(err, '');
    return { exit, output: json ? JSON.parse(out) : out + err };
  }
  async function query(command, args, ok, diagnostic = undefined) {
    const plain = await cli(command, args), json = await cli(command, args, true);
    const mcp = await client.callTool({ name: 'aapb_' + command, arguments: args });
    const body = mcp.structuredContent;
    assert.equal(plain.exit, ok ? 0 : 1);
    assert.equal(json.exit, plain.exit);
    assert.equal(json.output.ok, ok);
    assert.equal(mcp.isError, !ok);
    assert.equal(body.ok, ok);
    assert.equal(body.writes, false);
    assert.deepEqual(JSON.parse(mcp.content[0].text), body);
    if (diagnostic) {
      for (const output of [plain.output, JSON.stringify(json.output), JSON.stringify(mcp)]) {
        assert.ok(!output.includes(path.basename(root)), 'local project name in ' + command);
        assert.match(output, diagnostic);
      }
      if (body.kind === 'aapb.error') {
        assert.equal(body.message, json.output.message);
        assert.equal(body.code, json.output.code ?? 'aapb.request-failed');
      }
    }
    return { plain: plain.output, json: json.output, body };
  }
  return { target, file, query };
}

test('oversized records keep their relative paths, limits and partial scan semantics across CLI and MCP', async (t) => {
  const { file, query } = await fixture(t);
  const name = 'knowledge/large.json', oversized = /500003 bytes.*500000 bytes/;
  await writeFile(file(name), ' '.repeat(500003));
  const read = await query('read', { path: name }, false, oversized);
  assert.ok(read.body.message.includes(name));
  for (const command of ['search', 'validate']) {
    const args = command === 'search' ? { query: 'absent' } : {};
    for (const view of [undefined, 'warnings']) {
      const result = await query(command, view ? { ...args, view } : args, command === 'search', oversized);
      for (const body of [result.json, result.body]) {
        assert.equal(body.scan.complete, false);
        assert.equal(body.scan.uninspectedFiles, 1);
        assert.equal(body.scan.limits.fileBytes, 500000);
        assert.equal(body.warnings.sample[0].path, name);
        assert.equal(body.warnings.sample[0].code, 'unreadable-record');
        if (view) assert.deepEqual(body.results ?? body.issues, body.warnings.sample);
      }
    }
  }
  const marker = '.ai-agent-playbook-install.json';
  await writeFile(file(marker), JSON.stringify({ files: { [name]: 'hash' } }));
  const validation = await query('validate', {}, false, oversized);
  assert.equal(validation.body.issues[0].code, 'invalid-marker');
  assert.ok(validation.body.issues[0].message.includes(name));
  await truncate(file(name), 32000001);
  const limited = await query('search', { query: 'absent', path: name }, true, /32000001 bytes.*32000000 bytes.*500000 bytes/);
  assert.equal(limited.body.warnings.sample[0].code, 'scan-byte-limit');
  assert.equal(limited.body.scan.complete, false);
  await writeFile(file('manifest.json'), 'null');
  await query('status', {}, false, /manifest\.json.*record object.*null/);
  await query('search', { query: 'absent' }, false, /manifest\.json.*record object.*null/);
  await writeFile(file('manifest.json'), ' '.repeat(500003));
  await query('status', {}, false, /manifest\.json.*500003 bytes.*500000 bytes/);
  await query('search', { query: 'absent' }, false, /manifest\.json.*500003 bytes.*500000 bytes/);
  await query('search', { query: 'absent', scope: 'working' }, false, /manifest\.json.*500003 bytes.*500000 bytes/);
  await writeFile(file('workspace.json'), ' '.repeat(500001));
  await query('status', {}, false, /workspace\.json.*500001 bytes.*500000 bytes/);
});

test('a project named like a records folder does not expose the path of a missing workspace member', async (t) => {
  const { file, query } = await fixture(t, PLAYBOOK_NAMES.at(-1));
  await writeFile(file('workspace.json'), JSON.stringify({
    schemaVersion: 1, repositories: [{ id: 'api', path: 'private-customer/service' }]
  }));
  const result = await query('status', { recordSource: 'repo:api' }, false, /ENOENT/);
  assert.doesNotMatch(JSON.stringify(result), /private-customer|service/);
});

test('an explicitly selected record keeps its path even inside a folder named like a records root', async (t) => {
  const { file, query } = await fixture(t);
  const name = 'knowledge/' + PLAYBOOK_NAMES.at(-1) + '/large.json';
  await mkdir(path.dirname(file(name)));
  await writeFile(file(name), ' '.repeat(500001));
  await writeFile(file('.ai-agent-playbook-install.json'), JSON.stringify({ files: { [name]: 'hash' } }));
  const { body } = await query('validate', {}, false, /500001 bytes.*500000 bytes/);
  assert.ok(body.issues[0].message.includes(name));
});

test('maximum-length MCP paths leave room for the filename, error reason and byte limits', async (t) => {
  const { file, query } = await fixture(t);
  const name = ('a'.repeat(169) + '/').repeat(6) + 'b.md';
  assert.equal(name.length, 1024);
  const missing = await query('read', { path: name }, false, /b\.md.*not found.*ENOENT/);
  assert.ok(missing.body.message.length <= 1024);
  await mkdir(path.dirname(file(name)), { recursive: true });
  await writeFile(file(name), ' '.repeat(500001));
  const oversized = await query('read', { path: name }, false, /b\.md.*500001 bytes.*500000 bytes/);
  assert.ok(oversized.body.message.length <= 1024);
});

test('failed reads distinguish missing files, directories and invalid text without changing user content', async (t) => {
  const { target, file, query } = await fixture(t);
  const missing = await query('read', { path: 'knowledge/missing.md' }, false, /knowledge\/missing\.md.*ENOENT/);
  assert.equal(missing.body.code, 'ENOENT');
  await mkdir(file('folder.md'));
  await query('read', { path: 'folder.md' }, false, /folder\.md.*regular file/);
  await writeFile(file('bad.md'), Buffer.from([0xff]));
  const invalid = await query('read', { path: 'bad.md' }, false, /bad\.md.*UTF-8/);
  assert.equal(invalid.body.code, 'ERR_ENCODING_INVALID_ENCODED_DATA');
  await writeFile(file('binary.md'), Buffer.from([0]));
  await query('read', { path: 'binary.md' }, false, /binary\.md.*Binary/);
  const text = 'Literal ' + target;
  await writeFile(file('CURRENT.md'), text);
  const read = await query('read', {}, true);
  assert.equal(read.plain, text);
  assert.equal(read.json.content, text);
  assert.equal(read.body.content, text);
  const search = await query('search', { query: text }, true);
  assert.ok(search.plain.includes(text));
  for (const body of [search.json, search.body]) {
    assert.equal(body.query, text);
    assert.equal(body.results[0].text, text);
  }
});

test('status and validation surface handoff hints without treating them as errors', async (t) => {
  const { file, query } = await fixture(t);
  const marker = '<!-- aapb-review: archive/migration-entrypoint-example.json -->';
  await writeFile(file('CURRENT.md'), '\uFEFF' + marker + '\r\n# Draft');
  await mkdir(file('memory/decisions'), { recursive: true });
  await writeFile(file('memory/decisions/service.md'), 'Original rationale');
  const status = await query('status', {}, true);
  for (const result of [status.json, status.body]) assert.equal(result.legacyDecisionPath, 'memory/decisions');
  const draft = await query('validate', { view: 'summary' }, true);
  for (const result of [draft.json, draft.body]) {
    assert.equal(result.reviewPending, true);
    assert(!Object.hasOwn(result, 'reviewMarkerInvalid'));
    assert.equal(result.issueCount, 0);
    assert.equal(result.scan.complete, true);
  }
  await writeFile(file('CURRENT.md'), '<!-- aapb-review: unfinished\n# Draft');
  const malformed = await query('validate', { view: 'summary' }, true);
  for (const result of [malformed.json, malformed.body]) {
    assert.equal(result.reviewMarkerInvalid, true);
    assert(!Object.hasOwn(result, 'reviewPending'));
    assert.equal(result.issueCount, 0);
    assert.equal(result.scan.complete, true);
  }
  await writeFile(file('CURRENT.md'), '# Reviewed\n' + marker);
  const reviewed = await query('validate', {}, true);
  for (const result of [reviewed.json, reviewed.body]) {
    assert(!Object.hasOwn(result, 'reviewPending'));
    assert(!Object.hasOwn(result, 'reviewMarkerInvalid'));
  }
});

test('permission and I/O diagnostics retain system codes without exposing OS messages', () => {
  const file = path.resolve('private-project', '.ai-playbook', 'knowledge', 'entry.md');
  for (const code of ['EACCES', 'EPERM', 'EIO']) {
    const error = Object.assign(new Error('failed to open ' + file), { code, path: file, syscall: 'open' });
    assert.doesNotMatch(recordErrorMessage(error), /private-project|knowledge|entry\.md/);
    assert.doesNotMatch(recordErrorMessage(error, file), /private-project|knowledge|entry\.md/);
    const message = recordErrorMessage(error, 'knowledge/entry.md');
    assert.ok(message.includes('knowledge/entry.md'));
    assert.ok(!message.includes('private-project'));
    assert.ok(message.includes(code));
    assert.match(message, code === 'EIO' ? /access failed/ : /Permission denied/);
  }
});
