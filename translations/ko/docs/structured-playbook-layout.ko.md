# 어떤 내용을 어디에 적을까요?

[전체 안내서](README.ko.md) · [English](../../../docs/structured-playbook-layout.md)

`.ai-agent-playbook/CURRENT.md`부터 시작하세요. 다음 사람이 작업 전에 꼭 알아야 할 내용을 적고, 자세한 근거는 원래 위치에 둔 채 링크로 연결합니다.

## 같은 문제를 조사해도 기록할 곳이 다릅니다

고객이 내려받은 CSV 파일이 비어 있었습니다. 이 문제를 조사하면서 알아낸 사실을 어디에 남길지 살펴봅시다.

| 남길 내용 | 기록할 곳 |
| --- | --- |
| API는 데이터를 돌려준다. 브라우저에서 파일을 내려받아 확인해야 한다. | `CURRENT.md`에 다음 작업을 씁니다. |
| 내보낼 때 열 이름과 행 순서를 유지해야 한다. | `knowledge/csv-export.md`에 앞으로도 지켜야 할 규칙을 적습니다. |
| 어떤 요청을 보냈고, 무슨 응답을 받았고, 왜 필터 문제를 배제했는가? | `worklogs/YYYY-MM/` 아래에 날짜별로 조사 과정을 남깁니다. |

처음부터 세 파일을 다 만들 필요는 없습니다. 규칙과 조사 과정은 따로 남겨 둘 내용이 생겼을 때 작성하세요. [일지와 결정 기록 쓰기](durable-records.ko.md) · [완성된 예시](../examples/continuity/README.ko.md)

## 편집기만으로 시작하기

1. 기존 기록이 있는지 확인하고 누구와 공유할지 정하세요.
2. 새 프로젝트라면 [서식](../templates/project-playbook/CURRENT.ko.md)을 `.ai-agent-playbook/CURRENT.md`로 저장하세요. 목표와 제약, 확인한 결과, 다음 할 일을 실제 내용으로 바꾸세요.
3. [보관 위치 안내](../templates/project-playbook/GUIDE.ko.md)를 쓰려면 CURRENT.md 옆에 `GUIDE.md`로 저장하세요. CURRENT.md만 쓴다면 GUIDE.md를 언급한 문장은 지우세요.
4. 관련 문서가 생기면 연결하세요. CURRENT.md에서 위의 CSV 규칙을 가리키는 링크는 `[CSV 내보내기 규칙](knowledge/csv-export.md)`입니다.

팀원 모두가 기록을 읽을 수 있다면 프로젝트 지침에 이런 문구를 추가해도 좋습니다.

> 이전 결정이 필요하면 `.ai-agent-playbook/CURRENT.md`를 읽고 연결된 근거를 확인하세요. 새 근거를 먼저 저장한 뒤 한 사람이 CURRENT.md를 다시 읽고 다른 사람의 편집을 보존하며 갱신하세요. 단순 질문에는 요청이 없는 한 기록을 바꾸지 마세요.

## 부트스트랩으로 생기는 파일

한 프로젝트를 빠른 설정으로 시작하면 기본 파일 네 개가 생깁니다. 작업이 진행되면 CURRENT.md를 갱신하세요. 보관 위치를 정할 때만 GUIDE.md를 참고하세요. 아래 두 JSON 파일은 AAPB가 관리합니다. 편집기로 시작했다면 직접 만들 필요가 없습니다.

```text
.ai-agent-playbook/
  CURRENT.md
  GUIDE.md
  manifest.json
  .ai-agent-playbook-install.json
```

기본 설정은 매니페스트에 계속 `minimal`로 표시됩니다. 빈 폴더나 폴더별 안내서는 만들지 않습니다. 설정을 다시 실행하면 기존 CURRENT.md와 GUIDE.md를 보존하고 GUIDE.md가 없을 때만 추가합니다. 먼저 `aapb bootstrap --dry-run`으로 확인하세요. 기존 기록은 원래 위치에 남습니다.

| 선택한 설정 | 추가되는 파일 |
| --- | --- |
| `--records standard` | `worklogs/README.md`와 `knowledge/README.md`에 작성 안내가 생깁니다. |
| `--agents link` | 프로젝트의 `AGENTS.md`에 기록을 읽는 방법을 추가합니다. 기본 설정에서는 그대로 둡니다. |
| [여러 저장소 함께 쓰기](workspaces.ko.md) | `workspace.json`에 등록한 저장소를 기록합니다. |
| 기존 파일 변경 또는 Git 전역 제외 규칙 적용 | `archive/` 아래에 복구용 기록이 생깁니다. 비공개로 보관하세요. |

