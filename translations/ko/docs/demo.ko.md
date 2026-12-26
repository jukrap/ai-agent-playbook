# 기존 명령을 유지하면서 AAPB 2 실습하기

[안내서 목록](README.ko.md) · [English](../../../docs/demo.md)

실습 폴더 하나에 실행 도구는 `tools/`, 새 프로젝트는 `project/`, 이전 연습용 기록은 `old/`에 나눠 둡니다. 기존 전역 명령과 앱 설정은 그대로 유지됩니다.

## 1. 실습 폴더에만 설치하기

Node.js 18 이상과 npm을 준비하세요. 기존 프로젝트 밖에서 시작합니다. 같은 이름의 폴더가 있다면 새 이름을 고르세요.

```sh
mkdir aapb-lab
cd aapb-lab
```

[2.2.0 릴리스](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0)에서 `ai-agent-playbook-2.2.0.tgz`와 `SHA256SUMS.txt`를 이 폴더로 내려받으세요. 압축 파일의 SHA-256이 목록과 일치하는지 확인한 뒤 설치하세요.

```sh
npm install --prefix tools --ignore-scripts ./ai-agent-playbook-2.2.0.tgz
```

**실습용 명령을 확인하세요.** 선택한 버전이 나오면 됩니다. `aapb`만 입력하면 기존 전역 명령이 실행될 수 있어 실습 내내 아래 경로를 씁니다.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

## 2. 바뀔 내용을 확인하고 기록 만들기

계속 `aapb-lab`에서 실행하세요.

```sh
mkdir project
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records status project --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang ko --dry-run --json
```

상태 조회에서 `"layout": "missing"`, 미리보기에서 `"writes": false`를 찾으세요. 프로젝트 폴더가 여전히 비어 있는지 확인하고 적용하세요.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang ko
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records read project
```

`project/.ai-agent-playbook/CURRENT.md`를 열고 안내 문구를 [빈 CSV 파일 예시](quick-start.ko.md)로 교체하세요. JSON 파일 두 개는 그대로 두세요. 방금 쓴 글을 찾아보고, 새 프로젝트에 이전 작업이 필요한지도 확인해 보세요.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate project --json
```

검색 결과에 CURRENT.md가 나와야 합니다. 미리보기에서 `"mode": "current"`가 나오고 `operations`와 `conflicts`가 비어 있다면 바꿀 게 없습니다.

**2.2.0에서는** CURRENT.md 옆에 GUIDE.md도 생깁니다. 빠른 설정은 빈 폴더를 만들지 않습니다. CSV 예시를 그대로 썼다면 앞의 검색 결과에는 파일 하나가, 아래 명령의 결과에는 일치한 줄 두 개가 나옵니다.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working --view results
```

## 3. 옛 문서 한 장으로 이전 연습하기

실습 폴더 안에 `old/.ai-agent-playbook/` 폴더를 만드세요. 편집기로 그 안에 `START_HERE.md`를 만들어 “브라우저에서 빈 CSV 파일 확인하기”라고 한 줄만 적고 저장하세요.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate old --json
```

`"mode": "entrypoint"`가 나오고 변경할 파일로 `CURRENT.md` 하나만 나와야 합니다. [적용과 복구를 연습할 때](migration.ko.md)도 같은 실습용 명령에 대상 폴더로 `old`를 지정하세요. 새 CURRENT.md를 편집하기 전에 복구하고, 처음 쓴 문장이 남았는지 확인하세요.

[전역 설치](lifecycle.ko.md) · [별도 설치로 MCP 시험하기](mcp-permission-model.ko.md) · [더 긴 사례 읽기](../examples/continuity/README.ko.md)
