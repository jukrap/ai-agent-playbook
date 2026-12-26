import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { safePath, projectRoot } from './fs-safety.mjs';
import { playbookStatus, playbookSearch, playbookRead, playbookValidate, recordErrorMessage } from './records.mjs';
import { PACKAGE_VERSION } from './version.mjs';
import { help, helpTopic, unknownCommand } from './cli-help.mjs';
import { formatOutcome, plain } from './cli-output.mjs';
import { runWorkspace, locateLocalPlaybook } from './workspace.mjs';
import { createWorklog, listWorklogs, createKnowledge } from './record-authoring.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SWITCHES = new Set(['hash-large', 'json', 'help', 'version', 'dry-run', 'apply', 'local-only', 'preserve-agents', 'interactive', 'yes']);
const PAGE = ['record-source', 'cursor', 'max-chars'];
const CREATE = ['record-source', 'title', 'lang', 'repo', 'topic', 'dry-run'];
const MIGRATION = ['record-source', 'apply', 'dry-run'];
const OPTIONS = new Map([
  ['bootstrap', ['interactive', 'yes', 'local-only', 'preserve-agents', 'dry-run', 'kind', 'exclude', 'lang', 'records', 'agents', 'repo-path']],
  ['workspace list', []],
  ['workspace check', []],
  ['workspace add', ['id', 'path', 'role', 'apply', 'dry-run']],
  ['workspace remove', ['id', 'apply', 'dry-run']],
  ['records status', [...PAGE, 'view', 'page-size']],
  ['records validate', [...PAGE, 'hash-large', 'scope', 'view', 'page-size']],
  ['records read', [...PAGE, 'path', 'start-line', 'end-line']],
  ['records search', [...PAGE, 'query', 'scope', 'path', 'repo', 'month', 'kind', 'view', 'max-results']],
  ['worklog new', [...CREATE, 'date']],
  ['worklog list', [...PAGE, 'repo', 'topic', 'month', 'page-size']],
  ['knowledge new', CREATE],
  ['migrate', MIGRATION],
  ['migrate rollback', [...MIGRATION, 'backup']],
  ['migrate bootstrap-rollback', [...MIGRATION, 'backup']],
  ['mcp', []]
]);
const KNOWN = new Set(['project', ...SWITCHES, ...[...OPTIONS.values()].flat()]);
const RETIRED = new Set(['skills', 'catalog', 'forge', 'ast', 'writing', 'runtime', 'qa', 'operator', 'managed', 'contracts', 'doctor', 'layout', 'context', 'adapter', 'guides']);

function parse(argv, args) {
  const flags = Object.create(null), repoPaths = [];
  for (let i = 0; i < argv.length; i++) {
    const item = argv[i] === '-h' ? '--help' : argv[i];
    if (!item.startsWith('--')) {
      if (item.startsWith('-')) throw new Error('Unknown option: ' + item + '. Use --project for paths starting with a dash.');
      args.push(item);
      // Stop before parsing any flags belonging to a retired command.
      if (RETIRED.has(args[0]) || (args[0] === 'migrate' && args[1] === 'layout')) break;
      continue;
    }
    const key = item.slice(2);
    if (key === 'with-ast') throw new Error('--with-ast was removed in 2.0. Use ai-agent-playbook@1.3.0 for the old server.');
    if (!KNOWN.has(key)) throw new Error('Unknown option: ' + item);
    if (key in flags && key !== 'repo-path') throw new Error('Repeated option: ' + item);
    if (SWITCHES.has(key)) { flags[key] = true; continue; }
    if (!argv[i + 1]?.trim() || argv[i + 1].startsWith('--')) throw new Error('Missing value: ' + item);
    flags[key] = argv[++i];
    if (key === 'repo-path') repoPaths.push(flags[key]);
  }
  return { flags, repoPaths };
}

