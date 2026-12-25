import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PassThrough } from 'node:stream';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { prepareBootstrapOptions, runBootstrapSetup } from '../src/bootstrap-wizard.mjs';
import { PROMPT_BACK, PROMPT_RESCAN } from '../src/terminal-prompts.mjs';
import { bootstrapProject } from '../src/bootstrap.mjs';
import { treeSnapshot } from './tree-snapshot.mjs';
import { runCli } from '../src/cli.mjs';

const exec = promisify(execFile), repoRoot = fileURLToPath(new URL('../', import.meta.url));
async function fixture(t, withGit = false) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'aapb-bootstrap-wizard-'));
  const target = path.join(root, 'project'), home = path.join(root, 'home'); await mkdir(target); await mkdir(home); await mkdir(path.join(home, 'templates'));
  const environment = { HOME: home, USERPROFILE: home, XDG_CONFIG_HOME: path.join(home, '.config'), GIT_CONFIG_GLOBAL: path.join(home, '.gitconfig'), GIT_CONFIG_SYSTEM: path.join(home, 'system'), GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_COUNT: '0', GIT_TEMPLATE_DIR: path.join(home, 'templates'), GIT_CONFIG_PARAMETERS: undefined, GIT_DIR: undefined, GIT_WORK_TREE: undefined, GIT_INDEX_FILE: undefined, GIT_COMMON_DIR: undefined };
  const original = Object.fromEntries(Object.keys(environment).map((key) => [key, process.env[key]]));
  for (const [key, value] of Object.entries(environment)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
  t.after(async () => {
    for (const [key, value] of Object.entries(original)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; }
    assert.equal(path.dirname(root), os.tmpdir()); assert.ok(path.basename(root).startsWith('aapb-bootstrap-wizard-'));
    await rm(root, { recursive: true, force: true });
  });
  const git = async (dir, ...args) => exec('git', ['-C', dir, ...args], { encoding: 'utf8', windowsHide: true, timeout: 10000 });
  if (withGit) await git(target, 'init', '--quiet');
  return { root, target, home, options: { target, repoRoot }, git };
}
const silent = () => ({ isTTY: false, write() { throw new Error('Unexpected terminal output'); } });

for (const [lang, withGit] of [['ko', true], ['en', false]]) {
  test('quick setup asks three questions and protects instructions: ' + lang, async (t) => {
    const f = await fixture(t, withGit), seen = [];
    const instructions = path.join(f.target, 'AGENTS.md');
    await writeFile(instructions, 'Existing rules\r\n');
    const before = await treeSnapshot(f.root);
    let journalShown;
    const result = await runBootstrapSetup(f.options, { interactive: true, ask: async (q) => {
      seen.push(q.id);
      if (q.id === 'lang') return lang;
      if (q.id === 'kind') {
        assert.equal(q.choices[0].value, 'quick');
        assert.ok(q.choices[0].recommended);
        return 'quick';
      }
      assert.equal(q.id, 'review');
      journalShown = q.reviewText.includes("archive/bootstrap-");
      assert.match(q.reviewText, /CURRENT\.md/);
      assert.match(q.reviewText, /GUIDE\.md/);
      assert.match(q.reviewText, /AGENTS\.md/);
      assert.equal(q.review.exclude, withGit ? 'local' : 'none');
      assert.deepEqual(await treeSnapshot(f.root), before);
      return 'yes';
    } });
    assert.deepEqual(seen, ['lang', 'kind', 'review']);
    assert.equal(result.applied, true);
    assert.equal(journalShown, Boolean(result.backup));
    assert.equal(result.selection.records, 'minimal');
    assert.equal(await readFile(instructions, 'utf8'), 'Existing rules\r\n');
    const current = await readFile(path.join(result.recordDirectory, 'CURRENT.md'), 'utf8');
    assert.match(current, withGit ? /현재 상태/ : /Current state/);
    assert.match(current, /GUIDE\.md/);
    if (withGit) await f.git(f.target, 'check-ignore', '.ai-agent-playbook/CURRENT.md');
    assert.equal(result.operations.length, withGit ? 5 : 4);
  });
}

