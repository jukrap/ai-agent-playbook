#!/usr/bin/env node
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { validateArchive, retiredAsset } from './validate-archive.mjs';

const exec = promisify(execFile);
const command = process.argv[2] ?? 'all';
const options = parseOptions(process.argv.slice(3));
const root = path.resolve(options.root ?? fileURLToPath(new URL('..', import.meta.url)));
const validators = {
  naming: validateNaming,
  skills: validateSkills,
  translations: validateTranslations,
  versions: validateVersions,
  'mcp-docs': validateMcpDocs,
  'public-docs': validatePublicDocs,
  archive: () => validateArchive(root, async (directory, files) => {
    await validateVersions(directory, files);
    await validatePublicDocs(directory, files);
  })
};

try {
  if (command === 'all') {
    for (const validate of Object.values(validators)) await validate();
  } else if (Object.hasOwn(validators, command)) {
    await validators[command]();
  } else throw new Error('Unknown validator: ' + command);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

async function gitLsFiles() {
  const { stdout } = await exec('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: root, windowsHide: true });
  return stdout.split('\0').filter(Boolean);
}

async function validateNaming() {
  const files = (await gitLsFiles())
    .filter((file) => !/^(docs\/plans|translations\/ko\/docs\/plans)\//.test(file))
    .filter((file) => !/^(_reference|_work|node_modules)\//.test(file))
    .filter((file) => !['scripts/validate.mjs', 'scripts/validate-naming.ps1'].includes(file));

  const allowedLegacyFiles = new Set([
    'src/records.mjs',
    'src/migration.mjs',
    'scripts/validate-translations.ps1',
    'test/cli.test.mjs',
    'test/records.test.mjs'
  ]);
  const findings = [];

  for (const file of files) {
    const fullPath = path.join(root, ...file.split('/'));
    if (!existsSync(fullPath) || !(await stat(fullPath)).isFile()) continue;
    const lines = (await readFile(fullPath, 'utf8')).split(/\r?\n/);
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      const location = `${file}:${index + 1}`;
      const legacyAllowed = allowedLegacyFiles.has(file) ||
        /\blegacy\b|\bmigrate path\b|\bmigration\b|\bcompatibility\b|\bconflict\b/i.test(line) ||
        /기존|레거시|전환|마이그레이션|충돌|conflict/.test(line);

      if (/ai-playbook:\/\//.test(line)) {
        findings.push(`${location} uses legacy MCP URI scheme ai-playbook://.`);
      }
      if (/bin[\\/]+ai-playbook\.mjs/.test(line)) {
        findings.push(`${location} references removed bin/ai-playbook.mjs.`);
      }
      if (/\bai_playbook_engine\b/.test(line)) {
        findings.push(`${location} references old Python module ai_playbook_engine.`);
      }
      if (/\bAI_PLAYBOOK_[A-Z0-9_]*\b/.test(line)) {
        findings.push(`${location} references old AI_PLAYBOOK_* environment variable.`);
      }
      if ((/\.ai-playbook\//.test(line) || /(^|[^A-Za-z0-9_.-])ai-playbook\//.test(line)) && !legacyAllowed) {
        findings.push(`${location} references legacy playbook path outside a migration context.`);
      }
      if (/(^|[^A-Za-z0-9_.-])ai-playbook(?=[\s`"'.,:)\]]|$)/.test(line) && !legacyAllowed) {
        findings.push(`${location} references removed ai-playbook command/name outside a migration context.`);
      }
    }
  }

  failIfFindings(findings, `Naming validation failed with ${findings.length} finding(s).`);
  console.log('Naming validation passed.');
}

// A 2.x checkout must not silently resume distributing installation payloads.
// Traverse the source tree directly so a stale, untracked payload also fails.
async function validateSkills() {
  const files = await projectFiles(root);
  const stale = files.filter(retiredAsset);
  failIfFindings(stale, 'Found retired assets in the records-only checkout.');
  console.log('Verified the checkout contains no retired skill or engine payloads.');
}

async function validateTranslations() {
  const locale = options.locale ?? 'ko';
  if (!/^[a-z]{2}$/.test(locale)) throw new Error('Expected a two-letter locale.');
  const prefix = 'translations/' + locale + '/';
  const files = (await projectFiles(root)).filter((file) => file.endsWith('.md'));
  const sources = files.filter((file) => !file.startsWith('translations/'));
  const translations = new Set(files.filter((file) => file.startsWith(prefix)));
  if (!sources.length || !translations.size) throw new Error('Missing source documents or translations.');
  const errors = [];
  for (const source of sources) {
    let content = await readRepoFile(root, source);
    if (source === 'README.md') content = content.replace('Korean (한국어)', 'Korean');
    if (/[\uAC00-\uD7AF\u1100-\u11FF\u3130-\u318F]/.test(content)) errors.push('English source contains Hangul: ' + source);
    const translated = prefix + source.slice(0, -3) + '.' + locale + '.md';
    if (!translations.delete(translated)) errors.push('Missing translation: ' + translated);
    else if (!(await readRepoFile(root, translated)).trim()) errors.push('Empty translation: ' + translated);
  }
  for (const orphan of translations) errors.push('Translation without a source: ' + orphan);
  failIfFindings(errors, 'Translation validation failed.');
  console.log('Validated both directions for ' + sources.length + ' translated documents.');
}

async function validateMcpDocs() {
  const source = await readRepoFile(root, 'src/mcp-tools.mjs');
  const names = [...source.matchAll(/\[\s*['"](aapb_[a-z_]+)['"]/g)].map((match) => match[1]).sort();
  const expected = ['aapb_read', 'aapb_search', 'aapb_status', 'aapb_validate'];
  const errors = [];
  if (JSON.stringify(names) !== JSON.stringify(expected)) errors.push('MCP must expose exactly the four project record tools.');
  for (const file of ['docs/commands.md', 'docs/mcp-permission-model.md', 'translations/ko/docs/commands.ko.md', 'translations/ko/docs/mcp-permission-model.ko.md']) {
    const content = await readRepoFile(root, file);
    for (const name of expected) if (!content.includes(name)) errors.push(file + ': missing documented tool ' + name);
    if (!content.includes('working')) errors.push(file + ': missing working search scope.');
  }
  failIfFindings(errors, 'MCP documentation does not match the record tool surface.');
  console.log('Validated the four documented record tools.');
}

async function projectFiles(directory) {
  const ignored = new Set(['.git', '.ai-agent-playbook', '.ai-playbook', 'ai-playbook', '.venv', '.next', '.turbo',
    '_reference', '_work', 'build', 'coverage', 'dist', 'node_modules', '__pycache__']);
  const files = [];
  async function visit(dir, prefix) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (ignored.has(entry.name)) continue;
      if (entry.isDirectory()) await visit(path.join(dir, entry.name), prefix + entry.name + '/');
      else if (entry.isSymbolicLink()) throw new Error('Unexpected linked path in source: ' + prefix + entry.name);
      else if (entry.isFile()) files.push(prefix + entry.name);
    }
  }
  await visit(directory, '');
  return files;
}

function checkLinks(rel, content, available, errors) {
  const links = new Set();
  // Keep example paths inside code samples out of the link graph.
  const prose = content.replace(/^ *(\x60{3,}|~{3,}).*?^ *\1 *\r?$/gms, '').replace(/\x60[^\x60\n]*\x60/g, '');
  const pattern = /\]\(\s*(?:<([^>]+)>|([^\s)]+))|(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  for (const match of prose.matchAll(pattern)) {
    const raw = (match[1] ?? match[2] ?? match[3]).split(/[?#]/)[0];
    if (!raw || /^(?:[a-z][\w+.-]*:|\/\/)/i.test(raw)) continue;
    let target;
    try { target = decodeURIComponent(raw); }
    catch { errors.push(rel + ': invalid link encoding ' + raw); continue; }
    const resolved = path.posix.join(path.posix.dirname(rel), target).replace(/\/$/, '');
    if (target.startsWith('/') || !available.has(resolved)) errors.push(rel + ': missing local link target ' + raw);
    else links.add(resolved);
  }
  return links;
}

function linkTargets(all) {
  const available = new Set(all);
  for (const file of all) {
    let parent = path.posix.dirname(file);
    while (parent !== '.') {
      available.add(parent);
      parent = path.posix.dirname(parent);
    }
  }
  return available;
}

async function validateVersions(directory = root, inventory = undefined) {
  const { version } = JSON.parse(await readRepoFile(directory, 'package.json'));
  // Include checkout entries even when the pack list accidentally drops both languages.
  const checkout = await projectFiles(root);
  const files = new Set(inventory ?? checkout);
  const available = linkTargets(files);
  const errors = [];
  const pages = new Set([version]);
  for (const file of checkout) {
    const match = /^(?:docs\/versions\/(.+)\.md|translations\/ko\/docs\/versions\/(.+)\.ko\.md)$/.exec(file);
    if (match) pages.add(match[1] ?? match[2]);
  }
  pages.delete('README');
  for (const [prefix, suffix] of [['docs/versions/', '.md'], ['translations/ko/docs/versions/', '.ko.md']]) {
    const index = prefix + 'README' + suffix;
    if (!files.has(index)) {
      errors.push('Missing version index: ' + index);
      continue;
    }
    const links = checkLinks(index, await readRepoFile(directory, index), available, errors);
    for (const page of pages) {
      const file = prefix + page + suffix;
      if (!files.has(file)) {
        errors.push('Missing version page: ' + file);
        continue;
      }
      if (!links.has(file)) errors.push(index + ': missing link to ' + file);
      const content = await readRepoFile(directory, file);
      if (!content.trim()) errors.push('Empty version page: ' + file);
      checkLinks(file, content, available, errors);
    }
  }
  failIfFindings(errors, 'Version history validation failed.');
  console.log('Validated both version indexes and ' + pages.size + ' page pair(s) for ' + version + '.');
}

async function validatePublicDocs(directory = root, inventory = undefined) {
  const root = directory;
  const errors = [];
  const all = inventory ?? await projectFiles(root);
  const available = linkTargets(all);
  const files = all.filter((file) => file.endsWith('.md'));
  const patternChecks = [
    ['local Windows absolute path', /(?<![A-Za-z0-9_])[A-Za-z]:[\\/][^\s)`">]+/g],
    ['local Unix absolute path', /(?<![A-Za-z0-9_])\/(?:Users|home)\/[^\s)`">]+/g],
    ['local file URI', /file:\/\/[^\s)`">]+/g],
    ['internal or local URL', /https?:\/\/(?:localhost|127\.0\.0\.1|10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2}|[A-Za-z0-9.-]*(?:internal|intranet|corp|local)[A-Za-z0-9.-]*(?::\d+)?)(?:\/[^\s)`">]*)?/g],
    ['local reference directory mention', /(?<![A-Za-z0-9_-])_reference[\\/]/g]
  ];
  const secretAssignmentPattern = /\b(?:api[_-]?key|access[_-]?token|auth[_-]?token|refresh[_-]?token|secret|password|passwd|private[_-]?key)\b\s*[:=]\s*["']?([A-Za-z0-9_./+=:-]{12,})/gim;
  const placeholderPattern = /example|placeholder|redacted|replace-me|your-|xxx|\*\*\*/i;
  const fencedBlockPattern = /```[\s\S]*?```/g;
  const maxFencedBlockChars = 6000;

  for (const rel of files) {
    const content = await readRepoFile(root, rel);
    for (const [kind, pattern] of patternChecks) {
      pattern.lastIndex = 0;
      for (const match of content.matchAll(pattern)) {
        errors.push(`${rel}:${lineNumber(content, match.index ?? 0)}: ${kind}`);
      }
    }
    secretAssignmentPattern.lastIndex = 0;
    for (const match of content.matchAll(secretAssignmentPattern)) {
      if (placeholderPattern.test(match[1])) continue;
      errors.push(`${rel}:${lineNumber(content, match.index ?? 0)}: secret-like assignment`);
    }
    checkLinks(rel, content, available, errors);
    fencedBlockPattern.lastIndex = 0;
    for (const match of content.matchAll(fencedBlockPattern)) {
      if (match[0].length > maxFencedBlockChars) {
        errors.push(`${rel}:${lineNumber(content, match.index ?? 0)}: oversized fenced excerpt (${match[0].length} chars)`);
      }
    }
  }

  failIfFindings(errors, `Public docs validation failed with ${errors.length} finding(s).`);
  console.log(`Validated public documentation hygiene for ${files.length} markdown files.`);
}

async function readRepoFile(root, rel) {
  return readFile(path.join(root, rel), 'utf8');
}

function lineNumber(content, index) {
  if (index <= 0) return 1;
  return content.slice(0, index).split('\n').length;
}

function failIfFindings(findings, message) {
  if (findings.length === 0) return;
  for (const finding of findings) console.error(finding);
  throw new Error(message);
}

function parseOptions(args) {
  const parsed = {};
  for (let i = 0; i < args.length; i++) {
    const match = /^--(root|locale)(?:=(.+))?$/.exec(args[i]);
    if (!match) throw new Error('Unexpected validation argument: ' + args[i]);
    const value = match[2] ?? args[++i];
    if (!value || value.startsWith('--')) throw new Error('Missing value for --' + match[1]);
    parsed[match[1]] = value;
  }
  return parsed;
}
