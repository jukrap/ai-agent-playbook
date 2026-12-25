# 명령어 가이드

`aapb`와 `ai-agent-playbook`은 같은 명령입니다. 설치와 연습은 [빠른 시작](quick-start.ko.md)을 참고하세요. 소스 저장소에서는 루트 폴더에서 `aapb` 대신 `node bin/aapb.mjs`를 실행할 수 있습니다.

```sh
aapb --version
aapb records
aapb records search --help
```

버전이 `2.x`인지 확인하세요. 전체 목록은 `aapb --help`, 검색 명령의 도움말은 `aapb help records search`로 볼 수 있습니다. 프로젝트 폴더에서 다음 명령을 실행해도 파일은 바뀌지 않습니다.

| 할 일 | 먼저 실행할 명령 | 다음 단계 |
| --- | --- | --- |
| 이전 작업 이어가기 | `aapb records status` | [기록 구조](structured-playbook-layout.ko.md)에서 시작 문서 확인 |
| 새 프로젝트 준비 | `aapb bootstrap --dry-run` | 적용 전 대상 경로와 Git 제외 규칙 확인 |
| 현재 상태 읽기 | `aapb records read` | CURRENT.md의 근거 링크 열기 |
| 결정 찾기 | `aapb records search --scope working --query "CSV"` | [결과 이어 보기](record-responses.ko.md) |
| 근거 남기기 | `aapb worklog new --title "CSV" --dry-run` | [작업 일지 작성 또는 지식 갱신](durable-records.ko.md) |
| 링크 검사 | `aapb records validate` | 문제와 건너뛴 파일 확인 |
| 저장소 확인 | `aapb workspace list` | [구성원 확인](workspaces.ko.md) |
| 기존 구조 검토 | `aapb migrate` | [이전 계획 확인](migration.ko.md) |

## 명령 문법과 프로젝트 선택

`<project>`는 실제 폴더 경로로 바꾸고, 공백이 있으면 따옴표로 감싸세요. 도움말에서 대괄호는 생략할 수 있는 부분입니다. 대괄호 자체는 입력하지 마세요. `--dry-run`은 단독으로, `--path CURRENT.md`처럼 값이 필요한 옵션은 값과 함께 씁니다.

**프로젝트 경로는 생략할 수 있습니다.** 생략하면 `.`을 쓴 것처럼 현재 터미널 폴더를 사용합니다. 등록된 구성원에서는 상위 작업 공간과 공통 기록을 찾을 수 있습니다. 그 밖에는 선택한 폴더에서 플레이북을 찾습니다. Git 제외 여부는 이 폴더를 실제로 포함하는 Git worktree를 따로 확인하며, 기록 위치를 Git 루트로 옮기지는 않습니다. 먼저 폴더를 이동하거나, 경로를 직접 적거나, `--project`로 선택하세요.

| 명령 전체 | 뜻 |
| --- | --- |
| `aapb bootstrap --local-only --dry-run` | 현재 폴더에 로컬 전용 플레이북을 만들 작업을 미리 봄 |
| `aapb bootstrap . --local-only --dry-run` | 현재 폴더를 명시한 같은 미리보기 |
| `aapb bootstrap "<project>" --local-only --dry-run` | 직접 고른 프로젝트의 로컬 전용 생성 미리보기 |
| `aapb bootstrap --project "<project>" --local-only --dry-run` | 프로젝트를 옵션으로 지정한 같은 미리보기 |

경로를 직접 적거나 `--project`로 지정하세요. 같은 경로여도 두 방식을 함께 쓰면 오류가 납니다. 프로젝트 상대 경로는 현재 터미널 폴더 기준입니다.

## 공통 옵션과 결과