test('quick review can go back, customize a single option and cancel without writes', async (t) => {
  const f = await fixture(t), before = await treeSnapshot(f.root);
  const steps = ['lang', 'kind', 'review', 'kind', 'review', 'edit', 'agents', 'review'];
  const answers = ['ko', 'quick', PROMPT_BACK, 'quick', 'edit', 'agents', 'link', 'no'];
  const result = await runBootstrapSetup(f.options, { interactive: true, ask: (q) => {
    assert.equal(q.id, steps.shift());
    if (q.id === 'edit') assert.ok(!q.choices.some((choice) => choice.value === 'records'));
    if (!steps.length) assert.ok(q.review.operations.includes('AGENTS.md'));
    return answers.shift();
  } });
  assert.equal(steps.length, 0);
  assert.ok(result.cancelled);
  assert.deepEqual(await treeSnapshot(f.root), before);
});

test('final confirmation rejects a changed plan instead of silently replanning', async (t) => {
  const f = await fixture(t);
  await assert.rejects(runBootstrapSetup(f.options, { interactive: true, ask: async (q) => {
    if (q.id === 'review') await mkdir(path.join(f.target, '.ai-agent-playbook'));
    return q.defaultValue;
  } }), { code: 'aapb.bootstrap-concurrent-edit' });
  assert.deepEqual((await treeSnapshot(f.target)).files, {});
});

test('a language flag by itself opens the guide on a terminal and can be cancelled', async (t) => {
  const f = await fixture(t), before = await treeSnapshot(f.root);
  const stdin = Object.assign(new PassThrough(), { isTTY: true });
  const stdout = Object.assign(new PassThrough(), { isTTY: true });
  const result = await runBootstrapSetup({ ...f.options, lang: 'ko' }, { stdin, stdout, ask: (q) => {
    assert.equal(q.lang, 'ko');
    assert.equal(q.id, 'kind');
    return null;
  } });
  assert.equal(result.cancelled, true);
  assert.deepEqual(await treeSnapshot(f.root), before);
});

test('non-TTY and JSON never ask; noninteractive options remain available for parent defaults', async (t) => {
  const f = await fixture(t);
  for (const io of [
    { stdin: { isTTY: false }, stdout: silent() },
    { stdin: { isTTY: false }, stdout: silent(), ask: () => { throw new Error('Non-TTY must not ask implicitly'); } },
    { json: true, ask: () => { throw new Error('Must not ask'); } },
    { interactive: false, ask: () => { throw new Error('Must not ask'); } }
  ]) assert.deepEqual(await prepareBootstrapOptions(f.options, io), f.options);
  await assert.rejects(prepareBootstrapOptions(f.options, { interactive: true, stdin: { isTTY: false }, stdout: silent() }), /workable TTY/);
  await assert.rejects(prepareBootstrapOptions(f.options, { interactive: true, json: true, ask: () => null }), /--json/);
});

test('--yes selects minimal defaults, honors explicit undefined options and creates no writes', async (t) => {
  const f = await fixture(t);
  const before = await treeSnapshot(f.root);
  const selected = await prepareBootstrapOptions({ ...f.options, kind: undefined, exclude: undefined, records: undefined, lang: undefined, agents: undefined }, { yes: true, ask: () => { throw new Error('Must not ask'); } });
  assert.equal(selected.kind, 'single'); assert.equal(selected.records, 'minimal'); assert.equal(selected.exclude, 'none'); assert.equal(selected.agents, 'preserve');
  const workspace = await prepareBootstrapOptions({ ...f.options, kind: 'workspace' }, { yes: true });
  assert.deepEqual(workspace.repositories, []);
  assert.deepEqual(await treeSnapshot(f.root), before);
  await f.git(f.target, 'init', '--quiet');
  assert.equal((await prepareBootstrapOptions(f.options, { yes: true })).exclude, 'local');
  assert.equal((await prepareBootstrapOptions({ ...f.options, exclude: 'none', records: 'minimal', lang: 'ko' }, { yes: true })).records, 'minimal');
});

