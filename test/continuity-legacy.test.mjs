import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { bootstrapProject, planBootstrapProject, applyBootstrapPlan } from '../src/bootstrap.mjs';
import { playbookRead, playbookStatus } from '../src/records.mjs';
import { treeSnapshot } from './tree-snapshot.mjs';

async function project(t, name) {
  const target = await mkdtemp(path.join(os.tmpdir(), 'aapb-entry-'));
  t.after(() => rm(target, { recursive: true, force: true }));
  const records = path.join(target, name);
  await mkdir(records);
  return { target, records, old: path.join(records, 'START_HERE.md') };
}

test('setup never shadows a legacy entrypoint with a blank current state', async (t) => {
  const { target, records, old } = await project(t, '.ai-playbook');
  await writeFile(old, 'Keep the original approval requirement.\n');
  const before = await treeSnapshot(target);
  assert.equal((await playbookStatus({ target })).entrypoint, 'START_HERE.md');
  for (const dryRun of [true, false]) {
    await assert.rejects(bootstrapProject({ target, dryRun, agents: 'link', records: 'standard' }),
      { code: 'aapb.bootstrap-legacy-entrypoint', message: /START_HERE\.md.*CURRENT\.md/ });
    assert.deepEqual(await treeSnapshot(target), before);
  }
  const reviewed = 'Approval pending. [Earlier decision](START_HERE.md)\n';
  await writeFile(path.join(records, 'CURRENT.md'), reviewed);
  await bootstrapProject({ target, lang: 'ko' });
  assert.equal((await playbookRead({ target })).content.trim(), reviewed.trim());
  assert.equal(await readFile(old, 'utf8'), 'Keep the original approval requirement.\n');
});

test('a legacy entrypoint arriving between preview and apply invalidates the plan', async (t) => {
  const { target, old } = await project(t, '.ai-agent-playbook');
  const plan = await planBootstrapProject({ target });
  await writeFile(old, 'A colleague added this record.\n');
  const before = await treeSnapshot(target);
  await assert.rejects(applyBootstrapPlan(plan), { code: 'aapb.bootstrap-concurrent-edit' });
  assert.deepEqual(await treeSnapshot(target), before);
});

test('a handoff restored just before the first write survives setup rollback', async (t) => {
  const { target, records, old } = await project(t, '.ai-agent-playbook');
  const plan = await planBootstrapProject({ target, agents: 'link' });
  await assert.rejects(applyBootstrapPlan(plan, { beforeWrite: async ({ label }) => {
    if (label === 'CURRENT.md') await writeFile(old, 'Restored handoff.\n');
  } }), { code: 'aapb.bootstrap-concurrent-edit', rolledBack: true });
  assert.equal(await readFile(old, 'utf8'), 'Restored handoff.\n');
  await assert.rejects(readFile(path.join(records, 'CURRENT.md')), { code: 'ENOENT' });
  await assert.rejects(readFile(path.join(target, 'AGENTS.md')), { code: 'ENOENT' });
});
