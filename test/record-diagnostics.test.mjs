import test from 'node:test';
import assert from 'node:assert/strict';
import fs, { link, mkdir, mkdtemp, realpath, rm, truncate, writeFile } from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { runCli } from '../src/cli.mjs';
import { treeSnapshot } from './tree-snapshot.mjs';
import { sha256 } from '../src/fs-safety.mjs';
import { PLAYBOOK_NAMES, recordErrorMessage, playbookValidate } from '../src/records.mjs';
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
    const flags = Object.entries(args).flatMap(([name, value]) => ['--' + name.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), ...(value === true ? [] : [String(value)])]);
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

test('one oversized managed target leaves later edits and missing files visible across CLI and MCP', async (t) => {
  const { target, file, query } = await fixture(t);
  const large = 'knowledge/large.json';
  await writeFile(file(large), ' '.repeat(500001));
  const files = [large, 'CURRENT.md', 'knowledge/later.md'].map(name =>
    ({ path: '.ai-agent-playbook/' + name, sourceHash: '0'.repeat(64) }));
  await writeFile(file('.ai-agent-playbook-install.json'), JSON.stringify({ files }));
  const before = await treeSnapshot(target);
  const options = { scope: 'working', view: 'other-issues', pageSize: 1 };
  const first = await query('validate', options, false, /500001 bytes/);
  assert.match(first.plain, /Scope working/);
  assert.match(first.plain, /Managed edits are hidden/);
  for (const page of [first.json, first.body]) {
    assert.equal(page.issueCount, 3);
    assert.deepEqual(page.issueCounts, { 'invalid-marker': 1, 'managed-modified': 1, 'managed-missing': 1 });
    assert.equal(page.page.totalItems, 2);
    assert.equal(page.complete, false);
    assert.equal(page.issues[0].code, 'invalid-marker');
    assert.equal(page.warnings.total, 1);
  }
  const second = await query('validate', { ...options, cursor: first.json.page.nextCursor }, false);
  assert.equal(second.body.issues[0].path, 'knowledge/later.md');
  assert.equal(second.body.page.nextCursor, null);
  const full = await query('validate', {}, false);
  assert.deepEqual(full.body.issues.map(i => i.code), ['invalid-marker', 'managed-modified', 'managed-missing']);
  assert.deepEqual(await treeSnapshot(target), before);
});

test('other-issues can be empty while byte edits still fail validation', async (t) => {
  const { target, file, query } = await fixture(t);
  await writeFile(file('CURRENT.md'), '\uFEFFlocal\r\n');
  await writeFile(file('knowledge/local.md'), 'edited\n');
  await writeFile(file('knowledge/legacy.md'), '원본\n');
  const files = { 'CURRENT.md': sha256('local\n'), 'knowledge/local.md': sha256('different\n'),
    'knowledge/legacy.md': { sourceHash: sha256('\uFEFF원본\r\n') } };
  await writeFile(file('.ai-agent-playbook-install.json'), JSON.stringify({ files }));
  const before = await treeSnapshot(target);
  const full = await query('validate', {}, false);
  for (const result of [full.json, full.body]) {
    assert.equal(result.formatOnlyCount, 2);
    assert.deepEqual(result.issues.map(i => i.formatOnly), [true, undefined, true]);
  }
  const { body } = await query('validate', { view: 'other-issues' }, false);
  assert.equal(body.scan.complete, true);
  assert.equal(body.issueCount, 3);
  assert.equal(body.formatOnlyCount, 2);
  assert.deepEqual(body.issues, []);
  assert.equal(body.page.totalItems, 0);
  assert.deepEqual(await treeSnapshot(target), before);
});

