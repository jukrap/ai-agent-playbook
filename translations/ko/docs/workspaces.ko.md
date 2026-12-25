# 여러 저장소에서 공통 기록 사용하기

작업 공간은 명시적으로 등록한 구성원 폴더의 상위에 공통 프로젝트 기록을 둡니다. 웹, 서비스, Android와 iOS 저장소를 함께 등록해도 코드나 기존 기록을 옮기지 않습니다. 작업 공간 폴더 자체에는 Git이 없어도 됩니다.

## 한 작업을 이어받을 때

한 저장소 안에 웹과 API 폴더가 있다면 대개 현재 상태 문서 하나로 충분합니다. 잠시 멈춘 일은 다음 확인 사항만 짧게 남깁니다. 저장소가 나뉘어 있으면 등록 상태와 수정할 대상을 먼저 확인하세요. 공통 기록에서 합의한 내용을 찾고, 각 저장소의 검사로 실제 구현 범위를 확인합니다.

두 앱이 같은 폴더를 열면 같은 파일을 봅니다. CURRENT.md를 쓸 사람은 한 명만 정하세요. 새 작업 트리에는 개인 기록이 없을 수 있고 복사한 문서는 오래될 수 있습니다. 공유를 허용한 범위에서 대상, 기준 커밋, 커밋하지 않은 변경, 다음 검사와 제약을 요약해 전달하세요. 새 위치에서 실제 상태를 다시 확인하고 원래 담당자에게 근거를 돌려줍니다. 개인 이력 전체를 자동으로 복사하지 않습니다.

## 구성원 선택하기

기존 프로젝트 폴더가 다음처럼 구성되어 있다고 가정합니다.

```text
product/
  apps/web/
  services/api/
  mobile/android/
  notes/
```

대화형 터미널의 `product/`에서 `ai-agent-playbook bootstrap`을 실행하고 **여러 저장소 함께 쓰기**를 선택합니다. 새 작업 공간의 폴더 준비 단계에서는 상위 폴더와 공통 기록을 둘 위치를 보여줍니다. 필요하면 다른 터미널이나 탐색기에서 하위 저장소를 직접 배치하거나 복제한 뒤 **저장소 찾기**를 선택하세요. 최종 적용 후 AAPB가 `product/.ai-agent-playbook/`을 만드므로 기록 폴더를 직접 생성할 필요는 없습니다. AAPB는 저장소를 옮기거나 복제하지 않습니다.

후보 목록에서 `apps/web`과 `services/api`를 선택하세요. Space로 체크하고 Enter로 선택한 목록을 확정합니다. 후보는 정해진 범위에서 링크와 정션을 건너뛰고 찾습니다. 발견한 저장소를 자동 등록하지는 않습니다. 목록이 비면 폴더를 준비한 뒤 `r`로 다시 찾거나 빈 작업 공간으로 시작할지 확인하세요. 검색과 이동은 [명령어 가이드](commands.ko.md)를 참고하세요.

터미널에서 직접 지정하려면 `product/`에서 다음 미리보기를 실행하세요. 두 폴더가 이미 있어야 합니다. Git을 쓰지 않는 폴더도 경로로 지정할 수 있습니다. 등록할 구성원과 AGENTS.md 변경을 확인하세요. 지침을 유지하려면 `link`를 `preserve`로 바꾸세요.

```sh
ai-agent-playbook bootstrap --kind workspace --repo-path apps/web --repo-path services/api --records standard --exclude none --agents link --lang ko --dry-run --json
```

이미 초기화한 곳에서 `--exclude none`을 선택하면 AAPB가 이 대상에 추가한 Git 제외 규칙 중 수정되지 않은 규칙을 지울 수 있습니다. 적용하기 전에 미리보기를 확인하세요. 적용하려면 첫 명령에서 `--dry-run`을 빼고 다시 실행하세요. 이어서 등록 결과를 확인합니다.

```sh
ai-agent-playbook workspace list --json
ai-agent-playbook workspace check --json
```

등록할 폴더마다 `--repo-path`를 반복합니다. 폴더명에서 ID를 정하므로 이름이 겹칠 때는 실제 ID와 경로를 확인하세요. 예시에서는 `web`, `api`만 등록되고 `notes/`, `mobile/android/`는 아직 구성원이 아닙니다.

등록 정보는 `.ai-agent-playbook/workspace.json`에 저장합니다. 구성원마다 ID, 작업 공간 기준 상대 경로, 역할과 기존 로컬 기록 위치가 있으면 그 위치를 남깁니다. `notes/` 같은 무관한 폴더는 작업 공간 아래 있다는 이유로 구성원이 되지 않습니다. 부트스트랩을 다시 실행해도 기존 등록은 보존하며, 안내에서 등록 목록을 교체하거나 단일 프로젝트로 전환하지 않습니다. 구성원을 바꿀 때는 관리 명령을 사용하세요. 등록된 구성원에서 안내를 시작하면 먼저 공통 작업 공간의 위치를 확인한 뒤 그 기록을 설정합니다.

## 등록 관리하기

`mobile/android/`를 추가하려면 아래 명령으로 미리 본 뒤 `--apply`를 붙여 실행하세요. `aapb workspace list`에서 `android` 항목을 확인합니다.

