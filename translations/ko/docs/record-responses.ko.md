<a name="긴-문서와-검색-결과-이어-읽기"></a>

# 기록 응답 형식과 이어 읽기

[전체 안내서](README.ko.md) · [English](../../../docs/record-responses.md)

다음 페이지와 검사 상태를 확인하려면 명령에 `--json`을 붙입니다. 일반 검색과 같은 파일별 결과를 JSON으로 받으려면 `--view files`도 지정합니다.

| 응답 필드 | 다음 단계 |
| --- | --- |
| `nextCursor`에 값이 있음 | 같은 문서의 다음 부분을 읽습니다. |
| `page.nextCursor`에 값이 있음 | 목록이나 검색 결과의 다음 페이지를 요청합니다. |
| `scan.complete`가 `false` | AAPB가 검사하지 못한 기록이 있습니다. 경고에서 파일과 원인을 확인합니다. 다음 페이지에는 이미 확인한 범위의 결과가 이어집니다. |

커서는 다음 내용을 가져올 때 쓰는 값입니다. 아래 CLI 명령은 프로젝트 폴더에서 실행합니다. 꺾쇠로 표시한 자리에는 직전 응답에서 받은 값을 넣습니다. 커서가 `null`이면 마지막 부분입니다.

## 문서 이어 읽기

```sh
aapb records read --path CURRENT.md --max-chars 700 --json
```

같은 파일 경로와 응답의 `nextCursor`를 지정합니다. 요청마다 본문 한도를 바꿀 수 있습니다.

```sh
aapb records read --path CURRENT.md --cursor "<nextCursor>" --max-chars 2000 --json
```

- 10~40줄만 읽으려면 첫 요청에 `--start-line 10 --end-line 40`을 붙입니다. 이후 요청에서는 커서가 처음 범위를 담고 있으므로 줄 번호를 생략합니다.
- `truncated`가 거짓이고 다음 커서도 없으면 다 읽었습니다. 원문을 복원하려면 `content` 값 사이에 줄바꿈을 추가하지 말고 이어 붙입니다.

## 검색 결과 이어 보기

