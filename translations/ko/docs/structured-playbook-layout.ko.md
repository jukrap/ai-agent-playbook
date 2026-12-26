<a name="어떤-내용을-어디에-적을까요"></a>

# 프로젝트 기록 구성

[안내서 목록](README.ko.md) · [English](../../../docs/structured-playbook-layout.md)

`.ai-agent-playbook/CURRENT.md`에 인계에 필요한 내용을 짧게 적습니다. 자세한 근거는 기존 위치에 두고 링크로 연결합니다. 작업 일지나 결정 문서는 저장할 내용이 생겼을 때 만듭니다.

<a name="같은-문제를-조사해도-기록할-곳이-다릅니다"></a>

## 내용에 맞는 기록 선택

| 기록 | 담을 내용 |
| --- | --- |
| `CURRENT.md` | 목표, 제약, 확인한 상태, 다음 작업과 근거 링크 |
| `knowledge/` | 이후 변경에도 적용할 결정과 규칙, 판단 근거 |
| `worklogs/YYYY-MM/` | 날짜별 관찰, 실행한 검사와 결과, 재현에 필요한 근거 |

[일지와 결정 기록 작성법](durable-records.ko.md)과 [작성 예시](../examples/continuity/README.ko.md)를 참고합니다.

## 편집기만으로 시작하기

1. 기존 기록이 있는지, 누가 읽을 수 있는지 확인합니다.
2. 새 프로젝트라면 [인계 문서 서식](../templates/project-playbook/CURRENT.ko.md)을 `.ai-agent-playbook/CURRENT.md`로 저장합니다. 안내 문구를 목표, 제약, 확인한 상태와 다음 작업으로 바꿉니다.
3. [폴더 안내](../templates/project-playbook/GUIDE.ko.md)가 필요하면 `CURRENT.md` 옆에 `GUIDE.md`로 저장합니다. `CURRENT.md`만 사용한다면 문서에서 `GUIDE.md`를 안내하는 문장을 지웁니다.
4. 근거 문서가 생기면 연결합니다. 예를 들어 `CURRENT.md`에서 결정 문서까지 `[세션 만료](knowledge/session-expiry.md)`로 연결합니다.

팀이 기록을 함께 읽는다면 프로젝트 지침에 인계 절차를 추가합니다. 먼저 `CURRENT.md`를 읽고 연결된 근거를 확인하도록 안내합니다. 새 근거를 저장한 뒤 한 사람이 `CURRENT.md`를 다시 읽고 다른 편집을 보존하며 갱신합니다. 질문에 답하는 작업은 기록을 요청받았을 때 문서에 남깁니다.

## 부트스트랩으로 생기는 파일

새 프로젝트에 기본 구성인 `minimal`을 적용하면 아래 네 파일이 생깁니다. 빈 폴더와 폴더별 안내는 생성하지 않습니다.

```text
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

작업에 따라 `CURRENT.md`를 갱신하고, 저장 위치를 정할 때 `GUIDE.md`를 참고합니다. JSON 파일 두 개는 AAPB에서 관리합니다. 편집기만으로 시작할 때는 생략할 수 있습니다.

기존 프로젝트에서 설정을 다시 적용하기 전에 `aapb bootstrap --dry-run`으로 변경 내용을 확인합니다. 설정을 적용하면 기존 `CURRENT.md`와 `GUIDE.md`를 보존하고, `GUIDE.md`가 없으면 추가합니다. 기존 기록은 원래 위치에 남습니다.

| 설정 선택 | 추가되는 파일이나 변경 사항 |
| --- | --- |
| `--records standard` | 일지와 지식 문서 작성 안내인 `worklogs/README.md`, `knowledge/README.md` |
| `--agents link` | 프로젝트 `AGENTS.md`에 기록 링크를 추가합니다. 기본 설정은 해당 파일을 보존합니다. |
| [공통 작업 공간](workspaces.ko.md) | `workspace.json`에 등록한 저장소를 기록합니다. |
| 기존 파일 변경 또는 Git 전역 제외 규칙 적용 | `archive/` 아래에 비공개 복구 기록이 생깁니다. |

관리 정보 파일과 복구 기록은 검색 대상에서 제외됩니다. [설정 옵션](commands.ko.md#초기화-옵션)을 참고합니다.

## 처음 저장할 때 폴더 정하기

[권장 위치 17곳](../templates/project-playbook/GUIDE.ko.md) 중 필요한 곳을 사용합니다. `knowledge/` 바로 아래에 있는 기존 주제 문서는 그대로 두고, 필요할 때 하위 폴더를 만듭니다.

| 자료 | 권장 위치 |
| --- | --- |
| 비교 또는 조사 | `knowledge/research/` |
| 채택한 결정 | `knowledge/decisions/` |
| 구성도 | `knowledge/architecture/` |
| 진행 중인 계획 | `plans/` |
| 화면 캡처, 상태 덤프, 최종 보고서 | `artifacts/screenshots/`, `artifacts/snapshots/`, `artifacts/reports/` |

결정 문서에는 근거를 연결합니다. 일지에는 각 산출물에서 무엇을 확인했는지 적고 상대 경로로 파일을 연결합니다. 이미지, CSV, 압축 파일은 본문 검색 대상에서 제외되므로 링크나 파일 탐색기에서 엽니다.

## 개인 메모와 참고 자료, 옛 파일 보관하기

유용한 자료는 기존 위치에 둘 수 있습니다. 별도 분류가 필요하다면 개인 메모는 `notes/`, 참고 자료는 `references/`, 예전 파일은 `archive/legacy/`나 별도로 만든 보관 폴더에 둡니다. 복구 기록은 그대로 둡니다. 비공개 파일은 공유 저장소에서 제외하고 별도로 백업합니다.

일반 검색에서는 이 폴더의 텍스트도 찾을 수 있습니다. [현재 작업 범위 검색](record-responses.ko.md)은 이 폴더를 건너뜁니다. 파일 접근은 파일시스템 권한을 따릅니다.

## 프로젝트 전용 도구 보관하기

보고서 뷰어처럼 기록 작업에만 사용하는 도구는 설치 파일과 보존할 기록을 분리합니다. 팀이 빌드나 시험에 필요한 도구는 프로젝트의 일반 의존성 파일에 등록합니다.

```text
.ai-agent-playbook/
  knowledge/project-tools.md   용도와 재설치 절차
  cache/tools/                 도구와 버전별 설치 폴더
  tmp/                         삭제 가능한 입력 파일과 출력 파일
  archive/legacy/              보존할 예전 파일
