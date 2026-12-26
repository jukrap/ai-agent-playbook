<a name="기존-명령을-유지하면서-aapb-2-실습하기"></a>

# 별도 설치로 AAPB 2 실습

[안내서 목록](README.ko.md) · [English](../../../docs/demo.md)

새 폴더에 AAPB 2.2.0을 설치해 기존 전역 CLI와 함께 사용할 수 있습니다. 이 실습에서는 `tools/`에 CLI를 설치하고, `project/`에 새 기록을 만들고, `old/`에서 이전과 복구를 연습합니다.

<a name="1-실습-폴더에만-설치하기"></a>

## 1. 실습 폴더에 설치

Node.js 18 이상과 npm을 준비하고 기존 프로젝트 밖에서 실행합니다. `aapb-lab`이 이미 있다면 새 폴더 이름을 사용합니다.

```sh
mkdir aapb-lab
cd aapb-lab
```

[2.2.0 릴리스](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.2.0)에서 `ai-agent-playbook-2.2.0.tgz`와 `SHA256SUMS.txt`를 실습 폴더에 저장합니다. 설치 전에 압축 파일의 SHA-256 해시를 `SHA256SUMS.txt`의 해당 항목과 비교합니다. PowerShell에서는 `Get-FileHash ./ai-agent-playbook-2.2.0.tgz -Algorithm SHA256`을, `shasum`이 있는 환경에서는 `shasum -a 256 ./ai-agent-playbook-2.2.0.tgz`를 실행합니다.

```sh
npm install --prefix tools --ignore-scripts ./ai-agent-playbook-2.2.0.tgz
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs --version
```

버전 출력이 `2.2.0`인지 확인합니다. 실습 중에는 같은 경로를 지정해 이 폴더에 설치한 CLI를 실행합니다.

<a name="2-바뀔-내용을-확인하고-기록-만들기"></a>

## 2. 변경 내용을 미리 보고 기록 생성

`aapb-lab`에서 다음 명령을 실행합니다.

```sh
mkdir project
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records status project --json
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang ko --dry-run --json
```

상태 조회는 `"layout": "missing"`, 미리보기는 `"writes": false`를 반환합니다. `project/`가 비어 있는지 확인한 뒤 설정을 적용하고 인계 문서를 읽습니다.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs bootstrap project --yes --lang ko
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records read project
```

`project/.ai-agent-playbook/`에 `CURRENT.md`, `GUIDE.md`, CLI가 관리하는 JSON 파일 두 개가 생깁니다. 빠른 설정에서 만드는 파일은 이 네 개입니다. `CURRENT.md`의 내용을 아래 메모로 교체하고 저장합니다.

```markdown
# 빈 CSV 다운로드 확인

- 선택한 필터로 API를 호출하면 데이터가 반환되는 것을 확인했습니다.
- 다음에는 브라우저에서 CSV를 내려받아 파일 내용을 확인합니다.
```

두 가지 출력 형식으로 메모를 검색하고 이전 계획을 확인합니다.

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs records search project --query "CSV" --scope working --view results
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate project --json
```

| 명령 | 예상 결과 |
| --- | --- |
| 기본 텍스트 검색 | `CURRENT.md` 한 파일과 일치한 줄이 두 개라는 표시 |
| `--view results` 검색 | `CURRENT.md`에서 일치한 줄 두 개가 각각 표시됨 |
| 이전 미리보기 | `"mode": "current"`, 빈 `operations`와 `conflicts` 배열 |

<a name="3-옛-문서-한-장으로-이전-연습하기"></a>

## 3. 이전과 복구 실습

실습 폴더 안에 `old/.ai-agent-playbook/START_HERE.md`를 만들고 다음 문장을 저장합니다.

```text
브라우저에서 빈 CSV 파일을 확인합니다.
```

```sh
node tools/node_modules/ai-agent-playbook/bin/aapb.mjs migrate old --json
```

`"mode": "entrypoint"`가 표시되고 변경할 파일로 `CURRENT.md` 하나가 나옵니다. [이전과 복구 절차](migration.ko.md)를 따라 실습용 CLI와 대상 폴더 `old`를 지정합니다. 새 `CURRENT.md`를 편집하기 전에 복구하고 `START_HERE.md`에 원래 문장이 남았는지 확인합니다.

[전역 설치](lifecycle.ko.md) · [별도 설치로 MCP 연결](mcp-permission-model.ko.md) · [기록 예시](../examples/continuity/README.ko.md)
