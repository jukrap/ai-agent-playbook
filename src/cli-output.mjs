// Keep terminal controls and line breaks in record data out of generated rows.
export function plain(value) {
  return String(value).replace(/[\x00-\x1f\x7f-\x9f\u2028\u2029]/g, ' ');
}

function problem(item) {
  return [item.id, item.path, item.code, item.message ?? item.reason].filter(Boolean).join(' · ') + (item.messageTruncated ? '…' : '');
}

function member(repo) {
  const state = repo.available === false ? 'unavailable' : repo.localRecords ?? repo.recordPath;
  return [repo.id, repo.path, repo.role, state].filter(Boolean).join(' · ');
}

const reviewReminder = 'Review CURRENT.md against START_HERE.md before relying on the draft.';
const invalidMarker = 'Invalid review marker on the first line of CURRENT.md. Check the draft and correct the marker.';

function records(result, lines) {
  if (result.workspace) {
    lines.push('Source ' + result.recordSource + ' · ' + result.workspace.repositoryCount + ' registered' +
      (result.workspace.activeRepo ? ' · active ' + result.workspace.activeRepo : ''));
  }
  switch (result.kind) {
    case 'aapb.status':
      if (!result.exists) lines.push('No records found. Preview setup with aapb bootstrap --dry-run.');
      else {
        lines.push(result.playbook + ' · ' + result.layout + ' · ' + result.recordCount + ' searchable files');
        if (result.entrypoint === 'CURRENT.md') lines.push('Read CURRENT.md with aapb records read.');
        else if (result.entrypoint) lines.push('Found ' + result.entrypoint + '. Preview conversion with aapb migrate.');
        else lines.push('Entry point missing from inventory. Check with aapb records validate.');
        if (result.legacyDecisionPath) lines.push('Older decision records found. Search with --path ' + result.legacyDecisionPath + ' and omit --scope working.');
      }
      for (const item of result.items ?? []) lines.push(typeof item === 'string' ? item : problem(item));
      for (const repo of result.repositories ?? []) lines.push(member(repo));
      break;
    case 'aapb.search':
      lines.push(result.matchCount + (result.matchCount === 1 ? ' matching line' : ' matching lines') +
        (result.view === 'files' ? ' in ' + result.fileCount + (result.fileCount === 1 ? ' file' : ' files') : '') +
        ' · ' + result.scannedFiles + (result.scannedFiles === 1 ? ' file searched' : ' files searched') +
        (result.scope ? ' · scope ' + result.scope : ''));
      for (const row of result.results) {
        if (result.view === 'warnings') lines.push(problem(row));
        else lines.push(row.path + ':' + row.line + ':' + row.column + '  ' + row.text +
          (row.excerptTruncated ? ' [excerpt]' : '') +
          (row.matchCount > 1 ? '  [' + row.matchCount + ' matching lines]' : ''));
      }
      if (result.view === 'files' && result.matchCount > result.fileCount) {
        lines.push('First match per file. Use --view results without a cursor for individual lines.');
      }
      if (result.scope === 'working' && result.view !== 'warnings' && !result.matchCount) {
        lines.push('To include older records, retry without --scope working or a path filter.');
      }
      break;
    case 'aapb.validate':
      if (result.scope) lines.push('Scope ' + result.scope + ' · ' + result.roots.join(', '));
      lines.push('Record validation ' + (!result.scan.complete ? 'incomplete' : result.ok ? 'passed' : 'failed') +
        ' · ' + result.issueCount + (result.issueCount === 1 ? ' issue' : ' issues'));
      if (result.reviewPending) lines.push(reviewReminder);
      if (result.reviewMarkerInvalid) lines.push(invalidMarker);
      if (result.scan.largeManaged) {
        const { matched, modified, skipped } = result.scan.largeManaged;
        lines.push(`Large managed files (hash only): ${matched} matched, ${modified} modified, ${skipped} skipped.`);
      }
      if (result.issueCounts['managed-modified']) {
        const edited = result.issueCounts['managed-modified'];
        lines.push('Managed files with edits: ' + edited + ' · Other issues: ' + (result.issueCount - edited));
        if (result.formatOnlyCount) lines.push('Managed edits limited to line endings or a UTF-8 BOM: ' + result.formatOnlyCount);
        lines.push('Keep local edits. Compare paths and issue codes with the previous check.');
        if (result.view === 'other-issues') lines.push('Managed edits are hidden on this page and still count toward the result.');
        else if (edited < result.issueCount) lines.push('Use --view other-issues without a cursor to set managed edits aside.');
      }
      for (const issue of result.issues ?? []) lines.push(problem(issue));
      if (result.issueCount && result.view !== 'issues') lines.push('Show issues with --view issues.');
      break;
    case 'aapb.worklog.list':
      lines.push(result.page.totalItems + ' worklogs · headers only');
      for (const item of result.items) lines.push(item.path + '  ' + item.title);
      break;
  }
  if (!result.scan.complete || result.complete === false) lines.push('Incomplete scan. Results may be partial.');
  if (result.warnings.total) {
    lines.push('Warnings · ' + result.warnings.total);
    if (result.view !== 'warnings') {
      for (const warning of result.warnings.sample) lines.push(problem(warning));
      if (result.warnings.hasMore && result.view) lines.push('Inspect all warnings with --view warnings.');
    }
  }
  if (result.page?.nextCursor) lines.push('Repeat with the same filters and --cursor ' + result.page.nextCursor);
}

