<p align="center">
  <img src="../../docs/assets/logo-wide.png" alt="AI Agent Playbook" width="520">
</p>

<h1 align="center">AI Agent Playbook</h1>

<p align="center">
  AI 코딩 에이전트와 함께 프로젝트의 작업 내역을 관리하세요.
</p>

<p align="center">
  <a href="../../LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f9e44?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/ai-agent-playbook"><img alt="npm package" src="https://img.shields.io/npm/v/ai-agent-playbook?style=flat-square"></a>
  <img alt="Node 18 plus" src="https://img.shields.io/badge/node-18%2B-1c7ed6?style=flat-square">
</p>

<p align="center">
  <a href="../../README.md">English</a> · 한국어
</p>

[설치](#설치) · [빠른 시작](docs/quick-start.ko.md) · [사용 예시](examples/continuity/README.ko.md) · [CLI](docs/commands.ko.md) · [MCP](docs/mcp-permission-model.ko.md) · [벤치마크](docs/benchmarks.ko.md) · [전체 문서](docs/README.ko.md)

AI Agent Playbook(AAPB)은 AI와 진행한 작업을 Markdown 파일로 기록하고 관리하는 도구입니다. 새 대화를 시작하거나 다른 AI 에이전트로 전환할 때 프로젝트에 남긴 기록을 읽고 이전 작업을 이어갈 수 있습니다.

- `CURRENT.md`에 현재 목표와 다음 작업을 정리합니다.
- 작업 일지와 설계 문서를 연결해 테스트 결과와 의사결정 과정을 확인할 수 있습니다.
- CLI와 읽기 전용 MCP 서버로 이전 기록을 검색할 수 있습니다.

기록은 프로젝트의 `.ai-agent-playbook/` 폴더에 저장됩니다. 별도의 데이터베이스가 필요 없으며 텍스트 편집기로 직접 수정할 수 있습니다. 대화 내용은 자동으로 저장되지 않습니다.

<a name="설치와-업데이트"></a>
<a name="cli-설치"></a>

## 설치

Node.js 18 이상과 npm이 필요합니다. 1.x 또는 기존 MCP 연동 프로그램을 사용 중이라면 설치 전에 [업데이트 안내](#업데이트)를 확인하세요.

```sh
npm install -g ai-agent-playbook
aapb --version
```

`aapb`와 `ai-agent-playbook`은 같은 명령입니다. [별도 폴더에 설치](docs/demo.ko.md)하거나 CLI 설치 없이 [Markdown 서식](templates/README.ko.md)만 사용할 수도 있습니다.

<a name="내-프로젝트에서-시작하기"></a>
<a name="부트스트랩-세부-설정"></a>

## 빠른 시작

### 1. 프로젝트 설정

AAPB를 처음 적용할 프로젝트의 루트 폴더에서 다음 명령을 실행하세요.

```sh
aapb bootstrap --interactive --lang ko
```

**빠른 설정**을 선택하고 생성할 파일을 확인한 뒤 적용하세요. `CURRENT.md`, `GUIDE.md`, CLI가 관리하는 JSON 파일 두 개가 생깁니다.

빠른 설정은 기존 `AGENTS.md`를 변경하지 않습니다. Git 저장소에서는 기록 폴더를 로컬 제외 목록에 추가합니다. Git이 이미 추적하는 파일은 계속 추적합니다. 저장소를 복제하거나 새 작업 트리를 만들어도 로컬에만 저장한 기록은 복사되지 않습니다.

[스크립트에서 설정하기](docs/commands.ko.md#스크립트에서-질문-건너뛰기) · [여러 저장소 함께 사용하기](docs/workspaces.ko.md)

### 2. 첫 기록 작성

프로젝트 파일을 편집할 수 있는 AI 에이전트에게 테스트 방법을 정리해 달라고 요청해 보세요.

> README와 설정 파일에서 테스트 명령을 찾아 줘. 명령과 출처를 `.ai-agent-playbook/CURRENT.md`에 적어 줘. 찾지 못했다면 확인이 필요하다고 남겨 줘. 테스트는 실행하지 마.

이미 작업을 마쳤다면 작업 일지부터 작성해도 됩니다.

> `.ai-agent-playbook/GUIDE.md`에서 작업 일지를 어디에 쓰는지 확인하고, 이번에 변경한 내용과 테스트 결과를 일지에 남겨 줘. `.ai-agent-playbook/CURRENT.md`에 일지를 연결하고 남은 작업을 정리해 줘.

매번 기록을 요청하지 않으려면 에이전트가 읽는 [프로젝트 지침](templates/agents/README.ko.md)에 갱신 시점을 적어 두세요. 예를 들어 “중요한 변경을 마치면 검증 결과와 남은 일을 `CURRENT.md`에 남겨 줘. 질문에만 답할 때는 파일을 바꾸지 마.”라고 정할 수 있습니다. 이 지침을 읽고 파일을 수정할 수 있는 에이전트가 필요합니다.

### 3. 새 대화에서 작업 재개

같은 프로젝트에서 새 대화를 열고 이전 기록을 확인하세요.

> `.ai-agent-playbook/CURRENT.md`와 연결된 문서를 읽어 줘. 현재 코드와 비교해서 어디부터 이어서 작업하면 될지 알려 줘.

[빠른 시작 가이드](docs/quick-start.ko.md) · [실제 사용 예시](examples/continuity/README.ko.md)

## 프로젝트 기록

| `.ai-agent-playbook/` 아래 경로 | 용도 |
| --- | --- |
| `CURRENT.md` | 진행 상황, 제약 조건, 다음 작업 |
| `GUIDE.md` | 기록의 종류와 저장 위치 안내 |
| `knowledge/decisions/` | 설계 결정, 검토한 대안과 선택 이유 |
| `worklogs/` | 날짜별 작업 내역과 테스트 결과 |
| `artifacts/` | 보고서, 스크린샷 등의 결과물 |

폴더는 필요할 때 만드세요. 기존 프로젝트에서는 [작업 일지 위치](docs/structured-playbook-layout.ko.md)가 다를 수 있습니다. [작업 일지와 설계 결정 작성법](docs/durable-records.ko.md)

<a name="자주-쓰는-명령어"></a>
<a name="기록-읽기와-검색"></a>

## CLI

```sh
aapb records status
aapb records read
aapb records search --query "로그인" --scope working
aapb records validate
```

터미널에서는 검색 결과를 파일별로 보여 줍니다. 일치하는 줄을 하나씩 보려면 `--view results`를 추가하세요. 찾는 기록이 없으면 경고와 다음 페이지도 확인하세요.

[전체 명령어](docs/commands.ko.md) · [검색 결과와 조회 제한](docs/record-responses.ko.md)

## MCP

MCP 연결은 선택 사항입니다. 서버는 읽기 전용 도구 네 개를 제공합니다. AI 에이전트가 기록을 작성하려면 별도로 파일 편집 권한이 필요합니다.

| 도구 | 기능 |
| --- | --- |
| `aapb_status` | 프로젝트와 기록 상태 확인 |
| `aapb_read` | 문서 전체 또는 지정한 줄 읽기 |
| `aapb_search` | 기록 검색 |
| `aapb_validate` | 기록과 링크 검사 |

[MCP 연결 방법](docs/mcp-permission-model.ko.md)

## 벤치마크

**2.4.0의 기록 검사** · 프로젝트 14곳의 사본으로 개발 중인 검증기를 시험했습니다. 이전에 놓친 관리 파일 변경 6건을 찾았고, 코드 예시를 깨진 링크로 잘못 보고한 4건이 사라졌습니다. [검사 범위별 결과와 한계](docs/benchmarks.ko.md#validation-24)

**2.3.0의 기록 이전과 복구** · 2.2.0에서 이전한 기록을 2.3.0으로 복구하고 반대 방향도 시험했습니다. 12가지 조합 모두 원래 파일과 바이트 단위로 일치했습니다. [검증 범위와 기존 기록 사본에서 확인한 충돌](docs/benchmarks.ko.md#migration-checks)

| 측정 항목 | 이전 버전 | 이후 버전 |
| --- | ---: | ---: |
| npm 패키지 압축 해제 크기 | 1.3 · 3.51 MB | 2.0 · 0.87 MB |
| CLI 출력량 추정치 | 1.3 · 19,234토큰 | 2.1 · 2,306토큰 |
| MCP 출력량 추정치 | 2.1 · 13,089토큰 | 2.2 · 4,388토큰 |
| MCP 첫 페이지에서 목표 문서를 찾은 횟수 | 2.1 · 5/12 | 2.2 · 11/12 |

토큰 수는 가상 프로젝트 과제 12개에서 도구가 반환한 텍스트를 합산한 추정치입니다. MCP 비교에는 2.2 출시 후보를 사용했습니다. 목표 문서가 첫 번째로 나온 횟수는 두 버전 모두 12회 중 3회였습니다. [실험 방법과 실제 모델 사용량, 해석 시 주의할 점](docs/benchmarks.ko.md)

<a name="1x에서-넘어오기"></a>

## 업데이트

**2.x**에서는 기존 기록을 그대로 사용할 수 있습니다. [2.2.0 MCP](docs/versions/2.2.0.ko.md)는 검색 결과를 파일별로 묶고 일부 필드를 생략합니다. 연동 프로그램에 이전 응답 전체가 필요하다면 서버 버전을 `ai-agent-playbook@2.1.0`으로 고정하세요.

[2.4.0](docs/versions/2.4.0.ko.md)에서는 `aapb records validate --scope working`으로 현재 작업에 쓰는 기록을 먼저 검사할 수 있습니다. 기존 기록을 이전할 필요는 없습니다.

[2.3.0](docs/versions/2.3.0.ko.md)에서는 이전을 적용하기 전에 복구 파일이 생기는지, 검토할 초안이 있는지 확인할 수 있습니다.

**1.x**에서는 Git에서 제외한 파일까지 기록 폴더 전체를 백업하세요. 번들 스킬이나 AST 검색이 필요하다면 [1.3.0을 별도로 보관하세요](docs/lifecycle.ko.md). 프로젝트 사본에서 2.x CLI로 다음 명령을 실행해 변경 사항을 확인합니다.

```sh
aapb records status
aapb migrate --json
```

결과가 `current`이고 변경할 파일과 충돌이 없으면 그대로 사용하세요. 그 밖의 경우에는 [이전 및 복구 안내](docs/migration.ko.md)를 확인하세요.

[전체 문서](docs/README.ko.md) · [버전별 안내](docs/versions/README.ko.md) · [변경 이력](CHANGELOG.ko.md) · [MIT 라이선스](../../LICENSE)
