# 응답 크기와 이어 읽기

AAPB는 보통 짧은 상태 요약이나 크기가 제한된 문서 일부를 반환합니다. 작업에 필요한 만큼 더 요청하면 됩니다. 여기서 설명하는 한도는 도구 응답에 적용되며, 에이전트 앱의 문맥 크기나 출력 토큰 설정을 바꾸지 않습니다.

## 얼마나 요청하면 좋을까요?

| 상황 | 요청 방법 |
| --- | --- |
| 현재 시작 문서만 찾고 싶음 | 상태 조회의 기본 `summary` 사용 |
| 짧은 문서를 읽으려 함 | 기본 12,000자 크기로 읽기 |
| 관련 근거를 찾으려 함 | 문구를 검색한 뒤 해당 파일 읽기 |
| 긴 문서를 다루려 함 | 줄 범위를 지정하거나 반환된 커서로 이어 읽기 |
| 기록이나 문제가 많음 | `pageSize` / `maxResults`로 항목 단위 페이지 조회 |

아래 필드를 보려면 `--json`을 붙이세요. 커서는 다음 부분을 받아 올 때 쓰는 값입니다. 첫 응답에 내용이 다 담긴 경우에는 필요하지 않습니다. AAPB는 대화에 남은 토큰 수를 알 수 없습니다.

| 요청 | 다음 값을 찾을 곳 | 이어서 요청할 때 |
| --- | --- | --- |
| `records read` | `nextCursor` | 프로젝트, 출처, 경로를 유지하고 처음 지정한 줄 범위는 뺍니다. |
| `status`, `validate`, `search`의 상세 목록과 `worklog list` | `page.nextCursor` | 프로젝트, 출처, 보기 방식, 검색어, 검색 범위와 적용한 필터를 유지합니다. |

## CLI에서 문서 이어 읽기

`<project>`를 실제 프로젝트 경로로 바꾸고 첫 명령만 실행하세요. `nextCursor`가 `null`이면 모두 읽은 것입니다. 값이 있을 때만 둘째 명령에 복사하세요.

```sh
ai-agent-playbook records read "<project>" --path CURRENT.md --max-chars 700 --json
ai-agent-playbook records read "<project>" --path CURRENT.md --cursor "<nextCursor>" --max-chars 2000 --json
```

`truncated`가 `false`이고 다음 커서가 없을 때까지 반복하세요. 요청 사이에 글자 수 한도는 바꿔도 됩니다. `content` 값을 줄바꿈이나 구분자 없이 이어 붙이면 원문을 복원할 수 있습니다.

처음부터 일부 줄만 읽으려면 `--start-line 10 --end-line 40`을 사용합니다. 이어 읽을 때는 같은 경로와 커서만 넘기고 줄 옵션은 빼세요. 선택한 범위는 커서가 이미 기억합니다.

## 목록과 검색 결과 이어 보기

```sh
ai-agent-playbook records status "<project>" --view records --page-size 5 --json
ai-agent-playbook records status "<project>" --view records --page-size 5 --cursor "<page.nextCursor>" --json
ai-agent-playbook records search "<project>" --query "API decision" --max-results 3 --json
ai-agent-playbook records search "<project>" --query "API decision" --max-results 3 --cursor "<page.nextCursor>" --json
```

목록의 다음 커서는 `page.nextCursor`에 있습니다. 같은 보기를 유지하고, 검색은 검색어와 경로·저장소·월·종류 필터도 다시 넘깁니다. `--record-source`를 유지하세요. `worklog list`도 `page.nextCursor`를 반환하며 저장소, 주제, 월과 출처를 반복합니다. 상태는 `summary`, `records`, `warnings`, `repositories`, 검증은 `issues`(기본값), `summary`, `warnings`, 검색은 `results`(기본값), `warnings`를 제공합니다.

`page.returned`는 이번에 받은 항목 수, `page.totalItems`는 전체 결과 수입니다. `scan.complete: false`이면 검사하지 못한 부분이 있습니다. 마지막 페이지까지 읽어도 누락은 남습니다. 경고를 확인하거나 검색 범위를 좁히세요. 검증 실패는 다음 페이지에서도 유지됩니다.

### 검색 대상 확인하기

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

한 항목도 담지 못하는 오류가 나면 `--max-chars`를 올리거나 검색 조건을 좁히세요. `--page-size`만 줄여도 개별 항목 크기는 그대로입니다. 검사 경고가 나오면 표시된 경로를 확인하거나 지원되는 명령에서 `--scope`나 `--path`로 범위를 좁히세요.

이어 읽기는 AAPB 도구의 인자와 결과에 정의된 기능입니다. MCP 프로토콜의 목록 페이지 기능이 `tools/call` 결과를 자동으로 나누지는 않습니다. 검증 범위는 [MCP 설정](mcp-permission-model.ko.md)와 [시연 안내](demo.ko.md)에서 확인할 수 있습니다.