| 옵션 | 적용 대상 | 뜻 |
| --- | --- | --- |
| `--help` | CLI | 요청한 작업을 실행하지 않고 도움말 표시 |
| `--version` | CLI | 실제 실행 파일의 패키지 버전 표시 |
| `--json` | 결과를 반환하는 명령 | 경고, 총수, 커서 등을 구조화해서 출력 |
| `--project "<directory>"` | 프로젝트 명령 | 현재 폴더 대신 특정 프로젝트 선택 |
| `--dry-run` | 초기화, 기록 생성, 작업 공간 변경, 이전 | 파일 변경 없이 미리보기 |
| `--apply` | 작업 공간 변경, 이전, 복구 | 검토한 변경 적용 |
| `--local-only` | Bootstrap | `--exclude local`의 호환 별칭. Git이 없어도 기록을 만들고 제외를 적용하지 못했음을 표시 |

초기화, `worklog new`, `knowledge new`는 `--dry-run`을 붙이지 않으면 파일을 씁니다. 작업 공간 변경과 이전은 미리보기가 기본입니다. `--apply`와 `--dry-run`은 함께 쓸 수 없습니다.

바로 확인할 때는 일반 출력을 쓰세요. 스크립트나 상세 값, 이어 읽기 정보가 필요하면 `--json`을 붙이세요. 이 옵션을 붙이면 초기화 질문을 건너뜁니다. 종료 코드 `0`은 성공, `1`은 실패 또는 충돌, `2`는 지원이 끝난 명령입니다. 초기화를 취소해도 파일 변경 없이 성공으로 끝날 수 있습니다. 다시 실행하기 전에 경고와 검사 범위, 이미 적용된 변경을 확인하세요.

## bootstrap으로 프로젝트 기록 만들기

새 단일 프로젝트에서 `aapb bootstrap`을 실행하세요. 언어를 고르고 빠른 설정을 선택한 뒤 적용 확인 화면에서 내용을 검토하세요. 적용하면 [최소 구성 파일](structured-playbook-layout.ko.md)이 생깁니다. AGENTS.md는 유지하고 Git 안에서는 로컬 제외 규칙을 추가합니다. Git 밖에서는 제외 규칙을 만들지 않습니다. 작성 안내나 지침 링크를 추가하려면 **한 프로젝트 직접 설정**을, [작업 공간](workspaces.ko.md)을 만들려면 **여러 저장소 함께 쓰기**를 선택하세요.

| 실행 방식 | 선택과 질문 |
| --- | --- |
| 대화형 터미널에서 `aapb bootstrap` | 안내를 엽니다. 기존 프로젝트는 직접 설정에서 저장된 설정을 확인합니다. |
| `aapb bootstrap --interactive` | 선택과 최종 검토를 명시적으로 요청합니다. 사용할 수 있는 대화형 입출력이 필요합니다. |
| `aapb bootstrap --yes` | 묻지 않고 진행합니다. 새 프로젝트의 기본값은 `single`, `minimal`, `preserve`, `en`이며 Git이 있으면 `local`, 없으면 `none`입니다. 저장값이 기본값보다 우선하고 직접 지정한 값이 가장 우선합니다. |
| `--yes` 없이 비대화형으로 실행 | 새 프로젝트의 기본값은 `single`, `minimal`, `en`, `preserve`입니다. `--exclude`와 `--local-only`를 생략하면 제외 규칙은 그대로 둡니다. |
| `--json` | 질문하지 않습니다. `--interactive --json`은 거부하고 `--yes --json`은 질문 없이 기본값을 사용합니다. |

프로젝트 경로나 `--dry-run`, `--lang ko`만 지정해도 대화형 터미널에서는 안내를 엽니다. 언어를 지정하면 언어 선택 화면은 건너뜁니다. 자동화에서는 `--dry-run --json`으로 미리 보세요. `--yes`의 적용 내용을 확인할 때는 `--yes --dry-run --json`을 사용하세요.

### 키보드 조작

메뉴마다 표시되는 키를 확인하세요. 작업 공간 구성원을 고를 때는 검색, 여러 항목 선택, 다시 탐색을 사용할 수 있습니다.

