import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm, readFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../src/cli.mjs';
import { execFileSync } from 'node:child_process';
import { treeSnapshot } from './tree-snapshot.mjs';
const repoRoot = process.cwd();
async function fixture(t) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'aapb-cli-'));
  t.after(async () => { assert.equal(path.dirname(root), os.tmpdir()); await rm(root, { recursive: true, force: true }); });
  return root;
}
async function cli(args, cwd) {
  let out = '', err = '';
  const code = await runCli(args, { cwd, repoRoot, stdout: { write: (s) => { out += s; } }, stderr: { write: (s) => { err += s; } } });
  return { code, out, err, value: (() => { try { return JSON.parse(out); } catch { return null; } })() };
}
test('retired commands never run old flags, install a fallback or mutate project records', async (t) => {
  const root = await fixture(t), before = await treeSnapshot(root);
  for (const name of ['skills', 'catalog', 'forge', 'ast', 'writing', 'runtime', 'qa', 'operator', 'managed', 'contracts', 'doctor', 'layout', 'context']) {
    const r = await cli([name, 'start', root, '--apply', '--unknown-legacy-flag', '--json'], root);
    assert.equal(r.code, 2, name);
    assert.equal(r.value.writes, false);
    assert.match(r.value.message, /ai-agent-playbook@1\.3\.0/);
    assert.equal(r.value.automaticFallback, false);
  }
  const layout = await cli(['migrate', 'layout', '--to', 'minimal', '--apply', '--json'], root);
  assert.equal(layout.code, 2);
  assert.match(layout.value.message, /migrate \[project\]/);
  for (const args of [['skills', 'install', '--profile', 'development'], ['migrate', 'layout', '--to', 'minimal']]) {
    const first = await cli(['--json', '--project', root, ...args], root);
    assert.equal(first.code, 2);
    assert.deepEqual(first, await cli([...args, '--project', root, '--json'], root));
  }
  assert.deepEqual(await treeSnapshot(root), before);
});

test('a positional path and --project cannot silently redirect reads or writes', async (t) => {
  const parent = await fixture(t);
  await mkdir(path.join(parent, 'other'));
  const before = await treeSnapshot(parent);
  for (const args of [
    ['bootstrap', '.', '--project', 'other'],
    ['--project', 'other', 'records', 'read', '.'],
    ['migrate', 'rollback', 'other', '--project', '.', '--apply', '--backup', 'x'],
    ['bootstrap', '.', '--project', '.']
  ]) {
    const result = await cli([...args, '--json'], parent);
    assert.equal(result.code, 1);
    assert.match(result.value.message, /positional project path or --project/);
    assert.deepEqual(await treeSnapshot(parent), before);
  }
});

test('unsupported options and conflicting write modes fail before touching a project', async (t) => {
  const root = await fixture(t), before = await treeSnapshot(root);
  for (const args of [
    ['bootstrap', '--apply'], ['bootstrap', '--yes', '--interactive'],
    ['bootstrap', '--records', 'minimal', '--records', 'standard'],
    ['bootstrap', 'unexpected', 'extra'], ['bootstrap', '--project', ''],
    ['records', 'read', '--month', '2026-12'], ['records', 'validate', '--apply'],
    ['records', 'search', '--query', 'x', '--scope', 'other'],
    ['workspace', 'add', '--apply', '--dry-run'], ['workspace', 'list', '--apply'],
    ['knowledge', 'new', '--date', '2026-12-01'], ['worklog', 'new', '--scope', 'working'],
    ['migrate', '--apply', '--dry-run'], ['migrate', '--backup', 'x'],
    ['migrate', 'rollback', '--apply'], ['migrate', 'bootstrap-rollback', '--apply'],
    ['mcp', '--with-ast']
  ]) {
    const result = await cli([...args, '--json'], root);
    assert.equal(result.code, 1, args.join(' '));
    assert.equal(result.value.ok, false);
    assert.doesNotMatch(result.out, /No records|Cannot find module/);
  }
  assert.deepEqual(await treeSnapshot(root), before);
});

test('public CLI bootstraps and reads records, rejecting missing options and traversal', async (t) => {
  const root = await fixture(t);
  assert.equal((await cli(['bootstrap', root, '--json'], root)).code, 0);
  assert.equal((await cli(['records', 'status', root, '--json'], root)).value.entrypoint, 'CURRENT.md');
  assert.equal((await cli(['records', 'read', root, '--path', '../outside.md', '--json'], root)).code, 1);
  assert.equal((await cli(['records', 'search', root, '--query', '--json'], root)).code, 1);
});