test('link checks ignore code examples but retain adjacent links, code labels and unresolved text', async (t) => {
  const { target, file } = await fixture(t);
  await writeFile(file('CURRENT.md'), [
    '`[example](inside.md)` and [`real`](outside.md)',
    '`` `[sample](inner.md)` `` [page](page.md)',
    '````md', '[demo](skipped.md)', '```', '[demo](also-skipped.md)', '````',
    '   ~~~sh', 'example.[method]([args])', '   ~~~~',
    '\\` [visible](escaped.md) `', '` unmatched [visible](unmatched.md)',
    '[boundary](../../outside.md)', '[exists](CURRENT.md)', '[literal](a`x`.md)'
  ].join('\r\n'));
  const result = await playbookValidate({ target });
  assert.deepEqual(result.issues.map(i => i.message), ['outside.md', 'page.md', 'escaped.md', 'unmatched.md', '../../outside.md', 'a`x`.md']);
  assert.equal(result.issues.at(-2).code, 'unsafe-link');
});

test('working validation selects one worklog root and applies the same boundary to managed files', async (t) => {
  const { target, file } = await fixture(t);
  for (const dir of ['workflows/worklogs', 'worklogs', 'team/logs', 'archive']) {
    await mkdir(file(dir), { recursive: true });
    await writeFile(file(dir + '/check.md'), '[broken](missing.md)');
  }
  await writeFile(file('archive/large.json'), ' '.repeat(500001));
  await writeFile(file('CURRENT.md'), '[older](archive/check.md) [missing](archive/missing.md)');
  const files = { 'archive/large.json': 'x', 'runtime/missing.md': 'x', 'workflows/worklogs/absent.md': 'x', 'knowledge/absent.md': 'x' };
  await writeFile(file('.ai-agent-playbook-install.json'), JSON.stringify({ files }));
  const check = () => playbookValidate({ target, scope: 'working' });
  const legacy = await check();
  assert.equal(legacy.complete, true);
  assert.deepEqual(legacy.issues.map(i => i.path), ['CURRENT.md', 'workflows/worklogs/check.md', 'workflows/worklogs/absent.md', 'knowledge/absent.md']);
  const logs = worklogs => writeFile(file('manifest.json'), JSON.stringify({ recordPaths: { worklogs } }));
  await logs('team/logs');
  const custom = await check();
  assert.deepEqual(custom.roots, ['CURRENT.md', 'knowledge', 'team/logs']);
  assert.deepEqual(custom.issues.map(i => i.path), ['CURRENT.md', 'team/logs/check.md', 'knowledge/absent.md']);
  await logs('archive');
  await assert.rejects(check(), /working scope/);
  const all = await playbookValidate({ target });
  assert.equal(all.complete, false);
  assert.equal(all.issueCounts['managed-missing'], 3);
});

test('validation cursors bind the scope, worklog root, and view even for identical issue lists', async (t) => {
  const { target, file } = await fixture(t);
  await writeFile(file('CURRENT.md'), '[a](a) [b](b)');
  const validate = args => playbookValidate({ target, pageSize: 1, ...args });
  const first = await validate({ scope: 'working' });
  const cursor = first.page.nextCursor;
  const mismatch = { code: 'aapb.cursor-invalid' };
  assert.ok(cursor);
  await assert.rejects(validate({ cursor }), mismatch);
  await assert.rejects(validate({ scope: 'working', cursor, view: 'other-issues' }), mismatch);
  assert.equal((await validate({ scope: 'working', cursor })).issues[0].message, 'b');
  await writeFile(file('manifest.json'), JSON.stringify({ recordPaths: { worklogs: 'logs' } }));
  await assert.rejects(validate({ scope: 'working', cursor }), mismatch);
});

