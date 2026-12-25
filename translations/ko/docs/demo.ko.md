# 기존 CLI를 유지하면서 2.0 실습하기

Node.js 18 이상과 npm을 준비하고 AAPB 소스 루트에서 시작한다. 저장소 밖에 빈 실습 폴더를 만들고 `<lab>`을 그 절대 경로로 바꾼다. 실제 프로젝트와 기존 1.x 도구는 그대로 둔다.

## 1. 시험할 실행 파일 선택

소스를 바로 실행하려면 저장소 루트에서 `node bin/aapb.mjs --version`으로 버전을 확인한다. 다른 명령에는 대상 프로젝트 경로를 직접 지정한다. 사용자가 실제로 받는 파일을 확인하려면 아래와 같이 **패키지를 별도로 설치**한다. 소스 폴더 밖에서 실행해야 개발용 패키지 덕분에 우연히 작동하는 경우를 찾을 수 있다.

```sh
npm pack --ignore-scripts --pack-destination "<lab>"
cd "<lab>"
npm install --prefix tools --ignore-scripts --no-audit --no-fund ./ai-agent-playbook-2.0.0.tgz
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

`npm pack`이 다른 파일명을 출력했다면 그 이름을 쓴다. 출처를 확인한 로컬 압축 파일이 이미 있다면 실습 폴더에 넣고 `cd`부터 실행한다. 이번 버전에서 확인할 버전은 `2.0.0`이다. `aapb`만 입력하면 기존 1.x가 실행될 수 있으므로 아래에서는 경로를 직접 지정한다. npm에서 설치하는 방법은 [설치와 업그레이드](lifecycle.ko.md)를 참고한다.

## 2. 실습용 프로젝트 하나 준비하기

실습 폴더에서 계속 진행한다. 지금까지 설치한 CLI는 `tools/`에 있다. 이제 빈 프로젝트를 만들고 여기에 생길 기록을 미리 본다.

```sh
mkdir project
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records status project --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --records minimal --agents preserve --exclude none --dry-run --json
```

상태 조회에서 `layout: "missing"`, 미리보기에서 `writes: false`가 나와야 한다. `project/`가 비어 있는지 확인한다. `--dry-run`을 빼고 실행하면 기록이 생긴다.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --records minimal --agents preserve --exclude none --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records read project
```

`project/.ai-agent-playbook/`에 `CURRENT.md`, `manifest.json`, `.ai-agent-playbook-install.json`이 있는지 확인한다. 이 중 `CURRENT.md`만 열어 [실습 예시](../examples/continuity/README.ko.md)의 결정과 남은 검증을 적는다. 새 터미널에서 실습 폴더로 돌아와 읽기 명령을 다시 실행한다. 다음에 무엇을 검증할지 알 수 있는가?

## 3. 버전 전환 연습하기

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate project --json
```

`mode: "current"`가 나오고 `operations`와 `conflicts`가 모두 비어 있으면 정상이다. 실제 변경을 연습하려면 별도 폴더에 `old/.ai-agent-playbook/START_HERE.md`만 만들고 가상의 메모 한 줄을 적는다. 다음 명령으로 변경 내용을 미리 본다.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate old --json
```

`mode: "entrypoint"`가 나오고 `CURRENT.md` 하나를 만들겠다고 제안해야 한다. 같은 실행 파일로 `old`를 지정해 [적용과 복구](migration.ko.md)를 연습한다. 새 문서를 편집하기 전에 복구하고 원문이 그대로인지 확인한다.

전역 설치와 MCP 등록은 필요 없다. [MCP](mcp-permission-model.ko.md)를 시험하려면 별도 위치에 선택 패키지 두 개도 함께 설치한다.
