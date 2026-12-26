import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { reviewState } from './migration.mjs';
import { safePath, statOrNull, noLinks, readOptionalJson, readBytes, sha256, relativePath, recordErrorMessage, recordFileError } from './fs-safety.mjs';
import { DEFAULT_CONTENT_CHARS, MAX_CONTENT_CHARS, fitsResponse, integerLimit, pagingError, scopeHash, cursorAt, readCursor, pageItems, textBoundary } from './record-paging.mjs';
import { resolveRecordContext } from './workspace.mjs';
import { parseRecordMetadata, classifyRecordPath, readRecordHeader, recordMonth, worklogDirectory } from './record-authoring.mjs';

export { PLAYBOOK_NAMES } from './workspace.mjs';
export { recordErrorMessage };
const MARKER = '.ai-agent-playbook-install.json';
const MAX_ENTRIES = 2000;
const MAX_UNSUPPORTED_FILES = 10000;
const MAX_MATCHES = 10000;
const MAX_FILE_BYTES = 500_000;
const MAX_SCAN_BYTES = 32_000_000;
const TEXT_EXTENSIONS = new Set(['.md', '.txt', '.json', '.jsonl', '.yaml', '.yml', '.toml']);
const SKIP_DIRS = new Set(['.git', 'node_modules', '.venv', 'cache', 'tmp', 'objects']);
const RESERVED_WORKING_ROOTS = new Set(['archive', 'runtime', 'notes', 'references', 'legacy', 'repos', 'current.md', 'start_here.md']);
const pathKey = (value) => process.platform === 'win32' ? value.toLowerCase() : value;

