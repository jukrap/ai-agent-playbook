import path from 'node:path';

export const say = (lang, en, ko) => lang === 'ko' ? ko : en;
export function setupChoices(lang, git) {
  const t = (en, ko) => say(lang, en, ko);
  return {
    lang: [{ value: 'en', label: 'English' }, { value: 'ko', label: '한국어' }],
    kind: [
      { value: 'single', label: t('Customize one project', '한 프로젝트 직접 설정'), description: t('Choose Git rules, guides and AGENTS.md', 'Git, 작성 안내, AGENTS.md 선택') },
      { value: 'workspace', label: t('Shared workspace', '여러 저장소 함께 쓰기'), description: t('Share records in a parent folder', '상위 폴더에 공통 기록 만들기') }
    ],
    exclude: [
      { value: 'local', label: t('Local only (info/exclude)', '이 컴퓨터에서 제외 (info/exclude)'), description: t('Use Git info/exclude. Linked worktrees may share this rule.', 'Git info/exclude에 등록합니다. 연결된 worktree에도 적용될 수 있습니다.'), disabled: !git,
        disabledReason: !git ? t('This folder is outside a Git repository. Records outside child repositories need no child ignore rule.', '이 폴더는 Git 저장소 밖입니다. 기록이 하위 저장소 밖에 있으면 하위 저장소의 제외 규칙은 필요 없습니다.') : undefined },
      { value: 'shared', label: t('Share the ignore rule with the team', '팀과 제외 규칙 공유하기'), description: t('Add the rule to .gitignore; commit that file when you want to share it.', '.gitignore에 규칙을 추가합니다. 이 파일을 커밋하면 팀과 공유됩니다.') },
      { value: 'none', label: t('No managed rule', 'AAPB 제외 규칙 없이 사용'), description: t('Remove only unchanged AAPB rules. Records may appear in Git.', '기존 AAPB 규칙만 원본과 같을 때 지웁니다. 기록이 Git에 보일 수 있습니다.') },
      { value: 'global', label: t('Apply across repositories (advanced)', '여러 저장소에 공통 적용하기 (고급)'), description: t('Use the user Git ignore file. All repositories reading that file are affected.', '사용자 Git 제외 파일에 등록합니다. 이 파일을 읽는 모든 저장소에 영향을 줍니다.') }
    ],
    records: [
      { value: 'minimal', label: t('CURRENT.md only', 'CURRENT.md로 시작'), description: t('Create CURRENT.md and two setup files. Add evidence as needed.', 'CURRENT.md와 관리 파일 두 개로 시작합니다. 상세 근거는 필요할 때 추가합니다.') },
      { value: 'standard', label: t('Include two writing guides', '작업 일지와 지식 문서 작성 안내도 추가'), description: t('Add writing guides; create monthly logs and topic documents when needed.', '작성 안내를 추가합니다. 월별 작업 기록과 주제별 지식 문서는 필요할 때 만듭니다.') }
    ],
    agents: [
      { value: 'preserve', label: t('Leave AGENTS.md alone', 'AGENTS.md 유지'), description: t('Leave AGENTS.md as it is.', 'AGENTS.md를 그대로 둡니다.') },
      { value: 'link', label: t('Add instructions to AGENTS.md', 'AGENTS.md에 기록 안내 추가'), description: t('Add brief guidance to AGENTS.md if missing. This file may be shared with your team.', 'AGENTS.md에 안내가 없으면 추가합니다. 이 파일은 팀과 공유될 수 있습니다.') }
    ]
  };
}

export function folderGuide({ lang, target, name = '.ai-agent-playbook' }) {
  const t = (en, ko) => say(lang, en, ko);
  return [
    target,
    '  ' + name + '/  ' + t('(shared records)', '(공통 기록)'),
    '  web/  api/          ' + t('(example repositories)', '(저장소 예시)'),
    t('Place repositories under this folder, then scan. You can register them later with workspace add.',
      '이 폴더 아래에 저장소를 준비한 뒤 찾으세요. 나중에 workspace add로 등록해도 됩니다.')
  ];
}

function fileList(result, lang) {
  const t = (en, ko) => say(lang, en, ko);
  return result.operations.map((name) => {
    const location = result.exclusion?.locations.find((entry) => name === 'git-' + entry.mode + '-exclude');
    if (location) return location.file;
    if (name === 'AGENTS.md') return path.join(path.dirname(result.recordDirectory), name);
    if (name === '.ai-agent-playbook-install.json') return name + t(' (ownership)', ' (관리 정보)');
    return name;
  }).map((name) => '  • ' + name).join('\n');
}

export function formatReview(review, directory, keepJournal) {
  const { lang, kind, records, agents, exclude, exclusion } = review;
  const t = (en, ko) => say(lang, en, ko);
  const choices = setupChoices(lang, exclusion.git);
  const rule = choices.exclude.find((entry) => entry.value === exclude);
  const lines = [
    t('Records   ', '기록 위치   ') + directory,
    t('Documents ', '문서 구성   ') + (lang === 'ko' ? '한국어' : 'English') + ' · ' +
      (records === 'standard' ? t('CURRENT.md + writing guides', 'CURRENT.md와 작성 안내 2개') : 'CURRENT.md'),
    t('Git       ', 'Git         ') + (!exclusion.git && exclude === 'none' ? t('Outside Git', '저장소 밖 · 변경 없음') : rule.label),
    'AGENTS.md   ' + (agents === 'link' ? t('Add missing guidance', '필요한 경우 안내 추가') : t('Keep unchanged', '변경 없음'))
  ];
  if (kind === 'workspace') lines.push(t('Repositories  ', '저장소      ') + (review.repositories.map((repo) => repo.path).join(', ') || t('none', '없음')));
  lines.push(t('Changes', '변경 대상') + (review.operations.length ? '\n' + fileList({ ...review, recordDirectory: directory }, lang) : t('  none', '  없음')));
  if (keepJournal) lines.push(t('  • archive/bootstrap-*.json (private recovery backup)', '  • archive/bootstrap-*.json (비공개로 보관할 복구 파일)'));
  if (review.preserved.length) lines.push(t('Keep      ', '보존 대상   ') + review.preserved.join(', '));
  if (review.dryRun) lines.push(t('Preview only. No files will change.', '미리보기만 합니다. 파일을 변경하지 않습니다.'));
  lines.push(...review.warnings.map((message) => setupWarning(message, lang)));
  return lines.join('\n');
}

