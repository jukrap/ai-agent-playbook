# 변경 이력

[버전별 안내](docs/versions/README.ko.md) · [설치와 업데이트](docs/lifecycle.ko.md) · [English](../../CHANGELOG.md)

날짜는 [npm에 패키지를 공개한 날](https://registry.npmjs.org/ai-agent-playbook)입니다. 시간대는 UTC를 기준으로 합니다.

## 2.1.0

[2.1.0 변경 사항과 설정 복구 방법](docs/versions/2.1.0.ko.md)

- **초기 설정**에서 CURRENT.md 옆에 직접 고쳐 쓸 수 있는 GUIDE.md를 만듭니다. 설정 마법사에서 기록 구성을 고르는 단계는 빠졌습니다. 기존 설정이 `standard`이거나 `--records standard`를 지정하면 작성 안내 두 개도 포함합니다. 2.0 기록은 그대로 쓸 수 있습니다.
- **일반 텍스트 검색 결과**에는 파일마다 처음 일치한 줄을 보여 줍니다. 여러 줄에서 찾으면 줄 수도 표시합니다. 줄별로 보려면 `--view results`를 쓰세요. JSON과 MCP는 계속 줄별 결과가 기본입니다.
- **화면 캡처가 많아도** 일반 탐색 한도 2,000개를 소진하지 않습니다. 지원하지 않는 확장자의 일반 파일은 별도로 최대 10,000개까지 셉니다. 결과 수를 해석하기 전에 `scan.complete`를 확인하세요.

## 2.0.0 · 2026-12-25

새 대화에서도 하던 일을 이어갈 수 있도록 프로젝트 기록에 집중했습니다. **CLI를 업데이트해도 기존 기록과 설치된 스킬, 앱 설정은 그대로 남습니다.**

[2.0에서 바꾼 이유](docs/versions/2.0.0.ko.md) · [기록 이전과 복구](docs/migration.ko.md) · [릴리스 파일](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.0.0)

### 업그레이드 전에 확인하세요

| 기존에 쓰던 기능 | 2.0에서 달라진 점 |
| --- | --- |
| `bootstrap --yes` | 새 프로젝트의 기본값은 `minimal`입니다. 작성 안내 두 개도 필요하면 `--records standard`를 추가하세요. Git 안에서는 기본적으로 로컬에서만 기록을 제외하고, Git 밖에서는 제외 규칙을 만들지 않습니다. |
| `migrate layout` | 먼저 `aapb migrate --json`으로 바뀔 파일을 확인하세요. `--apply`를 추가해야 적용됩니다. |
| MCP 코드 검색 | AAPB와 같은 곳에 [MCP용 패키지](docs/mcp-permission-model.ko.md)를 설치하고 `--with-ast`와 `aapb_ast_search`를 빼세요. 읽기 전용 기록 도구 네 개가 남습니다. |
| 1.x 스킬과 자동화 | 스킬 관리, 기본 제공 참고 자료, 어댑터, Python·AST 도구, Forge, 글쓰기 검사, UI 진단이 필요하면 [1.3.0을 따로 설치](docs/lifecycle.ko.md)하세요. |

### 새로 추가한 기능

- **빠른 설정**으로 단일 프로젝트를 시작하고 적용 전에 변경 내용을 확인할 수 있습니다. 기존 프로젝트에서는 저장한 설정을 불러옵니다.
- **검색 범위**에 `--scope working`을 지정하면 CURRENT.md, 지식 문서, 작업 일지만 찾습니다. 옵션을 빼면 이전 자료도 검색합니다.
- **기록 이전과 복구**를 실행하기 전에 변경 내용을 볼 수 있습니다. 복구 시에는 이전한 뒤에 수정한 파일이 있는지 확인합니다.
- **명령별 도움말과 결과 요약**을 추가했습니다. `aapb records search --help`로 확인해 보세요. 터미널에서 `--lang ko`만 지정하면 설정 질문이 이어집니다. 스크립트에서는 `--json`을 사용하세요.

## 1.x

| 버전 | 공개일 | 주요 변경 사항 |
| --- | --- | --- |
| [1.3.0](docs/versions/1.3.0.ko.md) | 2026-09-19 | 스킬 하나만 설치하는 `light` 프로필을 추가했습니다. 기존 스킬을 지우기 전에 새 설치본을 확인합니다. |
| [1.2.2](docs/versions/1.2.x.ko.md) | 2026-09-09 | 최종 검토 화면에서 설정을 고칠 수 있게 했습니다. 작업 일지 검색 필터와 Windows 경로 비교 오류도 수정했습니다. |
| [1.2.1](docs/versions/1.2.x.ko.md) | 2026-09-08 | 초기 설정과 복구 과정에서 Windows의 짧은 경로를 잘못 판별하는 문제를 고쳤습니다. |
| [1.2.0](docs/versions/1.2.x.ko.md) | 2026-09-08 | 여러 저장소의 공통 작업 공간, 대화형 설정, 월별 작업 일지와 주제별 지식 문서를 도입했습니다. |
| [1.1.0](docs/versions/1.1.0.ko.md) | 2026-09-06 | 구문 트리로 코드 구조를 찾는 읽기 전용 검색을 다시 지원했습니다. |
| [1.0.0](docs/versions/1.0.0.ko.md) | 2026-09-05 | 파일로 보관하는 프로젝트 기록과 MCP 도구 네 개를 도입했습니다. 자체 작업 실행기와 예약 기능은 종료했습니다. |

[1.3.0까지의 전체 변경 이력](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/translations/ko/CHANGELOG.ko.md) · [모든 릴리스](https://github.com/jukrap/ai-agent-playbook/releases)
