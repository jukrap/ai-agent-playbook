import { randomUUID } from 'node:crypto';
import { unlink } from 'node:fs/promises';
import { resolveRecordContext } from './workspace.mjs';
import { safePath, statOrNull, readBytes, sha256, writeAtomic, recordErrorMessage, recordFileError } from './fs-safety.mjs';

const CURRENT = 'CURRENT.md', LEGACY = 'START_HERE.md';
const MANIFEST = 'manifest.json', MARKER = '.ai-agent-playbook-install.json';
const MAX_BYTES = 500_000;
// v1.3 read both metadata and recovery JSON with the original 1 MB reader.
// Only its timestamped backups use this allowance, never new migrations.
const V1_LIMIT = 1_000_000;
const V1_BACKUP = /^archive\/migration-layout-\d+\.json$/;
const journalLimit = (backup) => V1_BACKUP.test(backup) ? V1_LIMIT : 1_500_000;
const json = (value) => Buffer.from(JSON.stringify(value, null, 2) + '\n');
const digest = (bytes) => bytes === null ? null : sha256(bytes);
const reviewPrefix = '<!-- aapb-review: ';
const reviewSuffix = ' -->';
const conflict = (path, reason) => ({ path, reason });
const report = (kind, mode, operations, conflicts, applied = false, backup = null) => ({
  schemaVersion: '2', kind, mode, ok: !conflicts.length, writes: applied, applied,
  operations, conflicts, backup, recordsPreserved: true
});

export function reviewState(text) {
  if (!text.startsWith(reviewPrefix)) return {};
  const firstLine = text.split(/[\r\n]/, 1)[0].trimEnd();
  const complete = firstLine.endsWith(reviewSuffix) &&
    /^[^<>\s][^<>]*$/.test(firstLine.slice(reviewPrefix.length, -reviewSuffix.length));
  return complete ? { reviewPending: true } : { reviewMarkerInvalid: true };
}

async function migrationContext(options) {
  try { return await resolveRecordContext(options); }
  catch (error) { throw recordFileError(error, undefined); }
}

function metadata(bytes, name) {
  try {
    const result = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    if (!result || Array.isArray(result) || typeof result !== 'object') throw new Error('Invalid layout metadata.');
    return result;
  } catch (error) { throw recordFileError(error, name); }
}

async function withRecord(pb, name, action) {
  try { return await action(await safePath(pb.directory, name)); }
  catch (error) { throw recordFileError(error, name); }
}

function snapshot(pb, name, maxBytes = MAX_BYTES) {
  return withRecord(pb, name, async (file) => {
    const stat = await statOrNull(file);
    if (!stat) return null;
    if (stat.nlink !== 1) throw new Error('Refusing a linked record.');
    return readBytes(file, maxBytes);
  });
}

function readJournal(pb, backup) {
  return withRecord(pb, backup, (file) => readBytes(file, journalLimit(backup)));
}

function reviewEntry(backup, lang) {
  const text = lang === 'ko'
    ? '# 현재 상태 · 검토 필요\n\n[기존 기록](START_HERE.md)의 결정과 진행 상황은 아직 확인하지 않았습니다.\n\n현재 작업과 원문을 대조해 유효한 결정, 근거와 다음 확인 사항을 적으세요. 원문을 보존하고 검토가 끝나면 첫 줄의 검토 표시를 지우세요.'
    : '# Current state · review needed\n\nThe decisions and progress in the [previous record](START_HERE.md) have not been verified.\n\nCheck the original against the current work. Record the applicable decisions, evidence and next check. Keep the original and remove the review marker on the first line when done.';
  return Buffer.from(reviewPrefix + backup + reviewSuffix + '\n' + text + '\n');
}