test('omitted project uses the supplied working directory and previews do not write', async (t) => {
  const parent = await fixture(t), root = path.join(parent, '한글 프로젝트');
  await mkdir(root);
  execFileSync('git', ['init', '--quiet', root], { windowsHide: true });
  await writeFile(path.join(root, 'AGENTS.md'), 'Keep the project policy.\n');
  const before = await treeSnapshot(root);
  const preview = await cli(['bootstrap', '--local-only', '--dry-run', '--json'], root);
  assert.equal(preview.code, 0); assert.equal(preview.value.writes, false);
  assert.deepEqual(await treeSnapshot(root), before);
  assert.equal((await cli(['bootstrap', '--local-only', '--json'], root)).code, 0);
  assert.equal(await readFile(path.join(root, 'AGENTS.md'), 'utf8'), 'Keep the project policy.\n');
  const current = path.join(root, '.ai-agent-playbook', 'CURRENT.md');
  await writeFile(current, '# Current state\n\nLocal target evidence.\n');
  const snapshot = await treeSnapshot(root);
  for (const targetArgs of [[], ['.'], ['--project', '.']]) {
    const result = await cli(['records', 'read', ...targetArgs, '--path', 'CURRENT.md', '--json'], root);
    assert.equal(result.code, 0); assert.equal(result.value.content, await readFile(current, 'utf8'));
  }
  assert.equal((await cli(['records', 'search', '--query', 'Local target', '--json'], root)).value.ok, true);
  assert.equal((await cli(['records', 'status', '--json'], root)).value.entrypoint, 'CURRENT.md');
  assert.equal((await cli(['records', 'validate', '--json'], root)).value.ok, true);
  const selected = await cli(['records', 'read', '--project', '한글 프로젝트', '--json'], parent);
  assert.equal(selected.value.content, await readFile(current, 'utf8'));
  assert.deepEqual(await treeSnapshot(root), snapshot);
  assert.equal((await cli(['records', 'status', '--json'], parent)).value.exists, false);
  const nested = path.join(root, 'nested');
  await mkdir(nested);
  assert.equal((await cli(['records', 'status', '--json'], nested)).value.exists, false);
});

test('migration defaults to a preview and accepts a reserved folder name through --project', async (t) => {
  const parent = await fixture(t);
  const root = path.join(parent, 'layout');
  await mkdir(root);
  assert.equal((await cli(['bootstrap', root, '--records', 'standard', '--json'], parent)).code, 0);
  const before = await treeSnapshot(parent);
  for (const args of [['--project', 'layout'], [root], [root, '--dry-run'], [root, '--apply']]) {
    const result = await cli(['migrate', ...args, '--json'], parent);
    assert.equal(result.code, 0, result.out);
    assert.equal(result.value.writes, false);
    assert.deepEqual(await treeSnapshot(parent), before);
  }
});

test('migrate and rollback require explicit apply, preserve the source and refuse later edits', async (t) => {
  const root = await fixture(t), records = path.join(root, '.ai-agent-playbook');
  await mkdir(records);
  const old = path.join(records, 'START_HERE.md'), current = path.join(records, 'CURRENT.md');
  const original = '결정 내용은 검토가 필요합니다.\n';
  await writeFile(old, original);
  const migrate = (...args) => cli(['migrate', ...args, '--json'], root);
  const before = await treeSnapshot(root);
  const preview = await migrate();
  assert.equal(preview.code, 0, preview.out);
  assert.equal(preview.value.writes, false);
  assert.deepEqual(await treeSnapshot(root), before);
  const applied = await migrate('--apply');
  assert.equal(applied.code, 0, applied.out);
  assert.equal(applied.value.writes, true);
  assert.match(await readFile(current, 'utf8'), /START_HERE\.md/);
  const backup = applied.value.backup;
  const staged = await treeSnapshot(root);
  const rollback = await migrate('rollback', '--backup', backup);
  assert.equal(rollback.code, 0, rollback.out);
  assert.equal(rollback.value.writes, false);
  assert.deepEqual(await treeSnapshot(root), staged);
  assert.equal((await migrate('rollback', '--backup', backup, '--apply')).value.writes, true);
  await assert.rejects(readFile(current), { code: 'ENOENT' });
  assert.equal(await readFile(old, 'utf8'), original);

  const second = await migrate('--apply');
  assert.equal(second.code, 0, second.out);
  await writeFile(current, 'User edit.\n');
  const edited = await treeSnapshot(root);
  const conflict = await migrate('rollback', '--backup', second.value.backup, '--apply');
  assert.equal(conflict.code, 1);
  assert.equal(conflict.value.writes, false);
  assert.deepEqual(await treeSnapshot(root), edited);
});