test('working validation normalizes stored separators without rewriting file identities', async (t) => {
  const { target, file } = await fixture(t);
  await writeFile(file('knowledge/a.md'), 'line\r\n');
  const name = 'knowledge\\a.md', absent = 'knowledge\\absent.md';
  const files = { [name]: sha256('line\n'), [absent]: 'x', 'archive\\outside.md': 'x' };
  const marker = file('.ai-agent-playbook-install.json');
  const validate = () => playbookValidate({ target, scope: 'working' });
  await writeFile(marker, JSON.stringify({ files }));
  const result = await validate();
  assert.equal(result.ok, false);
  assert.equal(result.formatOnlyCount, 1);
  assert.deepEqual(result.issues.map(i => i.path), [name, absent]);
  await writeFile(marker, JSON.stringify({ files: [null, ...[name, absent].map(path =>
    ({ relativePath: '.ai-agent-playbook\\' + path, sourceHash: files[path] }))] }));
  const legacy = await validate();
  assert.equal(legacy.complete, false);
  assert.deepEqual(legacy.issueCounts, { 'invalid-marker': 1, 'managed-modified': 1, 'managed-missing': 1 });
  await writeFile(file('knowledge/a.md'), '\uFEFF\uFEFFline\n');
  assert.equal((await validate()).formatOnlyCount, undefined);
});

test('working validation binds cursors to workspace registrations and honors the selected member', async (t) => {
  const { target, file } = await fixture(t);
  const registry = repositories => writeFile(file('workspace.json'), JSON.stringify({ schemaVersion: 1, repositories }));
  await registry([]);
  await writeFile(file('CURRENT.md'), '[a](a) [b](b)');
  const options = { target, scope: 'working', pageSize: 1, view: 'other-issues' };
  const cursor = (await playbookValidate(options)).page.nextCursor;
  assert.ok(cursor);
  const member = path.join(target, 'api', '.ai-agent-playbook');
  await mkdir(member, { recursive: true });
  await writeFile(path.join(member, 'CURRENT.md'), 'Local note');
  await registry([{ id: 'api', path: 'api' }]);
  await assert.rejects(playbookValidate({ ...options, cursor }), { code: 'aapb.cursor-invalid' });
  const local = await playbookValidate({ ...options, recordSource: 'repo:api' });
  assert.equal(local.ok, true);
  assert.equal(local.recordSource, 'repo:api');
  await assert.rejects(playbookValidate({ ...options, recordSource: 'repo:other' }), /Unknown repository/);
});

test('opt-in hashing compares raw managed bytes only, keeps warnings and binds validation cursors', async (t) => {
  const { target, file, query } = await fixture(t);
  const name = 'knowledge/large.json', marker = '.ai-agent-playbook-install.json';
  const raw = 'private-data'.padEnd(500001), expected = sha256(raw);
  const save = () => writeFile(file(marker), JSON.stringify({ files: [
    { path: '.ai-agent-playbook/' + name, sourceHash: expected }
  ] }));
  await writeFile(file(name), raw);
  await save();
  const before = await treeSnapshot(target);
  const legacy = await query('validate', {}, false);
  assert.equal(legacy.body.issues[0].code, 'invalid-marker');
  assert.equal(legacy.body.scan.largeManaged, undefined);
  const options = { hashLarge: true, scope: 'working' };
  const match = await query('validate', options, false, /500001 bytes/);
  assert.match(match.plain, /1 matched, 0 modified, 0 skipped/);
  for (const data of [match.body, match.json]) {
    assert.equal(data.issueCount, 0);
    assert.equal(data.complete, false);
    assert.equal(data.scan.complete, false);
    assert.equal(data.scan.inspectedBytes, legacy.json.scan.inspectedBytes);
    assert.equal(data.warnings.total, 1);
    assert.deepEqual(data.scan.largeManaged, { fileBytes: 1000000, totalBytes: 4000000, reservedBytes: 500001, matched: 1, modified: 0, skipped: 0 });
    assert.ok(!JSON.stringify(data).includes(expected));
    assert.ok(!JSON.stringify(data).includes('private-data'));
  }
  assert.deepEqual(await treeSnapshot(target), before);
  await writeFile(file(name), 'b'.repeat(500001));
  const hidden = await query('validate', { ...options, view: 'other-issues' }, false);
  assert.equal(hidden.body.page.totalItems, 0);
  assert.deepEqual(hidden.body.issueCounts, { 'managed-modified': 1 });
  assert.equal(hidden.body.scan.largeManaged.modified, 1);
  assert.equal(hidden.body.formatOnlyCount, undefined);
  await writeFile(file('knowledge/unmanaged.json'), 'u'.repeat(500002));
  const args = { ...options, view: 'warnings', pageSize: 1 };
  const first = await playbookValidate({ target, ...args });
  const cursor = first.page.nextCursor;
  assert.ok(cursor);
  assert.equal(first.scan.largeManaged.reservedBytes, 500001);
  assert.equal((await playbookValidate({ target, ...args, cursor })).issues[0].path, 'knowledge/unmanaged.json');
  await assert.rejects(playbookValidate({ target, ...args, cursor, hashLarge: false }), /Cursor/);
  await writeFile(file(name), 'c'.repeat(500001));
  await assert.rejects(playbookValidate({ target, ...args, cursor }), /Cursor/);
  await assert.rejects(playbookValidate({ target, hashLarge: 'true' }), /boolean/);
});