일반 CLI 출력과 [2.2.0 MCP 서버](#mcp-경량-응답)는 검색 결과를 파일별로 묶습니다. CLI JSON과 2.1 MCP 서버는 줄별 보기가 기본입니다. 첫 페이지를 요청할 때 보기 방식을 정합니다.

| 검색 보기 | `results`의 항목 하나 | `maxResults`, `page.returned`, `page.totalItems`의 단위 |
| --- | --- | --- |
| `files` | 파일에서 처음 일치한 줄의 위치와 발췌문, 해당 파일에서 일치한 줄 수(`matchCount`) | 일치한 파일 수 |
| `results` | 일치한 줄 하나의 위치와 발췌문 | 일치한 줄 수 |
| `warnings` | 경고 하나의 경로, 코드, 설명 | 경고 수 |

최상위 `matchCount`는 전체 페이지에서 일치한 줄 수입니다. 같은 줄에 검색어가 여러 번 나와도 한 줄로 셉니다. 최상위 `fileCount`는 `files`에서만 반환합니다. `scan.complete`가 거짓이면 일부만 집계됐을 수 있습니다.

한 파일에서 24줄, 다른 파일에서 한 줄이 일치하면 `files`는 항목 두 개를 반환합니다. 항목별 `matchCount`는 24와 1이며, 최상위 집계는 `fileCount: 2`와 `matchCount: 25`입니다. 같은 검색에서 `results`를 선택하면 항목 25개가 나옵니다.

다음 명령은 한 페이지에 최대 세 파일을 보여 줍니다.

```sh
aapb records search --query "로그인" --scope working --view files --max-results 3 --json
```

`page.nextCursor`가 있으면 같은 검색 조건으로 다음 페이지를 받습니다.

```sh
aapb records search --query "로그인" --scope working --view files --max-results 3 --cursor "<page.nextCursor>" --json
```

일치한 줄을 하나씩 보려면 커서를 생략하고 `--view results`로 다시 검색합니다. 다음 명령처럼 목록을 요청하면 `page.returned`는 현재 페이지의 항목 수, `page.totalItems`는 전체 항목 수를 보여 줍니다. `--cursor`에 `page.nextCursor`를 넣으면 다음 페이지를 받습니다.

```sh
aapb records status --view records --page-size 5 --json
```

| 명령 | 선택할 수 있는 `--view` |
| --- | --- |
| `records status` | `summary`(기본값), `records`, `warnings`, `repositories` |
| `records search` | `files`(일반 출력 기본값), `results`(JSON 기본값), `warnings` |
| `records validate` | `issues`(기본값), `summary`, `warnings` |

프로젝트와 기록 위치, 보기 방식, 검색어, 범위, 필터를 유지합니다. `worklog list`는 저장소와 주제, 월도 같아야 합니다. 파일이나 작업 공간 등록 정보가 달라졌다면 처음부터 다시 요청합니다.

## 검색 대상 확인하기

[2.3.0](versions/2.3.0.ko.md)에서 `records status`와 `aapb_status`는 `memory/decisions/` 아래에 Markdown 파일이 있으면 `legacyDecisionPath`에 해당 경로를 표시합니다. `working` 검색을 완료해도 이 폴더의 기록은 빠질 수 있습니다. 예전 결정을 찾으려면 `--scope working`과 이전 커서를 빼고 새로 검색하세요.

`records validate`와 `aapb_validate`는 `CURRENT.md` 첫 줄에 검토 표시가 있으면 `reviewPending: true`를 반환합니다. 정해진 접두사로 시작하지만 표시가 깨진 경우에는 `reviewMarkerInvalid: true`를 반환합니다. 두 항목 모두 검증 결과와 별개입니다.

```sh
aapb records search --query "인증" --path memory/decisions
```

`records search --scope working`을 실행하거나 `aapb_search`에 `"scope":"working"`을 지정하면 응답 최상위에 두 필드가 추가됩니다. 예를 들어 기본 작업 일지 폴더를 쓰는 프로젝트에서는 검색 결과와 함께 다음 값이 반환됩니다.

```json
{"scope":"working","roots":["CURRENT.md","knowledge","worklogs"]}
```

선택한 기록 출처에서 루트의 `CURRENT.md`와 `knowledge` 아래의 기록, 작업 일지 폴더 **한 곳**을 검색합니다. 일지 경로는 `manifest.recordPaths.worklogs` 설정을 우선합니다. 설정이 없으면 기존 `workflows/worklogs`를 쓰고, 이 폴더도 없으면 `worklogs`를 씁니다. 설정한 경로가 검색 범위와 충돌하거나 안전하지 않으면 오류가 납니다. 파일이 아직 없어도 검색 대상 경로는 응답에 표시됩니다. `path`로 범위를 더 좁힐 때는 이 경로 안에서 지정합니다.

다음 페이지를 요청할 때도 같은 범위를 지정합니다. 범위 옵션을 추가하거나 빼면 처음부터 다시 검색합니다. 검색 완료 표시는 선택한 범위에만 적용됩니다. 보관 기록까지 포함해 기록 출처 전체의 링크를 검사하려면 별도로 `records validate`나 `aapb_validate`를 실행합니다.

## MCP에서 같은 요청하기

`aapb_search`에 첫 페이지를 요청합니다. 커서가 반환되면 다음 호출에서 같은 인자에 `"cursor":"<page.nextCursor>"`를 추가합니다.

```json
{"query":"로그인","scope":"working","view":"files","maxResults":3}
```

현재 기록을 읽으려면 `aapb_read`에 다음 인자를 보냅니다.

```json
{"path":"CURRENT.md","maxChars":700}
```

그다음 반환된 커서를 사용합니다.

```json
{"path":"CURRENT.md","cursor":"<nextCursor>","maxChars":2000}
```

MCP 인자는 `maxChars`, `pageSize`, `maxResults`, `startLine`, `endLine`, `recordSource`처럼 쓰고, CLI 옵션은 하이픈으로 구분합니다. `aapb_status`와 `aapb_validate`의 상세 결과도 같은 방식으로 이어 봅니다.

<a name="mcp-경량-응답"></a>

## MCP 2.2.0 응답 형식

[2.2.0](versions/2.2.0.ko.md)에서 `aapb_search`의 기본 보기는 `files`입니다. 파일마다 처음 일치한 줄의 번호(`line`), 열 번호(`column`)와 본문(`text`)을 보여 줍니다. 2.1의 기본 동작대로 일치한 줄마다 한 항목씩 받으려면 `"view":"results"`를 명시합니다. 서버 버전을 바꾼 뒤에는 커서를 빼고 처음부터 검색합니다.

`files` 보기에서 같은 파일의 여러 줄이 일치하면 `moreLines`에 추가로 일치한 줄 번호를 담습니다. `line`과 `moreLines`를 합쳐 최대 8개 위치를 보여 줍니다. 예를 들어 1~12번째 줄이 모두 일치하면 해당 파일의 결과에 `line: 1`, `moreLines: [2,3,4,9,10,11,12]`, `matchCount: 12`가 나옵니다.

같은 파일에서 8줄을 넘게 찾으면 처음 4줄과 마지막 4줄의 위치를 표시합니다. 중간 줄이 필요하면 반환된 `path`와 `"view":"results"`로 새 검색을 시작합니다. 결정이 여전히 유효한지는 `aapb_read`에 `startLine`과 `endLine`을 지정해 앞뒤 문맥을 읽고 확인합니다.

두 MCP 검색 보기 모두 줄 일부를 발췌했을 때만 `excerptTruncated: true`와 발췌 시작 열 번호(`excerptStartColumn`)를 표시합니다. 두 필드가 없으면 `text`에는 첫 열부터 줄 전체가 들어 있습니다.

`scan.complete`가 참이면 `aapb_status`, `aapb_search`, `aapb_validate`의 `scan`에는 `complete`, `unsupportedFiles`, `excludedDirectories`가 남고 `filteredFiles`는 0이 아닐 때만 표시합니다. 검사가 불완전하면 상세 정보를 모두 유지합니다. 경고 보기와 검증 문제 보기, 페이지 정보와 `aapb_read`는 기존 필드를 제공합니다.

완료된 검사의 상세 통계는 CLI에서 같은 프로젝트, 기록 출처, 보기, 조건을 지정하고 `--json`을 붙여 확인합니다. 예를 들어 파일별 검색에는 `aapb records search --query "로그인" --scope working --view files --json`을 씁니다. 앱에서 2.1의 MCP 응답 전체를 사용한다면 앱을 수정할 때까지 [서버를 2.1.0으로 고정](mcp-permission-model.ko.md#한곳에-설치하기)할 수 있습니다.

결과를 읽기 전에 `isError`를 확인합니다. SDK가 잘못된 입력을 거부하면 텍스트 메시지만 반환할 수 있습니다. AAPB가 직접 처리한 결과는 `structuredContent`에 구조화된 값으로, `content`에 같은 내용의 JSON 텍스트로 담깁니다. 모델 입력량과 비용은 앱이 어떤 필드를 전달하는지에 따라 달라집니다.

## 원문 보존과 편집 후 커서

문서를 읽을 때 원문과 줄바꿈을 보존합니다. UTF-8 BOM은 텍스트 출력에서 빼지만 원본 해시는 실제 파일 바이트를 기준으로 합니다. 위치와 글자 수는 JavaScript의 UTF-16 단위입니다. 일부 이모지는 두 단위를 차지하며 그 중간에서 자르지 않습니다. 검색에는 원본 경로, 줄 번호, 검색어 주변 문장이 나옵니다.

출처, 작업 종류, 필터, 검색어와 보기를 그대로 유지합니다. 작업 공간에서 `repo`는 검색 결과를 구성원별로 걸러 내고 `recordSource`는 읽을 기록의 출처를 지정합니다. 원본이나 작업 공간 등록 정보가 바뀌면 서버가 이전 커서를 받아들이더라도 처음부터 다시 조회합니다. 예를 들어 역할만 바뀌었다면 읽기 커서가 여전히 유효할 수 있습니다. 커서는 받은 값 그대로 보냅니다. AAPB는 커서가 있는 요청도 매번 같은 파일 접근 범위 안에서 처리합니다.

## 본문 크기와 전송 한도

| 제한 | 값 | 뜻 |
| --- | --- | --- |
| 기본 본문 | UTF-16 12,000단위 | `maxChars` 또는 `--max-chars`로 조절 |
| 최대 본문 | UTF-16 100,000단위 | 읽는 텍스트 또는 JSON으로 표현한 목록의 크기 |
| 목록 페이지 | 기본 20개, 최대 100개 | 항목을 온전히 반환. 검색은 `maxResults` 사용 |
| MCP 결과 전체 | UTF-8 기준 256 KiB | 텍스트, 구조화된 결과와 부가 정보를 포함합니다. JSON-RPC 전송 형식은 제외합니다. |
| 파일 하나 | 500,000바이트 | 읽을 수 있는 기록 파일의 크기 |
| 기록 탐색 | 2,000개 항목 | 폴더, 링크, 지원하는 확장자의 파일 등. 상세 검사 결과에는 `scan.visitedEntries`로 표시 |
| 그 밖의 일반 파일 | 10,000개 파일 | `scan.unsupportedFiles`로 별도 집계. 상세 검사 결과에는 `scan.limits.unsupportedFiles`에 한도 표시 |
| 기록 검색과 검증 | 요청당 32,000,000바이트 | 검사하는 텍스트 합계 |
| `worklog list` | 요청당 8,000,000바이트 | 파일 앞부분은 하나당 최대 16,384바이트, 폴더 깊이는 최대 16 |
| 일치한 줄 / 검증 문제 | 각각 10,000개 | 한도를 초과한 검사는 불완전으로 표시. 파일별 보기에도 동일하게 적용 |

문법에 문제가 없는 JSON 파일도 크기가 500,001바이트면 `unreadable-record` 경고가 나올 수 있습니다. 이때 검증 결과가 `issueCount: 0`이어도 `scan.complete: false`, `ok: false`가 됩니다. `working` 검색이 끝났다고 해서 범위 밖의 파일까지 검사한 것은 아닙니다. 파일 크기를 확인하고 대용량 보고서는 따로 검토하세요. `--max-chars`를 늘려도 파일 크기 제한은 그대로입니다.

**출력을 공유하기 전에** 비공개 내용과 로컬 경로를 지우세요. CLI와 MCP에서 `path`가 상대 경로여도 경고나 오류 메시지에는 절대 경로가 포함될 수 있습니다.

상태 조회, 검색, 검증에서 지원하는 확장자는 `.md`, `.txt`, `.json`, `.jsonl`, `.yaml`, `.yml`, `.toml`입니다. 예를 들어 PNG 화면 캡처 2,001개가 든 폴더는 기록 탐색에서 폴더 1개로 세고, 이미지 2,001개는 별도로 셉니다. 이미지 내용은 검사하지 않습니다. 화면 캡처, CSV 파일, 압축 파일은 일지 링크나 파일 탐색기에서 확인합니다. 두 탐색 한도 중 하나라도 초과하면 `traversal-limit` 경고가 나오고 `scan.complete`가 `false`가 됩니다.

CLI의 읽기와 목록 출력 크기를 정할 때도 MCP 결과 전체 한도를 적용합니다. 이 한도에는 결과의 두 표현과 부가 정보가 모두 포함됩니다. 온전한 목록 항목 하나를 담을 수 없으면 오류가 반환됩니다. 본문 한도가 작다면 `--max-chars`(`maxChars`)를 늘리거나 검색 조건을 좁힙니다. `--page-size`는 한 페이지에 담을 항목 수를 바꿉니다. 검사 경고가 나오면 표시된 경로를 확인하거나 지원되는 명령에서 `--scope`나 `--path`로 범위를 좁힙니다.

`tools/call` 결과를 이어 읽을 때는 AAPB 도구에서 반환한 커서를 사용합니다. MCP의 목록 페이지 기능은 별도의 프로토콜 기능입니다. 검증 범위는 [MCP 설정](mcp-permission-model.ko.md)과 [실습 안내](demo.ko.md)에서 확인할 수 있습니다.
