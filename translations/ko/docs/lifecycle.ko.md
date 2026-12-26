# AAPB 설치, 업데이트, 제거

[안내서 목록](README.ko.md) · [English](../../../docs/lifecycle.md)

**명령어는 컴퓨터에 한 번 설치합니다. 새 프로젝트에 기록을 만들 때마다 해당 폴더에서 `bootstrap`을 실행합니다.** 문서 한 장만 필요하면 [CURRENT.md 서식](../templates/project-playbook/CURRENT.ko.md)을 편집기로 열어 바로 시작할 수도 있습니다.

| 하고 싶은 일 | 시작하는 곳 |
| --- | --- |
| 어느 폴더에서든 `aapb` 실행하기 | 아래 전역 설치 |
| 기존 1.x를 유지하면서 2.x 써 보기 | [별도 폴더에 설치](demo.ko.md) |
| 2.0 프로젝트 이어서 작업하기 | [기존 기록 유지와 GUIDE.md 추가](#기존-20-프로젝트-이어-쓰기) |
| 옛 기록 이전하기 | [기록을 바꾸기 전에 확인할 점](migration.ko.md) |
| 앱에서 네 가지 도구로 기록 읽기 | [MCP 별도 연결](mcp-permission-model.ko.md) |

## 전역 설치와 업데이트

Node.js 18 이상과 npm이 필요합니다. 이전 버전의 명령에 의존한다면 [버전별 변경 사항](versions/README.ko.md)을 먼저 확인하세요. 전역 설치를 하면 같은 npm 설치 위치에 있는 1.x가 교체될 수 있습니다.

```sh
npm install -g ai-agent-playbook
aapb --version
ai-agent-playbook --version
```

두 명령에서 같은 버전이 나와야 합니다. 위 명령은 npm의 `latest` 버전을 설치합니다. 2.x 범위 안에서만 업데이트하려면 아래 명령을 쓰세요. 2.0.0으로 고정하려면 `@2`를 `@2.0.0`으로 바꾸세요.

```sh
npm install -g ai-agent-playbook@2
aapb --version
```

전역 명령을 교체하지 않고 [2.2.0](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0)을 시험하려면 [별도 폴더에서 실습](demo.ko.md)하세요.

### 지금 어느 파일이 실행되나요?

명령을 찾지 못하거나 계속 1.x가 나온다면 `node --version`과 `npm --version`을 확인하세요. 아래 명령으로 실행 파일 위치를 찾아 npm 전역 설치 위치와 비교하세요.

**PowerShell**

```powershell
Get-Command aapb,ai-agent-playbook -All
npm prefix -g
```

**Bash**

```bash
type -a aapb ai-agent-playbook
npm prefix -g
```

앱은 별도로 설치한 파일을 가리킬 수 있습니다. 소스를 직접 실행할 때는 소스 루트에서 `node bin/aapb.mjs --version`으로 확인하세요. 다른 프로젝트의 기록을 보려면 `node bin/aapb.mjs records status "<project>" --json`에서 `<project>`를 실제 경로로 바꿔 실행하세요.

## 새 프로젝트에 기록 만들기

**작업할 프로젝트 폴더에서** 터미널을 열고 설정을 시작하세요.

```sh
aapb bootstrap --interactive
```

**빠른 설정**을 고르면 CURRENT.md와 관리 파일 두 개가 생깁니다. 2.1부터는 GUIDE.md도 만듭니다. AGENTS.md는 그대로 둡니다. Git 저장소 안에서는 이 컴퓨터의 제외 목록에 기록 폴더를 추가하고, 저장소 밖에서는 이 단계를 건너뜁니다.

Git 제외 규칙이나 AGENTS.md 연결 여부를 고르려면 **한 프로젝트 직접 설정**을 선택하세요. 적용 전에 변경할 파일을 확인하고, 적용 후에는 `aapb records read`로 첫 문서를 읽어 보세요. [첫 10분 실습](quick-start.ko.md)에서 기록을 남기고 이어서 작업하는 과정을 따라 할 수 있습니다.

## 기존 2.0 프로젝트 이어 쓰기

CLI를 업데이트해도 기존 기록은 그대로 남아 바로 검색할 수 있습니다. 2.1부터 일반 텍스트 검색의 기본값은 `--view files`입니다. CLI JSON의 기본값은 계속 `results`입니다. 두 형식 모두 줄별 결과가 필요하면 `--view results`를 붙이세요.

**MCP 서버는 별도로 확인하세요.** [2.2.0](versions/2.2.0.ko.md)에서 MCP 기본 검색 단위가 줄에서 파일로 바뀌고 일부 응답 필드가 생략됩니다. 기존 형식이 필요한 연동 프로그램은 서버를 `ai-agent-playbook@2.1.0`으로 고정하세요.

**GUIDE.md가 필요하다면** 프로젝트나 공용 작업 공간의 최상위 폴더에서 2.1 이상의 CLI로 변경 내용을 미리 보세요. [실습 폴더](demo.ko.md)에서는 실습용 명령에 대상 프로젝트 경로를 넣으세요.

```sh
aapb --version
aapb records status --json
aapb bootstrap --dry-run --json
```

대상 경로와 변경할 파일(`operations`), 보존할 파일(`preserved`), 경고(`warnings`)를 확인하세요. 기존 CURRENT.md와 GUIDE.md는 그대로 둡니다. 2.1부터는 설정 화면에서 기록 구성을 묻지 않습니다. 기존 설정이 `standard`이거나 `--records standard`를 지정하면 작업 일지와 지식 문서 폴더의 README도 없는 것만 추가합니다. 검토한 대로 적용하려면 아래 명령을 따로 실행하세요.

```sh
aapb bootstrap --json
aapb records validate --json
```

## 1.x에서 넘어오기

**1.x를 교체하기 전에** 기존 실행 파일을 보관하고 기록 전체를 백업하세요. 사용 중인 기능별로 확인할 일이 다릅니다.

| 사용 중인 기능 | 확인할 일 |
| --- | --- |
| 프로젝트 기록 | 사본에서 [이전과 복구](migration.ko.md)를 연습하세요. CURRENT.md를 이미 읽을 수 있다면 보통 다시 설정할 필요가 없습니다. |
| 스크립트와 훅 | AGENTS.md, 훅, 예약 작업에 스킬 관리, Forge, AST 검색, 글쓰기 검사 등 사라진 명령이 남아 있는지 확인하세요. |
| 설치한 스킬 | 2.x는 기존 스킬을 그대로 둡니다. 확인하거나 제거하려면 [1.3.0 안내](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/translations/ko/docs/lifecycle.ko.md)를 따르세요. |
| MCP | 등록 정보를 백업하고 2.x와 같은 곳에 [SDK와 Zod](mcp-permission-model.ko.md)를 설치하세요. 앱의 실행 경로를 바꾸고 인자에서 `--with-ast`, 허용 목록에서 `aapb_ast_search`를 빼세요. 연결을 다시 시작해 네 도구가 해당 프로젝트의 기록을 읽는지 확인하세요. |

예전 명령이 계속 필요하다면 프로젝트 밖에서 새 폴더 이름을 정해 따로 설치하세요.

```sh
npm install --prefix aapb-v1 ai-agent-playbook@1.3.0
node aapb-v1/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

## 명령어 제거하기

앱에 MCP를 등록했다면 연결은 별도로 해제하세요. 어느 위치에 설치했는지 확인한 뒤 한 가지 방법을 고르세요.

**전역 설치를 제거할 때**

```sh
npm uninstall --global ai-agent-playbook
```

**[실습용 설치](demo.ko.md)를 제거할 때**는 `aapb-lab` 안에서 실행하세요.

```sh
npm uninstall --prefix tools ai-agent-playbook
```

다른 폴더에 설치했다면 `tools` 대신 실제 위치를 넣으세요. Markdown 기록은 계속 읽고 쓸 수 있습니다. AGENTS.md에서 더 이상 쓰지 않는 명령이나 링크를 확인하고, 개인 기록은 계속 Git에서 제외하세요.
