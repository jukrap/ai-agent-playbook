# 기존 기록을 AAPB 2에서 이어 쓰기

[안내서 목록](README.ko.md) · [English](../../../docs/migration.md)

**우선 변경할 내용만 확인하세요.** CURRENT.md를 이미 쓰고 있다면 1단계에서 끝날 수도 있습니다. [CLI 업데이트, 기존 스킬 정리, MCP 전환](lifecycle.ko.md)과 기록 이전은 각각 따로 진행할 수 있습니다.

**이미 2.0을 쓰고 있다면** [2.1.0](versions/2.1.0.ko.md)에서도 기록을 그대로 읽을 수 있습니다. GUIDE.md가 없어 추가하고 싶다면 [초기 설정을 미리 보세요](lifecycle.ko.md#기존-20-프로젝트-이어-쓰기). 기록 이전 명령은 이 파일을 건드리지 않습니다.

## 1. 무엇이 바뀌는지 확인하기

프로젝트 폴더에서 터미널을 여세요. 모든 단계에서 AAPB 2.x를 사용합니다. 아래 명령은 파일을 읽기만 합니다.

```sh
aapb --version
aapb records status --json
```

`layout`은 기록 구성, `entrypoint`는 처음 읽을 문서입니다. `layout`이 `missing`이면 우선 폴더를 제대로 열었는지 확인하세요. 새로 기록을 만들 때만 [초기 설정](quick-start.ko.md)을 진행합니다.

- **[여러 저장소를 함께 쓸 때](workspaces.ko.md)** 등록된 저장소 안에서도 공용 기록이 선택될 수 있습니다. 그 저장소에 따로 둔 기록을 이전하려면 모든 기록 조회·이전·복구 명령에 `--record-source "repo:<id>"`를 붙이세요. `<id>`는 등록된 저장소 ID로 바꾸세요.
- **[실습 중이라면](demo.ko.md)** 실습 폴더에서 계속 진행하세요. `aapb` 대신 `node tools/node_modules/ai-agent-playbook/bin/aapb.mjs`를 쓰고, `migrate old --json`이나 `migrate rollback old --backup "<backup>" --json`처럼 명령 뒤에 대상 폴더 `old`를 넣으세요.

```sh
aapb migrate --json
```

먼저 `conflicts`를 확인하세요. 항목이 하나라도 있으면 **여기서 멈추세요.** 지원하지 않는 구성인지, 관리 파일이 바뀌었는지, 본문을 읽을 수 있는지 원본을 살펴보세요. 처음 읽을 문서는 UTF-8 형식이어야 하며 500,000바이트 이하여야 합니다.

충돌이 없다면 `mode`와 변경할 파일 목록인 `operations`를 함께 보세요.

| 결과 | 다음에 할 일 |
| --- | --- |
| `current`이고 변경할 파일이 없음 | CURRENT.md를 그대로 쓰세요. 관리 파일 없이 직접 쓴 경우와 1.3의 최소·표준 구성이 대개 여기에 해당합니다. 첫 줄에 `aapb-review`가 있다면 3단계에서 검토를 마치세요. |
| `entrypoint` | START_HERE.md만 있고 CURRENT.md가 없습니다. 적용하면 원문 링크가 담긴 CURRENT.md 초안이 생깁니다. 관리 파일에 `"lang": "ko"`가 있으면 한국어로 작성됩니다. |
| `layout`이고 변경할 파일이 두 개 | 기존 `structured` 구성의 관리 주체와 저장된 해시가 일치합니다. 적용하면 `manifest.json`과 `.ai-agent-playbook-install.json`에 기록된 구성만 `minimal`로 바뀝니다. |

예전 `migrate layout` 명령은 사라졌습니다. 기존 문서와 참고 자료, 작업 일지는 원래 위치에 남습니다.

## 2. 검토한 변경 적용하기

숨김 파일과 Git에서 제외한 파일까지 **기록 폴더 전체를 백업하세요.** 먼저 별도 사본에서 연습하세요. 파일을 확인한 뒤 실제로 바꾸기까지 틈이 있으므로 이전과 복구 중에는 다른 사람이나 도구가 편집하지 않도록 해 주세요.

```sh
aapb migrate --apply --json
```

`applied`가 `true`이면 **`backup`에 나온 경로를 그대로 보관하세요.** 변경을 적용할 때마다 `archive/` 아래에 복구 파일이 하나씩 생깁니다.

## 3. 결과 확인하기

```sh
aapb records read
aapb records validate --json
```

**복구를 연습하고 있다면** 아무것도 편집하지 말고 바로 4단계로 가세요.

CURRENT.md 첫 줄에 `<!-- aapb-review: ... -->`가 있다면 아직 초안입니다. START_HERE.md의 내용과 지금 상황을 비교하세요. 예컨대 예전 문서에 “빈 CSV 파일 확인”이라고 적혀 있다면 API 테스트를 통과했어도 브라우저에서 내려받은 파일은 따로 확인해야 합니다.

확인한 결정과 근거, 다음에 할 일을 적고 첫 줄의 검토 표시를 지우세요. 기록 구성도 바꿔야 한다면 `aapb migrate --json`으로 다시 확인하세요. 검토 표시가 남아 있으면 AAPB가 구성 변경을 제안하지 않습니다.

## 4. 이전 작업 한 번 되돌리기

**이전할 때와 같은 프로젝트 폴더와 기록 출처**를 사용하세요. 2.x 복구 파일은 처음 만든 기록 폴더의 경로와 연결됩니다. 실습용 사본에서 만든 복구 파일은 원본 프로젝트에 쓰지 마세요.

`<backup>`에 2단계에서 받은 신뢰할 수 있는 상대 경로를 `archive/`까지 포함해 넣으세요. 먼저 바뀔 내용을 확인합니다.

```sh
aapb migrate rollback --backup "<backup>" --json
```

예상한 파일만 나오고 충돌이 없을 때 적용하세요.

```sh
aapb migrate rollback --backup "<backup>" --apply --json
```

기존 설정이 돌아왔는지, 또는 수정하지 않은 초안만 사라지고 START_HERE.md가 남았는지 확인하세요. 나중에 편집한 내용 때문에 복구가 막히면 두 버전을 보관하고 직접 대조하세요. 이전 도중 중단됐다면 오류에 나온 복구 파일로 미리보기를 실행하세요.

### 다른 종류의 복구 파일

- 초기 설정에서 생긴 복구 파일은 [초기 설정 복구 안내](commands.ko.md)에 따라 `aapb migrate bootstrap-rollback`을 사용하세요.
- 저장소 등록 정보 백업은 [작업 공간의 등록 목록](workspaces.ko.md)을 복구할 때 사용합니다.
- 1.3의 숫자 형식 구성 백업에는 기존 복구 한도인 1,000,000바이트가 적용됩니다.