| 키 | 동작 |
| --- | --- |
| 방향키 또는 번호 입력 후 Enter | 단일 항목을 직접 선택 |
| Space, 이후 Enter | 포커스한 저장소 체크박스를 선택·해제. Enter는 체크한 항목만 확정 |
| `/` | 표시 이름 검색. Enter는 필터를 유지하고, 검색 입력 중 Esc는 검색을 해제하고 나옵니다. 검색해도 체크한 항목은 유지 |
| `a` | 현재 페이지에 표시된 선택 가능 항목만 전체 선택·해제 |
| `r` | 폴더를 추가로 준비한 뒤 저장소 후보 재탐색. 검색 입력 밖에서 사용 |
| Esc 또는 `b` | 가능한 경우 이전 단계로 이동. 검색 입력 밖에서 사용 |
| `q` 또는 Ctrl+C | 취소. 검색어를 입력하는 동안에는 Ctrl+C 사용. 입력이 닫혀도 쓰기 없이 취소 |

키를 즉시 처리할 수 없는 터미널에서는 줄 단위로 번호, `1,3-5` 같은 여러 번호·범위, 이름 별칭을 입력할 수 있습니다. 저장소 이름이나 따옴표를 입력할 필요는 없습니다. `n`/`p`로 페이지를 이동하고 `/검색어`로 필터링합니다. 잘못 입력하면 다시 묻고 빈 입력으로 단일 선택의 기본값을 확정하지 않습니다. 최종 검토의 설정 수정하기에서 항목을 다시 고른 뒤 결과를 확인하고 적용하세요. 취소와 `--dry-run`은 파일을 쓰지 않습니다.

### 초기화 옵션

| 옵션 | 값과 효과 |
| --- | --- |
| `--kind` | `single` 또는 `workspace`. 작업 공간은 명시적인 구성원 등록을 사용합니다. |
| `--exclude` | `local`, `shared`, `global`, `none`. 제외 규칙을 둘 위치를 선택합니다. |
| `--records` | `minimal`은 CURRENT.md와 메타데이터, `standard`는 없는 작업 일지·지식 안내도 추가합니다. |
| `--agents` | `preserve`는 루트 지침을 유지합니다. `link`는 현재 상태 링크와 갱신 안내가 없으면 추가합니다. 경로나 마커 관련 경고가 있으면 원문을 확인한 뒤 직접 수정하세요. |
| `--lang` | 새 문서와 안내의 언어인 `en` 또는 `ko` |
| `--repo-path` | 작업 공간 기준 구성원 경로를 반복합니다. 폴더 이름에서 ID를 만듭니다. `--repo`가 아닙니다. |
| `--preserve-agents` | `--agents preserve`의 호환 별칭. `--agents link`와 충돌합니다. |
| `--local-only` | `--exclude local`의 호환 별칭. 다른 제외 방식을 명시하면 충돌합니다. |

다음은 표준 작성 안내와 AGENTS.md 링크를 추가하는 미리보기입니다. 경로를 확인하세요. 적용하려면 `--dry-run`만 빼고 같은 명령을 실행한 뒤 `aapb records read`로 결과를 읽으세요.

```sh
aapb bootstrap --kind single --records standard --exclude local --agents link --lang ko --dry-run --json

```

`local`과 `--local-only`는 Git의 `info/exclude`를 사용합니다. 메뉴 이름은 이 컴퓨터에서 제외 (info/exclude)이며 비활성 상태에서도 같은 이름을 보여줍니다. 사용할 수 있는지는 설정 루트를 실제로 포함하는 Git 저장소로 판단하며, 그 폴더 안에 `.git` 디렉터리가 있는지만 확인하지 않습니다. 저장소 안의 하위 프로젝트 폴더와 연결된 worktree도 지원하며 worktree끼리 제외 파일을 공유할 수 있습니다. Git 밖에서는 로컬 제외 항목을 비활성 상태로 남기고 이유를 표시합니다. 인자로 `--exclude local`이나 `--local-only`를 명시한 경우에는 기존처럼 제외를 건너뛰고 경고하며 기록 생성을 허용합니다. Git 저장소를 초기화하지 않습니다.

`shared`는 공유할 `.gitignore` 규칙을 사용하고, `global`은 사용자 Git 제외 파일을 쓰는 저장소들에 영향을 줍니다. `none`은 규칙을 추가하지 않으며 이 대상의 수정되지 않은 AAPB 관리 규칙을 제거할 수 있습니다. 하위 저장소 밖에 둔 공통 기록은 그 저장소들에 제외 규칙을 추가할 필요가 없습니다.