```

이 폴더와 프로그램은 부트스트랩이 생성하거나 설치하는 대상에 포함되지 않습니다. 기록 경로와 Git 제외 규칙을 확인합니다. PowerShell로 프로젝트 루트에서 임시 폴더를 만들려면 아래 명령을 실행합니다.

```powershell
New-Item -ItemType Directory -Force -Path .ai-agent-playbook/cache/tools, .ai-agent-playbook/tmp
```

설치 전에 배포처와 버전을 확인합니다. `knowledge/project-tools.md`에 용도, 배포처, 버전, 상대 설치 경로, 재설치 명령과 확인 방법을 적습니다. 실행할 때는 프로젝트에 설치한 파일 경로를 지정합니다. 인증 정보와 원본이 하나뿐인 자료는 임시 폴더 밖에 보관합니다.

기록 검색은 이름이 `cache`, `tmp`, `node_modules`, `.venv`인 폴더를 건너뜁니다. `archive/tools/`나 `tools/`에 설치하면 설치 파일의 README나 `package.json`이 일반 검색에 나올 수 있습니다. Git과 백업 도구 등은 각자의 제외 규칙을 적용합니다. 새 위치에서 동작을 확인한 뒤 기존 설치를 옮깁니다.

## 기존 기록 찾기

```sh
aapb records status --json
```

편집하기 전에 `playbook`과 `entrypoint`를 확인합니다.

| 상황 | 확인할 내용 |
| --- | --- |
| 여러 저장소가 있는 경우 | 등록된 저장소에서는 기본적으로 공통 기록을 읽습니다. 그 저장소에 이미 있는 개별 기록은 `--record-source repo:<id>`로 선택합니다. 작업 공간은 등록된 폴더에 적용됩니다. |
| 기존 프로젝트의 기록 폴더를 찾을 때 | AAPB는 `.ai-agent-playbook/`, `.ai-playbook/`, `ai-playbook/`을 인식합니다. 같은 위치에 두 개 이상 있다면 사용할 폴더를 정한 뒤 진행합니다. |
| 이전 버전의 자료가 있는 경우 | `memory/`, `maps/`, `contracts/`, `workflows/`, `runtime/`의 자료를 기존 위치에 둡니다. 관련 링크를 따라가거나 `records read`에 선택한 기록 폴더 기준 상대 경로를 지정합니다. |
| `START_HERE.md`만 있는 경우 | 부트스트랩은 기존 인계 문서를 보호하기 위해 중단합니다. `aapb records read --path START_HERE.md`로 읽습니다. [이전을 미리 보거나](migration.ko.md) 검토한 `CURRENT.md`를 옆에 작성합니다. 기본 읽기와 검증에는 `CURRENT.md`가 필요합니다. |

## 인계 전에 링크 확인하기

```sh
aapb records validate --json
```

문서 구조, 링크, 관리 파일의 해시를 확인합니다. 불일치를 고치기 전에 파일에 직접 작성한 내용이 있는지 살펴봅니다. 초기 설정은 `AGENTS.md`에 이미 적힌 본문 링크를 보존합니다. 오래된 경로나 중복되거나 일부가 빠진 표시가 있으면 파일을 열어 직접 수정합니다.

Markdown, 일반 텍스트, JSON, JSONL, YAML, TOML을 읽을 수 있습니다. 자료가 검색에서 빠졌다면 [검색 한도와 경고](record-responses.ko.md)를 확인합니다. 결정이 여전히 유효한지는 현재 프로젝트와 대조합니다.
