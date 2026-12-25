# 긴 문서와 검색 결과 이어 읽기

[전체 안내서](README.ko.md) · [English](../../../docs/record-responses.md)

**결과가 중간에서 끝났나요?** 명령 끝에 `--json`을 붙이고 두 가지를 확인하세요.

| 표시된 값 | 해야 할 일 |
| --- | --- |
| `nextCursor`에 값이 있음 | 문서에서 남은 부분을 읽습니다. |
| `page.nextCursor`에 값이 있음 | 목록이나 검색 결과의 다음 페이지를 요청합니다. |
| `scan.complete`가 `false` | 검사하지 못한 자료가 있습니다. 경고에서 파일과 원인을 확인하세요. 모든 페이지를 읽어도 이 문제는 남습니다. |

커서는 다음 내용을 가져올 때 쓰는 값입니다. 아래 예시는 프로젝트 폴더에서 실행하세요. `<...>` 부분에는 직전 명령이 돌려준 값을 넣습니다. 값이 없으면 그 단계에서 멈추세요.

## 문서 이어 읽기

```sh
aapb records read --path CURRENT.md --max-chars 700 --json
```

`nextCursor`가 있으면 같은 파일을 이어서 읽습니다. 한 번에 받을 글자 수는 바꿀 수 있습니다.

```sh
aapb records read --path CURRENT.md --cursor "<nextCursor>" --max-chars 2000 --json
```

- 10~40줄만 읽으려면 첫 요청에 `--start-line 10 --end-line 40`을 붙이세요. 다음 요청부터는 커서가 범위를 기억하므로 줄 번호를 빼세요.
- `truncated`가 거짓이고 다음 커서도 없으면 다 읽었습니다. 원문을 복원하려면 `content` 값 사이에 줄바꿈을 추가하지 말고 이어 붙이세요.

## 검색 결과 이어 보기

```sh
aapb records search --query "CSV" --scope working --max-results 3 --json
```

`page.nextCursor`가 있으면 같은 검색 조건으로 다음 페이지를 받습니다.

```sh
aapb records search --query "CSV" --scope working --max-results 3 --cursor "<page.nextCursor>" --json
```

목록은 `page.returned`와 `page.totalItems`로 이번에 받은 수와 전체 항목 수를 확인하세요. 아래 명령에도 `--cursor`로 다음 페이지를 요청할 수 있습니다.

```sh
aapb records status --view records --page-size 5 --json
```

| 명령 | 선택할 수 있는 `--view` |
| --- | --- |
| `records status` | `summary`(기본값), `records`, `warnings`, `repositories` |
| `records search` | `results`(기본값), `warnings` |
| `records validate` | `issues`(기본값), `summary`, `warnings` |

프로젝트와 기록 위치, 보기 방식, 검색어, 범위, 필터를 유지하세요. `worklog list`는 저장소와 주제, 월도 같아야 합니다. 파일이나 워크스페이스 구성이 달라졌다면 처음부터 다시 요청하세요.

## 검색 대상 확인하기

`records search --scope working`을 실행하거나 `aapb_search`에 `"scope":"working"`을 지정하면 응답 최상위에 두 필드가 추가됩니다. 예를 들어 기본 작업 일지 폴더를 쓰는 프로젝트에서는 검색 결과와 함께 다음 값이 반환됩니다.

```json
{"scope":"working","roots":["CURRENT.md","knowledge","worklogs"]}
```

선택한 기록 출처에서 루트의 `CURRENT.md`와 `knowledge` 아래의 기록, 작업 일지 폴더 **한 곳**을 검색합니다. 일지 경로는 `manifest.recordPaths.worklogs` 설정을 우선합니다. 설정이 없으면 기존 `workflows/worklogs`를 쓰고, 이 폴더도 없으면 `worklogs`를 씁니다. 설정한 경로가 검색 범위와 충돌하거나 안전하지 않으면 오류가 납니다. 실제 파일이 없어도 검색 대상으로 정한 경로는 응답에 표시됩니다.

다음 페이지를 요청할 때도 같은 범위를 지정하세요. 범위 옵션을 추가하거나 빼면 처음부터 다시 검색합니다. 검색 완료 표시는 선택한 범위에만 적용됩니다. 찾은 결정이 지금도 유효한지는 원문에서 확인하세요. 보관 기록까지 포함해 기록 출처 전체의 링크를 검사하려면 별도로 `records validate`나 `aapb_validate`를 실행하세요.

