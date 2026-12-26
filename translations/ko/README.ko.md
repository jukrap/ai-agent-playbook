<p align="center">
  <img src="../../docs/assets/logo-wide.png" alt="AI Agent Playbook" width="520">
</p>

<h1 align="center">AI Agent Playbook</h1>

<p align="center">
  결정과 시험 결과, 다음 할 일을 Markdown으로 남기면 다른 에이전트도 이어서 작업할 수 있습니다.
</p>

<p align="center">
  <a href="../../LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f9e44?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/ai-agent-playbook"><img alt="npm package" src="https://img.shields.io/npm/v/ai-agent-playbook?style=flat-square"></a>
  <img alt="Node 18 plus" src="https://img.shields.io/badge/node-18%2B-1c7ed6?style=flat-square">
</p>

<p align="center">
  <a href="../../README.md">English</a> · 한국어
</p>

[빠른 설정](#내-프로젝트에서-시작하기) · [세부 설정](#부트스트랩-세부-설정) · [자주 쓰는 명령어](#자주-쓰는-명령어) · [업데이트](docs/lifecycle.ko.md) · [이전 방법](#1x에서-넘어오기)

## 설치와 업데이트

Node.js 18 이상과 npm이 필요합니다. **1.x를 사용 중이라면** 전역 명령이 교체되기 전에 [이전 방법](#1x에서-넘어오기)을 먼저 확인하세요.

**MCP를 쓰시나요?** [2.2.0](docs/versions/2.2.0.ko.md)에서는 기본 검색 단위가 줄에서 파일로 바뀌고 일부 응답 필드가 생략됩니다. 기존 응답 형식이 필요하면 서버를 `ai-agent-playbook@2.1.0`으로 고정하세요.

```sh
npm install -g ai-agent-playbook
aapb --version
```

위 명령은 npm에 배포된 버전을 설치합니다. `aapb`와 `ai-agent-playbook`은 같은 명령입니다. 설치만으로는 프로젝트 파일이 바뀌지 않습니다. [앱에 MCP 연결하기](docs/mcp-permission-model.ko.md)는 선택 사항입니다.

**[GitHub에서 2.2.0 설치하기](docs/demo.ko.md)** · npm의 `latest`와 GitHub 릴리스 버전은 다를 수 있습니다. 2.2.0을 바로 쓰려면 별도 폴더에서 릴리스 파일을 설치하세요. 기존 2.x 기록은 그대로 쓸 수 있습니다.

## 내 프로젝트에서 시작하기

새 프로젝트 폴더에서 아래 명령을 실행하세요. 방향키나 번호로 항목을 고른 뒤 Enter를 누르세요. **빠른 설정**을 선택하면 기존 `AGENTS.md`를 그대로 둡니다. 만들 파일을 확인한 뒤 적용하세요.

```sh
aapb bootstrap --lang ko
```

이제 `.ai-agent-playbook/CURRENT.md`를 열고 안내 문구를 실제 작업 내용으로 바꿔 보세요. 다운로드 오류를 조사하다가 오늘 작업을 마친다면 이렇게 남길 수 있습니다.

> **결정** — 파일 접근 권한이 사라지면 서버는 404를 반환한다.<br>
> **확인** — 서버는 404를 보낸다. 브라우저는 403을 받았을 때만 링크를 숨긴다.<br>
> **다음 작업** — 화면 코드를 고친 뒤 탭을 열어 둔 채 권한을 회수해 링크가 사라지는지 확인한다.

새 대화에서 “.ai-agent-playbook/CURRENT.md를 읽고 브라우저에서 뭘 더 확인해야 하는지 알려줘”라고 물어보세요. [이 사례의 근거 보기](examples/continuity/README.ko.md) · [10분 실습](docs/quick-start.ko.md)

**Markdown만 쓰고 싶다면** [서식](templates/project-playbook/CURRENT.ko.md)을 위 경로에 저장해 직접 편집하세요. [GUIDE.md](templates/project-playbook/GUIDE.ko.md)는 기록을 어디에 둘지 고민될 때만 열어 보세요. 설치는 생략해도 됩니다. AAPB는 대화를 자동으로 저장하지 않습니다.

## 부트스트랩 세부 설정

한국어로 한 단계씩 설정하려면 터미널에서 다음 명령을 실행하고 **한 프로젝트 직접 설정**을 고르세요. 여러 저장소가 기록을 공유한다면 [여러 저장소 함께 쓰기](docs/workspaces.ko.md)를 선택하세요.

```sh
aapb bootstrap --interactive --lang ko
```

**새 Git 프로젝트에서 한 번에 설정**하려면 아래 명령으로 먼저 미리 보세요. `AGENTS.md`에 기록 링크를 넣고 이 컴퓨터의 Git 제외 목록에 기록 폴더를 추가합니다. 이미 추적 중인 파일에는 영향이 없습니다.

```sh
aapb bootstrap --yes --lang ko --kind single --agents link --exclude local --dry-run
```

경로와 변경 내용을 확인한 뒤 적용하세요.

```sh
aapb bootstrap --yes --lang ko --kind single --agents link --exclude local
```

로컬 제외 규칙은 기록 폴더에 적용됩니다. **`AGENTS.md` 변경은 커밋에 들어갈 수 있습니다.** 나만 보는 기록이라면 `--agents preserve`로 바꿔 기존 지침을 그대로 두세요. Git을 쓰지 않는 폴더에서는 `--exclude none`을 사용하세요. [전체 설정 옵션](docs/commands.ko.md#초기화-옵션)

## 자주 쓰는 명령어

기록 위치를 확인하고 지난 작업부터 읽습니다.

```sh
aapb records status
aapb records read
```

CURRENT.md에 연결된 근거부터 읽으세요. 결정을 찾을 때는 `knowledge/`를, 위치를 모를 때는 CURRENT.md와 지식 문서, 작업 일지를 함께 검색하세요.

```sh
aapb records search --query "404" --path knowledge
aapb records search --query "404" --scope working
```

2.1부터 일반 텍스트 검색 결과를 파일별로 묶어 보여 줍니다. 일치한 줄을 각각 보려면 `--view results`를 붙이세요. 결과가 부족하면 [경고와 다음 페이지](docs/record-responses.ko.md)를 확인하고 필터를 빼서 범위를 넓히세요.

작업 일지 초안을 만듭니다. 출력된 경로의 파일을 열어 실제로 시험한 내용과 결과를 적으세요.

```sh
aapb worklog new --title "다운로드 권한 확인" --topic downloads
```

최근 작업 일지를 확인하고 기록에 끊어진 링크가 있는지 검사합니다.

```sh
aapb worklog list
aapb records validate
```

[전체 명령어](docs/commands.ko.md) · [개인 메모와 옛 자료](docs/structured-playbook-layout.ko.md) · [프로젝트 전용 도구](docs/structured-playbook-layout.ko.md#프로젝트-전용-도구-보관하기) · [읽기 전용 MCP 연결하기](docs/mcp-permission-model.ko.md)

## 1.x에서 넘어오기

2.0은 프로젝트 기록에 집중합니다. 번들 스킬이나 AST 검색이 필요하다면 [1.3.0을 따로 보관](docs/lifecycle.ko.md)하세요. [2.0에서 바꾼 이유](docs/versions/2.0.0.ko.md)

1. Git에서 제외한 파일까지 기록 폴더 전체를 백업하세요. 맨 위 명령으로 CLI를 설치하거나 [별도 폴더에서 시험](docs/demo.ko.md)하세요.
2. 프로젝트 사본에서 2.x CLI로 기록 구조와 바뀔 파일을 확인하세요.

```sh
aapb records status
aapb migrate --json
```

**계획을 확인하세요.** 결과가 `current`이고 변경할 파일과 충돌이 없으면 그대로 쓰세요. 변경이 필요하면 [이전과 복구 절차](docs/migration.ko.md)를 읽고 충돌을 먼저 해결하세요. 검토한 계획에만 `aapb migrate --apply --json`을 실행하고 결과의 `backup` 경로를 보관하세요.

[전체 안내서](docs/README.ko.md) · [버전별 안내](docs/versions/README.ko.md) · [변경 이력](CHANGELOG.ko.md) · [MIT 라이선스](../../LICENSE)
