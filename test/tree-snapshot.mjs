import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { noLinks, readBytes, sha256, statOrNull } from '../src/fs-safety.mjs';

export async function treeSnapshot(root, { maxFiles = 4000, maxBytes = 32_000_000 } = {}) {
  await noLinks(root);
  if (!await statOrNull(root)) return null;
  const files = {};
  let bytes = 0;
  async function walk(dir) {
    const entries = (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    for (const entry of entries) {
      const file = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) throw new Error('Refusing a linked tree entry: ' + file);
      if (entry.isDirectory()) await walk(file);
      else if (entry.isFile()) {
        const rel = path.relative(root, file).replaceAll('\\', '/');
        const content = await readBytes(file, maxBytes);
        bytes += content.length;
        if (bytes > maxBytes || Object.keys(files).length >= maxFiles) throw new Error('Tree exceeds snapshot limits.');
        files[rel] = sha256(content);
      } else throw new Error('Unsupported filesystem entry: ' + file);
    }
  }
  await walk(root);
  return { files, bytes };
}
