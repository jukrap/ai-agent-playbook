# 여러 저장소에서 공통 기록 사용하기

[전체 안내서](README.ko.md) · [English](../../../docs/workspaces.md)

**웹과 API가 한 저장소 안에 있나요?** [한 프로젝트 설정](commands.ko.md#초기화-옵션)으로 충분합니다. 서로 다른 저장소에서 같은 결정을 참조하고 각자의 검증 결과를 모아야 할 때 작업 공간을 쓰세요.

[구성원 선택](#구성원-선택하기) · [공통 기록과 개별 기록](#기록과-코드를-따로-선택하기) · [등록과 해제](#등록-관리하기)

## 한 작업을 이어받을 때

예를 들어 CSV로 내보낼 데이터가 0건이어도 첫 줄에 열 이름을 남기기로 했습니다. 공통 CURRENT.md에 이 결정을 적고, 열 이름을 확인한 API 테스트 결과를 연결하세요. 다음 작업은 웹에서 파일을 내려받아 확인하는 일입니다.

아래 예시에서는 이미 있는 `apps/web`과 `services/api` 두 저장소만 공통 기록을 사용합니다. 상위 폴더는 Git 저장소가 아니어도 됩니다.

```text
product/
  apps/web/
  services/api/
  mobile/android/
  notes/
```

## 구성원 선택하기

`product/`에서 아래 두 방법 중 **하나**를 선택하세요. 적용하면 `product/.ai-agent-playbook/`이 생깁니다. AAPB는 하위 저장소를 옮기거나 복제하지 않습니다. 사용할 저장소를 미리 준비하세요.

### 화면에서 선택하기

```sh
aapb bootstrap --interactive --lang ko
```

1. **여러 저장소 함께 쓰기**를 선택하고 상위 폴더와 기록 위치를 확인하세요.
2. **저장소 찾기**를 선택하세요. `apps/web`과 `services/api`에서 각각 Space를 눌러 체크한 뒤 Enter를 누르세요. 체크한 폴더만 등록합니다.
3. 두 구성원과 Git 제외 규칙, AGENTS.md 지침을 검토한 후 적용하세요. [2.1.0](versions/2.1.0.ko.md)에서는 기록 구성을 묻지 않고 공용 GUIDE.md 한 장을 만듭니다.

폴더가 보이지 않으면 다른 터미널에서 준비한 뒤 `r`로 다시 찾으세요. 자동 탐색은 범위에 제한이 있으며 링크와 정션을 건너뜁니다. 빈 작업 공간으로 먼저 시작하고 나중에 등록해도 됩니다. [키보드 조작](commands.ko.md#키보드-조작)도 참고하세요.

### 경로를 직접 지정하기

먼저 변경 내용을 확인하세요. 경로를 직접 쓰면 Git을 사용하지 않는 기존 폴더도 등록할 수 있습니다. 이 예시는 상위 폴더가 Git 저장소 밖에 있다고 가정하며 상위 AGENTS.md에 공통 기록 링크를 추가합니다. 지침을 유지하려면 `link`를 `preserve`로 바꾸세요.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang ko --dry-run
```

미리 본 내용이 맞으면 적용하세요. 위 명령에서 바꾼 옵션이 있다면 아래에도 똑같이 반영하세요.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang ko
```

### 등록 결과 확인하기

```sh
aapb workspace list
aapb workspace check
```

`web`은 `apps/web`, `api`는 `services/api`로 표시되는지 확인하세요. ID는 폴더 이름으로 정해지므로 같은 이름이 여러 개라면 경로도 확인하세요. `notes/`와 `mobile/android/`는 아직 등록되지 않았습니다.

`.ai-agent-playbook/workspace.json`에는 ID와 경로, 역할, 기존 개별 기록이 있다면 그 위치도 저장됩니다. bootstrap을 다시 실행해도 등록 목록은 유지됩니다. 하위 저장소에서 설정을 시작하면 상위 작업 공간을 설정할 수 있으므로 변경 대상부터 확인하세요.

## 기록과 코드를 따로 선택하기

`product/`에서 실행해도, 등록한 구성원 폴더 안에서 실행해도 기본값은 공통 기록입니다. 등록된 작업 공간이 없으면 지정한 폴더에서 기록을 찾습니다.

```sh
aapb records status --view repositories --json
aapb records read --record-source workspace
```

**공통 기록 중 web 관련 결정 찾기**

CURRENT.md에 연결된 근거부터 읽으세요. 찾는 결정이 없으면 공통 지식 문서에서 검색하세요.

```sh
aapb records search --query "CSV" --path knowledge --repo web --record-source workspace
```

`--repo web`은 구성원 표시나 `repos/web/` 경로로 결과를 좁힙니다. `repo:web`을 기록 위치로 지정한 경우에도 해당 구성원의 기록을 인식합니다. 예전 기록에 구성원 표시가 없다면 `--repo web`을 빼세요. `repos/web/` 등 다른 경로까지 검색하려면 `--path knowledge`도 빼세요.

**web 저장소 자체의 기록 열기**

`apps/web/`에 이미 개별 기록과 CURRENT.md가 있을 때만 실행하세요. 구성원을 등록해도 하위 폴더에 기록 파일은 생기지 않습니다. 없는 기록 위치를 지정하면 오류가 납니다.

```sh
aapb records read --record-source repo:web
aapb records search --record-source repo:web --query "CSV"
```

[이전과 복구](migration.ko.md)를 진행할 때도 단계마다 같은 `--record-source`를 쓰세요. [MCP](mcp-permission-model.ko.md)에서는 네 도구에 `recordSource`를 쓸 수 있습니다. 구성원 목록은 상태 조회의 `view: "repositories"`로, 검색 결과 필터는 `repo`로 지정합니다. [기록 정리](durable-records.ko.md)와 [결과 이어 보기](record-responses.ko.md)도 참고하세요.

## 등록 관리하기

`mobile/android/`를 추가하려면 `product/`에서 아래 명령으로 변경안을 확인하세요. 구성원마다 고유한 소문자 ID를 쓰고 단어는 하이픈으로 구분하세요. 작업 공간 안의 기존 폴더를 지정해야 합니다. 링크, 정션, 다른 구성원과 겹치는 경로는 등록할 수 없습니다.

```sh
aapb workspace add --id android --path mobile/android --role mobile --json
```

제안된 경로와 ID가 맞으면 적용하세요.

```sh
aapb workspace add --id android --path mobile/android --role mobile --apply --json
aapb workspace list
```

나중에 등록을 해제하려면 아래 명령으로 미리 보세요. 실제로 해제하려면 `--apply`를 붙여 다시 실행하세요. 코드와 기록은 그대로 남습니다.

```sh
aapb workspace remove --id android --json
```

`list`는 각 폴더의 사용 가능 여부와 경고를 표시합니다. `check`는 접근할 수 없는 구성원이 있으면 실패합니다. 두 명령 모두 읽기 전용입니다. 등록 정보를 바꾸기 전에 폴더가 이동했는지 확인하세요.

## 코드와 Git 작업의 저장소 선택하기

예시에서 API를 수정하려면 `services/api/`를 여세요. 코드를 바꾸기 전에 그 저장소의 지침, Git 루트, 브랜치, 로컬 변경과 원격 저장소를 확인하세요. 공통 기록을 읽었다고 해서 모든 저장소를 수정해도 되는 것은 아닙니다.

두 앱이 같은 폴더에서 작업한다면 CURRENT.md를 갱신할 담당자를 한 명으로 정하세요. 새 worktree에는 로컬 기록이 없을 수 있습니다. 대상과 기준 커밋, 로컬 변경, 다음 검사와 제약 중 공유해도 되는 내용만 요약해 넘기세요. 옮긴 곳에서 상태를 다시 확인하고 검증 결과를 담당자에게 전달하세요.

## 제외 규칙과 복구

- 공통 기록이 하위 저장소 밖에 있으면 하위 저장소에 제외 규칙을 넣을 필요가 없습니다. 상위 폴더가 Git 저장소 안이라면 `none`을 선택하기 전에 [네 가지 제외 방식](commands.ko.md#초기화-옵션)을 확인하세요. AAPB가 이전에 만든 규칙 중 수정하지 않은 항목은 지워질 수 있습니다.
- 구성원 변경 때 반환된 등록 목록 백업을 보관하세요. 되돌리기 전에는 그 뒤에 변경한 내용도 확인하세요. [초기 설정 복구](migration.ko.md)에는 제외 규칙이나 AGENTS.md를 바꿀 때 남긴 별도 복구 기록이 필요합니다. 등록 목록 백업을 대신 넣을 수 없습니다.
