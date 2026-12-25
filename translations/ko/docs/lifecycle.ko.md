# AAPB 설치, 업그레이드와 사용 중단

다음 작업자에게 진행 상황만 전달하려면 편집기에서 [CURRENT.md](../templates/project-playbook/CURRENT.ko.md)를 작성하면 된다. CLI는 필요할 때 설치한다.

| 목적 | 할 일 | 달라지는 점 |
| --- | --- | --- |
| AAPB 명령 실행 | 패키지를 설치하거나 소스에서 직접 실행 | 명령을 사용할 수 있다. 프로젝트는 그대로다. |
| 프로젝트 준비 | 대상 폴더에서 `aapb bootstrap --dry-run`으로 미리보기 | 적용하면 없는 기록이 생긴다. 선택에 따라 지침이나 Git 제외 규칙도 바뀔 수 있다. |
| 기존 기록 사용 | `aapb records status --json`으로 확인하고 [이전 미리보기](migration.ko.md) | CURRENT.md가 있는 1.3 프로젝트는 대부분 바꿀 게 없다. |
| 앱에서 읽기 전용 기록 도구 사용 | [MCP를 별도로 설정](mcp-permission-model.ko.md) | 앱이 지정한 프로젝트의 기록을 읽는 서버를 실행한다. |

## CLI 선택

Node.js 18 이상과 npm을 준비한다. 다른 프로젝트에서 1.x를 쓰고 있다면 특히 [현재 버전](versions/README.ko.md)을 먼저 확인한다.

- **소스에서 실행** — 소스 루트에서 `node bin/aapb.mjs --version`을 실행한다. 다른 프로젝트를 살펴보려면 `node bin/aapb.mjs records status "<project>" --json`으로 경로를 지정한다.
- **압축 파일 설치 또는 1.x와 병행** — [압축 파일로 별도 설치하기](demo.ko.md)를 따른다. 원하는 버전이 실행되도록 설치한 파일의 경로를 직접 지정한다.
- **npm 전역 설치** — `npm view ai-agent-playbook@2.0.0 version`으로 게시 여부를 확인한다. 어디서든 두 명령을 쓰려면 아래 명령을 실행한다. npm 전역 설치 위치가 같으면 기존 버전을 대체할 수 있다.

```sh
npm install --global ai-agent-playbook@2
ai-agent-playbook --version
aapb --version
```

두 명령에서 같은 2.x 버전이 나와야 한다. 예상과 다르면 PowerShell에서는 `Get-Command aapb,ai-agent-playbook -All`, Bash에서는 `type -a aapb ai-agent-playbook`으로 경로를 확인한다. 앱에서는 다른 설치본을 실행할 수도 있다.

## 새 프로젝트 시작하기

대상 프로젝트 폴더에서 대화식 터미널을 열고 `aapb bootstrap`을 실행한다. 언어를 고르고 단일 프로젝트용 빠른 설정을 선택한 다음 적용할 내용을 확인한다. 빠른 설정은 최소한의 기록을 만들고 기존 에이전트 지침을 유지한다. Git을 쓰는 곳에서는 가능한 경우 로컬 제외 규칙을 적용하고 Git 밖에서는 건너뛴다. 직접 설정하거나 여러 저장소를 함께 쓰려면 [빠른 시작](quick-start.ko.md)을 참고한다. 첫 인수인계 내용을 적기 전에 `aapb records read`로 문서를 확인한다.

## 1.x에서 전환하기

1. 기존 실행 파일을 유지하고 기록을 별도로 복사해 둔다. 사본에서 2.x로 [이전과 복구](migration.ko.md)를 시험한다. 기존 기록만으로 충분하면 초기화는 건너뛴다.
2. 프로젝트 지침, 훅, 예약 작업에서 스킬 설치, Forge, AST 검색, 글쓰기 검사 등 폐지된 명령을 쓰는지 확인한다. 2.x는 기존 스킬과 앱 설정을 그대로 둔다. 설치한 스킬을 확인하거나 제거하려면 [1.3.0 설치와 복구 안내](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/translations/ko/docs/lifecycle.ko.md)를 따른다. 1.x 도구를 별도로 쓰려면 `npm install --prefix "<separate-directory>" ai-agent-playbook@1.3.0`으로 설치하고 `node "<separate-directory>/node_modules/ai-agent-playbook/bin/aapb.mjs" --version`으로 버전을 확인한다.
3. MCP를 썼다면 2.x와 같은 위치에 [선택 패키지 두 개](mcp-permission-model.ko.md)를 설치한다. 기존 등록 정보를 저장해 둔다. 실행 경로를 바꾸고 인자에서 `--with-ast`, 허용 목록에서 `aapb_ast_search`를 뺀다. 다시 시작해 기록 도구 네 개가 의도한 프로젝트에서 작동하는지 확인한 뒤 기존 설정을 정리한다.

## CLI 사용 중단하기

MCP 등록은 따로 해제한다. npm 전역 설치본은 경로를 확인한 뒤 `npm uninstall --global ai-agent-playbook`으로 지운다. 별도 설치본은 실제 설치 위치를 넣어 `npm uninstall --prefix "<tools>" ai-agent-playbook`을 실행한다. 지침 문서의 링크를 검토하고 비공개 기록은 계속 Git에서 제외한다. Markdown 파일은 그대로 쓸 수 있다.
