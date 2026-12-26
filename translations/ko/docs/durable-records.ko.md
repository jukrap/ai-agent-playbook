<a name="작업-일지와-결정-기록-쓰기"></a>

# 작업 일지와 결정 기록 작성

[안내서 목록](README.ko.md) · [English](../../../docs/durable-records.md)

검증 결과와 근거를 먼저 저장한 뒤 `CURRENT.md`를 갱신합니다. 앞으로도 적용할 제약이나 판단 근거가 있다면 결정 문서에 남깁니다.

| 문서 | 작성할 내용 |
| --- | --- |
| `CURRENT.md` | 목표, 제약, 확인한 상태, 다음 작업과 근거 링크 |
| 작업 일지 | 요청, 시험한 커밋과 로컬 변경, 실행한 검사와 결과, 남은 일 |
| 지식 문서 | 규칙이나 결정의 적용 범위, 상태, 근거 |

작은 변경은 `CURRENT.md` 갱신만으로 충분할 수 있습니다. 원본 자료는 [기존 위치](structured-playbook-layout.ko.md)에 둡니다. Git에서 제외한 파일을 포함해 비공개 자료는 별도로 백업합니다.

<a name="조사한-내용을-일지에-남기기"></a>

## 작업 일지에 근거 저장

기록이 있는 프로젝트에서 일지 초안을 만듭니다. `minimal`과 `standard` 구성에서 모두 사용할 수 있습니다. 아래 날짜는 실습용입니다. `--date`를 생략하면 UTC 기준으로 오늘 날짜에 저장됩니다.

```sh
aapb worklog new --title "세션 만료 확인" --topic session-expiry --date 2026-09-01 --lang ko --json
```

결과의 `path`는 기록 폴더 기준 상대 경로입니다. 해당 파일을 열고 초안의 안내 문구를 실제 내용으로 바꿉니다.

1. 요청이나 완료 조건, 검사한 커밋을 적습니다. 결과에 영향을 주는 미커밋 변경도 포함합니다.
2. 실행한 검사와 실제 결과, 재현에 필요한 입력값이나 환경을 기록합니다. 필요하면 로그나 산출물을 연결합니다.
3. 실패하거나 건너뛴 검사, 아직 시험하지 못한 항목을 구분합니다. 다음 작업과 미결정 사항을 적습니다.

| 옵션 또는 필드 | 동작 |
| --- | --- |
| `--dry-run` | 초안을 미리 봅니다. 미리보기는 파일명을 예약하지 않으므로 생성 결과에서 `"writes": true`인 경우의 경로를 사용합니다. |
| `--date` | 일지의 분류 날짜와 `YYYY-MM/` 하위 폴더를 정합니다. `createdAt`에는 실제 생성 시각이 남습니다. |
| `--lang` | 초안 언어를 지정합니다. 생략하면 매니페스트의 언어를 사용하며, 설정이 없으면 영어를 사용합니다. |

일지 위치는 `manifest.json`의 `recordPaths.worklogs`, 기존 `workflows/worklogs/`, `worklogs/` 순으로 결정됩니다. 설정한 경로가 안전하지 않으면 생성을 중단합니다. 동시에 여러 일지를 저장할 수 있도록 각 파일에 고유한 이름을 붙입니다.

### 여러 사람이나 에이전트가 동시에 작업할 때