function commandTarget(args, flags, cwd) {
  const nested = !OPTIONS.has(args[0]) || (args[0] === 'migrate' && ['rollback', 'bootstrap-rollback'].includes(args[1]));
  const length = nested ? 2 : 1, action = args.slice(0, length).join(' ');
  const allowed = OPTIONS.get(action);
  if (!allowed) throw unknownCommand(args);
  if (args.length > length + 1) throw new Error('Expected at most one positional project path.');
  if (flags.project !== undefined && args.length > length) throw new Error('Choose either a positional project path or --project.');
  for (const key of Object.keys(flags)) {
    if (key !== 'project' && !(key === 'json' && action !== 'mcp') && !allowed.includes(key)) {
      throw new Error('Unsupported option for ' + action + ': --' + key);
    }
  }
  if (flags.apply && flags['dry-run']) throw new Error('Choose either --apply or --dry-run.');
  if (flags.interactive && flags.yes) throw new Error('Choose either --interactive or --yes.');
  if (allowed.includes('backup') && !flags.backup) throw new Error('Rollback requires --backup.');
  return path.resolve(cwd, flags.project ?? args[length] ?? '.');
}

function retired(command, stdout) {
  const migration = command === 'migrate layout';
  const message = migration
    ? 'Use ai-agent-playbook migrate [project] to preview conversion. Use --project for a folder named layout.'
    : 'This command was removed in 2.0. See ai-agent-playbook@1.3.0 for the previous tools.';
  stdout.write(JSON.stringify({ schemaVersion: 2, kind: 'command.retired', ok: false, writes: false,
    command, message, automaticFallback: false }) + '\n');
  return 2;
}

