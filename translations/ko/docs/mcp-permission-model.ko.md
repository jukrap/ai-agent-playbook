# MCP 설정과 권한

MCP를 연결하면 에이전트 앱이 AAPB 기록 도구를 호출할 수 있습니다. 선택 사항이므로 CLI와 직접 파일 편집만 사용해도 됩니다. 패키지를 설치하는 것만으로 서버가 등록되거나 켜지지는 않습니다.

## 연결 전에 확인하기

먼저 대상 프로젝트에서 `aapb records status --json`과 `aapb records read`를 실행하세요. 기록 위치를 확인하고 출력과 CURRENT.md를 대조하세요. 앱에서 파일을 직접 읽는 것으로 충분하면 여기서 마쳐도 됩니다. 앱 안에서 검색 범위 지정, 검증, 이어 읽기를 쓰고 싶을 때 MCP를 연결하세요.

## 한곳에 설치하기

MCP에는 지원 중인 Node.js LTS 버전을 사용하세요. 기본 CLI는 Node.js 18에서도 실행되지만 2.0 검증에 사용한 SDK의 의존성 중 `@hono/node-server` 2.2.0은 Node.js 22.12.0 이상을 요구합니다. 터미널과 앱에서 실행하는 Node 버전을 각각 확인하세요.

별도 도구 폴더에 AAPB, SDK, Zod를 함께 설치하세요. 빈 폴더라면 먼저 `npm init -y`로 `package.json`을 만드세요. GitHub에서 내려받았다면 아래 `ai-agent-playbook@2` 대신 [로컬 패키지 경로](demo.ko.md)를 사용하세요.

```sh
npm install ai-agent-playbook@2 "@modelcontextprotocol/sdk@^1.29.0" "zod@^3.25.76"
node ./node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

같은 설치본을 POSIX 환경에서는 `./node_modules/.bin/aapb`로, PowerShell에서는 `.\node_modules\.bin\aapb.cmd`로 실행해도 됩니다. 아래 예시는 실행 파일의 위치를 직접 지정합니다. `<project>`는 프로젝트 폴더의 절대 경로로 바꾸세요.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs records status --project "<project>" --json
```

직접 서버 시작까지 확인하려면 아래 명령을 실행하세요. 앱에서 표준 입출력으로 요청을 보낼 때까지 기다리므로 화면에 아무것도 나타나지 않아도 정상입니다. 앱에 연결하기 전에 Ctrl+C로 종료하세요.

```sh
node ./node_modules/ai-agent-playbook/bin/aapb.mjs mcp --project "<project>"
```

## 앱에서 연결하기

표준 입출력 방식의 실행 명령을 `node`로 정하고 다음 네 인자를 각각 전달합니다. 경로는 실제 절대 경로로 바꾸세요.

1. `<tools>/node_modules/ai-agent-playbook/bin/aapb.mjs`
2. `mcp`
3. `--project`
4. `<project>`

프로젝트를 지정하지 않으면 서버를 시작한 폴더가 기준이 됩니다. 이후 앱에서 다른 문서를 열거나 터미널의 폴더를 옮겨도 실행 중인 서버의 대상은 바뀌지 않습니다. 독립된 프로젝트에는 별도 연결을 쓰세요. 같은 기록 출처에 중복 연결을 만들지 마세요. 이전 옵션을 제거하고 도구 허용 목록을 확인한 뒤 앱 연결을 다시 시작합니다.

경로에 공백이 있어도 인자 한 칸에 경로 하나를 넣으세요. `--json`은 붙이지 않습니다. 앱이 `node`를 찾지 못하면 `node -p "process.execPath"`로 확인한 실행 파일 경로를 사용하세요.

## 실제 로딩과 호출 확인하기

앱에서 MCP 연결을 다시 불러온 뒤 도구 목록을 봅니다. 아래 기록 도구 네 개가 표시되는지 확인하세요.

| 도구 | 목적 | 첫 요청의 인자 |
| --- | --- | --- |
| `aapb_status` | 기록 구조, 시작 문서, 총수 확인 | `{}` |
| `aapb_read` | 기록 하나 읽기 | `{"path":"CURRENT.md"}` |
| `aapb_search` | 기록 안에서 문자열 검색 | `{"query":"CSV","scope":"working"}` |
| `aapb_validate` | JSON, 링크, 관리 파일 변경 확인 | `{}` |

`CSV`를 실제 CURRENT.md에 있는 문구로 바꿔 검색하세요. 도구가 지원하는 항목만 보내세요. 모르는 항목은 거부됩니다. `aapb_read`가 반환한 본문을 앞서 본 CLI 출력과 대조하세요. 도구 이름이 보이는 것만으로는 읽기 성공을 확인할 수 없습니다. 기록 검증은 앱을 실행하지 않으므로 `runtimeVerified: false`가 정상입니다.