새 Git 작업 트리에는 제외 파일 등 로컬 기록이 없을 수 있습니다. 각자 어떤 `CURRENT.md`를 읽을 수 있는지 확인합니다. MCP를 쓴다면 [서버가 읽는 경로도 확인합니다](mcp-permission-model.ko.md#실제-로딩과-호출-확인하기). 해당 작업의 결정과 완료 조건을 공유하고, 특정 작업 트리에만 있는 근거는 작업 트리를 제거하기 전에 요약해 전달합니다.

기존 검사 결과는 관련 코드와 시험 환경이 일치할 때 재사용합니다. 병합 후에는 변경 사항이 함께 동작하는지 검증하고, 한 사람이나 에이전트가 결과를 모아 `CURRENT.md`에 반영합니다.

<a name="다음에도-필요한-규칙-남기기"></a>

## 계속 적용할 규칙 저장

먼저 `CURRENT.md`의 관련 링크를 확인합니다. 링크가 없거나 오래됐다면 문서를 새로 만들기 전에 `knowledge/`를 검색합니다.

```sh
aapb records search --query "session-expiry" --path knowledge
```

결정 상태와 대체 문서 링크, 날짜가 있는 근거를 실제 구현과 대조합니다. `knowledge/decisions/`의 옛 문서가 `knowledge/`의 다른 위치에 있는 최신 규칙을 가리킬 수 있습니다.

같은 규칙을 다루는 문서가 없다면 초안을 만듭니다.

```sh
aapb knowledge new --title "세션 만료 규칙" --topic session-expiry --lang ko --json
```

이 명령은 `knowledge/` 바로 아래에 파일을 만듭니다. 파일명은 `--topic`을 기준으로 정하며, 생략하면 제목을 사용합니다. 같은 파일이 있으면 미리보기와 생성이 중단됩니다. 이 경우 기존 문서를 열어 수정합니다.

적용 범위, 출처, 확인한 날짜, 규칙과 다른 실제 동작을 적고 근거가 되는 일지를 연결합니다. 기존 결정을 새 결정으로 대체할 때는 두 문서의 상태를 갱신하고 서로 연결합니다. 주제와 저장소 필터가 계속 동작하도록 문서 머리의 `aapb-record` 주석을 보존합니다. 예전 문서는 작성한 형식 그대로 둘 수 있습니다.

## 마지막에 CURRENT.md 갱신하기

저장 직전에 `CURRENT.md`를 다시 읽고 다른 사람이 편집한 내용을 보존합니다. 한 사람이 확인한 결과를 요약하고 근거나 결정 문서를 연결한 뒤, 이어서 실행할 작업을 적습니다. 근거가 서로 다르면 관찰한 사실을 기록하고 결정을 보류합니다. 질문에 답하는 작업은 기록을 요청받았을 때 문서에 남깁니다.

<a name="나중에-근거-찾기"></a>

## 일지와 결정 검색

```sh
aapb worklog list --topic session-expiry --month 2026-09 --page-size 5 --json
aapb records search --query "session-expiry" --kind worklog --month 2026-09
```

`worklog list`는 일지 머리말에 있는 주제를 확인합니다. 주제 정보가 없는 예전 일지는 텍스트로 검색합니다. `records search`의 `--kind`에는 `current`, `knowledge`, `other`도 지정할 수 있습니다.

기본 텍스트 출력(`--view files`)은 파일마다 처음 일치한 줄을 보여 주고, 여러 줄이 일치한 경우 줄 수도 표시합니다. `session-expiry`와 같은 검색어는 `aapb-record` 주석에서도 일치할 수 있습니다. 일치한 줄을 각각 보려면 경로를 좁히고 `--view results`로 다시 검색합니다.

```sh
aapb records search --query "session-expiry" --path knowledge/session-expiry.md --view results
```

CLI JSON과 2.1 MCP 서버의 기본값은 `results`입니다. [2.2.0 MCP 서버](record-responses.ko.md#mcp-경량-응답)의 기본값은 `files`입니다.

| 찾을 자료 | 옵션 |
| --- | --- |
| 현재 작업 | `--scope working`으로 `CURRENT.md`, `knowledge/`, 현재 일지 폴더를 검색합니다. |
| 계획, 원본, 보고서 | `--path plans`, `--path references`, `--path artifacts/reports`를 사용합니다. 직접 만든 폴더는 실제 경로를 지정합니다. |
| 등록된 저장소 관련 기록 | `--repo web`으로 새 기록에 저장소를 표시하거나 선택한 기록에 필터를 적용합니다. |
| 등록된 저장소 자체의 기록 | `--record-source repo:web`으로 [읽을 위치](workspaces.ko.md)를 선택합니다. |
| 다음 페이지 | 출처, 검색어, 필터를 유지하고 [반환된 값으로 이어서 읽습니다](record-responses.ko.md). |

월별 필터는 파일명 앞의 날짜, 가장 가까운 상위 `YYYY-MM` 폴더, `createdAt` 순으로 적용합니다. `2026-08-31-review.md`는 9월에 작성했더라도 8월 일지로 분류됩니다. 파일명과 폴더의 날짜를 맞춥니다. 다른 달의 폴더는 파일을 열기 전에 건너뛸 수 있습니다.

`worklog list`는 여러 일지 폴더를 확인할 수 있습니다. [현재 작업 범위 검색](record-responses.ko.md)은 현재 일지 폴더 한 곳을 확인합니다. 결과가 빠졌다면 필터, `scan.complete`, 경고와 남은 페이지를 확인합니다. 범위를 넓히려면 `--scope working`이나 `--path`를 빼고 새로 검색합니다.