test('hash limits, raw file boundary, scope and failed reservations leave later checks intact', async (t) => {
  const { target, file } = await fixture(t);
  const files = {};
  const add = async (name, size) => {
    const data = 'a'.repeat(size);
    await writeFile(file(name), data);
    files[name] = { sourceHash: sha256(data) };
  };
  await add('outside.txt', 500002);
  await add('knowledge/plain.txt', 500000);
  await add('knowledge/too-big.txt', 1000001);
  for (let i = 0; i < 4; i++) await add('knowledge/' + i + '.bin', 1000000);
  await add('knowledge/over.txt', 500001);
  files['knowledge/missing.md'] = sha256('absent');
  await writeFile(file('.ai-agent-playbook-install.json'), JSON.stringify({ files }));
  const result = await playbookValidate({ target, hashLarge: true, scope: 'working' });
  assert.deepEqual(result.scan.largeManaged, { fileBytes: 1000000, totalBytes: 4000000, reservedBytes: 4000000, matched: 4, modified: 0, skipped: 2 });
  assert.equal(result.complete, false);
  assert.deepEqual(result.issueCounts, { 'invalid-marker': 2, 'managed-missing': 1 });
  assert.equal(result.warnings.total, 6);
  assert.equal(result.issues.at(-1).code, 'managed-missing');
  assert.equal((await playbookValidate({ target, hashLarge: true })).scan.largeManaged.modified, 0);
});

test('a multiply linked oversized target never returns a hash verdict', async (t) => {
  const { target, file } = await fixture(t);
  const name = 'knowledge/linked.txt', raw = 'a'.repeat(500001);
  await writeFile(path.join(target, 'original'), raw);
  await link(path.join(target, 'original'), file(name));
  await writeFile(file('.ai-agent-playbook-install.json'), JSON.stringify({ files: { [name]: sha256(raw) } }));
  const data = await playbookValidate({ target, hashLarge: true });
  assert.equal(data.scan.largeManaged.skipped, 1);
  assert.equal(data.scan.largeManaged.reservedBytes, 500001);
  assert.equal(data.scan.largeManaged.matched, 0);
  assert.equal(data.issues[0].code, 'invalid-marker');
  assert.match(data.issues[0].message, /multiply linked/);
  assert.equal(data.complete, false);
});