function workspace(result, lines, flags) {
  if (result.proposedRepositories) {
    const add = result.kind === 'aapb.workspace.add';
    const repo = (add ? result.proposedRepositories : result.repositories).find((item) => item.id === flags.id);
    lines.push((result.applied ? 'Applied' : 'Preview') + ' · ' + (add ? 'register ' : 'unregister ') + member(repo));
    if (!result.applied) lines.push('No files changed. Use --apply to save.');
  } else if (['aapb.workspace.add', 'aapb.workspace.remove'].includes(result.kind)) {
    lines.push('No registration change for ' + flags.id + '.');
  } else {
    lines.push(result.repositories.length + ' registered repositories' + (result.ok ? '' : ' · check failed'));
    for (const repo of result.repositories) lines.push(member(repo));
  }
  for (const warning of result.warnings) lines.push('Warning · ' + problem(warning));
}

function migration(result, lines, flags) {
  const label = result.mode ?? 'bootstrap';
  if (!result.ok) lines.push(result.writes ? 'Partial recovery. Review conflicts.' : 'Conflict. No files changed.');
  else if (result.applied) lines.push('Applied · ' + label);
  else if (result.reviewMarkerInvalid) lines.push('No file changes · ' + invalidMarker);
  else if (result.reviewPending && !result.operations.length) lines.push('No file changes · draft awaiting review');
  else if (flags.apply || result.operations?.length === 0) lines.push('No changes needed · ' + label);
  else lines.push('Preview · ' + label + '. No files changed. Use --apply to proceed.');
  if (result.backupPlanned) lines.push('Applying this plan also creates a recovery file in archive/.');
  if (result.reviewPending) lines.push(result.backupPlanned ? 'After applying, review the new CURRENT.md against START_HERE.md.' : reviewReminder);
  if (!result.ok && !result.writes && result.operations?.length) lines.push('Skipped operations');
  for (const file of result.operations ?? []) lines.push(file);
  for (const issue of result.conflicts) lines.push(problem(issue));
  if (result.transaction) lines.push('Setup journal · ' + result.transaction);
  if (result.kind === 'playbook.migrate' && result.backup) {
    lines.push('Preview recovery with aapb migrate rollback --backup ' + result.backup);
  }
}

export function formatOutcome(result, flags) {
  if (result.kind === 'aapb.read') return result.content +
    (result.truncated ? '\n[More text: repeat this path with --cursor ' + result.nextCursor + ' --json]\n' : '');
  const lines = [];
  if (result.kind.startsWith('aapb.workspace.')) workspace(result, lines, flags);
  else if (result.kind.startsWith('playbook.')) migration(result, lines, flags);
  else if (result.kind.endsWith('.create')) {
    lines.push((result.dryRun ? 'Preview · no files changed' : 'Created') + ' · ' + result.playbook + '/' + result.path);
    if (result.dryRun) lines.push('', ...result.content.split(/\r?\n/));
  } else records(result, lines);
  if (result.backup) lines.push('Backup · ' + result.backup);
  return lines.map(plain).join('\n') + '\n';
}
