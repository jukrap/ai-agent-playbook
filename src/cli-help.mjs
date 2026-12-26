import { PACKAGE_VERSION } from './version.mjs';

const groups = {
  records: 'Inspect, read, search and validate records.',
  worklog: 'Draft or list worklogs.',
  knowledge: 'Draft a reusable decision or lesson.',
  workspace: 'Manage registered repositories.'
};

const create = '  --repo <id>  --topic <topic>  --lang en|ko  --dry-run';
const views = '  --page-size <1-100>';
const apply = '  --dry-run | --apply';
const details = {
  bootstrap: [
    'Set up project records. Preview with --dry-run before writing.',
    'bootstrap --dry-run',
    '  --interactive | --yes   --lang en|ko',
    '  --kind single|workspace   --repo-path <relative-directory> (repeatable)',
    '  --agents preserve|link',
    '  --records minimal|standard  Compatibility option. standard adds two folder guides.',
    '  --exclude local|shared|global|none   --local-only   --preserve-agents',
    '  --dry-run'
  ],
  'records status': ['Show the record location, entrypoint and inventory.', 'records status',
    '  Look for legacyDecisionPath in JSON to locate older decision notes.',
    '  --view summary|records|warnings|repositories', views],
  'records read': ['Print CURRENT.md or a file relative to the record directory.', 'records read --path CURRENT.md',
    '  --path <file>  --start-line <N>  --end-line <N>',
    '  When continuing with --cursor, omit both line options.'],
  'records search': ['Find literal text. Supply --query and quote text with spaces.', 'records search --query "next step" --scope working',
    '  --query <text>  --scope working  --view files|results|warnings',
    '  files shows one match per file (terminal default). results shows each line (JSON default).',
    '  Use --path knowledge for decisions or --path references for source material.',
    '  --path <prefix>  --repo <id>  --month YYYY-MM  --max-results <1-100>',
    '  --kind worklog|knowledge|current|other',
    '  --scope working limits results to CURRENT.md, knowledge and active worklogs.',
    '  Omit it to include older records. Keep the same view and filters when paging.'],
  'records validate': ['Check JSON, links and managed files. No runtime checks.', 'records validate',
    '  --scope working   Check CURRENT.md, knowledge and the active worklog directory only.',
    '  --hash-large   Compare managed files up to 1 MB each (4 MB total) by hash only. Text checks stay incomplete.',
    '  --view other-issues   Hide managed edits from the page. Totals and exit status still include them.',
    '  A draft marked reviewPending still needs review even if validation passes.',
    '  If reviewMarkerInvalid is set, check the first line of CURRENT.md.',
    '  --view issues|other-issues|summary|warnings', views],
  'worklog new': ['Create an editable worklog. Supply --title. Omit --dry-run to write.',
    'worklog new --title "Fix imports" --dry-run', '  --title <text>  --date YYYY-MM-DD', create],
  'worklog list': ['List worklogs using record headers.', 'worklog list --page-size 5',
    '  --repo <id>  --topic <topic>  --month YYYY-MM', views],
  'knowledge new': ['Create an editable knowledge record. Supply --title. Omit --dry-run to write.',
    'knowledge new --title "Retry policy" --dry-run', '  --title <text>', create],
  'workspace list': ['List registered repositories and their local records.', 'workspace list'],
  'workspace check': ['Check access to registered members and their records.', 'workspace check'],
  'workspace add': ['Preview registration. Use --apply to save.',
    'workspace add --id web --path apps/web', '  --id <id>  --path <relative-directory>  --role <text>', apply],
  'workspace remove': ['Preview removal from the registry. Use --apply to save. Files stay in place.',
    'workspace remove --id web', '  --id <id>', apply],
  migrate: ['Preview record migration. Use --apply to write and keep the backup path.',
    'migrate', apply,
    '  Check backupPlanned and reviewPending in the JSON preview before applying.',
    '  See aapb migrate rollback --help or aapb migrate bootstrap-rollback --help.',
    '  For folders named layout, rollback or bootstrap-rollback use --project.'],
  'migrate rollback': ['Preview recovery from the migration backup. Use --apply to restore.',
    'migrate rollback --backup <returned-backup>', '  --backup <playbook-relative-backup>', apply],
  'migrate bootstrap-rollback': ['Preview recovery from the setup journal. Use --apply to restore.',
    'migrate bootstrap-rollback --backup <returned-backup>', '  --backup <setup-journal>', apply],
  mcp: ['Start four read-only record tools over stdio. Search groups matches by file. Use view "results" for matching lines.', 'mcp',
    '  Install @modelcontextprotocol/sdk@^1.29.0 and zod@^3.25.76 alongside AAPB.']
};