기존 기록과 사용자 지침은 보존합니다. 다시 실행하면 없는 표준 안내나 명시적으로 선택한 링크를 추가하고 관리 중인 제외 규칙을 바꿀 수 있지만 문서를 재생성하거나 구성원 등록을 교체하지 않습니다. 수정되지 않은 AAPB 관리 제외 규칙만 이전하고 사용자 규칙, 추적 중인 파일과 Git 이력은 유지합니다. 반환된 복구 기록을 보관하세요. START_HERE.md만 있다면 CURRENT.md를 만들기 전에 [이전 안내](migration.ko.md)를 확인하세요.

## 기록 상태와 검증

| 명령 전체 | 뜻 |
| --- | --- |
| `aapb records status --json` | 현재 폴더의 기록 구조, 시작 문서, 기록 수, 검사 요약 확인 |
| `aapb records status --view records --page-size 10 --json` | 기록 목록을 온전한 항목 최대 10개씩 조회 |
| `aapb records status --view repositories --page-size 10 --json` | 등록된 작업 공간 구성원을 페이지로 조회 |
| `aapb records status --view warnings --page-size 10 --json` | 검사 경고를 페이지로 조회 |
| `aapb records status --view records --cursor "<cursor>" --json` | `page.nextCursor`를 사용해 같은 목록 이어 보기 |
| `aapb records validate --json` | 기록 JSON·링크·관리 파일을 검사하고 첫 문제 페이지 반환 |
| `aapb records validate --view summary --json` | 상세 문제 페이지 없이 검증 총수 확인 |
| `aapb records validate --view issues --page-size 5 --json` | 문제 항목 최대 다섯 개씩 조회 |
| `aapb records validate --view warnings --json` | 건너뛰거나 읽지 못한 범위 등의 경고 확인 |
| `aapb records validate --view issues --cursor "<cursor>" --json` | 전체 실패 상태와 총수를 유지하며 문제 이어 보기 |

모두 읽기 전용입니다. 애플리케이션 테스트나 과거 문장의 사실 여부를 검증하지 않습니다. `runtimeVerified: false`는 정상입니다. `managed-modified`는 유용한 사용자 수정일 수 있으므로 결과를 깨끗하게 만들려고 덮어쓰지 말고 내용을 확인하세요.

## 기록 읽기와 검색

`--record-source workspace`는 기본 공통 기록을, `--record-source repo:<id>`는 등록된 구성원의 기존 로컬 기록을 선택합니다. 상태, 읽기, 검색과 검증에 같은 옵션을 사용합니다. 읽기·검색은 선택한 플레이북 안을 대상으로 합니다. `--path CURRENT.md`는 그 안의 CURRENT.md이며 저장소 루트 README나 임의의 소스 파일을 뜻하지 않습니다.

| 명령 전체 | 뜻 |
| --- | --- |
| `aapb records read` | 현재 플레이북의 CURRENT.md를 기본 본문 크기로 출력 |
| `aapb records read --path decisions/api.md --json` | 실제 존재하는 기록을 원본·이어 읽기 정보와 함께 읽기 |
| `aapb records read --path CURRENT.md --start-line 10 --end-line 30 --json` | 10번째 줄부터 30번째 줄까지 포함해 읽기 |
| `aapb records read --path CURRENT.md --max-chars 2000 --json` | 요청한 본문 크기까지 읽기 |
| `aapb records read --path CURRENT.md --cursor "<cursor>" --json` | 반환된 `nextCursor`로 이어 읽기. 줄 옵션은 제외 |
| `aapb records search --query "API decision" --json` | 기록에서 대소문자를 구분하지 않고 일반 문자열 검색 |
| `aapb records search --query "D-8" --scope working --json` | 현재 상태 문서와 지식 기록, 작업 일지에서 결정 근거 찾기 |
| `aapb records search --query "API decision" --max-results 5 --max-chars 3000 --json` | 본문 크기 안에서 최대 다섯 개의 온전한 검색 항목 반환 |
| `aapb records search --query "API decision" --cursor "<cursor>" --json` | 같은 검색어와 `page.nextCursor`로 이어 보기 |
| `aapb records search --query "API decision" --view warnings --json` | 해당 검색의 경고 확인 |