export function setupWarning(message, lang) {
  if (lang !== 'ko') return message;
  if (message.startsWith('No Git exclusion was selected')) return '기록과 복구 파일이 Git에 포함될 수 있습니다. git status를 확인하고 비공개로 쓰려면 aapb bootstrap --exclude local --dry-run으로 미리 보세요.';
  if (message.startsWith('Structured layout preserved')) return '기존 structured 구성을 유지합니다. 이전하려면 aapb migrate --json으로 먼저 확인하세요.';
  if (message.startsWith('AGENTS.md records guidance')) {
    const target = message.match(/link to (\S+) manually\.$/)?.[1] ?? 'CURRENT.md';
    return `AGENTS.md의 기록 안내가 불완전하거나 중복됐거나 다른 경로를 가리켜 그대로 뒀습니다. 마커와 ${target} 링크를 직접 확인하세요.`;
  }
  if (message.startsWith('Global impact:')) return '전역 제외 파일을 읽는 다른 저장소에도 영향을 줍니다. 기존 Git 설정을 유지하고 변경 전 파일을 백업합니다.';
  if (message.startsWith('Git local exclusions')) return '같은 저장소의 다른 작업 트리에도 이 규칙이 적용될 수 있습니다.';
  if (message.startsWith('Local Git exclusion was not applied')) return '이 폴더는 Git 저장소 밖이므로 로컬 제외를 적용하지 않았습니다. 기록은 사용할 수 있습니다.';
  if (message.startsWith('Only unchanged AAPB-owned')) return '기존 규칙 중 이 설치가 관리하며 수정되지 않은 항목만 제거합니다. 사용자 규칙은 계속 적용될 수 있습니다.';
  if (message.startsWith('This target has no Git')) return '이 폴더는 Git 저장소 밖입니다. 제외 규칙은 해당 파일을 읽는 저장소에서만 적용됩니다.';
  if (message.startsWith('Registered member uses')) return '이 저장소는 상위 폴더의 공통 기록을 사용합니다. 설치 설정은 그 상위 폴더에서 변경하세요.';
  if (message.startsWith('Existing workspace membership')) return '기존 저장소 목록을 보존했습니다. 등록 변경은 workspace add/remove로 진행하세요.';
  if (message.startsWith('Selected metadata was not persisted')) return '기존 설치 정보가 수정됐거나 AAPB 소유임을 확인할 수 없어 보존했습니다. 선택한 언어·기록 구성은 설치 정보에 반영되지 않았습니다.';
  if (message.startsWith('Edited or ambiguous')) return '수정됐거나 소유자를 확인할 수 없는 기존 제외 규칙을 보존합니다: ' + (message.match(/in (.+)\.$/)?.[1] ?? '');
  const tracked = message.match(/^(\d+) tracked playbook/);
  if (tracked) return `이미 Git이 추적하는 기록 파일 ${tracked[1]}개는 계속 추적됩니다. 제외 규칙으로 추적이 해제되지는 않습니다.`;
  return message;
}

export function formatBootstrapOutcome(result, lang = 'en') {
  const t = (en, ko) => say(lang, en, ko);
  if (result.cancelled) return t('Setup cancelled. No files changed.\n', '설정을 취소했습니다. 파일은 변경하지 않았습니다.\n');
  const lines = [result.applied ? t('Setup applied.', '설정을 적용했습니다.') : result.dryRun ? t('Preview complete. No files changed.', '미리보기를 마쳤습니다. 파일은 변경하지 않았습니다.') : t('Setup checked. No files changed.', '설정을 확인했습니다. 변경된 파일은 없습니다.')];
  if (result.recordDirectory) lines.push(t('Records: ', '기록 위치: ') + result.recordDirectory);
  if (result.operations?.length) lines.push(t('Files in this operation\n', '이번 작업의 파일\n') + fileList(result, lang));
  if (result.backup) lines.push(t('Recovery backup: ', '복구용 백업: ') + result.backup);
  for (const warning of result.warnings ?? []) lines.push(t('Note: ', '참고: ') + setupWarning(warning, lang));
  if (result.dryRun) lines.push(t('To apply, run bootstrap again without --dry-run.', '적용하려면 --dry-run을 빼고 bootstrap을 다시 실행하세요.'));
  else if (result.recordDirectory) {
    const file = path.join(result.recordDirectory, 'CURRENT.md');
    lines.push(result.operations.includes('CURRENT.md')
      ? t('Next, add your goal and next check to ', '다음 파일에 목표와 다음 확인 사항을 적으세요. ') + file
      : t('Review the current state in ', '현재 상태를 확인하세요. ') + file);
  }
  return lines.join('\n').replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/g, '') + '\n';
}