test('injected wizard asks language first, explains exclusion differences and returns options directly', async (t) => {
  const f = await fixture(t, true), questions = [], before = await treeSnapshot(f.root);
  const answer = { lang: 'ko', kind: 'single', exclude: 'shared', agents: 'link', review: 'yes' };
  const selected = await prepareBootstrapOptions(f.options, { interactive: true, ask: (question) => { questions.push(question); return answer[question.id]; } });
  assert.deepEqual(questions.map((q) => q.id), ['lang', 'kind', 'exclude', 'agents', 'review']);
  for (const question of questions.slice(1)) assert.match(question.message, /[가-힣]/);
  const exclude = questions.find((q) => q.id === 'exclude');
  assert.match(exclude.choices.find((c) => c.value === 'global').description, /모든 저장소/);
  assert.match(exclude.choices.find((c) => c.value === 'shared').description, /\.gitignore/);
  assert.equal(selected.lang, 'ko'); assert.equal(selected.exclude, 'shared'); assert.equal(selected.records, 'minimal');
  assert.ok(questions.at(-1).review.operations.includes('AGENTS.md'));
  assert.deepEqual(await treeSnapshot(f.root), before);
  await bootstrapProject(selected);
  const manifest = JSON.parse(await readFile(path.join(f.target, '.ai-agent-playbook/manifest.json'), 'utf8'));
  assert.equal(manifest.lang, 'ko');
});

test('Korean minimal review lists only planned files and explains a preserved stale link', async (t) => {
  const f = await fixture(t);
  await writeFile(path.join(f.target, 'AGENTS.md'), '[기존 기록](.ai-playbook/CURRENT.md)\n');
  const before = await treeSnapshot(f.root);
  const answer = { lang: 'ko', kind: 'single', exclude: 'none', agents: 'link', review: 'yes' };
  const questions = [];
  const selection = await prepareBootstrapOptions(f.options, { interactive: true, ask: (q) => {
    questions.push(q);
    return answer[q.id];
  } });
  const { review, reviewText } = questions.at(-1);
  assert.match(reviewText, /마커와 \.ai-agent-playbook\/CURRENT\.md 링크/);
  assert.deepEqual(review.operations.slice().sort(), ['.ai-agent-playbook-install.json', 'CURRENT.md', 'GUIDE.md', 'manifest.json']);
  assert.ok(review.preserved.includes('AGENTS.md'));
  assert.deepEqual(await treeSnapshot(f.root), before);
  assert.deepEqual((await bootstrapProject(selection)).operations, review.operations);
});

test('cancellation at each question and final review leaves files and Git home identical', async (t) => {
  const f = await fixture(t, true), before = await treeSnapshot(f.root);
  const answer = { lang: 'en', kind: 'single', exclude: 'global', agents: 'link', review: 'yes' };
  for (const stop of Object.keys(answer)) {
    const output = await prepareBootstrapOptions(f.options, { interactive: true, ask: (question) => question.id === stop ? null : answer[question.id] });
    assert.equal(output, null);
    assert.deepEqual(await treeSnapshot(f.root), before);
  }
  assert.equal(await prepareBootstrapOptions(f.options, { interactive: true, ask: (question) => question.id === 'review' ? 'no' : answer[question.id] }), null);
  assert.deepEqual(await treeSnapshot(f.root), before);
});

test('workspace wizard registers a chosen subset and never silently selects all discovered repositories', async (t) => {
  const f = await fixture(t), questions = [];
  for (const id of ['alpha', 'beta', 'gamma']) {
    const target = path.join(f.target, id); await mkdir(target); await f.git(target, 'init', '--quiet');
  }
  const before = await treeSnapshot(f.root);
  const selected = await prepareBootstrapOptions(f.options, { interactive: true, ask: (question) => {
    questions.push(question);
    return { lang: 'en', kind: 'workspace', prepare: 'ready', repositories: 'alpha,gamma', exclude: 'none', agents: 'preserve', review: true }[question.id];
  } });
  assert.deepEqual(selected.repositories.map((repo) => repo.id), ['alpha', 'gamma']);
  assert.equal(questions.find((q) => q.id === 'repositories').defaultValue, undefined);
  assert.deepEqual(await treeSnapshot(f.root), before);
  const options = { ...f.options, kind: 'workspace', repositories: [{ id: 'custom', path: 'alpha', role: 'custom' }] };
  const cancelled = await prepareBootstrapOptions(options, { interactive: true, ask: (q) => q.id === 'lang' ? 'en' : q.id === 'kind' ? 'workspace' : null });
  assert.equal(cancelled, null);
});