test('both names use the same versioned entrypoint and help advertises only supported commands', async () => {
  const pkg = JSON.parse(await readFile(path.join(repoRoot, 'package.json'), 'utf8'));
  assert.match(pkg.version, /^\d+\.\d+\.\d+(?:-next\.\d+)?$/);
  assert.deepEqual(pkg.bin, { 'ai-agent-playbook': 'bin/aapb.mjs', aapb: 'bin/aapb.mjs' });
  assert.equal((await cli(['--version'], repoRoot)).out.trim(), pkg.version);
  const help = (await cli(['--help'], repoRoot)).out;
  assert.match(help, /migrate \[project\]/);
  assert.match(help, /--scope working/);
  assert.doesNotMatch(help, /skills install|forge sync|ast search|--with-ast|runtime python-status|migrate layout/);
});

test('the short introduction and focused help are read-only, including help for write commands', async (t) => {
  const root = await fixture(t), before = await treeSnapshot(root);
  const intro = await cli([], root);
  assert.equal(intro.code, 0);
  assert.match(intro.out, /aapb bootstrap --dry-run/);
  assert.ok(intro.out.split('\n').length <= 20);
  const group = await cli(['records'], root);
  assert.match(group.out, /records status/);
  assert.match(group.out, /records search/);
  assert.doesNotMatch(group.out, /workspace remove/);
  for (const action of ['bootstrap', 'workspace list', 'workspace add', 'workspace remove', 'workspace check',
    'records read', 'records status', 'records search', 'records validate', 'knowledge new', 'worklog new',
    'worklog list', 'migrate', 'migrate rollback', 'migrate bootstrap-rollback', 'mcp']) {
    const args = action.split(' ');
    const result = await cli([...args, '--help'], root);
    assert.equal(result.code, 0, action);
    assert.ok(result.out.startsWith('aapb ' + action + ' [project]'), action);
    assert.equal((await cli(['help', ...args], root)).out, result.out);
    assert.match(result.out, /Example/);
  }
  const queryHelp = await cli(['records', 'search', '-h'], root);
  assert.match(queryHelp.out, /--query.+--scope working/);
  assert.match(queryHelp.out, /--cursor/);
  assert.doesNotMatch(queryHelp.out, /--apply/);
  for (const args of [['records', 'serch'], ['records', 'serch', '--help']]) {
    const result = await cli(args, root);
    assert.equal(result.code, 1);
    assert.match(result.err, /serch.*search/);
    assert.match(result.err, /aapb records --help/);
  }
  const unknown = await cli(['records', 'search', '--q'], root);
  assert.match(unknown.err, /aapb records search --help/);
  assert.match((await cli(['status'], root)).err, /aapb records status/);
  assert.match((await cli(['bootstrap', '-z'], root)).err, /Unknown option/);
  assert.deepEqual(await treeSnapshot(root), before);
});

test('plain records output keeps scan warnings, issue details, scope and exact continuation tokens', async (t) => {
  const root = await fixture(t), pb = path.join(root, '.ai-agent-playbook');
  assert.match((await cli(['records', 'status'], root)).out, /bootstrap --dry-run/);
  await mkdir(pb);
  const content = 'Needle one\nNeedle two\x1b[1m\n[missing](absent.md)\n';
  await writeFile(path.join(pb, 'CURRENT.md'), content);
  await writeFile(path.join(pb, 'big.md'), 'x'.repeat(500001));
  const before = await treeSnapshot(root);
  const records = (...args) => cli(['records', ...args], root);
  const status = await records('status');
  assert.match(status.out, /CURRENT\.md/);
  assert.equal(status.value, null);
  assert.match((await records('status', '--view', 'records')).out, /big\.md/);
  assert.equal((await records('read')).out, content);
  const query = ['search', '--scope', 'working', '--query', 'needle', '--max-results', '1'];
  const preview = await records(...query);
  assert.match(preview.out, /2 matching lines in 1 file\b/);
  assert.match(preview.out, /--view results/);
  assert.doesNotMatch(preview.out, /Needle two|--cursor/);
  assert.equal((await records(...query, '--json')).value.view, 'results');
  query.push('--view', 'results');
  const first = await records(...query);
  assert.match(first.out, /2 matching lines.*scope working/);
  assert.match(first.out, /CURRENT\.md:1:1  Needle one/);
  assert.doesNotMatch(first.out, /Needle two|big\.md/);
  const token = first.out.match(/--cursor (\S+)/)[1];
  assert.equal((await records(...query, '--json')).value.page.nextCursor, token);
  const next = await records(...query, '--cursor', token);
  assert.match(next.out, /CURRENT\.md:2:1  Needle two/);
  assert.doesNotMatch(next.out, /--cursor|\x1b/);
  const full = await records('search', '--query', 'no matches');
  assert.match(full.out, /Incomplete scan/);
  assert.match(full.out, /big\.md.*unreadable-record/);
  const invalid = await records('validate');
  assert.equal(invalid.code, 1);
  assert.match(invalid.out, /missing-link.*absent\.md/);
  assert.match(invalid.out, /Incomplete scan/);
  assert.match(invalid.out, /Record validation incomplete/);
  assert.match((await records('validate', '--view', 'warnings')).out, /big\.md/);
  assert.deepEqual(await treeSnapshot(root), before);
});

