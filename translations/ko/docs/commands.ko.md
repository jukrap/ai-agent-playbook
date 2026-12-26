<a name="명령어-가이드"></a>

# CLI 명령어

[전체 안내서](README.ko.md) · [English](../../../docs/commands.md)

프로젝트 루트에서 다음 명령을 실행하면 기록 위치와 `CURRENT.md` 내용을 확인하고 이전 작업을 검색할 수 있습니다. 세 명령 모두 파일을 변경하지 않습니다. `로그인`은 찾을 단어로 바꾸세요.

```sh
aapb records status
aapb records read
aapb records search --scope working --query "로그인"
```

[읽기와 검색](#기록-읽기와-검색) · [기록 작성](#오래-유지할-기록-만들기) · [검증](#기록-상태와-검증) · [프로젝트 설정](#bootstrap으로-프로젝트-기록-만들기) · [이전과 복구](#이전과-복구)

프로젝트에 처음 기록을 만들 때는 CLI를 설치한 뒤 프로젝트 폴더에서 [bootstrap](#bootstrap으로-프로젝트-기록-만들기)을 실행합니다. 처음부터 따라 하려면 [빠른 시작](quick-start.ko.md)을 참고합니다.

```sh
npm install -g ai-agent-playbook
aapb --version
```

`aapb`와 `ai-agent-playbook`은 같은 CLI를 실행합니다. 아래 주요 명령은 2.1과 2.2.0에서 사용할 수 있습니다. 2.0.x에서 GUIDE.md나 파일별 요약의 지원 여부는 [버전별 안내](versions/README.ko.md)를, 1.x에서 업그레이드하는 방법은 [설치와 복구](lifecycle.ko.md)를 확인합니다. 소스에서 실행하려면 저장소 루트에서 `aapb` 대신 `node bin/aapb.mjs`를 입력하고 프로젝트 경로를 지정합니다.

## 기록 읽기와 검색

`CURRENT.md`와 연결된 문서를 먼저 확인하세요. 추가 자료가 필요하면 아래 표에서 검색 범위를 선택하세요. 검색할 때는 입력한 문자열을 그대로 사용하며 대소문자는 구분하지 않습니다.

| 찾을 기록 | 명령 |
| --- | --- |
| 결정 | `aapb records search --query "로그인" --path knowledge` |
| 확인 또는 변경 이력 | `aapb records search --query "로그인" --scope working --kind worklog` |
| 위치를 모르는 현재 작업 기록 | `aapb records search --query "로그인" --scope working` |
| 지난 기록, 계획 또는 보고서 | `aapb records search --query "로그인" --path archive` |

결정은 `knowledge/` 바로 아래에 있는 파일도 포함해 폴더 전체에서 찾습니다. 원문에서 채택 여부, 이후 대체한 결정, 아직 풀리지 않은 충돌을 확인합니다. `archive`는 실제 경로로 바꿉니다. 범위와 경로를 모두 생략하면 검색 가능한 텍스트 기록 전체에서 찾습니다. 이미지나 CSV 같은 첨부 파일은 일지의 링크나 파일 탐색기에서 엽니다.

일반 출력은 파일별로 처음 일치한 줄을 보여 줍니다. 여러 줄에서 일치하면 줄 수도 표시합니다. CLI JSON은 일치한 줄마다 한 항목을 반환합니다. 다른 방식으로 보려면 보기를 직접 지정합니다.

```sh
aapb records search --query "로그인" --scope working --view results
aapb records search --query "로그인" --scope working --view files --json
```

검색 결과에 나온 경로로 원문을 읽습니다. 기준은 기록 폴더입니다. 예를 들어 `.ai-agent-playbook/CURRENT.md`는 `CURRENT.md`로 지정합니다. 같은 검색을 시험할 기록은 [로그인 예시](../examples/continuity/README.ko.md)에 있습니다.

```sh
aapb records read --path CURRENT.md --start-line 1 --end-line 10
```

작업 공간에서는 공통 기록이 기본값입니다. `--record-source workspace`로 명시하거나 `--record-source repo:web`으로 등록된 `web` 구성원의 기존 기록을 선택합니다. 상태 조회, 읽기, 검색, 검증에 같은 위치를 지정할 수 있습니다. `--repo web`은 선택한 위치 안에서 검색 결과만 좁힙니다.

<details>
<summary>줄 범위·검색 조건·다음 페이지 예시</summary>

| 명령 | 뜻 |
| --- | --- |
| `aapb records read` | 선택한 기록 폴더의 CURRENT.md를 기본 본문 한도까지 출력 |
| `aapb records read --path knowledge/decisions/authentication.ko.md --json` | 기록 본문, 원본 정보, 이어 읽기 정보 확인 |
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
| `--path` | 읽기 기본값 CURRENT.md, 검색 기본값은 필터 없음 | 기록 폴더 기준으로 파일 읽기 또는 파일과 하위 폴더로 검색 범위 제한 |
| `--repo` | 선택적 검색 필터 | 파일에 표시된 구성원, `repos/<id>/` 경로 또는 선택한 구성원의 기존 기록에 일치하는 결과만 표시 |
| `--month` | 검색 필터 | `YYYY-MM` 형식. 작업 일지만 찾으려면 `--kind worklog`도 지정합니다. |
| `--kind` | 선택적 검색 필터 | `current`, `knowledge`, `worklog`, `other` |
| `--scope working` | 검색과 검증에서 선택 | 기록 루트의 `CURRENT.md`와 `knowledge/`, 작업 일지 폴더 한 곳으로 범위 제한 |
| `--record-source` | `workspace` | 공통 기록 또는 `repo:<id>`로 구성원의 기존 로컬 기록 선택 |
| `--query` | 검색에 필수 | UTF-16 기준 1,000단위 이내의 일반 문자열. 같은 줄에서 여러 번 일치해도 한 줄로 셉니다. |
| `--start-line`, `--end-line` | 선택 사항, 1~1,000,000 | 첫 요청에서 읽을 줄 범위. 시작 줄과 끝 줄을 모두 포함 |
| `--max-chars` | 기본 12,000, 최대 100,000 | UTF-16 단위의 본문 크기 |
| `--page-size` | 기본 20개, 최대 100개 | 상태, 검증, 작업 일지 목록 |
| `--max-results` | 기본 20, 최대 100 | 보기 방식에 따라 한 페이지에 표시할 파일 수, 일치한 줄 수 또는 경고 수 |
| `--cursor` | 결과에서 받은 값 | 값을 고치지 않고 다음 부분 요청 |
| `--view` | 작업별 기본값이 다름 | 요약, 상세 항목, 경고 중 선택 |

검색에 `--scope working`을 쓰면 `--path`에는 [검색 대상 경로](record-responses.ko.md) 안의 경로만 지정할 수 있습니다. 다음 페이지를 요청할 때는 반환된 커서와 함께 같은 기록 위치, 검색어, 범위, 보기 방식, 조건을 지정합니다. 파일, 범위 또는 보기 방식이 바뀌면 처음부터 다시 요청합니다. 결과가 부족하면 `scan.complete`, 경고, 다음 페이지를 확인한 뒤 필요에 따라 검색 범위를 넓힙니다. MCP 결과 전체에 적용되는 별도 256 KiB 한도는 [응답 형식과 한도](record-responses.ko.md)에서 확인할 수 있습니다.

</details>

## 오래 유지할 기록 만들기

확인, 변경, 인계 내용은 작업 일지에 남깁니다. 실행할 때마다 새 초안이 생깁니다. 결과에 표시된 파일을 열어 실행한 명령과 확인한 결과, 다음 할 일을 적습니다.

```sh
aapb worklog new --title "로그인 후 이동 경로 확인" --topic login --lang ko
aapb worklog list --topic login
```

이후에도 적용할 결정은 지식 문서에 남깁니다. AAPB는 같은 주제의 파일을 덮어쓰지 않으므로 이미 파일이 있으면 직접 편집합니다.

```sh
aapb knowledge new --title "로그인 후 이동 경로 규칙" --topic login --lang ko
```

두 `new` 명령은 바로 파일을 만듭니다. 경로와 본문을 미리 보려면 `--dry-run --json`을 붙입니다. 위 지식 문서 예시는 `knowledge/login.md`를 만듭니다. 편집기로 `knowledge/decisions/`에 결정문을 직접 작성해도 됩니다. 내용을 채운 뒤 CURRENT.md에 근거 링크를 남깁니다. [작업 일지와 지식 문서 예시](durable-records.ko.md)도 참고합니다.

<details>
<summary>날짜·주제·저장소 표시</summary>

- `--title`은 필수입니다. `--topic`은 일지의 주제와 지식 문서의 파일명을 정합니다. 지식 문서에서 생략하면 제목을 씁니다. `--lang en` 또는 `--lang ko`로 이번에 만들 문서의 언어를 지정합니다.
- 일지를 만들 때는 `--date YYYY-MM-DD`로 날짜를, 목록에서는 `--month YYYY-MM`으로 월을 지정합니다. 목록과 검색은 파일명 앞의 날짜, 상위 월별 폴더, 생성 시각 `createdAt` 순서로 판단합니다. 다른 월은 읽기 전에 건너뛸 수 있습니다. 탐색량과 결과 수 한도는 그대로 적용됩니다.
- `--repo <id>`로 구성원을 표시하거나 목록을 좁힙니다. `--record-source`로 공통 기록이나 구성원의 기존 기록을 선택합니다. 긴 목록을 나눠 읽을 때는 `--page-size`, `--max-chars`, `--cursor`를 사용합니다.

</details>

## 기록 상태와 검증

```sh
aapb records status --json
aapb records validate
aapb records validate --view warnings --json
```

`records status`는 기록 폴더, 시작 문서, 기록 목록 정보를 보여 줍니다. `records validate`는 링크, JSON, 관리 파일을 검사합니다. 문제 수와 `scan.complete`를 함께 확인합니다. 문제가 0건이어도 한도를 넘는 파일을 건너뛰었다면 검사가 불완전할 수 있습니다. `managed-modified`가 표시된 파일은 교체하기 전에 저장된 내용과 비교합니다. `runtimeVerified: false`는 기록만 검사했음을 뜻합니다. 앱의 동작과 과거 기록의 사실 여부는 검사 범위 밖입니다.

[2.4.0](versions/2.4.0.ko.md)에서 `--scope working`을 지정하면 `CURRENT.md`, `knowledge/`, 선택된 작업 일지 폴더와 그 범위 안에 있는 관리 파일을 검사합니다. 옵션을 생략하면 선택한 기록 출처 전체를 검사합니다. `--view other-issues`는 `managed-modified`를 뺀 문제 목록을 보여 줍니다. 총수, 경고, 완료 여부, 종료 상태는 선택한 범위를 기준으로 합니다. 범위나 보기를 바꾸면 커서를 빼고 첫 페이지부터 요청합니다. [검증 응답 필드](record-responses.ko.md#검증-범위와-문제-목록)를 참고하세요.

설치 목록에 있는 파일이 너무 커서 검사를 마치지 못했다면 `aapb records validate --hash-large --json`으로 다시 확인하세요. `scan.largeManaged`에서 설치 당시와 일치한 파일, 달라진 파일, 비교할 수 없었던 파일의 수를 확인할 수 있습니다. 해시가 일치해도 본문 검사는 여전히 불완전합니다.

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
| `aapb records validate --scope working --view other-issues --json` | 작업 범위를 검사하고 `managed-modified`를 제외한 문제 목록 확인 |
| `aapb records validate --hash-large --json` | 대형 관리 파일의 해시 비교 결과를 `scan.largeManaged`에서 확인 |
| `aapb records validate --view warnings --json` | 건너뛰거나 읽지 못한 범위 등의 경고 확인 |
| `aapb records validate --view issues --cursor "<cursor>" --json` | 전체 실패 상태와 총수를 유지하며 문제 이어 보기 |

</details>

## bootstrap으로 프로젝트 기록 만들기

프로젝트 루트에서 설정 안내를 엽니다. 기존 기록이 있다면 [이전 안내](migration.ko.md)를 먼저 확인합니다.

```sh
aapb bootstrap --interactive --lang ko
```

| 설정 방식 | 결과 |
| --- | --- |
| **빠른 설정** | CURRENT.md, GUIDE.md와 관리 파일 두 개를 만듭니다. Git 저장소 안에서는 로컬 제외를 적용하고, 밖에서는 제외 규칙을 만들지 않습니다. AGENTS.md는 그대로 둡니다. |
| **한 프로젝트 직접 설정** | Git 제외 규칙과 AGENTS.md 연결 여부를 직접 고릅니다. |
| **여러 저장소 함께 쓰기** | 기존 폴더를 골라 상위 폴더의 기록을 함께 씁니다. [작업 공간 예시](workspaces.ko.md)를 참고합니다. |

확인 화면에서 대상 폴더와 변경 내용을 검토합니다. 선택을 바꾸려면 **설정 수정하기**로 돌아갑니다. 파일을 쓰지 않고 미리 보려면 `--dry-run`을 붙입니다.

### 초기화 옵션

Git 프로젝트 하나의 AGENTS.md에 기록 링크를 추가하려면 설정 화면에서 **AGENTS.md에 기록 안내 추가**를 고르거나 다음 명령으로 미리 봅니다.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang ko --dry-run
```

새 프로젝트의 기록 폴더에는 기본 파일 네 개가 생깁니다. `--agents link`를 지정하면 기록 폴더를 로컬에서 제외해도 Git이 추적 중인 AGENTS.md가 바뀔 수 있습니다. 복구 기록이 반환되면 보관합니다.

```text
AGENTS.md
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

미리 본 설정을 적용할 때는 `--dry-run`을 뺍니다. 다음 명령은 다시 묻지 않고 파일을 씁니다.

```sh
aapb bootstrap --kind single --agents link --exclude local --lang ko
aapb records read
```

CURRENT.md에서 기록을 읽기 시작합니다. 근거를 저장할 위치는 GUIDE.md에서 확인하고 폴더는 필요할 때 만듭니다. 예시는 [기록 구조](structured-playbook-layout.ko.md)를 참고합니다. 스킬 설치와 MCP 서버 실행은 초기화와 별개입니다.

manifest.json의 `recordPaths.worklogs`가 `GUIDE.md` 또는 그 아래 경로를 가리키면 파일을 쓰기 전에 설정이 멈춥니다. 아직 일지 폴더를 만들지 않았어도 마찬가지입니다. 기록을 백업하고 경로 충돌을 해결한 뒤 다시 시도합니다.

| 바꿀 항목 | 선택할 옵션 |
| --- | --- |
| 프로젝트 수 | `--kind single` 또는 `--kind workspace`. 작업 공간에서는 상위 폴더를 기준으로 `--repo-path apps/web`처럼 각 경로를 하나씩 지정합니다. |
| 기록 구조 | 새 프로젝트의 기본값인 `--records minimal`에도 GUIDE.md가 포함됩니다. 저장된 설정이 `standard`이거나 `--records standard`를 지정하면 `worklogs/README.md`와 `knowledge/README.md` 중 없는 파일도 만듭니다. 설정 화면에서는 이 항목을 묻지 않습니다. |
| 에이전트 지침 | `--agents preserve`는 AGENTS.md를 그대로 둡니다. `--agents link`는 안내가 없을 때 CURRENT.md와 GUIDE.md로 연결되는 간단한 지침을 추가합니다. 기존 2.0 링크는 그대로 둡니다. |
| 언어 | `--lang ko` 또는 `--lang en`으로 설정 화면과 새 문서의 언어를 고릅니다. 기존 기록은 번역하지 않습니다. |
| Git 제외 규칙 | 네 가지 [Git 제외 방식](#git-제외-규칙) 중 하나를 고릅니다. |

기존 옵션 `--preserve-agents`와 `--local-only`는 각각 `--agents preserve`와 `--exclude local`과 같습니다. 서로 다른 선택을 동시에 지정하면 오류가 납니다.

<a name="git-제외-규칙은-무엇을-고를까요"></a>

#### Git 제외 규칙

| 옵션 | 적용 범위 |
| --- | --- |
| `--exclude local` | 현재 폴더를 포함하는 Git 저장소의 `info/exclude`에 씁니다. 연결된 worktree끼리 이 파일을 공유할 수 있습니다. |
| `--exclude shared` | `.gitignore`에 씁니다. 이 파일을 커밋하면 팀과 제외 규칙을 공유합니다. |
| `--exclude none` | 규칙을 추가하지 않습니다. AAPB가 이 대상에 만든 규칙 중 수정하지 않은 항목은 지워질 수 있습니다. |
| `--exclude global` | 사용자 제외 파일을 수정합니다. 이 파일을 읽는 모든 저장소에 영향을 줄 수 있습니다. |

Git 저장소 밖에서는 `none`을 사용합니다. 설정 화면에서는 로컬 제외 항목을 선택할 수 없습니다. 명령에 `local`을 지정하면 기록을 만들되 제외 설정은 건너뛰고 경고를 표시합니다. AAPB는 Git 저장소를 만들지 않습니다. 저장소 안의 하위 폴더는 자체 `.git`이 없어도 로컬 제외를 쓸 수 있습니다.

설정을 다시 실행해도 기존 기록과 직접 작성한 GUIDE.md, 구성원 목록, 사용자가 만든 규칙은 유지됩니다. AAPB가 만든 제외 규칙 중 수정되지 않은 항목만 옮길 수 있습니다. Git은 이미 추적 중인 파일을 계속 추적합니다. AGENTS.md의 안내 표시가 손상됐거나 다른 기록을 가리킨다는 경고가 나오면 직접 확인해 수정합니다.

### 키보드 조작

| 키 | 동작 |
| --- | --- |
| 방향키 또는 번호 입력 후 Enter | 단일 항목을 직접 선택 |
| Space, 이후 Enter | 커서가 있는 저장소를 선택하거나 해제합니다. Enter는 선택한 항목을 확정합니다. |
| `/` | 표시 이름 검색. Enter는 필터를 유지하고, 검색 입력 중 Esc는 검색을 해제하고 나옵니다. 검색해도 체크한 항목은 유지 |
| `a` | 현재 페이지에 표시된 선택 가능 항목만 전체 선택·해제 |
| `r` | 폴더를 추가로 준비한 뒤 저장소 후보 재탐색. 검색 입력 밖에서 사용 |
| Esc 또는 `b` | 가능한 경우 이전 단계로 이동. 검색 입력 밖에서 사용 |
| `q` 또는 Ctrl+C | 취소. 검색어를 입력하는 동안에는 Ctrl+C 사용. 입력이 닫혀도 쓰기 없이 취소 |

한 줄씩 입력하는 터미널에서는 번호, `1,3-5` 같은 범위 또는 선택지 이름을 입력합니다. `n`과 `p`로 페이지를 옮기고 `/검색어`로 목록을 좁힙니다. 단일 선택은 빈 줄로 확정되지 않습니다. 취소하면 파일이 바뀌지 않습니다.

### 스크립트에서 질문 건너뛰기

먼저 기본 설정을 확인하고 적용할 때만 두 번째 명령을 실행합니다.

```sh
aapb bootstrap --yes --dry-run --json
```

```sh
aapb bootstrap --yes --json
```

- `--yes`는 명시한 옵션, 저장된 설정, 기본값 순으로 적용합니다. 새 프로젝트의 기본값은 `single`, `minimal`, `preserve`, `en`이며 Git 안에서는 `local`, 밖에서는 `none`입니다.
- `--json`을 쓰거나 입출력을 파이프로 연결하면 질문 없이 파일을 만들 수 있습니다. `--yes`와 제외 옵션을 모두 생략하면 기존 Git 규칙을 그대로 두므로 새 기록이 Git에 표시될 수 있습니다.
- 터미널에서는 경로, `--lang`, `--dry-run`만 지정해도 안내가 열릴 수 있습니다. `--records`처럼 설정을 직접 지정하면 안내가 생략됩니다. 반드시 화면을 열려면 대화형 터미널에서 `--interactive`를 씁니다. `--yes`나 `--json`과 함께 쓸 수 없습니다.

## 작업 공간 관리하기

기존 `apps/web`과 `services/api`가 있는 상위 폴더에서 공통 기록 설정을 미리 봅니다. 설정 적용, 등록 확인, 구성원 추가와 해제는 [작업 공간 안내](workspaces.ko.md)를 참고합니다. 구성원을 해제하면 등록 정보만 바뀌고 파일은 남습니다.

```sh
aapb bootstrap --kind workspace --repo-path apps/web --repo-path services/api --exclude none --dry-run --json
```

## 이전과 복구

먼저 [이전 안내](migration.ko.md)를 읽고 파일을 백업합니다. 각 명령은 기본적으로 변경안을 보여 줍니다. 내용을 검토한 뒤 해당 명령에만 `--apply`를 붙입니다. 백업은 반환받은 프로젝트와 동일한 기록 출처에서 사용합니다.

| 미리보기 | 용도 |
| --- | --- |
| `aapb migrate "<project>" --json` | 기존 기록을 점검하고 필요한 변경 확인 |
| `aapb migrate rollback "<project>" --backup "<backup>" --json` | 기록 이전을 되돌릴 때 바뀌는 내용 확인 |
| `aapb migrate bootstrap-rollback "<project>" --backup "<journal>" --json` | 초기화 복구 기록으로 되돌릴 범위 확인 |

구성원의 로컬 기록만 다룰 때는 매번 `--record-source repo:<id>`를 지정합니다. 프로젝트 폴더 이름이 `layout`, `rollback`, `bootstrap-rollback` 중 하나라면 `--project`로 경로를 전달합니다. 작업 공간 등록 정보 백업은 별도로 보관합니다.

<a name="선택형-mcp"></a>

## MCP 연결

[MCP 설정](mcp-permission-model.ko.md)에 따라 도구 폴더 한 곳에 AAPB, SDK, Zod를 함께 설치하고 앱을 그 실행 파일에 연결합니다. 앱은 표준 입출력으로 `aapb_status`, `aapb_read`, `aapb_search`, `aapb_validate`를 호출합니다. 시작할 때 프로젝트를 지정하고 `--json`은 생략합니다.

[2.2.0](versions/2.2.0.ko.md)에서도 서버 실행 명령은 `aapb mcp`입니다. 검색 결과는 기본적으로 파일마다 한 항목씩 표시하고, 완료한 검사의 통계는 요약합니다. 앱이 일치한 줄마다 항목 하나를 받아야 한다면 `"view":"results"`를 명시합니다. CLI JSON의 기본값은 계속 줄별 보기입니다.

## 명령 문법과 프로젝트 선택

- 현재 폴더를 쓸 때는 경로를 생략하거나 `.`을 씁니다. 다른 폴더를 보려면 `aapb records status "<project>"`와 `aapb records status --project "<project>"` 중 한 방식만 씁니다. `<project>`는 실제 경로로 바꿉니다. 상대 경로는 터미널의 현재 폴더를 기준으로 합니다.
- 등록된 구성원 폴더 안이라면 공통 작업 공간을 찾습니다. 그 밖에는 지정한 폴더에서만 기록을 찾습니다. Git 제외 규칙을 확인해도 기록이 Git 루트로 옮겨지지 않습니다.
- 도움말의 대괄호는 생략할 수 있는 부분을 뜻합니다. 실제 명령에서는 괄호를 뺍니다. `--dry-run`은 값 없이 쓰고, `--path` 뒤에는 `CURRENT.md`처럼 값을 지정합니다.

## 공통 옵션과 결과

```sh
aapb --help
aapb records
aapb records search --help
```

`aapb help records search`로도 검색 도움말을 열 수 있습니다. 총수와 경고, 다음 결과를 요청할 때 필요한 커서를 확인하려면 `--json`을 붙입니다.

| 작업 | 미리보기 | 실제 변경 |
| --- | --- | --- |
| `bootstrap`, `worklog new`, `knowledge new` | `--dry-run` 추가 | `--dry-run` 생략 |
| `workspace add`, `workspace remove`, 이전과 복구 | 기본 동작 | `--apply` 추가 |
| `records`, `worklog list`, `workspace list`, `workspace check` | 읽기 전용 | 변경 없음 |

`--apply`와 `--dry-run`은 함께 쓸 수 없습니다. 종료 코드는 성공하면 `0`, 실패하거나 충돌하면 `1`, 종료된 구형 명령은 `2`입니다. 설정을 취소하면 파일을 쓰지 않아도 `0`일 수 있습니다. 다시 실행하기 전에 결과를 확인합니다.

## 이전 버전

설치된 1.x 스킬은 2.x와 별도로 관리합니다. 구버전이 필요하면 [버전별 안내](versions/README.ko.md)와 [설치와 복구](lifecycle.ko.md)를 확인합니다.