| 옵션 | 기본값·한도 | 용도 |
| --- | --- | --- |
| `--path` | 읽기 기본값 CURRENT.md, 검색 기본값은 필터 없음 | 플레이북 기준 파일 읽기 또는 파일·폴더 접두 경로로 검색 제한 |
| `--repo` | 선택적 검색 필터 | 메타데이터, `repos/<id>/` 또는 선택한 구성원 로컬 출처로 등록 구성원 필터링. 출처 자체를 바꾸지 않음 |
| `--month` | 검색 필터 | `YYYY-MM` 형식. 작업 일지만 찾으려면 `--kind worklog`도 지정합니다. |
| `--kind` | 선택적 검색 필터 | `current`, `knowledge`, `worklog`, `other` |
| `--scope working` | 검색할 때만 선택 | 기록 루트의 `CURRENT.md`와 `knowledge/`, 작업 일지 폴더 한 곳으로 범위 제한 |
| `--record-source` | `workspace` | 공통 기록 또는 `repo:<id>`로 구성원의 기존 로컬 기록 선택 |
| `--query` | 검색에 필수 | UTF-16 기준 1,000단위 이내의 일반 문자열. 일치하는 줄마다 결과 하나를 반환합니다. |
| `--start-line`, `--end-line` | 선택 사항. 줄 번호는 1부터 | 처음 읽을 때 포함할 줄 범위 |
| `--max-chars` | 기본 12,000, 최대 100,000 | UTF-16 단위의 본문 크기. 앱 토큰 수가 아님 |
| `--page-size` | 기본 20개, 최대 100개 | 상태, 검증, 작업 일지 목록 |
| `--max-results` | 기본 20, 최대 100 | 검색 페이지의 항목 수 |
| `--cursor` | 결과에서 받은 값 | 값을 고치지 않고 다음 부분 요청 |
| `--view` | 작업별 기본값이 다름 | 요약, 상세 항목, 경고 중 선택 |

추가 검색 옵션은 `aapb records search --help`로 확인하세요. 검색 범위를 넓히려면 `--scope working`을 빼세요. 이 옵션이 있으면 `--path`는 [선택된 경로](record-responses.ko.md) 안에 있어야 합니다.

본문 크기는 읽기·검색과 상세 목록에 적용합니다. 요약 정보는 잘라 읽는 문서 본문이 아닙니다. 이어 볼 때 출처와 필터를 반복합니다. 원본이나 범위가 바뀌면 기존 커서를 쓰지 말고 조회를 다시 시작하세요. 원문 재조립과 MCP 결과 전체의 별도 256 KiB 상한은 [응답 크기 안내](record-responses.ko.md)에 있습니다.

## 오래 유지할 기록 만들기

문서별로 미리 본 뒤 `--dry-run`을 빼고 실행하면 파일이 생깁니다. 일지 목록에는 실제로 만든 일지만 나옵니다.

```sh
aapb worklog new --title "CSV export verification" --topic csv-export --lang ko --date 2026-09-01 --dry-run --json

aapb worklog list --topic csv-export --month 2026-09 --page-size 5 --json
aapb knowledge new --title "CSV export contract" --topic csv-export --lang ko --dry-run --json

```

생성은 `--dry-run`이 없으면 파일을 쓰며 목록은 읽기 전용입니다. 생성에는 `--title`이 필요합니다. `--topic`은 일지의 주제와 지식 파일명을 정하며 지식의 기본 주제는 제목입니다. `--lang en|ko`는 선택한 manifest 언어보다 우선합니다. `--date YYYY-MM-DD`는 일지 생성에, `--month YYYY-MM`은 목록 필터에 사용합니다. `--repo <id>`로 등록된 구성원을 표시하거나 필터링합니다. 이 명령들의 `--record-source workspace|repo:<id>`는 공통 기록 또는 구성원의 기존 로컬 기록을 선택합니다.