설치 관리 파일과 복구용 기록은 검색 가능한 파일 수에서 빠집니다. [전체 설정 옵션](commands.ko.md#초기화-옵션)

## 처음 저장할 때 폴더 정하기

[권장 위치 17곳](../templates/project-playbook/GUIDE.ko.md) 중 필요한 곳만 쓰고 원하는 하위 폴더를 추가하세요. `knowledge/` 바로 아래에 있는 주제별 문서는 그대로 두세요. 예를 들어 비교 조사는 `knowledge/research/`, 채택한 결정은 `knowledge/decisions/`, 구성도는 `knowledge/architecture/`에 둘 수 있습니다. 결정 문서에서 판단의 근거를 연결하세요.

아직 끝나지 않은 계획은 `plans/`에 두세요. 화면 캡처는 `artifacts/screenshots/`에, 상태 덤프는 `artifacts/snapshots/`에, 완성한 보고서는 `artifacts/reports/`에 보관하세요. 각 자료에서 무엇을 확인했는지 일지에 요약하고 일지에서 파일까지의 상대 경로로 연결하세요. 이미지, CSV, 압축 파일은 본문 검색을 지원하지 않으므로 일지 링크나 파일 탐색기로 찾으세요.

## 개인 메모와 참고 자료, 옛 파일 보관하기

유용한 자료는 원래 위치에 두어도 됩니다. 따로 분류하고 싶다면 개인 메모는 `notes/`, 참고 자료는 `references/`, 이전 버전 파일은 `archive/legacy/`나 `archive/` 아래에 직접 만든 폴더에 보관하세요. 복구용 기록은 그대로 두세요. 비공개 자료는 공유 저장소에 올리지 말고 따로 백업하세요.

일반 검색에는 이런 자료도 나올 수 있습니다. [현재 작업 범위로 검색](record-responses.ko.md)하면 위 폴더를 건너뜁니다. 검색 범위를 좁혀도 파일 접근 권한이 있는 사람은 내용을 읽을 수 있습니다.

## 프로젝트 전용 도구 보관하기

보고서를 열어 볼 때만 쓰는 프로그램처럼 다시 설치할 수 있는 도구는 기록 폴더 안에 둬도 됩니다. 설치 파일과 오래 보관할 자료를 분리하세요. 팀 전체가 빌드나 시험에 쓰는 도구라면 프로젝트에서 평소 쓰는 의존성 파일에 등록하세요.

```text
.ai-agent-playbook/
  knowledge/project-tools.md   도구를 쓰는 이유와 재설치 방법
  cache/tools/                 도구별·버전별로 나눈 설치 폴더
  tmp/                         작업이 끝나면 지워도 되는 임시 자료
  archive/legacy/              계속 보관할 옛 파일
```

필요한 폴더만 만드세요. 부트스트랩이 이 구조 전체를 만들거나 프로그램을 설치하지는 않습니다. 기록 위치와 Git 제외 규칙을 확인한 뒤 프로젝트 루트에서 아래 명령을 실행하면 설치용 폴더와 임시 폴더가 생깁니다.

```powershell
New-Item -ItemType Directory -Force -Path .ai-agent-playbook/cache/tools, .ai-agent-playbook/tmp
```

설치 전에 배포처와 버전을 확인하세요. `knowledge/project-tools.md`에 용도, 배포처, 버전, 설치 위치의 상대 경로, 재설치 명령과 확인 방법을 적어 두세요. 실행할 때는 이 프로젝트에 설치한 파일의 경로를 지정하세요. 인증 정보나 원본이 하나뿐인 자료는 설치·임시 폴더에 두지 마세요.

**왜 `archive/tools/`를 피하나요?** AAPB는 기록을 훑을 때 이름이 `cache`, `tmp`, `node_modules`, `.venv`인 폴더를 건너뜁니다. `archive/`나 `tools/`에 직접 설치하면 프로그램의 README나 package.json이 일반 검색에 나올 수 있습니다. 검색에서 빠져도 Git이나 백업 프로그램, 다른 앱은 여전히 파일을 읽을 수 있습니다. 백업 범위는 별도로 정하세요. 기존 프로그램은 새 위치에서 동작을 확인한 뒤에 옮기세요.

## 기존 기록 찾기

```sh
aapb records status --json
```

편집 전에 `playbook`과 `entrypoint`에서 기록 폴더와 시작 문서를 확인하세요.

- **저장소가 여러 개인 경우** 등록한 저장소에서는 기본적으로 공통 기록을 읽습니다. 해당 저장소에 이미 있는 자체 기록을 보려면 `--record-source repo:<id>`를 지정하세요. 등록하지 않은 폴더는 자동으로 합류하지 않습니다.
- **기존 기록 폴더를 찾을 때** `.ai-agent-playbook/`, `.ai-playbook/`, `ai-playbook/`을 인식합니다. 같은 위치에 둘 이상 있으면 자동으로 합치지 않으므로 어떤 폴더를 쓸지 먼저 정하세요.
- **예전 자료가 많은 경우** `memory/`, `maps/`, `contracts/`, `workflows/`, `runtime/`에 있는 자료를 그대로 두고 필요한 링크부터 따라가세요. `records read`의 경로는 선택한 기록 폴더 안에서 시작합니다.
- **START_HERE.md만 있는 경우** 기존 내용을 보호하기 위해 부트스트랩이 멈춥니다. `aapb records read --path START_HERE.md`로 내용을 읽으세요. [이전 계획을 확인](migration.ko.md)하거나 원문 옆에 검토한 CURRENT.md를 작성하세요. 기본 읽기와 검증에는 CURRENT.md가 필요합니다.

## 인계 전에 링크 확인하기

```sh
aapb records validate --json
```

문서 구조와 링크, 관리 파일의 해시를 검사합니다. 변경된 파일에 직접 작성한 내용이 있을 수 있으니 먼저 열어 보세요. 기존 AGENTS.md에 링크가 있으면 설정 과정에서 그대로 둡니다. 경로가 오래됐거나 표시가 중복되거나 빠졌다면 직접 수정하세요.

Markdown, 일반 텍스트, JSON, JSONL, YAML, TOML을 읽을 수 있습니다. 빠진 자료가 있으면 [검사 한도와 경고](record-responses.ko.md)를 확인하세요. 기록한 결정이 지금도 유효한지는 작업자가 확인해야 합니다.
