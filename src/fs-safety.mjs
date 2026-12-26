import { constants } from 'node:fs';
import { lstat, realpath, open, mkdir, writeFile, rename, unlink } from 'node:fs/promises';
import path from 'node:path';
import { createHash, randomUUID } from 'node:crypto';

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
export function inside(root, target) {
  const rel = path.relative(path.resolve(root), path.resolve(target));
  return rel === '' || (!path.isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${path.sep}`));
}
export function relativePath(value) {
  if (typeof value !== 'string' || !value || /[\x00-\x1f:]/.test(value) || path.isAbsolute(value) || /^[\\/]/.test(value)) {
    throw new Error('Expected a non-empty project-relative path.');
  }
  const normalized = value.replaceAll('\\', '/');
  if (normalized.split('/').some((p) => !p || p === '.' || p === '..' || /[. ]$/.test(p) || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\.|$)/i.test(p))) {
    throw new Error('Unsafe relative path.');
  }
  return normalized;
}
// OS messages can include absolute paths. Only the caller knows which record
// was selected. A project or an ancestor can share a legacy records folder name.
export function recordErrorMessage(error, relative = undefined) {
  let reason = String(error.message);
  if (error instanceof SyntaxError) reason = 'Invalid JSON record.';
  else if (error.code === 'ERR_ENCODING_INVALID_ENCODED_DATA' && error instanceof TypeError) reason = 'Invalid UTF-8 text.';
  else if (error.syscall || (error.path && error.code)) {
    switch (error.code) {
      case 'ENOENT': reason = 'File or directory not found.'; break;
      case 'EACCES': case 'EPERM': reason = 'Permission denied.'; break;
      case 'ENOTDIR': reason = 'A path component is not a directory.'; break;
      case 'EISDIR': reason = 'Expected a file, found a directory.'; break;
      default: reason = 'File access failed.';
    }
    if (error.code) reason += ' (' + error.code + ')';
  }
  // Reserve room for the reason and keep the filename on long paths.
  const limit = 1024, separator = ' · ';
  if (reason.length > limit) return reason.slice(0, limit - 1).replace(/[\uD800-\uDBFF]$/, '') + '…';
  const room = limit - reason.length - separator.length;
  if (!relative || room < 2) return reason;
  try { relative = relativePath(relative); } catch { return reason; }
  if (relative.length > room) relative = '…' + relative.slice(1 - room).replace(/^[\uDC00-\uDFFF]/, '');
  return relative + separator + reason;
}
export function recordFileError(error, relative) {
  return Object.assign(new Error(recordErrorMessage(error, relative), { cause: error }), { code: error.code });
}
export async function statOrNull(file) {
  try { return await lstat(file); } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
}
export async function noLinks(file) {
  const full = path.resolve(file);
  let current = path.parse(full).root;
  for (const part of full.slice(current.length).split(path.sep).filter(Boolean)) {
    current = path.join(current, part);
    const st = await statOrNull(current);
    if (!st) return;
    if (st.isSymbolicLink()) throw Object.assign(new Error('Refusing a symbolic link or junction.'), { path: current });
  }
}
export async function projectRoot(target) {
  const full = path.resolve(target);
  await noLinks(full);
  const st = await lstat(full);
  if (!st.isDirectory()) throw new Error('Target must be an existing directory.');
  return realpath(full);
}
export async function safePath(root, relative) {
  const file = path.resolve(root, relativePath(relative));
  if (!inside(root, file) || file === path.resolve(root)) throw new Error('Path escapes the selected root.');
  await noLinks(file);
  return file;
}
export async function readBytes(file, maxBytes = 1_000_000) {
  const sizeError = (size) => Object.assign(new Error(`File size ${size} bytes exceeds the read limit of ${maxBytes} bytes.`), { path: file });
  await noLinks(file);
  const before = await lstat(file);
  if (!before.isFile()) throw Object.assign(new Error('Expected a regular file.'), { path: file });
  if (before.size > maxBytes) throw sizeError(before.size);
  const handle = await open(file, constants.O_RDONLY);
  try {
    const opened = await handle.stat();
    if (!opened.isFile() || opened.dev !== before.dev || opened.ino !== before.ino) throw Object.assign(new Error('File changed during inspection.'), { path: file });
    if (opened.size > maxBytes) throw sizeError(opened.size);
    const buffer = Buffer.alloc(maxBytes + 1);
    let size = 0;
    while (size <= maxBytes) {
      const read = await handle.read(buffer, size, buffer.length - size, size);
      if (!read.bytesRead) break;
      size += read.bytesRead;
    }
    if (size > maxBytes) throw sizeError('at least ' + size);
    return buffer.subarray(0, size);
  } finally { await handle.close(); }
}
// Compare an oversized managed target without decoding it or buffering the file.
// The caller has reserved exactly before.size bytes, including on failure.
export async function hashManagedFile(file, before) {
  const changed = () => new Error('Managed file changed during inspection.');
  function verify(st) {
    if (!st.isFile() || st.nlink !== 1 || st.dev !== before.dev || st.ino !== before.ino ||
        st.size !== before.size || st.mtimeMs !== before.mtimeMs || st.ctimeMs !== before.ctimeMs) throw changed();
  }
  if (before.nlink !== 1) throw new Error('Refusing a multiply linked managed file.');
  await noLinks(file);
  const handle = await open(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  try {
    verify(await handle.stat());
    const hash = createHash('sha256'), buffer = Buffer.alloc(65536);
    for (let position = 0; position < before.size;) {
      const { bytesRead } = await handle.read(buffer, 0, Math.min(buffer.length, before.size - position), position);
      if (!bytesRead) throw changed();
      hash.update(buffer.subarray(0, bytesRead));
      position += bytesRead;
    }
    verify(await handle.stat());
    await noLinks(file);
    verify(await lstat(file));
    return hash.digest('hex');
  } finally { await handle.close(); }
}
export async function readText(file, maxBytes = 1_000_000) {
  const bytes = await readBytes(file, maxBytes);
  if (bytes.includes(0)) throw new Error('Binary files are not text records.');
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, '');
}
export async function readJson(file, maxBytes = 1_000_000) {
  return JSON.parse(await readText(file, maxBytes));
}
export async function readOptionalJson(root, relative, maxBytes) {
  try {
    const file = await safePath(root, relative);
    if (!await statOrNull(file)) return undefined;
    const value = await readJson(file, maxBytes);
    if (value === null) throw new Error('Expected a record object, found null.');
    return value;
  } catch (error) { throw recordFileError(error, relative); }
}
export async function writeAtomic(file, content, { exclusive = false, beforeReplace = undefined } = {}) {
  if (exclusive && beforeReplace !== undefined) throw new Error('beforeReplace is only available for replacement writes.');
  await noLinks(file);
  await mkdir(path.dirname(file), { recursive: true });
  await noLinks(path.dirname(file));
  if (exclusive) {
    await writeFile(file, content, { flag: 'wx' });
    return;
  }
  const temp = path.join(path.dirname(file), '.' + path.basename(file) + '.' + randomUUID() + '.tmp');
  try {
    await writeFile(temp, content, { flag: 'wx' });
    await noLinks(file);
    // Optional recheck after staging narrows editor races; it is not an OS-level compare-and-swap.
    if (beforeReplace !== undefined) await beforeReplace();
    await rename(temp, file);
  } finally { await unlink(temp).catch((e) => { if (e.code !== 'ENOENT') throw e; }); }
}