test('wizard uses existing manifest language/layout, explicit flags remain prompt defaults', async (t) => {
  const f = await fixture(t, true);
  await bootstrapProject({ ...f.options, lang: 'ko', records: 'standard', exclude: 'shared' });
  const questions = [];
  const options = await prepareBootstrapOptions(f.options, { interactive: true, ask: (question) => { questions.push(question); return question.defaultValue; } });
  assert.equal(options.lang, 'ko'); assert.equal(options.records, 'standard'); assert.equal(options.exclude, 'shared');
  assert.ok(!questions.some((q) => q.id === 'records'));
  assert.deepEqual(questions.at(-1).review.operations, []);
  assert.match(questions.at(-1).reviewText, /GUIDE\.md.*README/);
  assert.match(questions[0].message, /[가-힣]/);
  assert.equal((await prepareBootstrapOptions({ ...f.options, lang: 'en', records: 'minimal' }, { yes: true })).lang, 'en');
});

test('existing workspace selection becomes the wizard default without resetting registered roles', async (t) => {
  const f = await fixture(t), member = path.join(f.target, 'member'); await mkdir(member);
  await f.git(member, 'init', '--quiet');
  const repositories = [{ id: 'member', path: 'member', role: 'API' }];
  await bootstrapProject({ ...f.options, kind: 'workspace', repositories, lang: 'ko' });
  const selected = await prepareBootstrapOptions(f.options, { interactive: true, ask: (question) => question.defaultValue });
  assert.equal(selected.kind, 'workspace'); assert.deepEqual(selected.repositories, repositories); assert.equal(selected.lang, 'ko');
});

test('wizard dry-run selection uses the same engine and retains dryRun at final review', async (t) => {
  const f = await fixture(t), before = await treeSnapshot(f.root);
  let review;
  const selected = await prepareBootstrapOptions({ ...f.options, dryRun: true }, { interactive: true, ask: (q) => { if (q.id === 'review') review = q.review; return q.defaultValue; } });
  assert.equal(review.dryRun, true); assert.equal(selected.dryRun, true);
  assert.equal((await bootstrapProject(selected)).writes, false);
  assert.deepEqual(await treeSnapshot(f.root), before);
});

test('bare TTY uses the built-in readline path and EOF cancels without writes', async (t) => {
  const f = await fixture(t), input = new PassThrough(), output = new PassThrough();
  input.isTTY = true; output.isTTY = true;
  let shown = '', scheduled = false;
  output.on('data', (bytes) => {
    shown += bytes.toString();
    if (!scheduled && shown.includes('Language /')) { scheduled = true; setImmediate(() => input.end()); }
  });
  const before = await treeSnapshot(f.root);
  const selected = await prepareBootstrapOptions(f.options, { stdin: input, stdout: output });
  assert.equal(selected, null);
  assert.match(shown, /Language \/ /);
  assert.deepEqual(await treeSnapshot(f.root), before);
  input.destroy(); output.destroy();
});

test('invalid injected selections fail read-only and --interactive rejects ended input', async (t) => {
  const f = await fixture(t), before = await treeSnapshot(f.root);
  await assert.rejects(prepareBootstrapOptions(f.options, { interactive: true, ask: () => 'not-a-language' }), /Invalid lang/);
  const input = new PassThrough(), output = new PassThrough(); input.isTTY = true; output.isTTY = true; input.destroy();
  await assert.rejects(prepareBootstrapOptions(f.options, { interactive: true, stdin: input, stdout: output }), /workable TTY/);
  assert.deepEqual(await treeSnapshot(f.root), before); output.destroy();
});