// Derive both postimages from the originals. A rollback must reproduce these exact
// bytes, even if someone changed the before data or the claimed hash in a backup.
function layoutChange(pb, before, backup, v1 = false) {
  const original = before[MANIFEST], markerBytes = before[MARKER];
  if (!original || !markerBytes) return null;
  const old = metadata(original, MANIFEST), marker = metadata(markerBytes, MARKER);
  if (marker.source !== 'ai-agent-playbook') return null;
  const manifest = json({ ...old, schemaVersion: '2', layoutKind: 'minimal', legacyRecordsPreserved: true });
  const oldHash = sha256(original), newHash = sha256(manifest);
  let files = marker.files;
  if (Array.isArray(files)) {
    if (files.includes(null)) throw new Error(MARKER + ' · Invalid file entry in installation metadata.');
    const prefix = pb.name + '/';
    const owned = files.filter((item) => (item.path ?? item.relativePath) === prefix + MANIFEST);
    if (owned.length !== 1 || owned[0].sourceHash !== oldHash) return null;
    // A v1 backup used a flattened map. New migrations preserve all entries.
    if (v1) {
      files = Object.fromEntries(files.filter((item) => (item.path ?? item.relativePath)?.startsWith(prefix))
        .map((item) => [(item.path ?? item.relativePath).slice(prefix.length), item.sourceHash]));
      files[MANIFEST] = newHash;
    } else {
      files = files.map((item) => item === owned[0] ? { ...item, sourceHash: newHash } : item);
    }
  } else {
    const entry = files?.[MANIFEST];
    if ((typeof entry === 'string' ? entry : entry?.sourceHash) !== oldHash) return null;
    files = { ...files, [MANIFEST]: v1 || typeof entry === 'string' ? newHash : { ...entry, sourceHash: newHash } };
  }
  const markerBody = json({ ...marker, schemaVersion: 2, files, legacyManifest: backup });
  const limit = v1 ? V1_LIMIT : MAX_BYTES;
  if (manifest.length > limit || markerBody.length > limit) {
    const name = manifest.length > limit ? MANIFEST : MARKER;
    throw new Error(name + ' · Migrated metadata exceeds the record limit.');
  }
  return { [MANIFEST]: manifest, [MARKER]: markerBody };
}

async function verify(pb, expected, maxBytes = MAX_BYTES) {
  for (const [name, bytes] of Object.entries(expected)) {
    if (digest(await snapshot(pb, name, maxBytes)) !== digest(bytes)) throw new Error('Record changed during migration: ' + name);
  }
}

// Recheck the whole selection before each replacement. If interrupted, the same
// backup supports a retry of rollback even when only one metadata file changed.
async function applyChanges(pb, options, changes, guards, backup, archive, maxBytes = MAX_BYTES) {
  const expected = { ...guards };
  for (const change of changes) expected[change.name] = change.before;
  const check = async () => {
    const selected = await migrationContext(options);
    if (selected.directory !== pb.directory || selected.workspace?.hash !== pb.workspace?.hash) {
      throw new Error('Record source changed during migration.');
    }
    const journal = await readJournal(pb, backup);
    if (!journal.equals(archive)) throw new Error('Recovery record changed during migration.');
    await verify(pb, expected, maxBytes);
  };
  let activeName;
  try {
    for (const { name, before, after } of changes) {
      activeName = name;
      const file = await safePath(pb.directory, name);
      await check();
      if (after === null) {
        // Only the untouched review document created by this migration can be removed.
        if (name !== CURRENT) throw new Error('Unexpected migration removal.');
        // Other guards may have taken time to read. Check the note last as well.
        await verify(pb, { [CURRENT]: before });
        await unlink(file);
      } else if (before === null) {
        await writeAtomic(file, after, { exclusive: true });
      } else {
        await writeAtomic(file, after, { beforeReplace: check });
      }
      expected[name] = after;
    }
    await check();
  } catch (error) {
    const message = recordErrorMessage(error, error.path ? activeName : undefined);
    throw new Error(`Migration interrupted. Review recovery with --backup ${backup}. ${message}`, { cause: error });
  }
}

export async function migrateRecords({ target, apply = false, recordSource = undefined }) {
  const options = { target, recordSource }, pb = await migrationContext(options);
  if (!pb.exists) throw new Error('No records to migrate.');
  const result = (mode, { operations = [], conflicts = [], backup = null, review = {} } = {}) => ({
    ...report('playbook.migrate', mode, operations, conflicts, backup !== null, backup),
    backupPlanned: !apply && !conflicts.length && operations.length > 0,
    ...review
  });
  const manifest = await snapshot(pb, MANIFEST);
  const old = manifest ? metadata(manifest, MANIFEST) : {};
  const startOnly = !(await withRecord(pb, CURRENT, statOrNull)) && Boolean(await withRecord(pb, LEGACY, statOrNull));
  const mode = startOnly ? 'entrypoint' : 'layout';
  const source = startOnly ? LEGACY : CURRENT;
  let text, sourceBytes;
  try {
    sourceBytes = await snapshot(pb, source);
    if (!sourceBytes || sourceBytes.includes(0)) throw new Error('Missing or binary entrypoint.');
    text = new TextDecoder('utf-8', { fatal: true }).decode(sourceBytes);
  } catch {
    return result(mode, { conflicts: [conflict(source, 'A readable UTF-8 record within the file limit is required.')] });
  }
  const guards = { [source]: sourceBytes };
  const backup = `archive/migration-${mode}-${randomUUID()}.json`;
  const lang = old.lang === 'ko' ? 'ko' : 'en';
  let before, after;
  if (startOnly) {
    before = { [CURRENT]: null };
    after = { [CURRENT]: reviewEntry(backup, lang) };
    guards[MANIFEST] = manifest;
    guards[MARKER] = await snapshot(pb, MARKER);
  } else {
    const review = reviewState(text);
    if (!manifest || ['minimal', 'standard'].includes(old.layoutKind) || review.reviewPending || review.reviewMarkerInvalid) {
      return result('current', { review });
    }
    before = { [MANIFEST]: manifest, [MARKER]: await snapshot(pb, MARKER) };
    after = old.layoutKind === 'structured' && layoutChange(pb, before, backup);
    if (!after) return result(mode, { conflicts: [conflict(MANIFEST, 'Unmanaged, unknown or modified layout metadata is preserved.')] });
  }
  const names = Object.keys(after);
  // Entrypoint migration previews and creates the same marked draft.
  const review = startOnly ? { reviewPending: true } : {};
  if (!apply) return result(mode, { operations: names, review });
  const files = Object.fromEntries(names.map((name) => [name, {
    before: before[name]?.toString('base64') ?? null, beforeHash: digest(before[name]), afterHash: sha256(after[name])
  }]));
  const dependencies = startOnly
    ? Object.fromEntries([LEGACY, MANIFEST, MARKER].map((name) => [name, digest(guards[name])]))
    : undefined;
  const archive = json({ schemaVersion: 2, kind: 'playbook.layout-backup', mode, lang,
    root: sha256(pb.directory), backup, files, dependencies });
  await withRecord(pb, backup, (file) => writeAtomic(file, archive, { exclusive: true }));
  await applyChanges(pb, options, names.map((name) => ({ name, before: before[name], after: after[name] })), guards, backup, archive);
  return result(mode, { operations: names, backup, review });
}