export async function locatePlaybook(target, recordSource = undefined) {
  return resolveRecordContext({ target, recordSource });
}
function report(kind, extra = {}) { return { schemaVersion: '2', kind, ok: true, writes: false, ...extra }; }
function managedFiles(marker, playbookName) {
  if (!Array.isArray(marker?.files)) return marker?.files ?? {};
  const result = {};
  for (const entry of marker.files) {
    if (entry === null) throw new Error('Invalid file entry in installation metadata.');
    const original = entry.path ?? entry.relativePath;
    if (typeof original !== 'string' || !original.startsWith(playbookName + '/')) continue;
    result[original.slice(playbookName.length + 1)] = entry.sourceHash;
  }
  return result;
}
function warning(path, code, message) { return { path, code, message: String(message).slice(0, 1024) }; }
function warningSummary(warnings) { return { total: warnings.length, sample: warnings.slice(0, 3), hasMore: warnings.length > 3 }; }
function workingPath(relative, logRoot, directory = false) {
  const name = pathKey(relative), log = pathKey(logRoot);
  if (name === pathKey('CURRENT.md')) return !directory;
  // Only descend through ancestors of a nested log root. Its siblings remain out of scope.
  return name === 'knowledge' || name.startsWith('knowledge/') ||
    name === log || name.startsWith(log + '/') || (directory && log.startsWith(name + '/'));
}
async function normalizeFilters(filters, playbook) {
  const selected = { ...filters };
  if (selected.path !== undefined) selected.path = relativePath(selected.path);
  if (selected.month !== undefined && !/^\d{4}-(0[1-9]|1[0-2])$/.test(selected.month)) throw new Error('month must be YYYY-MM.');
  if (selected.kind !== undefined && !['worklog', 'knowledge', 'current', 'other'].includes(selected.kind)) throw new Error('kind must be worklog, knowledge, current or other.');
  if (selected.repo !== undefined) {
    if (!playbook.workspace?.config.repositories.some((item) => item.id === selected.repo)) throw new Error('repo must identify a registered workspace member.');
  }
  if (selected.scope === 'working') {
    const root = playbook.exists ? await worklogDirectory(playbook) : 'worklogs';
    if (RESERVED_WORKING_ROOTS.has(root.split('/')[0].toLowerCase())) {
      throw new Error('Configured worklog path conflicts with the working scope.');
    }
    if (selected.path && !workingPath(selected.path, root)) throw new Error('path is outside the working scope.');
    selected.logRoots = [root];
    return selected;
  }
  selected.logRoots = ['worklogs', 'workflows/worklogs'];
  if (playbook.exists) {
    const manifest = await readOptionalJson(playbook.directory, 'manifest.json', MAX_FILE_BYTES);
    if (manifest !== undefined && manifest.recordPaths?.worklogs) {
      const custom = relativePath(manifest.recordPaths.worklogs);
      if (custom.split('/').some((part) => SKIP_DIRS.has(part.toLowerCase()) || part.startsWith('.'))) throw new Error('Unsafe configured worklog path.');
      if (!selected.logRoots.includes(custom)) selected.logRoots.push(custom);
    }
  }
  return selected;
}
function pathInScope(relative, directory, filters) {
  if (filters.scope === 'working' && !workingPath(relative, filters.logRoots[0], directory)) return false;
  relative = pathKey(relative);
  const selectedPath = filters.path && pathKey(filters.path);
  if (selectedPath && relative !== selectedPath && !relative.startsWith(selectedPath + '/') && !(directory && selectedPath.startsWith(relative + '/'))) return false;
  const logRoots = (filters.logRoots ?? ['worklogs', 'workflows/worklogs']).map(pathKey);
  if (filters.month) {
    if (!logRoots.some((root) => relative === root || relative.startsWith(root + '/') || (directory && root.startsWith(relative + '/')))) return false;
    const name = path.posix.basename(relative);
    // Prune known dates before reading; undated legacy files may carry a month
    // in their bounded metadata, just as worklog list supports.
    if (directory && /^\d{4}-\d{2}$/.test(name) && name !== filters.month) return false;
    if (!directory && /^\d{4}-\d{2}-\d{2}[-_.]/.test(name) && !name.startsWith(filters.month + '-')) return false;
  }
  if (filters.repo && relative.startsWith('repos/') && relative.split('/')[1] !== filters.repo) return false;
  if (!filters.path && filters.kind === 'worklog' && !logRoots.some((root) => relative === root || relative.startsWith(root + '/') || (directory && root.startsWith(relative + '/')))) return false;
  if (!filters.path && filters.kind === 'knowledge' && !['knowledge', 'memory'].some((root) => relative === root || relative.startsWith(root + '/'))) return false;
  if (filters.kind === 'current' && relative !== pathKey('CURRENT.md') && relative !== pathKey('START_HERE.md') && relative !== 'repos' && !relative.startsWith('repos/')) return false;
  return true;
}
async function inventory(playbook, filters = {}) {
  const records = [], warnings = [], excluded = new Set();
  let visited = 0, unsupportedFiles = 0, limited = false;
  async function walk(dir) {
    if (limited) return;
    await noLinks(dir);
    for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0)) {
      const file = path.join(dir, entry.name);
      const rel = path.relative(playbook.directory, file).replaceAll('\\', '/');
      if (/^archive\/(?:bootstrap-[0-9a-f-]{36}|workspace-[0-9a-f]{16}|migration-(?:layout|entrypoint)-(?:[0-9a-f-]{36}|\d+))\.json$/i.test(rel)) continue;
      if (!pathInScope(rel, entry.isDirectory(), filters)) continue;
      // Only regular files can use the separate budget. Links and directories
      // still count toward traversal even when their names end in .png.
      if (entry.isFile() && !TEXT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        if (unsupportedFiles === MAX_UNSUPPORTED_FILES) {
          limited = true;
          warnings.push(warning(rel, 'traversal-limit', 'Unsupported file traversal limit reached.'));
          return;
        }
        unsupportedFiles++;
        continue;
      }
      if (visited === MAX_ENTRIES) { limited = true; warnings.push(warning('', 'traversal-limit', 'Record traversal limit reached.')); return; }
      visited++;
      if (entry.isSymbolicLink()) { warnings.push(warning(rel, 'linked-record', 'Skipped linked record.')); continue; }
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name.toLowerCase())) excluded.add(entry.name);
        else await walk(file);
      } else if (entry.isFile() && entry.name !== MARKER) records.push(rel);
      if (limited) return;
    }
  }
  if (playbook.exists) await walk(playbook.directory);
  return { records, warnings, limited, visited, unsupportedFiles, excluded: [...excluded].sort() };
}
function scanSummary(data, extra = {}) {
  return { complete: !data.limited && !data.warnings.length, visitedEntries: data.visited, unsupportedFiles: data.unsupportedFiles,
    recordCount: data.records.length, excludedDirectories: data.excluded,
    limits: { entries: MAX_ENTRIES, unsupportedFiles: MAX_UNSUPPORTED_FILES, fileBytes: MAX_FILE_BYTES, textBytes: MAX_SCAN_BYTES }, ...extra };
}
async function inspectRecords(pb, filters = {}) {
  const data = await inventory(pb, filters), documents = [], hashes = [], warnings = [...data.warnings];
  let bytes = 0, stopped = false, inspectedHeaders = 0, filteredFiles = 0;
  for (const relative of data.records) {
    try {
      const file = await safePath(pb.directory, relative), info = await statOrNull(file);
      if (filters.repo && pb.recordSource !== 'repo:' + filters.repo && !relative.startsWith('repos/' + filters.repo + '/')) {
        const header = await readRecordHeader(file, Math.min(16_384, MAX_SCAN_BYTES - bytes));
        bytes += header.bytes; inspectedHeaders++;
        hashes.push([relative, header.signature]);
        if (header.budgetLimited) { warnings.push(warning(relative, 'scan-byte-limit', 'Metadata inspection budget reached.')); stopped = true; break; }
        if (!parseRecordMetadata(header.text)?.repos?.includes(filters.repo)) { filteredFiles++; continue; }
      }
      if (info?.size > MAX_SCAN_BYTES - bytes) {
        const fileLimit = info.size > MAX_FILE_BYTES ? ` The file read limit is ${MAX_FILE_BYTES} bytes.` : '';
        warnings.push(warning(relative, 'scan-byte-limit', `File size ${info.size} bytes exceeds the ${MAX_SCAN_BYTES - bytes} bytes remaining in the scan.${fileLimit}`));
        stopped = true; break;
      }
      const content = await readBytes(file, Math.min(MAX_FILE_BYTES, MAX_SCAN_BYTES - bytes));
      bytes += content.length;
      hashes.push([relative, sha256(content)]);
      if (content.includes(0)) throw new Error('Binary files are not text records.');
      const text = new TextDecoder('utf-8', { fatal: true }).decode(content).replace(/^\uFEFF/, '');
      documents.push({ relative, text });
    } catch (e) { warnings.push(warning(relative, 'unreadable-record', recordErrorMessage(e))); }
  }
  const scan = { ...scanSummary(data), complete: !data.limited && !stopped && !warnings.length,
    inspectedFiles: documents.length, inspectedBytes: bytes, inspectedHeaders, filteredFiles, uninspectedFiles: data.records.length - documents.length - filteredFiles };
  return { ...data, documents, hashes: Object.fromEntries(hashes), warnings, scan, snapshot: scopeHash({ root: pb.directory, records: data.records, hashes, warnings, scan }) };
}
function contextMetadata(pb) {
  if (!pb.workspace) return {};
  return { workspace: { repositoryCount: pb.workspace.config.repositories.length, activeRepo: pb.activeRepo?.id ?? null }, recordSource: pb.recordSource };
}
export async function playbookStatus({ target, view = 'summary', pageSize, maxChars, cursor, recordSource = undefined }) {
  if (!['summary', 'records', 'warnings', 'repositories'].includes(view)) throw new Error('Status view must be summary, records, warnings or repositories.');
  const pb = await locatePlaybook(target, recordSource), data = await inventory(pb);
  const manifest = pb.exists ? await readOptionalJson(pb.directory, 'manifest.json', MAX_FILE_BYTES) : undefined;
  const layout = manifest === undefined ? (pb.exists ? 'legacy' : 'missing') : manifest.layoutKind ?? 'legacy';
  // Reuse the inventory so scoped searches never probe other directories.
  const legacyDecisionPath = 'memory/decisions';
  const legacy = data.records.some((name) => pathKey(name).startsWith(legacyDecisionPath + '/') && /\.md$/i.test(name));
  const metadata = report('aapb.status', {
    ...(legacy ? { legacyDecisionPath } : {}),
    exists: pb.exists, playbook: pb.name, layout, view, ...contextMetadata(pb),
    entrypoint: data.records.includes('CURRENT.md') ? 'CURRENT.md' : data.records.includes('START_HERE.md') ? 'START_HERE.md' : null,
    recordCount: data.records.length, warnings: warningSummary(data.warnings), scan: scanSummary(data), complete: !data.limited && !data.warnings.length,
    validation: { configurationInspected: Boolean(manifest), runtimeVerified: false }
  });
  if (view === 'summary') { if (cursor !== undefined) throw new Error('A summary does not accept a cursor.'); return metadata; }
  if (view === 'repositories') return pageItems({ items: pb.workspace?.config.repositories.map((repo) => ({ ...repo, recordSource: 'repo:' + repo.id })) ?? [], key: 'repositories', metadata,
    scope: scopeHash({ kind: 'aapb.repositories', root: pb.directory, recordSource: pb.recordSource, hash: pb.workspace?.hash ?? null }), cursor, pageSize, maxChars });
  return pageItems({ items: view === 'records' ? data.records : data.warnings, key: 'items', metadata,
    scope: scopeHash({ root: pb.directory, kind: metadata.kind, view, manifest: manifest ?? null, records: data.records, warnings: data.warnings }), cursor, pageSize, maxChars });
}
export async function playbookRead({ target, path: recordPath = 'CURRENT.md', startLine, endLine, maxChars, cursor, recordSource = undefined }) {
  const pb = await locatePlaybook(target, recordSource);
  if (!pb.exists) throw new Error('No playbook exists; bootstrap only when this project needs records.');
  const relative = relativePath(recordPath);
  if (!TEXT_EXTENSIONS.has(path.extname(relative).toLowerCase())) throw new Error('Only text records can be read.');
  let bytes, text;
  try {
    bytes = await readBytes(await safePath(pb.directory, relative), MAX_FILE_BYTES);
    if (bytes.includes(0)) throw new Error('Binary files are not text records.');
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^\uFEFF/, '');
  } catch (error) {
    throw recordFileError(error, relative);
  }
  const hash = sha256(bytes), scope = scopeHash({ root: pb.directory, kind: 'aapb.read', path: relative, hash });
  const cap = integerLimit(maxChars, DEFAULT_CONTENT_CHARS, MAX_CONTENT_CHARS);
  const offsets = [0];
  for (const match of text.matchAll(/\r\n|\r|\n/g)) offsets.push(match.index + match[0].length);
  const continuation = readCursor(cursor, scope, text.length);
  let start, rangeEnd;
  if (continuation) {
    if (startLine !== undefined || endLine !== undefined) throw new Error('A read cursor replaces startLine and endLine.');
    start = continuation.offset; rangeEnd = continuation.end;
    if (!Number.isSafeInteger(rangeEnd) || rangeEnd < start || rangeEnd > text.length || textBoundary(text, start) !== start || textBoundary(text, rangeEnd) !== rangeEnd) throw pagingError('aapb.cursor-invalid', 'Invalid read continuation range. Restart the read.');
  } else {
    const first = integerLimit(startLine, 1, 1_000_000), last = endLine === undefined ? offsets.length : integerLimit(endLine, offsets.length, 1_000_000);
    if (last < first && endLine !== undefined) throw new Error('endLine must not precede startLine.');
    start = offsets[first - 1] ?? text.length;
    rangeEnd = Math.max(start, offsets[last] ?? text.length);
  }
  const position = (offset) => {
    let line = 0;
    while (line + 1 < offsets.length && offsets[line + 1] <= offset) line++;
    return { line: line + 1, column: offset - offsets[line] + 1, offset };
  };
  const resultAt = (end) => report('aapb.read', { path: relative, sha256: hash, totalLines: offsets.length, ...contextMetadata(pb),
    startLine: position(start).line, position: position(start), nextPosition: end < rangeEnd ? position(end) : null,
    content: text.slice(start, end), truncated: end < rangeEnd,
    nextCursor: end < rangeEnd ? cursorAt(scope, end, { end: rangeEnd }) : null });
  let low = start, high = Math.min(start + cap, rangeEnd);
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (fitsResponse(resultAt(textBoundary(text, mid)))) low = mid; else high = mid - 1;
  }
  let end = textBoundary(text, low);
  if (end < rangeEnd) {
    const newline = text.lastIndexOf('\n', end - 1);
    if (newline >= start) end = newline + 1;
  }
  if (end === start && start < rangeEnd) throw pagingError('aapb.page-budget-too-small', 'The read budget cannot hold the next Unicode character. Increase maxChars.');
  return resultAt(end);
}