## MCP에서 같은 요청하기

`aapb_read`에 다음 인자를 보냅니다.

```json
{"path":"CURRENT.md","maxChars":700}
```

그다음 반환된 커서를 사용합니다.

```json
{"path":"CURRENT.md","cursor":"<nextCursor>","maxChars":2000}
```

MCP 인자는 `maxChars`, `pageSize`, `maxResults`, `startLine`, `endLine`, `recordSource`처럼 쓰고, CLI 옵션은 하이픈으로 구분합니다. 다른 공개 도구는 `aapb_status`, `aapb_search`, `aapb_validate`입니다.

## 원문 보존과 편집 후 커서

읽기는 문장과 줄바꿈을 보존합니다. UTF-8 BOM은 텍스트 출력에서 빼지만 원본 해시는 실제 파일 바이트를 기준으로 합니다. 위치와 글자 수는 JavaScript의 UTF-16 단위입니다. 일부 이모지는 두 단위를 차지하며 그 중간에서 자르지 않습니다. 검색에는 원본 경로, 줄 번호, 검색어 주변 문장이 나옵니다.

커서는 선택한 작업 공간·기록 출처, 작업 종류, 필터·검색어·보기와 검사한 내용에 연결됩니다. 등록이 바뀌거나 공통·로컬 출처를 전환하면 새 요청을 시작합니다. 검색의 `repo`는 구성원에 해당하는 기록을 필터링하고 `recordSource`는 출처를 바꿉니다. 원본이 바뀌거나 요청이 맞지 않으면 처음부터 다시 조회하세요. 커서를 편집하거나 다른 프로젝트로 바꾸는 용도로 쓰지 않습니다. 매번 같은 파일 경계를 확인하므로 커서가 별도 권한을 주지는 않습니다.

## 본문 크기와 전송 한도

| 제한 | 값 | 뜻 |
| --- | --- | --- |
| 기본 본문 | 12,000자 | `maxChars`로 조절 |
| 최대 본문 | 100,000자 | 요청할 텍스트·목록 크기이며 토큰 수가 아님 |
| 목록 페이지 | 기본 20개, 최대 100개 | 항목을 온전히 반환. 검색은 `maxResults` 사용 |
| MCP 결과 전체 | UTF-8 기준 256 KiB | 텍스트·구조화 표현과 부가 정보 포함, JSON-RPC 봉투 제외 |
| 파일 하나 | 500,000바이트 | 읽을 수 있는 기록 파일의 크기 |
| 탐색 | 2,000개 항목 | 파일시스템을 살펴보는 범위 |
| 기록 검색과 검증 | 요청당 32,000,000바이트 | 검사하는 텍스트 합계 |
| `worklog list` | 요청당 8,000,000바이트 | 파일 앞부분은 하나당 최대 16,384바이트, 폴더 깊이는 최대 16 |
| 검색 결과 / 검증 문제 | 각각 10,000개 | 검사 상한에 도달하면 불완전한 검사로 표시 |

결과 전체의 상한은 지나치게 큰 응답을 막는 마지막 제한입니다. MCP가 텍스트와 구조화된 결과를 함께 담을 수 있어 본문 크기와 따로 계산합니다. 매번 256 KiB 가까이 출력하라는 뜻은 아닙니다. 목록 항목 하나도 온전히 담을 수 없으면 깨진 JSON 대신 조정 방법을 알 수 있는 오류를 반환합니다. 요청 범위를 좁히거나 해당 크기를 조절하세요.

한 항목도 담지 못했다면 `--max-chars`를 올리거나 검색 조건을 좁히세요. `--page-size`만 줄여도 개별 항목 크기는 그대로입니다. 검사 경고가 나오면 표시된 경로를 확인하거나 지원되는 명령에서 `--scope`나 `--path`로 범위를 좁히세요.

이어 읽기는 AAPB 도구의 인자와 결과에 정의된 기능입니다. MCP 프로토콜의 목록 페이지 기능이 `tools/call` 결과를 자동으로 나누지는 않습니다. 검증 범위는 [MCP 설정](mcp-permission-model.ko.md)과 [실습 안내](demo.ko.md)에서 확인할 수 있습니다.