export async function rollbackRecordMigration({ target, backup, apply = false, recordSource = undefined }) {
  const options = { target, recordSource }, pb = await migrationContext(options);
  const validName = typeof backup === 'string' && /^archive\/migration-(layout|entrypoint)-[a-f0-9-]+\.json$/.test(backup);
  const invalid = () => new Error((validName ? backup + ' · ' : '') + 'Invalid layout recovery record for this project.');
  if (!pb.exists || !validName) throw invalid();
  const journal = await readJournal(pb, backup);
  const archive = metadata(journal, backup);
  if (archive?.kind !== 'playbook.layout-backup' || !archive.files) throw invalid();
  const v1 = archive.schemaVersion === 1 && V1_BACKUP.test(backup);
  const maxBytes = v1 ? V1_LIMIT : MAX_BYTES;
  const mode = v1 ? 'layout' : archive.mode;
  if (!v1 && (archive.schemaVersion !== 2 || !['layout', 'entrypoint'].includes(mode) ||
      archive.root !== sha256(pb.directory) || archive.backup !== backup || !backup.startsWith('archive/migration-' + mode + '-'))) throw invalid();
  const names = mode === 'entrypoint' ? [CURRENT] : [MANIFEST, MARKER];
  if (Object.keys(archive.files).length !== names.length) throw invalid();
  const before = {};
  for (const name of names) {
    const encoded = archive.files[name]?.before;
    if (name === CURRENT ? encoded !== null : typeof encoded !== 'string') throw invalid();
    before[name] = encoded === null ? null : Buffer.from(encoded, 'base64');
    if (encoded !== null && (before[name].length > maxBytes || before[name].toString('base64') !== encoded)) throw invalid();
    if (!v1 && digest(before[name]) !== archive.files[name].beforeHash) throw invalid();
  }
  const after = mode === 'entrypoint' ? { [CURRENT]: reviewEntry(backup, archive.lang) } : layoutChange(pb, before, backup, v1);
  if (!after || names.some((name) => sha256(after[name]) !== archive.files[name].afterHash)) throw invalid();
  const conflicts = [], changes = [], guards = {};
  for (const name of names) {
    const current = await snapshot(pb, name, maxBytes);
    guards[name] = current;
    if (digest(current) === digest(before[name])) continue;
    if (digest(current) !== digest(after[name])) conflicts.push(conflict(name, 'Later changes were preserved.'));
    else changes.push({ name, before: current, after: before[name] });
  }
  if (mode === 'entrypoint' && changes.length) {
    // A later bootstrap may have adopted the untouched note. Removing it would
    // leave a managed project without its entrypoint.
    for (const name of [LEGACY, MANIFEST, MARKER]) {
      guards[name] = await snapshot(pb, name);
      if (digest(guards[name]) !== archive.dependencies?.[name] || (name === LEGACY && !guards[name])) {
        conflicts.push(conflict(name, 'The original handoff or its setup changed. Preserve the current state.'));
      }
    }
  }
  const applied = apply && !conflicts.length && changes.length > 0;
  if (applied) await applyChanges(pb, options, changes, guards, backup, journal, maxBytes);
  return report('playbook.rollback', mode, changes.map((item) => item.name), conflicts, applied, backup);
}
