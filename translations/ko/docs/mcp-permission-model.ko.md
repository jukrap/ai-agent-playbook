# MCP 설정과 권한

[전체 안내서](README.ko.md) · [English](../../../docs/mcp-permission-model.md)

AAPB를 MCP 클라이언트에 연결하면 프로젝트 기록의 상태를 확인하고, 기록을 읽고 검색하고 검증할 수 있습니다. 서버는 표준 입출력으로 읽기 전용 도구 네 개를 제공합니다. 기록 파일을 직접 열거나 [CLI](commands.ko.md)로도 같은 작업을 할 수 있습니다.

[설치](#한곳에-설치하기) · [연결](#앱에서-연결하기) · [동작 확인](#연결-확인) · [권한](#읽을-수-있는-범위와-출력) · [문제 해결](#문제-해결)

## 연결 전에 확인하기

터미널에서 프로젝트의 절대 경로를 확인하고 그 폴더에서 다음 명령을 실행합니다. 연결 후 비교할 수 있도록 `sha256` 값과 `CURRENT.md`에서 이 프로젝트를 구분할 만한 문장을 확인해 두세요.

```sh
aapb records status --json
aapb records read --json
```

아직 기록이 없다면 [빠른 시작](quick-start.ko.md)을 참고합니다. CLI 설치와 프로젝트 초기화를 마친 뒤 앱에서 MCP를 별도로 설정합니다.

## 한곳에 설치하기

지원 중인 Node.js LTS 버전을 사용합니다. CLI는 Node.js 18 이상에서 실행됩니다. 2.2.0에서 시험한 MCP 의존성 중 `@hono/node-server` 2.2.0은 Node.js 22.12.0 이상이 필요합니다.

프로젝트 폴더 밖에 도구 전용 폴더를 만듭니다. 설치한 뒤에는 폴더 위치를 유지하세요. `ai-agent-playbook-2.2.0.tgz`와 `SHA256SUMS.txt`를 그곳에 내려받습니다. 설치하기 전에 압축 파일의 SHA-256이 체크섬 파일의 값과 같은지 확인합니다. [AAPB 2.2.0 릴리스](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0)

전역 CLI를 설치했더라도 도구 폴더에서 다음 명령을 실행합니다. 폴더에 이미 package.json이 있으면 `npm init -y`를 생략합니다.

```sh
node --version
npm init -y
npm install --ignore-scripts --save-exact ./ai-agent-playbook-2.2.0.tgz "@modelcontextprotocol/sdk@^1.29.0" "zod@^3.25.76"
node ./node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

마지막 명령에 `2.2.0`이 표시되어야 합니다. 이 명령은 방금 설치한 파일을 확인합니다. 전역 `aapb`는 다른 설치본을 실행할 수 있습니다.

2.1 응답 형식을 유지하려면 별도 도구 폴더에서 압축 파일 경로를 `ai-agent-playbook@2.1.0`으로 바꿔 설치합니다. `@2` 범위를 지정하면 이후 버전이 선택될 수 있습니다. [2.2.0 변경 사항과 복구 방법](versions/2.2.0.ko.md)을 참고합니다.

다음 두 명령으로 앱에 입력할 절대 경로를 확인합니다.

```sh
node -p "process.execPath"
node -p "require.resolve('./node_modules/ai-agent-playbook/bin/aapb.mjs')"
```

## 앱에서 연결하기

앱의 MCP 설정에 `stdio` 서버를 추가합니다. 경로에 공백이 있어도 경로 전체를 인자 하나로 입력합니다.

| 항목 | 값 |
| --- | --- |
| 실행 명령 | 첫 번째 명령으로 확인한 Node 실행 파일의 절대 경로 |
| 인자 1 | 두 번째 명령으로 확인한 `bin/aapb.mjs`의 절대 경로 |
| 인자 2 | `mcp` |
| 인자 3 | `--project` |
| 인자 4 | 프로젝트 폴더의 절대 경로 |

앱이 프로젝트마다 해당 폴더에서 서버를 새로 시작한다면 인자 3과 4를 생략할 수 있습니다. 서버는 시작할 때 대상 폴더를 정합니다. 탭이나 터미널의 현재 폴더를 바꿔도 서버는 기존 대상을 사용합니다. 프로젝트를 바꿀 때는 새로 연결합니다.

`--json`은 생략합니다. 1.x에서 전환한다면 `--with-ast`와 도구 허용 목록의 `aapb_ast_search`를 삭제합니다. 설정을 저장하고 연결을 다시 시작합니다.

### 2.2.0으로 업그레이드

시작 인자는 그대로 사용하고 서버에 다시 연결합니다. 기본 검색은 일치한 파일마다 첫 발췌문과 일치한 줄 수를 한 항목에 담습니다. 앱에서 일치한 줄을 하나씩 처리한다면 매 페이지에 `"view":"results"`를 지정합니다. 이전 커서를 빼고 처음부터 검색합니다. 앱이 검사 통계를 사용한다면 업그레이드 전에 [응답에 포함되는 통계](record-responses.ko.md#mcp-경량-응답)를 확인합니다.

### 터미널에서 시작 확인

도구 폴더에서 `<project>`를 프로젝트의 절대 경로로 바꿔 실행합니다. 첫 번째 명령의 결과가 앞서 확인한 기록과 같아야 합니다. 두 번째 명령은 클라이언트가 연결될 때까지 출력 없이 기다립니다. Ctrl+C로 종료한 뒤 앱을 연결합니다.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs records status --project "<project>" --json
node ./node_modules/ai-agent-playbook/bin/aapb.mjs mcp --project "<project>"
```

<a name="실제-로딩과-호출-확인하기"></a>

## 연결 확인

1. 앱의 서버 설정에서 `--project`에 지정한 절대 경로를 확인합니다. 작업 공간이라면 [어느 저장소의 기록을 읽을지](workspaces.ko.md)도 확인하세요. CLI와 MCP 모두 기본값은 공통 기록입니다.
2. 앱에서 `{"path":"CURRENT.md"}`를 인자로 `aapb_read`를 호출합니다. 예를 들어 `web` 저장소의 자체 기록을 읽으려면 CLI에 `--record-source repo:web`을, MCP 요청에 `"recordSource":"repo:web"`을 추가합니다.
3. 응답의 `sha256` 값과 `content`의 문장을 CLI 출력과 대조합니다. 다르면 서버 경로와 기록 출처를 확인하고 그사이 문서가 바뀌었는지도 살펴보세요.

같은 서식으로 만든 파일은 첫 줄이 같을 수 있습니다. 파일을 그대로 복사했다면 해시값도 같으므로 경로를 꼭 확인하세요.

| 도구 | 확인할 결과 | 인자 예시 |
| --- | --- | --- |
| `aapb_status` | 기록 폴더, 구조, 시작 문서와 기록 수 | `{}` |
| `aapb_read` | 선택한 기록의 본문 | `{"path":"CURRENT.md"}` |
| `aapb_search` | 지정한 문구가 들어 있는 기록 | `{"query":"로그인","scope":"working"}` |
| `aapb_validate` | JSON, 링크 또는 관리 파일에서 발견한 문제 | `{}` |

검색어 `로그인`을 `CURRENT.md`에 있는 문구로 바꿔 보세요. 도구는 정의에 없는 인자를 거부합니다. 검증 결과는 문제 수, 경고, `scan.complete`를 함께 봅니다. `runtimeVerified: false`는 기록만 검사했음을 뜻합니다. 앱의 동작은 검사 범위 밖입니다.

### 검색 결과 보기 방식 고르기

2.1과 2.2.0에서 한 페이지에 최대 세 파일을 받으려면 다음 인자로 `aapb_search`를 호출합니다.

```json
{"query":"로그인","scope":"working","view":"files","maxResults":3}
```

`results`의 각 항목에는 처음 일치한 줄과 해당 파일에서 일치한 줄 수(`matchCount`)가 나옵니다. 최상위 `fileCount`와 `matchCount`는 전체 페이지에 걸친 파일 수와 일치한 줄 수입니다. 다음 페이지는 같은 요청에 `page.nextCursor` 값을 `cursor`로 추가해 받습니다. 보기 방식을 바꿀 때는 커서를 생략하고 새 검색을 시작합니다. 입력 정의에 `files`가 없으면 도구 폴더의 설치 버전을 확인합니다.

2.2.0의 `moreLines`는 같은 파일에서 일치한 다른 줄의 위치를 보여 줍니다. 일치한 줄이 8개를 넘으면 처음 4줄과 마지막 4줄의 위치만 표시합니다. 모두 확인하려면 반환된 파일 경로를 지정해 줄별 검색을 다시 시작합니다. 아래는 [로그인 예시](../examples/continuity/README.ko.md)의 `knowledge/decisions/authentication.ko.md`를 검색하는 요청입니다.

```json
{"query":"로그인","scope":"working","path":"knowledge/decisions/authentication.ko.md","view":"results"}
```

필요한 만큼 `page.nextCursor`로 이어 보고 `aapb_read`로 앞뒤 문맥을 확인합니다. CURRENT.md에 이미 결정으로 가는 링크가 있다면 해당 파일을 바로 엽니다.

## 작업 공간 요청

[작업 공간](workspaces.ko.md)에서 `recordSource`는 읽을 기록의 위치를 정하고 `repo`는 그 안에서 검색 결과를 좁힙니다. 아래는 `web`이 등록된 작업 공간의 예입니다.

| 할 일 | 도구 | 인자 |
| --- | --- | --- |
| 구성원 목록 보기 | `aapb_status` | `{"view":"repositories","pageSize":10}` |
| 구성원의 기존 로컬 기록 읽기 | `aapb_read` | `{"recordSource":"repo:web","path":"CURRENT.md"}` |
| 공통 지식 문서에서 web 결정 찾기 | `aapb_search` | `{"recordSource":"workspace","query":"로그인","path":"knowledge","repo":"web","kind":"knowledge"}` |
| 한 달 치 [작업 일지](durable-records.ko.md) 검색 | `aapb_search` | `{"query":"로그인","kind":"worklog","month":"2026-09"}` |
| 공통 기록 검증 | `aapb_validate` | `{"recordSource":"workspace"}` |

`kind`에는 `current`, `knowledge`, `worklog`, `other` 중 하나를 지정합니다. `"scope":"working"`을 쓰면 루트의 CURRENT.md, 지식 문서 폴더, 작업 일지 폴더 한 곳을 검색합니다. 이때 `path`는 결과에 나온 `roots` 안에 있어야 합니다. 더 넓게 검색하려면 `scope`를 생략합니다. 구버전 서버에서는 입력 정의를 확인합니다.

검증은 기본으로 선택한 출처의 기록 전체를 대상으로 합니다. 서버의 읽기 권한도 그 출처 전체에 적용됩니다. 서로 다른 결정이 나오면 근거 원문을 대조합니다.

## 작업 범위 검증하기

[2.4.0 서버](versions/2.4.0.ko.md)에서 작업 범위를 검사하고 `managed-modified`를 제외한 문제를 이어 보려면 다음 인자로 `aapb_validate`를 호출합니다.

```json
{"scope":"working","view":"other-issues"}
```

응답의 `scope`와 `roots`에는 작업 범위 검색과 같은 대상이 표시됩니다. `issues`와 `page.totalItems`는 필터를 적용한 목록을 반영합니다. 검증 총수, 경고, 완료 여부, `isError`는 선택한 범위의 검사 전체를 반영합니다. 다음 페이지를 받으려면 같은 인자에 `page.nextCursor` 값을 `cursor`로 추가합니다. 범위나 보기를 바꿀 때는 커서를 생략합니다. 이 옵션은 요청 범위에 적용되며 서버의 읽기 권한은 그대로입니다. [검증 응답 필드](record-responses.ko.md#검증-범위와-문제-목록)를 참고하세요.

설치 목록에 있는 큰 파일의 변경 여부를 확인하려면 `aapb_validate`에 `{"hashLarge":true}`를 전달하세요. 해시 비교에만 파일당 최대 1,000,000바이트, 요청당 총 4,000,000바이트를 추가로 읽습니다. 이 옵션으로 검색이나 본문 조회 한도가 늘어나지는 않습니다. 결과는 `scan.largeManaged`에 집계됩니다. 옵션을 바꿀 때는 커서를 생략하세요.

## 읽을 수 있는 범위와 출력

- 경로는 선택한 기록 폴더를 기준으로 합니다. `.ai-agent-playbook/CURRENT.md`를 읽으려면 `{"path":"CURRENT.md"}` 또는 `{}`를 보냅니다. 다른 파일은 상태 조회나 검색 결과에서 경로를 가져옵니다.
- 서버를 시작한 프로젝트와 작업 공간에 등록된 기록만 읽을 수 있습니다. AAPB는 절대 경로, 상위 폴더를 가리키는 경로, 심볼릭 링크와 정션을 거부합니다. 안전하지 않거나 읽을 수 없는 항목은 오류가 나거나 검사에서 빠졌다는 경고가 표시됩니다.
- 응답을 공유하기 전에 [경고와 오류 메시지](record-responses.ko.md)에 서버의 절대 경로가 포함됐는지 확인하세요.
- 검색에서 제외한 파일도 경로를 지정하면 읽을 수 있습니다. 클라이언트에 공개할 수 없는 자료는 서버가 읽을 수 있는 기록 폴더 밖에 보관하세요.
- `"view":"files"`는 텍스트 검색 결과를 파일별로 묶습니다. 이미지, CSV, 압축 파일 같은 첨부 자료는 기록의 링크를 따라 접근 권한이 있는 앱에서 엽니다.
- 본문 한도의 기본값은 UTF-16 12,000단위입니다. 결과가 길면 커서와 함께 같은 기록 위치와 검색 조건을 지정해 이어 읽습니다. MCP 결과 전체는 텍스트, 구조화된 결과, 부가 정보를 합해 UTF-8 기준 256 KiB까지입니다. JSON-RPC 전송 형식은 이 한도에서 제외합니다. [응답 형식과 한도](record-responses.ko.md)를 참고합니다.
- 기록과 구성원 등록 정보를 바꿀 때는 쓰기 권한이 있는 편집기나 [CLI](commands.ko.md)를 사용합니다. MCP 도구는 읽기 전용이며 앱 자체의 파일 접근 권한은 별개입니다.

<a name="쓰기와-문제-해결"></a>

## 문제 해결

| 증상 | 확인하거나 조치할 내용 |
| --- | --- |
| SDK 또는 Zod를 찾지 못함 | 인자 1이 도구 폴더에 설치한 파일을 가리키는지 확인하고 앱이 사용하는 Node 버전을 확인합니다. |
| 기록이 없거나 다른 프로젝트가 나옴 | 같은 실행 파일로 프로젝트 경로, 구성원 등록 정보와 기록 위치를 확인합니다. |
| 인자를 거절하거나 예전 도구가 보임 | 새로 연결한 뒤 새 세션에서 도구의 입력 정의를 확인합니다. |
| 다음 페이지가 있음 | 같은 보기와 검색 조건으로 이어 봅니다. 파일이 바뀌었다면 처음부터 다시 요청합니다. |
| `scan.complete`가 `false`임 | `warnings`를 확인하거나 커서를 빼고 `"view":"warnings"`로 요청합니다. 탐색 한도에 걸리면 검색과 검증에 `scope`를, 검색에 `path`를 지정해 범위를 좁힙니다. 이어 보기는 이미 찾은 결과에만 적용됩니다. |