export async function runCli(argv, io = {}) {
  const cwd = io.cwd ?? process.cwd(), stdout = io.stdout ?? process.stdout, stderr = io.stderr ?? process.stderr;
  const args = [];
  try {
    const { flags, repoPaths } = parse(argv, args);
    const [command, sub] = args;
    if (RETIRED.has(command)) return retired(command, stdout);
    if (command === 'migrate' && sub === 'layout') return retired('migrate layout', stdout);
    if (flags.version) { stdout.write(PACKAGE_VERSION + '\n'); return 0; }
    if (command === 'help') args.shift();
    const group = args.length === 1 && !OPTIONS.has(command) && !Object.keys(flags).length;
    if (flags.help || !args.length || command === 'help' || group) { stdout.write(help(args, OPTIONS)); return 0; }
    const target = commandTarget(args, flags, cwd);
    const repoRoot = io.repoRoot ?? REPO_ROOT;
    /** @type {{ok?: boolean, kind?: string, selection?: {lang?: string}, [key: string]: unknown}} */
    let result;
    let bootstrapLanguage;
    if (command === 'mcp') {
      const { runMcpServer } = await import('./mcp-server.mjs');
      await runMcpServer({ target });
      return 0;
    } else if (command === 'bootstrap') {
      if (flags['preserve-agents'] && flags.agents && flags.agents !== 'preserve') throw new Error('--preserve-agents conflicts with --agents link.');
      const repositories = repoPaths.length ? await bootstrapMembers(target, repoPaths) : flags.kind === 'workspace' && (flags.yes || flags.json || !flags.interactive) ? [] : undefined;
      const { runBootstrapSetup } = await import('./bootstrap-wizard.mjs');
      result = await runBootstrapSetup({ target, repoRoot, dryRun: Boolean(flags['dry-run']), localOnly: Boolean(flags['local-only']),
        kind: flags.kind, exclude: flags.exclude, lang: flags.lang, records: flags.records, agents: flags['preserve-agents'] ? 'preserve' : flags.agents, repositories },
      { stdin: io.stdin ?? process.stdin, stdout, stderr, ask: io.ask, interactive: flags.interactive, yes: flags.yes, json: flags.json,
        onInteractive: ({ lang }) => { bootstrapLanguage = lang; } });
    } else if (command === 'migrate' && sub === 'bootstrap-rollback') {
      const { recoverBootstrap } = await import('./bootstrap.mjs');
      result = await recoverBootstrap({ target, recordSource: flags['record-source'], transaction: flags.backup, dryRun: !flags.apply });
    } else if (command === 'migrate') {
      const { migrateRecords, rollbackRecordMigration } = await import('./migration.mjs');
      const options = { target, recordSource: flags['record-source'], apply: Boolean(flags.apply) };
      result = sub === 'rollback' ? await rollbackRecordMigration({ ...options, backup: flags.backup }) : await migrateRecords(options);
    } else if (command === 'records' && sub === 'status') {
      result = await playbookStatus({ target, recordSource: flags['record-source'], view: flags.view, cursor: flags.cursor, pageSize: flags['page-size'], maxChars: flags['max-chars'] });
    } else if (command === 'records' && sub === 'read') {
      result = await playbookRead({ target, recordSource: flags['record-source'], path: flags.path, startLine: flags['start-line'], endLine: flags['end-line'], cursor: flags.cursor, maxChars: flags['max-chars'] });
    } else if (command === 'records' && sub === 'search') {
      // Keep the line-based JSON contract for scripts. The terminal previews one hit per file.
      const view = flags.view ?? (flags.json ? 'results' : 'files');
      result = await playbookSearch({ target, recordSource: flags['record-source'], scope: flags.scope, path: flags.path, repo: flags.repo, month: flags.month, kind: flags.kind, query: flags.query, view, cursor: flags.cursor, maxResults: flags['max-results'], maxChars: flags['max-chars'] });
    } else if (command === 'records' && sub === 'validate') {
      result = await playbookValidate({ target, hashLarge: flags['hash-large'], recordSource: flags['record-source'], scope: flags.scope, view: flags.view, cursor: flags.cursor, pageSize: flags['page-size'], maxChars: flags['max-chars'] });
    } else if (command === 'workspace') {
      result = await runWorkspace({ target, command: sub, id: flags.id, path: flags.path, role: flags.role, apply: Boolean(flags.apply), dryRun: Boolean(flags['dry-run']) });
    } else if (command === 'worklog' && ['new', 'list'].includes(sub)) {
      const options = { target, title: flags.title, lang: flags.lang, repo: flags.repo, topic: flags.topic, date: flags.date, month: flags.month, recordSource: flags['record-source'], dryRun: Boolean(flags['dry-run']), pageSize: flags['page-size'], maxChars: flags['max-chars'], cursor: flags.cursor };
      result = await (sub === 'new' ? createWorklog : listWorklogs)(options);
    } else if (command === 'knowledge' && sub === 'new') {
      result = await createKnowledge({ target, title: flags.title, lang: flags.lang, repo: flags.repo, topic: flags.topic, recordSource: flags['record-source'], dryRun: Boolean(flags['dry-run']) });
    } else throw new Error('Unknown command. Run ai-agent-playbook --help.');
    if (flags.json) stdout.write(JSON.stringify(result, null, 2) + '\n');
    else if (command === 'bootstrap') {
      const { formatBootstrapOutcome } = await import('./bootstrap-copy.mjs');
      stdout.write(formatBootstrapOutcome(result, bootstrapLanguage ?? result.selection?.lang));
    }
    else stdout.write(formatOutcome(result, flags));
    return result.ok === false ? 1 : 0;
  } catch (error) {
    const message = ['records', 'mcp', 'migrate'].includes(args[0]) ? recordErrorMessage(error) : error.message;
    if (argv.includes('--json')) stdout.write(JSON.stringify({ schemaVersion: 2, ok: false, kind: 'error', code: error.code, message }) + '\n');
    else {
      const topic = helpTopic(args);
      stderr.write(plain(message) + '\nTry aapb ' + (topic ? topic + ' ' : '') + '--help.\n');
    }
    return 1;
  }
}
async function bootstrapMembers(target, paths) {
  const used = new Set(), members = [];
  for (const relative of paths) {
    const root = await projectRoot(await safePath(target, relative));
    let id = path.basename(root).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 54) || 'repository';
    const base = id; let next = 2;
    while (used.has(id)) id = base + '-' + next++;
    used.add(id);
    const local = await locateLocalPlaybook(root);
    members.push({ id, path: relative.replaceAll('\\', '/'), role: 'repository', ...(local.exists ? { recordPath: local.name } : {}) });
  }
  return members;
}
