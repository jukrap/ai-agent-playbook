<a name="여러-저장소에서-공통-기록-사용하기"></a>

# 여러 저장소에서 공통 기록 사용

[안내서 목록](README.ko.md) · [English](../../../docs/workspaces.md)

작업 공간을 쓰면 등록된 저장소에서 `CURRENT.md`를 공유하고 결정과 검증 근거를 한 곳에 모을 수 있습니다. 한 저장소에서 작업한다면 [한 프로젝트 설정](commands.ko.md#초기화-옵션)을 사용합니다.

[구성원 선택](#구성원-선택하기) · [기록 출처 선택](#기록과-코드를-따로-선택하기) · [등록 관리](#등록-관리하기)

<a name="한-작업을-이어받을-때"></a>

## 기존 저장소 준비

이 예시에서는 `apps/web/`과 `services/api/`가 공통 기록을 사용합니다. 설정 전에 두 저장소를 준비합니다. 상위 폴더인 `product/`는 Git 저장소 밖에 있어도 됩니다. `mobile/android/`와 `notes/`는 따로 등록하기 전까지 작업 공간에 포함되지 않습니다.

```text
product/
  apps/web/
  services/api/
  mobile/android/
  notes/
```

## 구성원 선택하기

`product/`에서 아래 두 방법 중 하나를 사용합니다. 적용하면 `product/.ai-agent-playbook/`이 생깁니다. 하위 저장소는 기존 위치에서 사용합니다.

### 화면에서 선택하기

```sh
aapb bootstrap --interactive --lang ko
```

1. **여러 저장소 함께 쓰기**를 선택하고 상위 폴더와 기록 경로를 확인합니다.
2. **저장소 찾기**를 선택합니다. `apps/web`과 `services/api`에서 각각 Space를 눌러 체크한 뒤 Enter를 누릅니다. 체크한 폴더만 등록됩니다.
3. 구성원, Git 제외 규칙과 `AGENTS.md` 변경 내용을 확인한 뒤 적용합니다. [2.1.0](versions/2.1.0.ko.md)부터는 기록 구성을 묻는 단계가 생략되고 공통 `GUIDE.md`가 생성됩니다.

자동 탐색은 범위가 제한되며 심볼릭 링크와 정션을 건너뜁니다. 폴더가 보이지 않으면 다른 터미널에서 준비하고 `r`을 눌러 다시 찾습니다. 빈 작업 공간을 만든 뒤 구성원을 등록할 수도 있습니다. [키보드 조작](commands.ko.md#키보드-조작)을 참고합니다.

### 경로를 직접 지정하기

경로를 직접 지정하면 Git을 사용하지 않는 기존 폴더도 등록할 수 있습니다. 다음 예시는 상위 폴더가 Git 저장소 밖에 있다고 가정하고 상위 `AGENTS.md`에 공통 기록 링크를 추가합니다. 기존 지침을 보존하려면 `--agents preserve`를 사용합니다.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang ko --dry-run
```

미리보기 결과를 확인한 뒤 같은 옵션으로 적용합니다. 미리보기의 옵션을 바꿨다면 아래 명령에도 반영합니다.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --agents link --lang ko
```

### 등록 결과 확인하기

```sh
aapb workspace list
aapb workspace check
```

`web`이 `apps/web`을, `api`가 `services/api`를 가리키는지 확인합니다. 같은 이름의 폴더가 여러 개라면 ID와 경로를 모두 확인합니다. 이 예시에서 등록되는 폴더는 위 두 곳입니다.

`.ai-agent-playbook/workspace.json`에는 ID, 상대 경로, 역할과 기존 개별 기록 경로가 있다면 그 위치가 저장됩니다. 초기 설정을 다시 실행해도 기존 등록 목록이 보존됩니다. 등록된 저장소에서 초기 설정을 실행하면 상위 작업 공간 설정이 열릴 수 있으므로 적용 전에 대상을 확인합니다.

## 기록과 코드를 따로 선택하기

`product/`나 등록된 저장소 안에서 아래 명령을 실행합니다. 기본 출처는 공통 기록 폴더입니다. 등록된 작업 공간 밖에서는 선택한 프로젝트 경로에서 기록을 찾습니다.

```sh
aapb records status --view repositories --json
aapb records read --record-source workspace
```

| 옵션 | 동작 |
| --- | --- |
| `--record-source workspace` | 공통 기록 폴더를 선택합니다. |
| `--repo web` | `web` 표시나 `repos/web/` 기록 경로를 기준으로 검색 결과를 좁힙니다. `repo:web`을 출처로 선택한 경우에도 해당 저장소의 기록을 인식합니다. |
| `--record-source repo:web` | `web`의 기존 개별 기록을 선택합니다. 선택한 경로에 기록이 없으면 읽기 명령에서 오류가 납니다. |

먼저 공통 `CURRENT.md`의 링크를 확인합니다. 웹과 관련된 결정을 찾을 때는 해당 결정에 쓰인 단어로 검색합니다.

```sh
aapb records search --query "session-expiry" --path knowledge --repo web --record-source workspace
```

저장소 표시가 없는 옛 문서까지 찾으려면 `--repo web`을 뺍니다. `repos/web/` 등 다른 경로도 검색하려면 `--path knowledge`를 뺍니다.

구성원 자신의 `CURRENT.md`를 읽으려면 해당 저장소의 개별 기록을 선택합니다. 구성원을 등록하는 과정은 하위 저장소에 기록 파일을 만들지 않습니다.

```sh
aapb records read --record-source repo:web
aapb records search --record-source repo:web --query "session-expiry"
```

[이전과 복구](migration.ko.md)의 모든 단계에서 같은 기록 출처를 지정합니다. [MCP](mcp-permission-model.ko.md)에서는 도구 네 개에 `recordSource`를 사용할 수 있습니다. 구성원 목록은 상태 조회의 `view: "repositories"`로, 검색 필터는 `repo`로 지정합니다. [일지와 결정 작성](durable-records.ko.md), [결과 이어 보기](record-responses.ko.md)도 참고합니다.

## 등록 관리하기

등록 명령은 `product/`에서 실행합니다. 구성원 ID는 소문자나 숫자로 시작하고 64자 이하여야 하며, 중복 없이 정합니다. 단어는 하이픈으로 구분합니다. 작업 공간 안에 있는 기존 폴더를 지정합니다. 링크, 정션, 중복 경로, 다른 구성원과 겹치는 경로는 등록할 수 없습니다.

`mobile/android/` 등록을 먼저 미리 봅니다.

```sh
aapb workspace add --id android --path mobile/android --role mobile --json
```

경로와 ID를 확인하고 적용한 뒤 등록 목록을 확인합니다.

```sh
aapb workspace add --id android --path mobile/android --role mobile --apply --json
aapb workspace list
```

등록 해제는 아래 명령으로 미리 봅니다. 적용하려면 `--apply`를 추가해 다시 실행합니다. 등록만 해제되고 구성원의 코드와 기록은 보존됩니다.

```sh
aapb workspace remove --id android --json
```

`list`는 사용 가능 여부와 경고를 보여 줍니다. 구성원 폴더나 등록된 개별 기록 폴더가 누락되는 등 경고가 있으면 `check`가 실패합니다. 두 명령 모두 읽기 전용입니다. 등록 정보를 바꾸기 전에 폴더가 이동했는지 확인합니다.

## 코드와 Git 작업의 저장소 선택하기

이 예시에서 API를 고칠 때는 `services/api/`에서 작업합니다. 편집 전 해당 저장소의 지침, Git 루트, 브랜치, 로컬 변경과 원격 저장소를 확인합니다. 변경은 작업 범위에 포함된 저장소에 적용합니다.

공통 `CURRENT.md`를 편집할 담당자를 한 명 정합니다. 새 작업 트리에는 로컬 기록이 없을 수 있습니다. 대상, 기준 커밋, 로컬 변경, 다음 검사와 제약 중 공유 범위에 해당하는 내용을 전달합니다. 작업할 위치를 다시 확인하고 검증 결과를 담당자에게 전달합니다.

## 제외 규칙과 복구

- 공통 기록이 하위 저장소 밖에 있다면 하위 저장소의 제외 규칙을 바꿀 필요가 없습니다. 상위 폴더가 Git 저장소 안이라면 `none`을 선택하기 전에 [네 가지 제외 방식](commands.ko.md#초기화-옵션)을 확인합니다. `none`을 적용하면 AAPB가 추가한 규칙 중 수정하지 않은 항목이 제거될 수 있습니다.
- 등록을 변경할 때 반환되는 `archive/`의 등록 목록 백업을 보관합니다. 현재 `workspace.json`과 비교하고 이후 변경을 보존하면서 필요한 항목을 직접 복원합니다. 복원 후 `aapb workspace check`를 실행합니다.
- 제외 규칙이나 `AGENTS.md` 변경을 복구할 때는 별도의 [초기 설정 복구 기록](migration.ko.md#다른-종류의-복구-파일)을 사용합니다.
