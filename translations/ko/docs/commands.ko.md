# 명령어 가이드

[전체 안내서](README.ko.md) · [English](../../../docs/commands.md)

이미 AAPB를 쓰는 프로젝트라면 이 세 줄로 지난 작업부터 확인하세요. **파일을 읽기만 합니다.** `CSV`는 찾고 싶은 단어로 바꾸세요.

```sh
aapb records status
aapb records read
aapb records search --scope working --query "CSV"
```

[프로젝트 설정](#bootstrap으로-프로젝트-기록-만들기) · [읽기와 검색](#기록-읽기와-검색) · [작업 일지 작성](#오래-유지할-기록-만들기) · [검증](#기록-상태와-검증) · [이전과 복구](#이전과-복구)

**처음이라면** CLI를 한 번 설치한 뒤, 기록을 남길 프로젝트마다 `bootstrap`을 실행하세요. `aapb`와 `ai-agent-playbook`은 같은 명령입니다.

```sh
npm install -g ai-agent-playbook
aapb --version
```

이 CLI 명령은 2.1과 2.2.0에서 쓸 수 있습니다. 2.0.x가 표시되면 GUIDE.md와 파일별 요약을 사용하기 전에 [버전별 안내](versions/README.ko.md)를 확인하세요. 실습하려면 [빠른 시작](quick-start.ko.md)을, 1.x를 사용 중이라면 [업그레이드 안내](lifecycle.ko.md)를 읽어 보세요. 소스에서 실행하려면 저장소 루트에서 `aapb` 대신 `node bin/aapb.mjs`를 쓰고 프로젝트 경로를 지정하세요.

## bootstrap으로 프로젝트 기록 만들기

**프로젝트 루트**에서 터미널을 여세요. 기존 기록이 있다면 다시 설정하기 전에 [이전 안내](migration.ko.md)를 확인하세요.

```sh
aapb bootstrap --interactive --lang ko
```

| 메뉴 | 언제 쓸까요? |
| --- | --- |
| **빠른 설정** | 새 프로젝트를 CURRENT.md, GUIDE.md와 관리 파일 두 개로 시작합니다. AGENTS.md는 그대로 두고, Git 저장소 안에서는 이 컴퓨터의 제외 규칙에 기록 폴더를 추가합니다. |
| **한 프로젝트 직접 설정** | Git 제외 규칙과 AGENTS.md 연결 여부를 직접 고릅니다. |
| **여러 저장소 함께 쓰기** | 기존 폴더를 골라 상위 폴더의 기록을 함께 씁니다. [작업 공간 예시](workspaces.ko.md)를 참고하세요. |

적용 전에 대상 폴더와 변경 내용을 확인하세요. 선택을 바꾸려면 **설정 수정하기**로 돌아가세요. 저장하지 않고 연습하려면 명령에 `--dry-run`을 붙이세요.

### 초기화 옵션

Git 프로젝트 하나에 **에이전트 지침을 연결**하려면 아래 명령으로 미리 보세요. 설정 화면에서는 **AGENTS.md에 기록 안내 추가**를 선택합니다.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang ko --dry-run
```

새 프로젝트의 기록 폴더 안에는 기본 파일 네 개가 생깁니다. `--agents link`는 별도 옵션입니다. 기록을 나만 보도록 설정해도 팀이 함께 쓰는 AGENTS.md가 바뀔 수 있습니다. 기존 파일을 수정한 경우 반환받은 복구 기록을 보관하세요.

```text
AGENTS.md
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

변경 내용이 맞으면 같은 설정을 적용하세요. 이 명령은 다시 묻지 않고 파일을 씁니다.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang ko
aapb records read
```

CURRENT.md와 여기에 연결된 기록부터 읽으세요. 근거를 어디에 저장할지 정할 때 GUIDE.md를 열고 필요한 폴더만 만드세요. 예시는 [기록 구조](structured-playbook-layout.ko.md)에서 확인하세요. 초기화 과정에서 스킬을 설치하거나 MCP 서버를 시작하지 않습니다.

manifest.json의 `recordPaths.worklogs`가 `GUIDE.md` 또는 그 아래 경로를 가리키면 파일을 쓰기 전에 설정이 멈춥니다. 아직 일지 폴더를 만들지 않았어도 마찬가지입니다. 기록을 백업하고 경로 충돌을 해결한 뒤 다시 시도하세요.

| 바꿀 항목 | 선택할 옵션 |
| --- | --- |
| 프로젝트 수 | `--kind single` 또는 `--kind workspace`. 작업 공간에서는 상위 폴더를 기준으로 `--repo-path apps/web`처럼 각 경로를 하나씩 지정합니다. |
| 기존 스크립트 | 새 프로젝트의 기본값인 `--records minimal`에도 GUIDE.md가 포함됩니다. 저장된 설정이 `standard`이거나 `--records standard`를 지정하면 `worklogs/README.md`와 `knowledge/README.md` 중 없는 파일도 만듭니다. 설정 화면에서는 이 항목을 묻지 않습니다. |
| 에이전트 지침 | `--agents preserve`는 AGENTS.md를 그대로 둡니다. `--agents link`는 안내가 없을 때 CURRENT.md와 GUIDE.md로 연결되는 간단한 지침을 추가합니다. 기존 2.0 링크는 그대로 둡니다. |
| 언어 | `--lang ko` 또는 `--lang en`으로 설정 화면과 새 문서의 언어를 고릅니다. 기존 기록은 번역하지 않습니다. |
| Git 제외 규칙 | 아래 네 가지 `--exclude` 옵션 중 하나를 고릅니다. |

기존 옵션 `--preserve-agents`와 `--local-only`는 각각 `--agents preserve`와 `--exclude local`과 같습니다. 서로 다른 선택을 동시에 지정하면 오류가 납니다.

#### Git 제외 규칙은 무엇을 고를까요?

| 옵션 | 적용 범위 |
| --- | --- |
| `--exclude local` | 현재 폴더를 포함하는 Git 저장소의 `info/exclude`에 씁니다. 연결된 worktree끼리 이 파일을 공유할 수 있습니다. |
| `--exclude shared` | `.gitignore`에 씁니다. 이 파일을 커밋하면 팀과 제외 규칙을 공유합니다. |
| `--exclude none` | 규칙을 추가하지 않습니다. AAPB가 이 대상에 만든 규칙 중 수정하지 않은 항목은 지워질 수 있습니다. |
| `--exclude global` | 사용자 제외 파일을 수정합니다. 이 파일을 읽는 모든 저장소에 영향을 줄 수 있습니다. |

**Git 저장소 밖이라면** `none`을 쓰세요. 설정 화면에서는 로컬 제외 항목을 선택할 수 없습니다. 명령에 `local`을 지정하면 기록을 만들되 제외 설정은 건너뛰고 경고를 표시합니다. AAPB는 Git 저장소를 만들지 않습니다. 저장소 안의 하위 폴더는 자체 `.git`이 없어도 로컬 제외를 쓸 수 있습니다.

다시 설정해도 직접 작성한 GUIDE.md를 비롯한 기존 기록, 구성원 목록, 사용자가 만든 규칙은 유지됩니다. AAPB가 만든 뒤 수정되지 않은 규칙만 옮깁니다. Git이 추적 중인 파일은 계속 추적합니다. AGENTS.md의 안내 표시가 손상됐거나 다른 곳을 가리킨다는 경고가 나오면 직접 확인하세요. 복구 기록이 반환되면 보관하세요.

### 키보드 조작

| 키 | 동작 |
| --- | --- |
| 방향키 또는 번호 입력 후 Enter | 단일 항목을 직접 선택 |
| Space, 이후 Enter | 포커스한 저장소 체크박스를 선택·해제. Enter는 체크한 항목만 확정 |
| `/` | 표시 이름 검색. Enter는 필터를 유지하고, 검색 입력 중 Esc는 검색을 해제하고 나옵니다. 검색해도 체크한 항목은 유지 |
| `a` | 현재 페이지에 표시된 선택 가능 항목만 전체 선택·해제 |
| `r` | 폴더를 추가로 준비한 뒤 저장소 후보 재탐색. 검색 입력 밖에서 사용 |
| Esc 또는 `b` | 가능한 경우 이전 단계로 이동. 검색 입력 밖에서 사용 |
| `q` 또는 Ctrl+C | 취소. 검색어를 입력하는 동안에는 Ctrl+C 사용. 입력이 닫혀도 쓰기 없이 취소 |

한 줄씩 입력하는 터미널에서는 번호, `1,3-5` 같은 범위 또는 선택지 이름을 입력하세요. `n`과 `p`로 페이지를 옮기고 `/검색어`로 목록을 좁힙니다. 단일 선택은 빈 줄로 확정되지 않습니다. 취소하면 파일이 바뀌지 않습니다.

### 스크립트에서 질문 건너뛰기

먼저 기본 설정을 확인하고 적용할 때만 두 번째 명령을 실행하세요.

```sh
aapb bootstrap --yes --dry-run --json
```

```sh
aapb bootstrap --yes --json
```

- `--yes`는 명시한 옵션, 저장된 설정, 기본값 순으로 적용합니다. 새 프로젝트의 기본값은 `single`, `minimal`, `preserve`, `en`이며 Git 안에서는 `local`, 밖에서는 `none`입니다.
- `--json`은 질문을 생략합니다. 질문 없이 실행할 때 `--yes`도 제외 옵션도 주지 않으면 Git 규칙을 그대로 둡니다.
- 터미널에서는 경로, `--lang`, `--dry-run`만 지정해도 안내가 열릴 수 있습니다. `--records`처럼 설정을 직접 지정하면 안내가 생략됩니다. 반드시 화면을 열려면 대화형 터미널에서 `--interactive`를 쓰세요. `--yes`나 `--json`과 함께 쓸 수 없습니다.

## 기록 읽기와 검색

CSV 내보내기 결과가 비어 있다면 CURRENT.md에 연결된 기록부터 읽으세요. 링크가 없거나 오래됐다면 목적에 맞춰 검색하세요. 대소문자를 구분하지 않고 입력한 문자열 그대로 찾습니다.

```sh
aapb records search --query "CSV" --path knowledge
aapb records search --query "CSV" --scope working --kind worklog
aapb records search --query "CSV" --scope working
aapb records search --query "CSV" --path archive
```

- 현재 적용할 결정은 `knowledge/` 바로 아래에 있는 기존 파일까지 포함해 폴더 전체에서 찾으세요. 채택 여부, 이후 대체한 결정과 근거를 대조하고, 충돌이 풀리지 않으면 그 사실을 알리세요.
- 작업 이력은 두 번째 명령으로 지정된 일지 폴더에서 찾으세요. 위치를 모르면 `--scope working`으로 CURRENT.md와 지식 문서, 작업 일지를 함께 검색하세요.
- 계획, 메모, 보고서, 과거 기록은 `archive` 자리에 실제 경로를 지정하세요. 범위와 경로를 모두 빼면 검색 가능한 텍스트 기록 전체에서 찾습니다. CSV 파일, 이미지, 압축 파일은 일지의 링크나 해당 폴더에서 직접 확인하세요.

**일반 출력은 파일별로 요약합니다**(`--view files`). 파일마다 처음 일치한 줄을 보여 주고 여러 줄이 일치하면 줄 수도 표시합니다. 줄마다 결과를 보려면 `--view results`를 쓰세요. CLI JSON의 기본값은 `results`입니다. `--json`을 붙여도 파일별로 보려면 `--view files`를 함께 지정하세요.

```sh
aapb records search --query "CSV" --scope working --view results
aapb records search --query "CSV" --scope working --view files --json
```

검색 결과의 경로로 원문을 읽으세요. 경로의 기준은 기록 폴더입니다. 예를 들어 `.ai-agent-playbook/CURRENT.md`를 읽을 때는 `CURRENT.md`만 입력합니다.

```sh
aapb records read --path CURRENT.md --start-line 1 --end-line 10
```

작업 공간에서는 공통 기록이 기본값입니다. `--record-source workspace`로 명시하거나 `--record-source repo:web`으로 등록된 web의 기존 개별 기록을 선택하세요. 상태 조회, 읽기, 검색, 검증에 같은 위치를 지정할 수 있습니다. `--repo web`은 선택한 위치 안에서 검색 결과만 좁힙니다.

<details>
<summary>줄 범위·검색 조건·다음 페이지 예시</summary>

| 명령 | 뜻 |
| --- | --- |
| `aapb records read` | 현재 플레이북의 CURRENT.md를 기본 본문 크기로 출력 |
| `aapb records read --path knowledge/decisions/api.md --json` | 실제 존재하는 기록을 원본·이어 읽기 정보와 함께 읽기 |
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
| `--query` | 검색에 필수 | UTF-16 기준 1,000단위 이내의 일반 문자열. 같은 줄에서 여러 번 일치해도 한 줄로 셉니다. |
| `--start-line`, `--end-line` | 선택 사항. 줄 번호는 1부터 | 처음 읽을 때 포함할 줄 범위 |
| `--max-chars` | 기본 12,000, 최대 100,000 | UTF-16 단위의 본문 크기. 앱 토큰 수가 아님 |
| `--page-size` | 기본 20개, 최대 100개 | 상태, 검증, 작업 일지 목록 |
| `--max-results` | 기본 20, 최대 100 | 보기 방식에 따라 한 페이지에 표시할 파일 수, 일치한 줄 수 또는 경고 수 |
| `--cursor` | 결과에서 받은 값 | 값을 고치지 않고 다음 부분 요청 |
| `--view` | 작업별 기본값이 다름 | 요약, 상세 항목, 경고 중 선택 |

`--scope working`을 쓰면 [검색 대상 폴더](record-responses.ko.md) 안의 경로만 허용됩니다. 다음 페이지를 요청할 때는 반환된 커서와 함께 같은 기록 위치, 검색어, 보기 방식, 조건을 지정하세요. 파일이나 범위가 바뀌면 처음부터 다시 검색하세요. 결과가 부족하면 `scan.complete`, 경고, 다음 페이지를 확인한 뒤 필요에 따라 검색 범위를 넓히세요. 본문 한도는 텍스트와 상세 목록에 적용됩니다. MCP는 전체 응답에도 256 KiB 한도가 있습니다.

</details>

## 오래 유지할 기록 만들기

**오늘 무엇을 확인했나요?** 작업 일지를 만드세요. 표시된 파일을 열어 실제 실행한 명령과 결과, 다음 할 일을 적으세요. 실행할 때마다 새 초안이 생깁니다.

```sh
aapb worklog new --title "빈 CSV 내보내기 검증" --topic csv-export --lang ko
aapb worklog list --topic csv-export
```

**다음 달에도 지켜야 할 규칙인가요?** 지식 문서에 결정을 남기세요. 같은 주제의 파일이 있으면 직접 수정하세요. AAPB는 기존 파일을 덮어쓰지 않습니다.

```sh
aapb knowledge new --title "CSV 열 이름 표기 규칙" --topic csv-export --lang ko
```

두 `new` 명령 모두 **바로 파일을 만듭니다.** 경로와 본문을 미리 보려면 `--dry-run --json`을 붙이세요. 위 지식 문서 예시는 `knowledge/csv-export.md`를 만듭니다. 편집기로 `knowledge/decisions/`에 결정문을 직접 작성해도 됩니다. 내용을 채운 뒤 CURRENT.md에 근거 링크를 남기세요. [작업 일지와 지식 문서 예시](durable-records.ko.md)도 참고하세요.

<details>
<summary>날짜·주제·저장소 표시</summary>

- `--title`은 필수입니다. `--topic`은 일지의 주제와 지식 문서의 파일명을 정합니다. 지식 문서에서 생략하면 제목을 씁니다. `--lang en` 또는 `--lang ko`로 저장된 언어를 바꿔 쓸 수 있습니다.
- 일지를 만들 때는 `--date YYYY-MM-DD`로 날짜를, 목록에서는 `--month YYYY-MM`으로 월을 지정하세요. 목록과 검색은 파일명 앞의 날짜, 상위 월별 폴더, 생성 시각 `createdAt` 순서로 판단합니다. 다른 월은 읽기 전에 건너뛸 수 있습니다. 탐색량과 결과 수 한도는 그대로 적용됩니다.
- `--repo <id>`로 구성원을 표시하거나 목록을 좁힙니다. `--record-source`로 공통 기록이나 구성원의 기존 기록을 선택합니다. 긴 목록을 나눠 읽을 때는 `--page-size`, `--max-chars`, `--cursor`를 사용하세요.

</details>

## 기록 상태와 검증

```sh
aapb records validate
aapb records validate --view warnings --json
```

발견한 문제가 0건이어도 검사가 끝까지 진행됐는지 확인하세요. 용량이 큰 파일을 건너뛰면 검사가 불완전할 수 있습니다. `managed-modified`는 의도적으로 수정한 파일에도 표시될 수 있으니 덮어쓰기 전에 내용을 비교하세요. 링크와 JSON, 관리 파일을 검사할 뿐 앱을 실행하거나 과거 기록의 사실 여부를 판단하지 않으므로 `runtimeVerified: false`는 정상입니다.

<details>
<summary>기록·구성원·문제·경고 목록 보기</summary>

| 명령 | 뜻 |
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

</details>

## 작업 공간 관리하기

`apps/web`과 `services/api`가 있는 상위 폴더에서 다음 명령으로 공통 기록 설정을 미리 보세요. [작업 공간 안내](workspaces.ko.md)에서 실제 적용과 등록 확인, 코드를 지우지 않고 구성원만 추가하거나 해제하는 방법을 확인할 수 있습니다.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --dry-run --json
```

## 이전과 복구

먼저 [이전 안내](migration.ko.md)를 읽고 파일을 백업하세요. 각 명령은 기본적으로 변경안을 보여 줍니다. 내용을 검토한 뒤 해당 명령에만 `--apply`를 붙이세요. 백업은 반환받은 프로젝트와 동일한 기록 출처에서 사용합니다.

| 미리보기 | 용도 |
| --- | --- |
| `aapb migrate "<project>" --json` | 기존 기록을 점검하고 필요한 변경 확인 |
| `aapb migrate rollback "<project>" --backup "<backup>" --json` | 기록 이전을 되돌릴 때 바뀌는 내용 확인 |
| `aapb migrate bootstrap-rollback "<project>" --backup "<journal>" --json` | 초기화 복구 기록으로 되돌릴 범위 확인 |

구성원의 로컬 기록만 다룰 때는 매번 `--record-source repo:<id>`를 지정하세요. 프로젝트 이름이 하위 명령과 같으면 `--project`로 경로를 전달합니다. 작업 공간 등록 정보 백업은 별도로 보관하세요.

## 선택형 MCP

[MCP 설정](mcp-permission-model.ko.md)에 따라 도구 폴더 한 곳에 AAPB, SDK, Zod를 함께 설치하고 앱을 그 실행 파일에 연결하세요. 앱은 표준 입출력으로 `aapb_status`, `aapb_read`, `aapb_search`, `aapb_validate`를 호출합니다. 서버는 시작할 때 한 프로젝트에 연결하며 `--json`을 받지 않습니다.

[2.2.0](versions/2.2.0.ko.md)에서도 서버 실행 명령은 `aapb mcp`입니다. 검색 결과는 기본적으로 파일마다 한 항목씩 표시하고, 완료한 검사의 통계는 요약합니다. 앱이 일치한 줄마다 항목 하나를 받아야 한다면 `"view":"results"`를 명시하세요. CLI JSON의 기본값은 계속 줄별 보기입니다.

## 명령 문법과 프로젝트 선택

- 현재 폴더를 쓸 때는 경로를 생략하거나 `.`을 쓰세요. 다른 폴더를 보려면 `aapb records status "<project>"`와 `aapb records status --project "<project>"` 중 한 방식만 쓰세요. `<project>`는 실제 경로로 바꾸세요. 상대 경로는 터미널의 현재 폴더를 기준으로 합니다.
- 등록된 구성원 폴더 안이라면 공통 작업 공간을 찾습니다. 그 밖에는 지정한 폴더에서만 기록을 찾습니다. Git 제외 규칙을 확인해도 기록이 Git 루트로 옮겨지지 않습니다.
- 도움말의 대괄호는 생략할 수 있는 부분을 뜻합니다. 괄호 자체는 입력하지 마세요. `--dry-run`은 단독으로 쓰고 `--path CURRENT.md`처럼 값이 필요한 옵션에는 값을 붙이세요.

## 공통 옵션과 결과

```sh
aapb --help
aapb records
aapb records search --help
```

`aapb help records search`로도 검색 도움말을 열 수 있습니다. 총수와 경고, 다음 결과를 요청할 때 필요한 커서를 확인하려면 `--json`을 붙이세요.

| 작업 | 미리보기 | 실제 변경 |
| --- | --- | --- |
| `bootstrap`, `worklog new`, `knowledge new` | `--dry-run` 추가 | `--dry-run` 생략 |
| `workspace add`, `workspace remove`, 이전과 복구 | 기본 동작 | `--apply` 추가 |
| `records`, `worklog list`, `workspace list`, `workspace check` | 읽기 전용 | 변경 없음 |

`--apply`와 `--dry-run`은 함께 쓸 수 없습니다. 종료 코드는 성공하면 `0`, 실패하거나 충돌하면 `1`, 종료된 구형 명령은 `2`입니다. 설정을 취소하면 파일을 쓰지 않아도 `0`일 수 있습니다. 다시 실행하기 전에 결과를 확인하세요.

## 이전 버전

2.x는 설치된 1.x 스킬을 그대로 둡니다. 구버전이 필요하면 [버전별 안내](versions/README.ko.md)와 [설치와 복구](lifecycle.ko.md)를 확인하세요.
