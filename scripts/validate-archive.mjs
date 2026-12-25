import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';

const exec = promisify(execFile);

// Apply the same checks to the checkout and to every npm package entry.
export function retiredAsset(file) {
  return /^(?:translations\/ko\/)?(?:skills|references|engines)\//i.test(file) ||
    /(?:^|\/)SKILL(?:\.ko)?\.md$/i.test(file) ||
    /^src\/(?:ast-|forge\/|catalog\/|runtime\/|operator\/|harness[./]|skills-lifecycle\.)/i.test(file) ||
    /^(?:pyproject\.toml|install\.ps1|update\.ps1|scripts\/(?:bootstrap|validate)-python\.ps1)$/i.test(file);
}

function allowedEntry(file) {
  if (retiredAsset(file) || /(?:^|\/)(?:\.\.?|\.ai-agent-playbook|\.ai-playbook|ai-playbook|_work|_reference|node_modules|\.git|\.env|backups?)(?:\/|$)/i.test(file)) return false;
  return /^(?:package\.json|LICENSE|README\.md|CHANGELOG\.md|CONTEXT\.md|docs\/assets\/logo-wide\.png)$/.test(file) ||
    /^(?:bin|src)\/[\w./-]+\.mjs$/.test(file) ||
    /^(?:docs|templates|examples|translations\/ko)\/[^\\:]+\.md$/.test(file) ||
    file === 'templates/project-playbook/manifest.json';
}

async function pack(root, destination) {
  const args = ['pack', '--ignore-scripts', '--json', '--pack-destination', destination];
  const npm = process.env.npm_execpath || (process.platform === 'win32'
    ? path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npm-cli.js') : null);
  const { stdout } = await exec(npm ? process.execPath : 'npm', npm ? [npm, ...args] : args, { cwd: root, windowsHide: true });
  const [result] = JSON.parse(stdout);
  assert.equal(result.name, 'ai-agent-playbook');
  assert.equal(path.basename(result.filename), result.filename);
  return result;
}

/** Run a packed, isolated CLI without installing the optional MCP implementation. */
export async function validateArchive(root, checkDocs) {
  const scratch = await mkdtemp(path.join(os.tmpdir(), 'aapb-pack-'));
  try {
    const packed = await pack(root, scratch);
    const files = packed.files.map((file) => file.path);
    const unexpected = files.filter((file) => !allowedEntry(file));
    assert.deepEqual(unexpected, [], 'Unexpected package files: ' + unexpected.join(', '));
    for (const required of ['bin/aapb.mjs', 'README.md', 'translations/ko/README.ko.md',
      'examples/continuity/CURRENT.md', 'translations/ko/examples/continuity/CURRENT.ko.md',
      'templates/project-playbook/CURRENT.md', 'translations/ko/templates/project-playbook/CURRENT.ko.md',
      'templates/project-playbook/GUIDE.md', 'translations/ko/templates/project-playbook/GUIDE.ko.md']) {
      assert.ok(files.includes(required), 'Package missing ' + required);
    }

    const run = { cwd: scratch, windowsHide: true };
    await exec('tar', ['-xzf', packed.filename], run);
    const unpacked = path.join(scratch, 'package');
    const manifest = JSON.parse(await readFile(path.join(unpacked, 'package.json'), 'utf8'));
    assert.deepEqual(manifest.bin, { 'ai-agent-playbook': 'bin/aapb.mjs', aapb: 'bin/aapb.mjs' });
    assert.deepEqual(Object.keys(manifest.dependencies ?? {}), [], 'Core CLI must remain dependency-free');
    assert.deepEqual(Object.keys(manifest.optionalDependencies ?? {}), [], 'Optional packages must be opt-in peers');
    const peers = Object.keys(manifest.peerDependencies ?? {}).sort();
    assert.deepEqual(peers, ['@modelcontextprotocol/sdk', 'zod']);
    for (const peer of peers) {
      assert.equal(manifest.peerDependenciesMeta?.[peer]?.optional, true, 'Expected optional peer: ' + peer);
    }
    await checkDocs(unpacked, files);
    for (const [lang, alias] of [['en', 'ai-agent-playbook'], ['ko', 'aapb']]) {
      const project = path.join(scratch, lang);
      await mkdir(project);
      const cli = path.join(unpacked, manifest.bin[alias]);
      const invoke = async (...args) => JSON.parse((await exec(process.execPath, [cli, ...args, '--json'], run)).stdout);
      const options = ['bootstrap', project, '--lang', lang, '--agents', 'link', '--exclude', 'none'];
      assert.equal((await invoke(...options, '--dry-run')).writes, false);
      assert.equal((await invoke(...options)).applied, true);
      const current = await invoke('records', 'read', project);
      assert.match(current.content, lang === 'ko' ? /현재 상태/ : /Current state/);
      assert.match(current.content, /GUIDE\.md/);
      const guide = await invoke('records', 'read', project, '--path', 'GUIDE.md');
      assert.match(guide.content, /artifacts\/screenshots/);
      assert.match(guide.content, /cache\/tools/);
      const grouped = await invoke('records', 'search', project, '--query', 'cache/tools', '--view', 'files');
      assert.equal(grouped.results[0]?.path, 'GUIDE.md');
      const search = await invoke('records', 'search', project, '--query', lang === 'ko' ? '현재 상태' : 'Current state', '--scope', 'working');
      assert.equal(search.results[0]?.path, 'CURRENT.md');
      const migration = await invoke('migrate', project, '--dry-run');
      assert.equal(migration.ok, true);
      assert.equal(migration.writes, false);
      assert.deepEqual(migration.operations, []);
      assert.equal((await invoke('records', 'validate', project)).ok, true);
      assert.equal((await invoke(...options)).writes, false);
    }
    console.log('Checked the packed CLI, both languages and ' + files.length + ' archive files.');
  } finally {
    assert.equal(path.dirname(path.resolve(scratch)), path.resolve(os.tmpdir()));
    assert.ok(path.basename(scratch).startsWith('aapb-pack-'));
    await rm(scratch, { recursive: true, force: true });
  }
}