export function helpTopic(args) {
  const [name, sub] = args;
  const action = name + ' ' + sub;
  if (Object.hasOwn(details, action)) return action;
  return Object.hasOwn(groups, name) || Object.hasOwn(details, name) ? name : '';
}

export function unknownCommand([name, sub]) {
  if (Object.hasOwn(groups, name)) {
    const choices = Object.keys(details).filter((key) => key.startsWith(name + ' ')).map((key) => key.split(' ')[1]);
    const problem = sub ? 'Unknown ' + name + ' command: ' + sub + '.' : 'Missing ' + name + ' command.';
    return new Error(problem + ' Choose ' + choices.join(', ') + '.');
  }
  const matches = Object.keys(details).filter((key) => key.endsWith(' ' + name));
  return new Error('Unknown command: ' + name + (matches.length ? '. Try aapb ' + matches.join(' or aapb ') + '.' : ''));
}

export function help(args, options) {
  if (!args.length) return `AI Agent Playbook ${PACKAGE_VERSION} · Markdown project records

Start in your project directory
  aapb bootstrap --dry-run    Preview setup
  aapb records status         Check existing records
  aapb records read           Read CURRENT.md

Commands
  bootstrap                   Set up project records
  records                     Status, read, search (--scope working), validate
  worklog / knowledge         Write worklogs or reusable decisions
  workspace                   Manage registered repositories
  migrate [project]           Preview migration or recovery
  mcp                         Start the optional read-only server

Try aapb records search --help. Use --json for scripts.
ai-agent-playbook and aapb run the same CLI. Check the version with --version.
`;
  const topic = helpTopic(args);
  if (!topic) throw unknownCommand(args);
  if (Object.hasOwn(groups, topic)) {
    const commands = Object.keys(details).filter((key) => key.startsWith(topic + ' '));
    if (args.length > 1) throw unknownCommand(args);
    return [groups[topic], '', ...commands.map((key) => '  aapb ' + key.padEnd(20) + details[key][0]),
      '', 'Try aapb ' + commands[0] + ' --help for examples.', ''].join('\n');
  }
  const [description, example, ...specific] = details[topic];
  const allowed = options.get(topic);
  const lines = ['aapb ' + topic + ' [project] [options]', description, '', 'Example', '  aapb ' + example, '', 'Options', ...specific];
  if (allowed.includes('record-source')) lines.push('  --record-source workspace|repo:<id>');
  if (allowed.includes('cursor')) lines.push('  --cursor <token>  --max-chars <1-100000>');
  if (topic !== 'mcp') lines.push('  --json  Return structured results for scripts.');
  if (topic === 'bootstrap') lines.push('',
    'In a terminal, bootstrap or bootstrap --lang ko opens the setup guide.',
    'New projects start with CURRENT.md and GUIDE.md. Create folders as needed.',
    'Quick setup and --yes preserve AGENTS.md. Git exclusion is local in Git and none outside Git.',
    'Use --interactive to require the guide. --yes and --json skip questions.');
  lines.push('', 'Use the current directory, a project path or --project <directory>.', '');
  return lines.join('\n');
}