```sh
ai-agent-playbook workspace add --id android --path mobile/android --role mobile --json
```

나중에 등록을 해제할 때는 별도로 미리 보세요.

```sh
ai-agent-playbook workspace remove --id android --json
```

`list`와 `check`는 읽기 전용입니다. `add`와 `remove`는 기본적으로 변경안을 보여 줍니다. 검토 후 `--apply`를 붙여야 적용됩니다. `--dry-run`과 함께 사용하지 마세요. 소문자와 하이픈으로 된 고유 ID와 작업 공간 안에 실제 존재하는 폴더를 사용하세요. 변경을 적용하면 반환된 등록 정보 백업을 보관하고 복원 전에는 이후의 등록 변경도 확인하세요. 등록을 제거해도 저장소나 기록은 그대로 남습니다.

`workspace list`는 사용 가능 여부와 경고를 표시하고, `workspace check`는 사용할 수 없는 구성원이 있으면 실패합니다. 이동한 경로는 로컬 기록과 사용자 편집을 보존하면서 명시적으로 바로잡으세요. 링크, junction, 서로 겹치는 구성원과 작업 공간 밖 경로로 등록 범위를 넓힐 수는 없습니다.

## 기록과 코드를 따로 선택하기

작업 공간 루트나 등록된 구성원 안에서 시작하면 기본적으로 공통 기록을 찾습니다. 상위 작업 공간을 찾을 때 명시적 등록 여부를 확인하며, 모든 상위 플레이북을 프로젝트 루트로 간주하지 않습니다.

```sh
ai-agent-playbook records status --view repositories --json
ai-agent-playbook records read --path CURRENT.md --record-source workspace --json
```

다음 명령은 `apps/web/`에 자체 기록 폴더와 CURRENT.md가 이미 있을 때만 실행합니다. 등록만으로 구성원 파일이 생기지는 않습니다. 공통 기록만 만들었다면 건너뛰세요.

```sh
ai-agent-playbook records read --path CURRENT.md --record-source repo:web --json
```

`--record-source repo:web`는 등록한 해당 구성원의 기존 로컬 기록을 선택합니다. 기록을 새로 만들거나 옮기지 않습니다. 로컬 기록이 없으면 오류가 발생합니다. 공유 기록은 `workspace`를 지정합니다. [이전과 복구](migration.ko.md)를 진행할 때도 `migrate`, `migrate rollback`, `migrate bootstrap-rollback`에서 같은 출처를 지정하세요. 등록된 작업 공간이 없으면 지정한 프로젝트 폴더에서만 기록을 찾습니다.

**공통 기록**에서 웹 관련 결정을 찾으려면 `aapb records search --query "CSV" --repo web --record-source workspace`를 사용하세요. `--repo`는 구성원 표시, `repos/web/` 아래의 기록, 선택한 `repo:web` 출처를 인식합니다. 표시가 없는 과거 기록은 빠질 수 있습니다. 구성원 자체 폴더를 검색하려면 `--record-source repo:web`로 출처를 바꾸세요. [오래 유지할 기록](durable-records.ko.md)과 [응답 크기 안내](record-responses.ko.md)를 참고하세요.

## 코드와 Git 작업의 저장소 선택하기

공통 기록만으로는 코드를 수정할 저장소가 정해지지 않습니다. 편집이나 Git 작업 전에 등록된 구성원을 고르고 해당 저장소의 지침, Git 루트, 브랜치, 로컬 변경 사항과 원격 위치를 확인하세요. 한 번에 한 저장소씩 검토합니다.

[MCP](mcp-permission-model.ko.md)의 네 도구에서 `recordSource`로 기록 출처를 선택합니다. 상태 조회는 `view: "repositories"`로 구성원을 나열하고 검색은 `repo`로 결과를 좁힐 수 있습니다. 요청은 등록된 작업 공간 안에서만 처리합니다.

## 제외 규칙과 복구

기록 위치에 맞춰 `local`, `shared`, `global`, `none`을 선택합니다. 공통 기록 폴더가 하위 Git 저장소 밖에 있다면 그 저장소 안에 제외 규칙을 만들 필요는 없습니다. `shared`는 기록 내용이 아닌 제외 규칙을 공유하며, `none`은 규칙을 추가하지 않습니다. 이미 추적 중인 파일은 계속 추적됩니다.

로컬 제외는 설정 루트를 포함하는 Git 저장소의 `info/exclude`를 사용하며 하위 폴더와 연결된 worktree도 지원합니다. 루트 바로 아래에 `.git` 디렉터리가 있는지로 판단하지 않습니다. 상위 폴더가 Git 밖이라면 로컬 제외를 비활성 항목으로 남기고 이유를 표시하며 제외 없음을 권장합니다. 권장·현재 저장된 설정은 메뉴 선택과 별도로 표시합니다. 인자형 `--exclude local`이나 `--local-only`는 Git 밖에서 경고하고 제외를 건너뛰는 기존 동작을 유지합니다. 연결된 worktree끼리 제외 파일을 공유할 수 있습니다.

제외 규칙이나 AGENTS 지침을 변경한 후 반환된 복구 기록은 [초기화 복구](migration.ko.md)를 위해 보관하세요. 작업 공간 등록 정보의 백업은 따로 보관하고 초기화 복구에 사용하지 마세요.