test('Git-less setup shows unavailable local exclusions and keeps recommendations separate', async (t) => {
  const f = await fixture(t), before = await treeSnapshot(f.root), questions = [];
  const selected = await prepareBootstrapOptions(f.options, { interactive: true, ask: (q) => { questions.push(q); return q.id === 'kind' ? 'single' : q.defaultValue; } });
  const local = questions.find(q => q.id === 'exclude').choices.find(c => c.value === 'local');
  assert.equal(local.disabled, true); assert.match(local.description, /info\/exclude/); assert.match(local.disabledReason, /outside a Git repository/);
  assert.equal(questions.find(q => q.id === 'exclude').choices.find(c => c.value === 'none').recommended, true);
  assert.equal(questions.find(q => q.id === 'exclude').choices.some(c => c.current), false);
  assert.equal(selected.exclude, 'none'); assert.deepEqual(await treeSnapshot(f.root), before);
});

test('folder preparation and repository rescan discover new folders without typing names', async (t) => {
  const f = await fixture(t), questions = [];
  let scans = 0, expected;
  const options = await prepareBootstrapOptions(f.options, { interactive: true, ask: async (q) => {
    questions.push(q);
    if (q.id === 'kind') return 'workspace';
    if (q.id === 'prepare') {
      assert.match(q.intro.join('\n'), /web\/|api\//);
      const directory = path.join(f.target, "web app's code"); await mkdir(directory); await f.git(directory, 'init', '--quiet');
      return 'ready';
    }
    if (q.id === 'repositories') {
      assert.equal(q.type, 'multiselect'); assert.deepEqual(q.initialValues, []);
      if (!scans++) { const directory = path.join(f.target, 'API 프로젝트'); await mkdir(directory); await f.git(directory, 'init', '--quiet'); return PROMPT_RESCAN; }
      assert.equal(q.choices.length, 2);
      expected = await treeSnapshot(f.root);
      return q.choices.map(c => c.value);
    }
    return q.defaultValue;
  } });
  assert.deepEqual(options.repositories.map(repo => repo.path).sort(), ['API 프로젝트', "web app's code"].sort());
  assert.equal(scans, 2); assert.deepEqual(await treeSnapshot(f.root), expected);
});

test('back navigation and one-field review edits preserve previous answers without applying', async (t) => {
  const f = await fixture(t, true), before = await treeSnapshot(f.root);
  const visits = {};
  const selected = await prepareBootstrapOptions(f.options, { interactive: true, ask: (q) => {
    visits[q.id] = (visits[q.id] ?? 0) + 1;
    if (q.id === 'kind') return 'single';
    if (q.id === 'agents' && visits.agents === 1) return PROMPT_BACK;
    if (q.id === 'exclude') return visits.exclude === 3 ? 'none' : 'shared';
    if (q.id === 'review' && visits.review === 1) return 'edit';
    if (q.id === 'edit') return 'exclude';
    return q.defaultValue;
  } });
  assert.equal(visits.exclude, 3); assert.equal(visits.records, undefined); assert.equal(visits.agents, 2);
  assert.equal(selected.exclude, 'none'); assert.equal(selected.records, 'minimal');
  assert.deepEqual(await treeSnapshot(f.root), before);
});

test('interactive CLI finishes with a human preview while JSON stays machine-readable', async (t) => {
  const f = await fixture(t), before = await treeSnapshot(f.root);
  let output = '';
  const code = await runCli(['bootstrap', '--interactive', '--dry-run'], { cwd: f.target, repoRoot, ask: q => q.defaultValue,
    stdout: { write: text => { output += text; } }, stderr: { write: text => assert.fail(text) } });
  assert.equal(code, 0); assert.match(output, /Preview complete/); assert.doesNotMatch(output, /"schemaVersion"/);
  output = '';
  assert.equal(await runCli(['bootstrap', '--dry-run', '--json'], { cwd: f.target, repoRoot, stdout: { write: text => { output += text; } } }), 0);
  assert.equal(JSON.parse(output).writes, false); assert.deepEqual(await treeSnapshot(f.root), before);
});