test('opt-in hashing refuses stale text digests and missing hashes on oversized managed targets', async (t) => {
  const { target, file } = await fixture(t);
  const marker = file('.ai-agent-playbook-install.json');
  const files = { 'CURRENT.md': sha256('Current state'), 'unknown.bin': '', 'missing.bin': {} };
  await writeFile(marker, JSON.stringify({ files }));
  for (const name of ['unknown.bin', 'missing.bin']) await writeFile(file(name), 'x'.repeat(500001));
  const original = fs.open;
  let changed = false;
  try {
    fs.open = async (name, ...args) => {
      if (name === marker && !changed) {
        changed = true;
        await writeFile(file('CURRENT.md'), 'y'.repeat(500001));
      }
      return original(name, ...args);
    };
    syncBuiltinESMExports();
    const data = await playbookValidate({ target, hashLarge: true });
    assert.equal(changed, true);
    assert.equal(data.ok, false);
    assert.equal(data.complete, false);
    assert.deepEqual(data.issueCounts, { 'invalid-marker': 3 });
    assert.match(data.issues[0].message, /changed after text inspection/);
    assert.equal(data.scan.largeManaged.skipped, 3);
    assert.equal(data.scan.largeManaged.reservedBytes, 0);
  } finally { fs.open = original; syncBuiltinESMExports(); }
});

test('conflicting legacy aliases never hide an edit or change the working scope', async (t) => {
  const { file, target } = await fixture(t);
  const edited = sha256('Current state'), original = sha256('before');
  const save = files => writeFile(file('.ai-agent-playbook-install.json'), JSON.stringify({ files }));
  const entry = (path, sourceHash) => ({ path: '.ai-agent-playbook' + path, sourceHash });
  const old = entry('/CURRENT.md', original), newer = entry('\\CURRENT.md', edited);
  await save([old, newer, entry('/knowledge/absent.md', original)]);
  for (const scope of [undefined, 'working']) {
    const data = await playbookValidate({ target, scope });
    assert.equal(data.ok, false);
    assert.equal(data.complete, false);
    assert.deepEqual(data.issueCounts, { 'managed-modified': 1, 'invalid-marker': 1, 'managed-missing': 1 });
    assert.match(data.issues[1].message, /CURRENT\.md/);
    assert.ok(!JSON.stringify(data).includes(edited));
  }
  await save([newer, old]);
  assert.equal((await playbookValidate({ target })).complete, false);
  await save([newer, entry('/CURRENT.md', edited), entry('/archive/a', original), entry('/archive/a', edited)]);
  assert.equal((await playbookValidate({ target, scope: 'working' })).ok, true);
  assert.equal((await playbookValidate({ target })).complete, false);
  await save({ 'knowledge/a': original, 'knowledge\\a': edited });
  assert.equal((await playbookValidate({ target })).issueCounts['invalid-marker'], 1);
  await save([entry('/../private-place', original), entry('/../private-place', edited)]);
  const invalid = await playbookValidate({ target });
  assert.equal(invalid.complete, false);
  assert.doesNotMatch(JSON.stringify(invalid), /private-place/);
});

test('validation uses the same case-insensitive extension checks as the inventory', async (t) => {
  const { file, target } = await fixture(t);
  await writeFile(file('knowledge/check.MD'), '[link](absent.md)');
  await writeFile(file('knowledge/data.JsOn'), '{');
  for (const scope of [undefined, 'working']) {
    const data = await playbookValidate({ target, scope });
    assert.equal(data.ok, false);
    assert.equal(data.complete, true);
    assert.deepEqual(data.issueCounts, { 'missing-link': 1, 'invalid-json': 1 });
  }
});

test('list fences keep examples out and leave subsequent prose links visible', async (t) => {
  const { file, target } = await fixture(t);
  await writeFile(file('CURRENT.md'), [
    '- ```text', '  [example](demo)', '  ```', '', '[real](outside.md)',
    '12. ~~~', '    [example](demo)', '    ~~~~', '[real](after.md)',
    '* ```', '  [example](demo)', '', '[real](dedented.md)',
    '~~~\u2028heading', '[example](demo)', '~~~', '[real](final.md)'
  ].join('\n'));
  const data = await playbookValidate({ target });
  assert.deepEqual(data.issues.map(i => i.message), ['outside.md', 'after.md', 'dedented.md', 'final.md']);
});
