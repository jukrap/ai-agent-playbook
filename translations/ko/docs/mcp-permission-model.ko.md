# MCP 설정과 권한

[전체 안내서](README.ko.md) · [English](../../../docs/mcp-permission-model.md)

**앱에서 “현재 작업을 읽고 CSV 내보내기를 마지막으로 검증한 기록을 찾아줘”라고 요청하고 싶다면** MCP를 연결해 보세요. 앱이 AAPB의 읽기 전용 도구 네 개를 호출할 수 있습니다. 파일을 직접 열거나 [CLI](commands.ko.md)로 검색하는 것만으로 충분하면 이 설정은 건너뛰세요.

[설치](#한곳에-설치하기) · [앱 연결](#앱에서-연결하기) · [연결 확인](#실제-로딩과-호출-확인하기) · [문제 해결](#쓰기와-문제-해결)

## 연결 전에 확인하기

먼저 **프로젝트 폴더**에서 앱이 읽어야 할 기록을 확인하세요. 연결 후 대조할 수 있도록 CURRENT.md의 첫 줄을 봐 두세요.

```sh
aapb records status --json
aapb records read
```

기록이 없다면 [빠른 시작](quick-start.ko.md)부터 따라 하세요. CLI를 설치하거나 프로젝트에서 bootstrap을 실행해도 앱에 MCP가 자동 등록되지는 않습니다.

## 한곳에 설치하기

MCP에는 지원 중인 Node.js LTS 버전을 권장합니다. CLI는 Node.js 18에서도 실행할 수 있지만 2.2.0에서 시험한 MCP 의존성 중 `@hono/node-server` 2.2.0은 Node.js 22.12.0 이상이 필요합니다.

**프로젝트 밖에 빈 도구 폴더**를 마련하세요. 앱이 이 위치에서 서버를 실행하므로 나중에도 옮기지 않을 곳이 좋습니다. 전역 CLI를 이미 설치했더라도 이 폴더에서 다음 명령을 실행하세요. [2.2.0 릴리스](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0)에서 `ai-agent-playbook-2.2.0.tgz`와 `SHA256SUMS.txt`를 이 폴더로 내려받고 압축 파일의 SHA-256을 대조하세요.

```sh
node --version
npm init -y
npm install --ignore-scripts --save-exact ./ai-agent-playbook-2.2.0.tgz "@modelcontextprotocol/sdk@^1.29.0" "zod@^3.25.76"
node ./node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

마지막 명령에서 `2.2.0`이 표시되는지 확인하세요. 전역 `aapb`는 다른 설치본을 실행할 수 있습니다. 도구 폴더에 이미 package.json이 있으면 `npm init -y`는 건너뛰세요.

**2.1 응답 형식이 필요하다면** 별도 폴더에서 위 명령의 `./ai-agent-playbook-2.2.0.tgz`를 `ai-agent-playbook@2.1.0`으로 바꿔 설치하세요. `@2`는 이후 버전도 선택할 수 있습니다. [2.2.0 변경 사항과 복구 방법](versions/2.2.0.ko.md)을 확인하세요.

도구 폴더에서 다음 두 명령으로 앱에 입력할 절대 경로를 확인하세요.

```sh
node -p "process.execPath"
node -p "require.resolve('./node_modules/ai-agent-playbook/bin/aapb.mjs')"
```

## 앱에서 연결하기

앱의 MCP 설정에서 **stdio** 방식으로 서버 하나를 추가하세요. 경로에 공백이 있어도 한 인자에 경로 전체를 입력합니다.

| 항목 | 입력할 값 |
| --- | --- |
| 실행 명령 | 첫 번째 명령으로 확인한 Node 실행 파일 경로 |
| 인자 1 | 두 번째 명령으로 확인한 `bin/aapb.mjs` 경로 |
| 인자 2 | `mcp` |
| 인자 3 | `--project` |
| 인자 4 | 기록을 읽을 **프로젝트 폴더**의 절대 경로 |

**여러 프로젝트에서 같은 설정을 쓰려면** 앱이 매번 해당 프로젝트 폴더에서 서버를 새로 시작하는지 확인하고 인자 3과 4를 생략하세요. 서버가 실행된 뒤 탭을 바꾸거나 터미널에서 폴더를 옮겨도 대상은 그대로입니다. 다른 프로젝트로 옮길 때는 새로 연결하세요. 같은 기록에 서버를 중복 등록할 필요는 없습니다.

`--json`은 넣지 마세요. 1.x에서 전환한다면 `--with-ast`와 허용 목록의 `aapb_ast_search`를 지우세요. 설정을 저장한 후 연결을 다시 시작하세요.

**서버를 2.2.0으로 바꾸시나요?** 같은 인자로 서버에 다시 연결하세요. 예전에는 한 파일에서 12줄이 일치하면 12개 항목을 받았지만, 이제는 발췌문 하나와 일치한 줄 수 12를 받습니다. 앱이 일치한 줄을 하나씩 수집한다면 매 페이지 요청에 `"view":"results"`를 넣으세요. 업그레이드 전에 [계속 제공되는 검사 통계](record-responses.ko.md#mcp-경량-응답)도 확인하세요.

<details>
<summary>터미널에서 서버 시작을 확인하려면</summary>

도구 폴더에서 `<project>`를 프로젝트 절대 경로로 바꾸고 실행하세요. 첫 명령의 결과가 앞서 확인한 기록과 같아야 합니다. 두 번째 명령은 클라이언트를 기다리는 동안 아무것도 출력하지 않습니다. Ctrl+C로 종료한 뒤 앱을 연결하세요.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs records status --project "<project>" --json
node ./node_modules/ai-agent-playbook/bin/aapb.mjs mcp --project "<project>"
```

</details>

## 실제 로딩과 호출 확인하기

앱에 “`aapb_read`를 호출해서 첫 줄을 보여줘”라고 요청하세요. **처음에 확인한 프로젝트와 제목이 같아야 합니다.** 다르면 검색 결과를 사용하기 전에 서버 시작 위치와 작업 공간을 점검하세요.

| 도구 | 확인할 내용 | 입력 예시 |
| --- | --- | --- |
| `aapb_status` | 기록 구조, 시작 문서, 기록 수 | `{}` |
| `aapb_read` | 현재 작업 내용 | `{"path":"CURRENT.md"}` |
| `aapb_search` | 기록에서 찾을 문구 | `{"query":"CSV","scope":"working"}` |
| `aapb_validate` | JSON, 링크, 관리 파일 상태 | `{}` |

`CSV`는 CURRENT.md에 있는 문구로 바꿔 보세요. 지원하지 않는 인자를 보내면 요청이 거절됩니다. 검증 도구는 애플리케이션을 실행하지 않으므로 `runtimeVerified: false`는 정상입니다. 문제 수, 경고, 검사를 끝까지 마쳤는지를 함께 살펴보세요.

### 검색 결과 보기 방식 고르기

`aapb_search`의 기본 검색 결과는 2.2.0에서 파일마다 한 항목, 2.1에서 일치한 줄마다 한 항목입니다. 어느 버전에서든 한 페이지에 최대 세 파일씩 보려면 다음 인자를 쓰세요.

```json
{"query":"CSV","scope":"working","view":"files","maxResults":3}
```

`results`의 각 항목에는 처음 일치한 줄과 그 파일에서 일치한 줄 수(`matchCount`)가 나옵니다. 최상위 `fileCount`와 `matchCount`는 전체 페이지에서 일치한 파일 수와 줄 수입니다. `page.nextCursor`에 값이 있으면 같은 요청에 그 값을 `cursor`로 추가해 다음 파일을 최대 세 개까지 보세요. 보기 방식을 바꿀 때는 커서를 빼고 새로 요청하세요. 서버에서 `files`를 선택할 수 없다면 도구 폴더의 설치 버전을 확인하세요.

2.2.0에서 같은 파일에 일치한 줄이 더 있으면 `moreLines`로 줄 번호를 확인하세요. 해당 파일의 일치한 줄 수가 8을 넘으면 일부 줄 번호는 생략됩니다. 각 줄을 보려면 결과에 나온 파일 경로로 새로 검색하세요. 예를 들어 `knowledge/export.md`라면 다음과 같이 `aapb_search`를 다시 호출합니다.

```json
{"query":"CSV","scope":"working","path":"knowledge/export.md","view":"results"}
```

필요하면 `page.nextCursor`로 이어 보고 `aapb_read`로 결정의 앞뒤 문맥을 확인하세요. CURRENT.md에 해당 결정으로 가는 링크가 있다면 바로 원문을 읽으세요.

## 작업 공간 요청

[작업 공간](workspaces.ko.md)에서 `recordSource`는 읽을 기록 위치를 정하고 `repo`는 그 안에서 검색 결과를 좁힙니다. 아래 예시는 `web`이 등록된 작업 공간을 가정합니다.

| 할 일 | 도구 | 인자 |
| --- | --- | --- |
| 구성원 목록 보기 | `aapb_status` | `{"view":"repositories","pageSize":10}` |
| web의 기존 로컬 기록 읽기 | `aapb_read` | `{"recordSource":"repo:web","path":"CURRENT.md"}` |
| 공통 지식에서 web 결정 찾기 | `aapb_search` | `{"recordSource":"workspace","query":"CSV","path":"knowledge","repo":"web","kind":"knowledge"}` |
| 한 달 치 [작업 일지](durable-records.ko.md) 검색 | `aapb_search` | `{"query":"CSV","kind":"worklog","month":"2026-09"}` |
| 공통 기록 검사 | `aapb_validate` | `{"recordSource":"workspace"}` |

`kind`에는 `current`, `knowledge`, `worklog`, `other` 중 하나를 씁니다. `"scope":"working"`을 지정하면 CURRENT.md, 지식 문서, 작업 일지 폴더 한 곳만 검색합니다. 더 넓게 찾으려면 이 옵션을 빼세요. 범위를 지정했다면 `path`는 결과의 `roots` 안에 있어야 합니다. 구버전 서버의 입력 항목에는 `scope`가 없을 수 있습니다.

이 검색 조건은 비공개 파일을 숨기거나 검증 범위를 줄이지 않습니다. 기록이 서로 다르면 어느 쪽을 따를지는 근거를 보고 판단하세요.

## 읽을 수 있는 범위와 출력

- 선택한 기록 폴더를 기준으로 경로를 입력하세요. `.ai-agent-playbook/CURRENT.md`를 읽으려면 `{"path":"CURRENT.md"}` 또는 `{}`를 보냅니다. 다른 파일은 상태 조회나 검색 결과의 경로를 복사하세요.
- 시작한 프로젝트나 등록된 작업 공간의 기록만 읽습니다. 절대 경로, 링크, 정션 또는 읽을 수 없는 텍스트는 오류가 나거나 건너뛰었다는 경고가 표시될 수 있습니다.
- `"view":"files"`는 텍스트 검색 결과를 파일별로 묶습니다. 첨부 파일을 나열하거나 이미지, CSV 파일, 압축 파일을 읽을 수는 없습니다. 이 자료는 일지 링크를 따라 접근 권한이 있는 앱에서 확인하세요.
- 기본 본문 한도는 UTF-16 기준 12,000단위입니다. 긴 결과는 다음 페이지를 요청할 때 쓸 값인 커서를 돌려줍니다. 기록 위치와 검색 조건을 그대로 유지하세요. 전체 MCP 응답은 본문과 구조화된 결과, 부가 정보를 합쳐 UTF-8 기준 256 KiB까지입니다. JSON-RPC 전송 형식은 제외합니다. [응답 한도](record-responses.ko.md)에서 이어 읽는 법을 확인하세요.

## 쓰기와 문제 해결

기록을 수정할 때는 쓰기 권한이 있는 편집기나 [CLI](commands.ko.md)를 사용하세요. 네 도구로 파일이나 구성원을 바꿀 수는 없습니다. 앱 자체의 파일 접근 권한은 별개입니다.

| 증상 | 해결 방법 |
| --- | --- |
| SDK 또는 Zod를 찾지 못함 | 첫 번째 인자가 도구 폴더 안의 실행 파일을 가리키는지, 앱의 Node 버전이 맞는지 확인하세요. |
| 기록이 없거나 다른 프로젝트가 나옴 | 같은 실행 파일로 프로젝트 경로, 구성원 등록 상태, 기록 위치를 확인하세요. |
| 입력을 거절하거나 예전 도구가 보임 | 연결을 다시 시작한 다음 새 세션에서 도구와 입력 항목을 확인하세요. |
| 다음 페이지가 있음 | 같은 보기 방식과 검색 조건을 유지하고 커서로 이어 읽으세요. 파일을 수정했다면 처음부터 다시 검색하세요. |
| `scan.complete`가 거짓임 | `warnings`를 확인하거나 커서를 빼고 `"view":"warnings"`로 요청하세요. 탐색 한도를 넘겼다면 `path`나 `scope`로 검색 범위를 좁히세요. 다음 페이지를 요청해도 건너뛴 기록은 나오지 않습니다. |