`worklog list`와 `records search --month`는 같은 월 판정 규칙을 사용합니다. 파일명 앞의 유효한 날짜, 상위 `YYYY-MM` 폴더, 메타데이터 `createdAt` 순으로 판단합니다. 파일명과 폴더에 날짜가 없는 과거 기록도 메타데이터의 월로 찾을 수 있습니다. 다른 월의 파일명과 폴더는 읽기 전에 제외하며 탐색·바이트·결과 한도는 그대로 적용합니다. 기록 날짜 예시는 [오래 유지할 기록](durable-records.ko.md)에서 설명합니다.

`worklog list`는 `--page-size`, `--max-chars`, `--cursor`를 지원합니다. 생성 결과에는 실제 `path`, 템플릿 `content`, 메타데이터와 쓰기 상태가 있습니다. 생성 자체는 사실을 추론하거나 명령을 실행하지 않으므로 실제 근거로 채우세요. 고유한 일지 이름으로 동시 작성을 지원하며 기존 지식 주제는 덮어쓰지 않습니다. 월별 보관, 기존 위치, 초안 검토와 이어 읽기는 [오래 유지할 기록](durable-records.ko.md)에서 설명합니다.

## 작업 공간 관리하기

먼저 `apps/web`과 `services/api`가 있는 상위 폴더에서 첫 줄로 미리 보세요. `--dry-run`을 빼고 적용한 뒤 구성원 목록을 확인합니다. 마지막 두 줄은 서로 다른 상황에 쓰는 미리보기입니다. `worker`를 추가하려면 `services/worker` 폴더가 있어야 하고, 삭제하려면 이미 등록된 상태여야 합니다.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --records standard --exclude none --dry-run --json

aapb workspace list --json
aapb workspace check --json
aapb workspace add --id worker --path services/worker --role background --json

aapb workspace remove --id worker --json

```

`list`와 `check`는 읽기 전용입니다. `add`나 `remove`에 `--apply`를 붙여 등록 정보를 바꾸고 반환된 백업을 보관하세요. 등록을 해제해도 코드와 기록은 남습니다. [작업 공간](workspaces.ko.md)에 전체 예시가 있습니다.

## 이전과 복구

먼저 [이전 안내](migration.ko.md)를 읽고 파일을 백업하세요. 각 명령은 기본적으로 변경안을 보여 줍니다. 내용을 검토한 뒤 해당 명령에만 `--apply`를 붙이세요. 백업은 반환받은 프로젝트와 동일한 기록 출처에서 사용합니다.

| 미리보기 | 용도 |
| --- | --- |
| `aapb migrate "<project>" --json` | 기존 기록을 점검하고 필요한 변경 확인 |
| `aapb migrate rollback "<project>" --backup "<backup>" --json` | 기록 이전을 되돌릴 때 바뀌는 내용 확인 |
| `aapb migrate bootstrap-rollback "<project>" --backup "<journal>" --json` | 초기화 복구 기록으로 되돌릴 범위 확인 |

구성원의 로컬 기록만 다룰 때는 매번 `--record-source repo:<id>`를 지정하세요. 프로젝트 이름이 하위 명령과 같으면 `--project`로 경로를 전달합니다. 작업 공간 등록 정보 백업은 별도로 보관하세요.

## 선택형 MCP

`aapb mcp --project "<project>"`를 실행하기 전에 [MCP 의존성](mcp-permission-model.ko.md)을 같은 설치 위치에 추가하세요. 앱은 표준 입출력으로 `aapb_status`, `aapb_read`, `aapb_search`, `aapb_validate`를 호출합니다. 서버는 한 프로젝트에 연결하며 `--json`을 받지 않습니다.

## 이전 버전

2.x는 설치된 1.x 스킬을 그대로 둡니다. 구버전이 필요하면 [버전별 안내](versions/README.ko.md)와 [설치와 복구](lifecycle.ko.md)를 확인하세요.