function addMatchLocation(summary, line) {
  // The first location is summary.line. Keep three more at the front and four at the end.
  const more = summary.moreLines ??= [];
  if (more.length === 7) more.splice(3, 1);
  more.push(line);
}

export async function playbookSearch({ target, query, maxResults, maxChars, cursor, channel = 'cli', view = channel === 'mcp' ? 'files' : 'results', recordSource = undefined, path: searchPath = undefined, repo = undefined, month = undefined, kind = undefined, scope = undefined }) {
  if (typeof query !== 'string' || !query.trim() || query.length > 1000) throw new Error('Search requires a non-empty literal query of at most 1000 characters.');
  if (!['results', 'files', 'warnings'].includes(view)) throw new Error('Search view must be results, files or warnings.');
  if (scope !== undefined && scope !== 'working') throw new Error('Search scope must be working when supplied.');
  const pb = await locatePlaybook(target, recordSource), filters = await normalizeFilters({ path: searchPath, repo, month, kind, scope }, pb);
  const selection = scope === 'working' ? { scope, roots: ['CURRENT.md', 'knowledge', ...filters.logRoots] } : {};
  const data = await inspectRecords(pb, filters), results = [];
  const needle = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu');
  let matchCount = 0, matchLimit = false;
  outer: for (const { relative, text } of data.documents) {
    const meta = parseRecordMetadata(text);
    const detectedKind = meta?.kind ?? classifyRecordPath(relative, filters.logRoots) ?? (/^(?:CURRENT|START_HERE)\.md$/.test(relative) || /^repos\/[^/]+\/CURRENT\.md$/.test(relative) ? 'current' : 'other');
    if (kind && detectedKind !== kind) continue;
    if (month && recordMonth(relative, meta) !== month) continue;
    if (repo && pb.recordSource !== 'repo:' + repo && !meta?.repos?.includes(repo) && !relative.startsWith('repos/' + repo + '/')) continue;
    const lines = text.split(/\r\n|\r|\n/);
    let summary;
    for (let i = 0; i < lines.length; i++) {
      const match = needle.exec(lines[i])?.index;
      if (match === undefined) continue;
      if (matchCount === MAX_MATCHES) { matchLimit = true; break outer; }
      matchCount++;
      if (view === 'warnings') continue;
      if (summary) {
        summary.matchCount++;
        if (channel === 'mcp') addMatchLocation(summary, i + 1);
        continue;
      }
      const start = textBoundary(lines[i], Math.max(0, match - 160));
      const end = textBoundary(lines[i], Math.min(lines[i].length, start + Math.max(500, query.length + 160)));
      const excerptTruncated = start > 0 || end < lines[i].length;
      const result = { path: relative, line: i + 1, column: match + 1, text: lines[i].slice(start, end),
        ...(channel !== 'mcp' || excerptTruncated ? { excerptStartColumn: start + 1, excerptTruncated } : {}) };
      if (view === 'files') summary = { ...result, matchCount: 1 };
      results.push(summary ?? result);
    }
  }
  if (matchLimit) data.warnings.push(warning('', 'match-limit', 'Search match limit reached; narrow the query.'));
  const scan = { ...data.scan, complete: data.scan.complete && !matchLimit, matchLimit: MAX_MATCHES };
  return pageItems({ items: view === 'warnings' ? data.warnings : results, key: 'results',
    metadata: report('aapb.search', { query, view, ...selection, filters: { path: searchPath, repo, month, kind }, ...contextMetadata(pb),
      matchCount, ...(view === 'files' ? { fileCount: results.length } : {}), scannedFiles: data.documents.length, scan, warnings: warningSummary(data.warnings) }),
    // A filtered search need not visit workspace.json, but its registry selects the source.
    scope: scopeHash({ snapshot: data.snapshot, registry: pb.workspace?.hash, kind: 'aapb.search', query, view, filters }),
    cursor, pageSize: maxResults, maxChars });
}
export async function playbookValidate({ target, view = 'issues', pageSize, maxChars, cursor, recordSource = undefined }) {
  if (!['summary', 'issues', 'warnings'].includes(view)) throw new Error('Validation view must be summary, issues or warnings.');
  const pb = await locatePlaybook(target, recordSource), data = await inspectRecords(pb), issues = [];
  let issuesLimited = false;
  const addIssue = (issue) => { if (issues.length < 10000) issues.push(issue); else issuesLimited = true; };
  if (!pb.exists) addIssue({ path: pb.name, code: 'missing', message: 'No playbook found.' });
  const current = data.documents.find((d) => d.relative === 'CURRENT.md');
  if (pb.exists && !current) addIssue({ path: 'CURRENT.md', code: 'missing-entrypoint', message: 'A readable current-state entrypoint is missing.' });
  for (const { relative, text } of data.documents) {
    if (issuesLimited) break;
    if (relative.endsWith('.json')) {
      try { JSON.parse(text); } catch { addIssue({ path: relative, code: 'invalid-json', message: 'Invalid JSON record.' }); }
    }
    if (!relative.endsWith('.md')) continue;
    for (const match of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
      if (issuesLimited) break;
      const link = match[1].replace(/^<|>$/g, '');
      if (/^(?:[a-z]+:|#|\/)/i.test(link)) continue;
      const message = link.slice(0, 512), messageTruncated = link.length > 512;
      const decoded = (() => { try { return decodeURIComponent(link.split('#')[0]); } catch { return null; } })();
      if (decoded === null) { addIssue({ path: relative, code: 'invalid-link', message, messageTruncated }); continue; }
      if (!decoded) continue;
      const full = path.resolve(pb.directory, path.dirname(relative), decoded);
      const projectRelative = path.relative(pb.root, full).replaceAll('\\', '/');
      try {
        const bounded = await safePath(pb.root, projectRelative);
        if (!await statOrNull(bounded)) addIssue({ path: relative, code: 'missing-link', message, messageTruncated });
      } catch { addIssue({ path: relative, code: 'unsafe-link', message, messageTruncated }); }
    }
  }
  const markerFile = path.join(pb.directory, MARKER);
  let markerHash = null;
  if (pb.exists && await statOrNull(markerFile)) {
    let managedName;
    try {
      const markerBytes = await readBytes(markerFile, Math.min(MAX_FILE_BYTES, MAX_SCAN_BYTES - data.scan.inspectedBytes));
      data.scan.inspectedBytes += markerBytes.length;
      markerHash = sha256(markerBytes);
      const marker = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(markerBytes).replace(/^\uFEFF/, ''));
      const entries = managedFiles(marker, pb.name);
      for (const [name, expected] of Object.entries(entries)) {
        if (issuesLimited) break;
        const hash = typeof expected === 'string' ? expected : expected?.sourceHash;
        if (!hash) continue;
        managedName = name;
        const file = await safePath(pb.directory, name);
        if (!await statOrNull(file)) addIssue({ path: name, code: 'managed-missing', message: 'Managed file is missing.' });
        else {
          let actual = data.hashes[name];
          if (!actual) {
            const bytes = await readBytes(file, Math.min(MAX_FILE_BYTES, MAX_SCAN_BYTES - data.scan.inspectedBytes));
            data.scan.inspectedBytes += bytes.length; actual = sha256(bytes);
          }
          if (actual !== hash) addIssue({ path: name, code: 'managed-modified', message: 'Preserved user modification; do not overwrite.' });
        }
      }
    } catch (e) { data.scan.complete = false; addIssue(warning(MARKER, 'invalid-marker', recordErrorMessage(e, managedName))); }
  }
  if (issuesLimited) { data.scan.complete = false; data.warnings.push(warning('', 'issue-limit', 'Validation issue limit reached; inspect source files directly.')); }
  const counts = {};
  for (const issue of issues) counts[issue.code] = (counts[issue.code] ?? 0) + 1;
  const metadata = report('aapb.validate', { ok: issues.length === 0 && data.scan.complete, view, ...contextMetadata(pb), issueCount: issues.length, issueCounts: counts,
    ...(current ? reviewState(current.text) : {}),
    warnings: warningSummary(data.warnings), scan: data.scan, complete: data.scan.complete, configurationOnly: true, runtimeVerified: false });
  if (view === 'summary') { if (cursor !== undefined) throw new Error('A summary does not accept a cursor.'); return metadata; }
  return pageItems({ items: view === 'issues' ? issues : data.warnings, key: 'issues', metadata,
    scope: scopeHash({ snapshot: data.snapshot, markerHash, kind: metadata.kind, view, issues }), cursor, pageSize, maxChars });
}

export async function bootstrapRecords(options) {
  const { bootstrapProject } = await import('./bootstrap.mjs');
  return bootstrapProject(options);
}
