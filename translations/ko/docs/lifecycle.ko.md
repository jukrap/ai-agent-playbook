# AAPB 설치, 업데이트, 제거

[안내서 목록](README.ko.md) · [English](../../../docs/lifecycle.md)

CLI 한 번 설치로 여러 프로젝트를 관리할 수 있습니다. 기록이 필요한 새 프로젝트에서 각각 `bootstrap`을 실행합니다. 문서부터 작성하려면 편집기에서 [CURRENT.md 서식](../templates/project-playbook/CURRENT.ko.md)을 사용합니다.

| 작업 | 절차 |
| --- | --- |
| 어느 폴더에서든 `aapb` 실행 | [전역 설치](#전역-설치와-업데이트) |
| 기존 CLI와 2.x 함께 사용 | [별도 폴더에 설치](demo.ko.md) |
| 2.0 기록 이어서 사용 | [초기 설정과 검색 방식 확인](#기존-20-프로젝트-이어-쓰기) |
| 옛 기록 이전 | [이전 미리보기](migration.ko.md) |
| 앱에서 기록 읽기 | [MCP 도구 네 개 연결](mcp-permission-model.ko.md) |

## 전역 설치와 업데이트

Node.js 18 이상과 npm이 필요합니다. 전역 설치는 같은 npm 설치 위치의 1.x를 교체할 수 있습니다. 이전 버전의 명령을 사용하고 있다면 [버전별 변경 사항](versions/README.ko.md)을 확인합니다.

```sh
npm install -g ai-agent-playbook
aapb --version
ai-agent-playbook --version
```

두 명령에서 같은 버전이 출력됩니다. 버전을 지정하지 않으면 npm의 `latest` 태그가 가리키는 버전을 설치합니다. 2.x 범위에서는 아래 명령을 사용합니다. 2.0.0으로 고정하려면 `@2`를 `@2.0.0`으로 바꿉니다.

```sh
npm install -g ai-agent-playbook@2
aapb --version
```

[2.2.0 패키지 실습](demo.ko.md)에서는 별도 폴더에 CLI를 설치합니다.

<a name="지금-어느-파일이-실행되나요"></a>

### 실행 파일 위치 확인

명령을 찾을 수 없거나 예상과 다른 버전이 나온다면 `node --version`과 `npm --version`을 확인합니다. 실행 파일 경로도 조회해 npm 전역 설치 위치와 비교합니다.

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

앱은 별도로 설치한 CLI를 사용할 수 있습니다. 소스 저장소에서 직접 실행하는 경우 저장소 루트에서 `node bin/aapb.mjs --version`으로 버전을 확인합니다. 소스 저장소의 CLI로 다른 프로젝트의 상태를 보려면 `<project>`를 실제 경로로 바꿉니다.

```sh
node bin/aapb.mjs records status "<project>" --json
```

## 새 프로젝트에 기록 만들기

프로젝트 폴더에서 초기 설정을 실행합니다.

```sh
aapb bootstrap --interactive
```

- **빠른 설정**은 `CURRENT.md`와 CLI 관리 파일 두 개를 만들며, 2.1부터 `GUIDE.md`도 만듭니다. `AGENTS.md`는 보존합니다. Git 저장소 안에서는 로컬 제외 목록에 기록 폴더를 추가하고, 저장소 밖에서는 제외 단계를 건너뜁니다.
- **한 프로젝트 직접 설정**에서는 Git 제외 규칙이나 `AGENTS.md` 연결 여부를 선택합니다.

적용 전에 변경할 파일을 검토합니다. 적용 후 `aapb records read`로 인계 문서가 열리는지 확인합니다. 전체 설정과 인계 절차는 [빠른 시작](quick-start.ko.md)을 참고합니다.

## 기존 2.0 프로젝트 이어 쓰기

CLI를 업데이트한 뒤에도 기존 기록을 사용할 수 있습니다. 2.1부터 텍스트 검색의 기본값은 `files`입니다. CLI JSON의 기본값은 `results`입니다. 두 형식 모두 `--view results`를 지정하면 일치한 줄을 각각 볼 수 있습니다.

MCP 서버의 버전은 별도로 확인합니다. [AAPB 2.2.0](versions/2.2.0.ko.md)은 기본적으로 파일별 요약을 반환하고 일부 응답 필드를 생략합니다. 이전 응답 형식이 필요한 연동 프로그램은 서버를 `ai-agent-playbook@2.1.0`으로 고정합니다.

빠진 `GUIDE.md`를 추가하려면 AAPB 2.1 이상으로 프로젝트 루트나 공통 작업 공간의 루트에서 다음 명령을 실행합니다. [실습 폴더](demo.ko.md)에서는 별도로 설치한 실행 파일과 프로젝트 경로를 지정합니다.

```sh
aapb --version
aapb records status --json
aapb bootstrap --dry-run --json
```

대상 경로, 변경 목록(`operations`), 보존 목록(`preserved`), 경고(`warnings`)를 확인합니다. 기존 `CURRENT.md`와 `GUIDE.md`는 보존됩니다. 2.1부터는 설정 화면에서 기록 구성을 선택하는 단계가 생략됩니다. 저장된 구성이 `standard`이거나 `--records standard`를 지정하면 작업 일지와 지식 문서 폴더에 빠진 README도 추가됩니다.

검토한 설정을 적용하고 결과를 검증합니다. 미리보기에 옵션을 지정했다면 아래 명령에도 같은 옵션을 넣고 `--dry-run`만 뺍니다.

```sh
aapb bootstrap --json
aapb records validate --json
```

## 1.x에서 넘어오기

CLI를 교체하기 전에 1.x 실행 파일을 보관하고 기록 폴더 전체를 백업합니다.

| 구성 요소 | 전환 절차 |
| --- | --- |
| 프로젝트 기록 | 사본에서 [이전과 복구](migration.ko.md)를 연습합니다. `CURRENT.md`를 이미 읽을 수 있다면 대개 초기 설정 없이 계속 사용할 수 있습니다. |
| 스크립트와 훅 | `AGENTS.md`, 훅, 예약 작업에 스킬 관리, Forge, AST 검색, 글쓰기 검사 등 종료된 기능의 명령이 남아 있는지 확인합니다. |
| 설치된 스킬 | AAPB 2.x는 설치된 스킬을 그대로 둡니다. 확인하거나 제거할 때는 [1.3.0 설치 및 제거 안내](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/translations/ko/docs/lifecycle.ko.md)를 사용합니다. |
| MCP | 등록 정보를 백업하고 [SDK와 Zod를 2.x와 같은 곳에 설치](mcp-permission-model.ko.md)합니다. 앱의 실행 경로를 바꾸고 인자에서 `--with-ast`, 허용 목록에서 `aapb_ast_search`를 제거합니다. 연결을 다시 시작해 도구 네 개가 대상 프로젝트를 읽는지 확인합니다. |

옛 명령을 계속 사용하려면 기존 프로젝트 밖의 새 폴더에 1.x를 별도로 설치합니다.

```sh
npm install --prefix aapb-v1 ai-agent-playbook@1.3.0
node aapb-v1/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

## 명령어 제거하기

앱에 연결한 MCP가 있다면 해당 등록을 제거합니다. CLI의 설치 위치를 확인하고 아래 방법 중 하나를 사용합니다.

**전역 설치**

```sh
npm uninstall --global ai-agent-playbook
```

**실습용 설치 제거**

[별도 설치 안내](demo.ko.md)에 따라 설치했다면 `aapb-lab` 폴더에서 실행하세요.

```sh
npm uninstall --prefix tools ai-agent-playbook
```

다른 위치에 별도 설치했다면 `tools` 대신 실제 폴더를 지정합니다. Markdown 기록은 계속 사용할 수 있습니다. `AGENTS.md`의 CLI 관련 명령과 링크를 확인하고, 비공개 기록은 계속 Git에서 제외합니다.