## 작업 공간 요청

아래 예시는 `web`을 구성원으로 등록한 경우입니다. 구성원 자체 CURRENT.md는 그곳에 로컬 기록이 이미 있을 때만 읽을 수 있습니다.

| 도구 | 인자 예시 | 뜻 |
| --- | --- | --- |
| `aapb_status` | `{"view":"repositories","pageSize":10}` | 등록된 구성원 페이지 조회 |
| `aapb_read` | `{"recordSource":"repo:web","path":"CURRENT.md"}` | web 구성원의 기존 로컬 기록 읽기 |
| `aapb_search` | `{"recordSource":"workspace","query":"CSV","path":"knowledge","repo":"web","kind":"knowledge"}` | 공통 기록을 경로·저장소 메타데이터·종류로 필터링 |
| `aapb_search` | `{"query":"CSV","kind":"worklog","month":"2026-09"}` | 선택한 월의 작업 일지 검색 |
| `aapb_search` | `{"query":"D-8","scope":"working"}` | 현재 상태 문서와 지식 기록, 작업 일지 폴더 한 곳에서 검색 |
| `aapb_validate` | `{"recordSource":"workspace"}` | 공통 기록 출처 검증 |

검색 종류는 `current`, `knowledge`, `worklog`, `other`입니다. `repo`는 등록된 구성원의 기록을 필터링하며 `recordSource`는 기록 출처를 선택합니다. 이어 읽기에는 같은 출처와 필터를 반복합니다. 어느 인자도 쓰기나 등록 변경을 허용하지 않습니다. [작업 공간](workspaces.ko.md)과 [오래 유지할 기록](durable-records.ko.md)을 참고하세요.

이전 서버는 이 옵션을 지원하지 않으므로 연결된 서버의 `aapb_search` 입력 스키마에 `scope`가 있는지 먼저 확인하세요. 생략하면 기존 검색 방식이 유지됩니다. `"scope":"working"`과 함께 `path`를 지정하면 응답의 `roots` 안에서 검색 대상을 더 좁힐 수 있습니다. 범위 밖 경로는 거부됩니다. 이 필터는 읽기 권한과 `aapb_validate`의 검사 범위를 바꾸지 않습니다. 비공개 파일 보호나 현행 결정 판정에는 사용할 수 없습니다.

## 읽을 수 있는 범위와 출력

요청 범위는 시작한 프로젝트 또는 등록된 작업 공간의 기록 출처로 한정됩니다. 플레이북 기준 상대 경로를 사용하세요. 지원하지 않는 절대 경로, 링크, 정션, 읽을 수 없는 텍스트는 거부되거나 건너뛴 항목으로 표시됩니다. 결과를 해석하기 전에 경고를 확인하세요.

`.ai-agent-playbook/CURRENT.md`를 읽으려면 `{"path":"CURRENT.md"}`를 전달합니다. 기본 시작 문서는 `{}`만 전달해도 읽습니다. 도구 인자에는 `.ai-agent-playbook/`을 붙이지 않습니다. 다른 기록은 상태 조회나 검색 결과에 나온 상대 경로를 사용하세요.

본문은 기본 12,000자이며 조절할 수 있습니다. 긴 문서와 목록은 다음 부분을 요청할 커서를 반환합니다. MCP 결과 전체에는 별도로 UTF-8 기준 256 KiB 상한이 있습니다. 텍스트·구조화 표현과 부가 정보가 포함되며 JSON-RPC 전송 봉투는 제외합니다. 실제 크기 선택과 예시는 [응답 크기 안내](record-responses.ko.md)를 보세요.

## 쓰기와 문제 해결

네 도구는 모두 읽기 전용입니다. 기록을 바꾸려면 권한이 있는 편집기나 [CLI](commands.ko.md)를 사용하세요. 연결을 바꿔도 앱이 가진 다른 파일 접근 권한은 바뀌지 않습니다.

| 증상 | 확인할 내용 |
| --- | --- |
| SDK 또는 Zod를 찾지 못함 | 두 패키지가 함께 있는 도구 폴더의 실행 파일을 지정했는지 확인하세요. 전역 명령은 다른 설치본일 수 있습니다. |
| 다른 기록이 보이거나 기록이 없음 | 같은 설치본의 CLI로 대상 폴더, 구성원 등록, 기록 출처를 확인하세요. |
| 모르는 항목이나 도구가 있음 | 서버의 도구 목록을 다시 읽고 실제 요청 인자와 입력 형식을 비교하세요. |
| 결과가 잘림 | 같은 출처와 필터로 이어 읽으세요. 파일 내용이 바뀌었다면 처음부터 다시 요청하세요. |