test('file previews surface later documents, retain line counts and support pagination', async (t) => {
  const root = await fixture(t), pb = path.join(root, '.ai-agent-playbook');
  await mkdir(path.join(pb, 'knowledge'), { recursive: true });
  await writeFile(path.join(pb, 'knowledge/earlier.md'), 'XY discarded\n'.repeat(24));
  await writeFile(path.join(pb, 'knowledge/policy.md'), 'XY accepted\n');
  const args = ['records', 'search', '--query', 'XY', '--path', 'knowledge'];
  const preview = await cli(args, root);
  assert.match(preview.out, /25 matching lines in 2 files/);
  const single = await cli([...args.slice(0, -1), 'knowledge/policy.md'], root);
  assert.match(single.out, /1 matching line in 1 file · 1 file searched/);
  assert.match(preview.out, /earlier\.md:1:1  XY discarded  \[24 matching lines\]/);
  assert.match(preview.out, /policy\.md:1:1  XY accepted/);
  assert.equal((await cli([...args, '--json'], root)).value.results.length, 20);
  const page = await cli([...args, '--max-results', '1'], root);
  const cursor = page.out.match(/--cursor (\S+)/)[1];
  const next = await cli([...args, '--view', 'files', '--cursor', cursor, '--json'], root);
  assert.equal(next.value.fileCount, 2);
  assert.equal(next.value.results[0].path, 'knowledge/policy.md');
  assert.equal(next.value.page.nextCursor, null);
  assert.equal((await cli([...args, '--cursor', cursor, '--json'], root)).value.code, 'aapb.cursor-invalid');
});

test('plain setup, draft and workspace output distinguishes preview, applied and unchanged results', async (t) => {
  const root = await fixture(t);
  await mkdir(path.join(root, 'web'));
  const run = (...args) => cli(args, root);
  const before = await treeSnapshot(root);
  const preview = await run('bootstrap', '--lang', 'ko', '--dry-run');
  assert.equal(preview.code, 0, preview.err);
  assert.match(preview.out, /미리보기/);
  assert.deepEqual(await treeSnapshot(root), before);
  const setup = await run('bootstrap', '--kind', 'workspace', '--yes');
  assert.equal(setup.code, 0, setup.err);
  assert.match(setup.out, /\.ai-agent-playbook/);
  const add = ['workspace', 'add', '--id', 'web', '--path', 'web'];
  assert.match((await run(...add)).out, /Preview.*web/);
  assert.match((await run(...add, '--apply')).out, /Applied.*web[\s\S]*Backup/);
  assert.match((await run(...add)).out, /No registration change/);
  assert.match((await run('workspace', 'list')).out, /web/);
  assert.match((await run('workspace', 'remove', '--id', 'web')).out, /unregister web/);
  const dry = await run('knowledge', 'new', '--title', 'Naming policy', '--dry-run');
  assert.match(dry.out, /Preview.*knowledge\//);
  assert.match(dry.out, /Naming policy/);
  assert.match((await run('worklog', 'new', '--title', 'Recent work')).out, /Created.*worklogs\//);
  assert.match((await run('worklog', 'list')).out, /Recent work/);
  assert.match((await run('records', 'validate')).out, /passed/);
});

test('plain migration includes the recovery path and preserves later-edit conflicts', async (t) => {
  const root = await fixture(t), pb = path.join(root, '.ai-agent-playbook');
  await mkdir(pb);
  await writeFile(path.join(pb, 'START_HERE.md'), 'original');
  const preview = await cli(['migrate'], root);
  assert.match(preview.out, /Preview[\s\S]*CURRENT\.md/);
  assert.match(preview.out, /creates a recovery file in archive\//);
  assert.match(preview.out, /After applying, review/);
  const applied = await cli(['migrate', '--apply'], root);
  assert.match(applied.out, /Review CURRENT\.md against START_HERE\.md/);
  assert.doesNotMatch(applied.out, /After applying/);
  const validation = await cli(['records', 'validate'], root);
  assert.equal(validation.code, 0);
  assert.match(validation.out, /Review CURRENT\.md/);
  const repeat = await cli(['migrate'], root);
  assert.match(repeat.out, /Review CURRENT\.md/);
  assert.doesNotMatch(repeat.out, /creates a recovery file/);
  const backup = applied.out.match(/--backup (archive\/[^\s]+)/)[1];
  await writeFile(path.join(pb, 'CURRENT.md'), 'newer change');
  const rollback = await cli(['migrate', 'rollback', '--backup', backup, '--apply'], root);
  assert.equal(rollback.code, 1);
  assert.match(rollback.out, /Conflict[\s\S]*CURRENT\.md.*preserved/);
  assert.equal(await readFile(path.join(pb, 'CURRENT.md'), 'utf8'), 'newer change');
});

test('status points to old decisions without changing the working search scope', async (t) => {
  const root = await fixture(t), pb = path.join(root, '.ai-agent-playbook');
  const records = (...args) => cli(['records', ...args], root);
  await mkdir(path.join(pb, 'memory/decisions'), { recursive: true });
  await writeFile(path.join(pb, 'CURRENT.md'), 'Next check');
  await writeFile(path.join(pb, 'memory/decisions/index.json'), '{}');
  assert.equal((await records('status', '--json')).value.legacyDecisionPath, undefined);
  await writeFile(path.join(pb, 'memory/decisions/design.md'), '정적 배포');
  assert.equal((await records('status', '--json')).value.legacyDecisionPath, 'memory/decisions');
  assert.match((await records('status')).out, /--path memory\/decisions/);
  const query = ['search', '--query', '정적 배포'];
  const working = await records(...query, '--scope', 'working');
  assert.match(working.out, /0 matching lines/);
  assert.match(working.out, /without --scope working/);
  assert.doesNotMatch(working.out, /design\.md/);
  assert.match((await records(...query, '--path', 'memory/decisions')).out, /design\.md/);
});

test('managed edits remain failures and are counted separately across issue pages', async (t) => {
  const root = await fixture(t), pb = path.join(root, '.ai-agent-playbook');
  await mkdir(pb);
  await writeFile(path.join(pb, 'CURRENT.md'), 'See [note](missing.md)');
  await writeFile(path.join(pb, '.ai-agent-playbook-install.json'), JSON.stringify({ files: { 'CURRENT.md': '0'.repeat(64) } }));
  const args = ['records', 'validate', '--page-size', '1'];
  const result = await cli(args, root);
  assert.equal(result.code, 1);
  assert.match(result.out, /Managed files with edits: 1 · Other issues: 1/);
  const { value } = await cli([...args, '--json'], root);
  assert.equal(value.ok, false);
  assert.equal(value.scan.complete, true);
  assert.equal(value.issues.length, 1);
  assert.equal(value.issueCount, 2);
  assert.equal(value.issueCounts['managed-modified'], 1);
  assert.equal(value.reviewPending, undefined);
});

test('an incomplete first-line review marker needs attention even when no files change', async (t) => {
  const root = await fixture(t), pb = path.join(root, '.ai-agent-playbook');
  const note = '<!-- aapb-review: unfinished\n# Notes\n';
  await mkdir(pb);
  await writeFile(path.join(pb, 'CURRENT.md'), note);
  for (const args of [['records', 'validate'], ['migrate'], ['migrate', '--apply']]) {
    const { code, value } = await cli([...args, '--json'], root);
    assert.equal(code, 0);
    assert.equal(value.reviewMarkerInvalid, true);
    assert.equal(value.reviewPending, undefined);
    assert.equal(value.writes, false);
    const { out } = await cli(args, root);
    assert.match(out, /Invalid review marker.*CURRENT\.md/);
    assert.doesNotMatch(out, /No changes needed/);
  }
  assert.equal(await readFile(path.join(pb, 'CURRENT.md'), 'utf8'), note);
});
