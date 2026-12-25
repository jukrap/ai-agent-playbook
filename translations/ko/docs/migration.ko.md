# AAPB 2에서 기존 기록 사용하기

**이미 CURRENT.md가 있다면** 관리 파일 없이 직접 쓴 문서나 1.3의 최소 구성(minimal)과 표준 구성(standard)은 대부분 그대로 쓸 수 있다. 초기화하거나 변환하기 전에 먼저 미리 본다. 예전 스킬, 훅, MCP 설정은 [1.x에서 전환하기](lifecycle.ko.md)를 참고한다.

## 1. 기록 위치 확인하기

아래 명령은 모두 버전을 확인한 2.x 실행 파일로 진행한다. [로컬 패키지 실습](demo.ko.md) 중이라면 실습 폴더에서 `aapb`를 `node tools/node_modules/ai-agent-playbook/bin/aapb.mjs`로 바꿔 실행한다. `<project>`에는 실습 시 `old`를, 본인 기록을 확인할 때는 실제 프로젝트 폴더를 넣는다.

```sh
aapb --version
aapb records status "<project>" --json
```

`layout`과 `entrypoint`를 확인한다. `layout`이 `missing`이면 경로와 [워크스페이스 선택](workspaces.ko.md)부터 점검한다. 등록된 저장소를 지정해도 공용 기록이 선택될 수 있다. 그 저장소에 따로 둔 기존 기록을 다루려면 모든 기록·이전·복구 명령에 `--record-source repo:<id>`를 붙인다. 기록 구성을 새로 준비할 때만 [초기화](quick-start.ko.md)를 진행한다.

## 2. 변경 내용 미리 보기

```sh
aapb migrate "<project>" --json
```

미리보기는 파일을 바꾸지 않는다. `mode`, `operations`, `conflicts`를 읽는다. 기존 `migrate layout` 명령은 폐지됐다.

| 결과 | 다음 단계 |
| --- | --- |
| `current`이고 작업과 충돌이 모두 비어 있음 | 여기서 끝난다. CURRENT.md를 계속 쓴다. 검토 표시가 남아 있다면 아래 절차에 따라 검토를 마친다. |
| `entrypoint` | 시작 문서가 START_HERE.md뿐이다. 적용하면 원문 링크가 있는 검토용 CURRENT.md가 생긴다. 관리 파일에 `lang: "ko"`가 있으면 한국어로 작성된다. |
| `layout`이고 파일 두 개의 변경을 제안함 | AAPB가 관리하는 structured 구성이다. 관리 주체와 저장된 해시를 확인한 뒤 `manifest.json`과 `.ai-agent-playbook-install.json`에 기록된 구성 정보만 최소 구성으로 바꾼다. |
| 충돌 또는 오류 | 원본을 살핀다. 알 수 없는 구성, 관리 정보 불일치, 파일 읽기 오류를 확인한다. 시작 문서는 UTF-8로 읽을 수 있고 500,000바이트 이내여야 한다. |

## 3. 검토한 변경 적용하기

숨김 파일과 Git에서 제외한 파일을 포함해 기록 폴더 전체를 따로 복사해 둔다. 먼저 실습용 사본에서 시험한다. 파일을 확인하고 교체하는 과정이 별개이므로 이전과 복구 중에는 다른 사람이나 도구의 편집을 멈춘다.

```sh
aapb migrate "<project>" --apply --json
```

`applied`가 참이면 반환된 `backup` 경로를 보관한다. 변경을 적용할 때마다 `archive/` 아래에 복구 파일이 하나씩 생긴다. 작업 일지, 지식 문서, 옛 파일과 참고 자료는 원래 자리에 남는다.

```sh
aapb records read "<project>"
aapb records validate "<project>" --json
```

복구를 연습한다면 문서를 편집하기 전에 4단계로 간다. 실제로 전환할 때는 새로 생긴 검토용 CURRENT.md를 START_HERE.md 및 현재 근거와 대조한다. 확인한 결정과 근거, 다음 검증 사항을 적고 첫 줄의 검토 표시를 지운다. 구성까지 바꿔야 한다면 `migrate`로 다시 미리 본다. 검토 표시가 남아 있으면 구성 변환을 보류한다. 문서 검사는 과거 결정이 지금도 유효한지 판단해 주지 않는다.

## 4. 변경 되돌리기

같은 프로젝트와 기록 출처에서 `archive/`를 포함해 반환된 `backup` 상대 경로를 그대로 사용한다. 해당 프로젝트에서 만든 신뢰할 수 있는 백업만 쓴다. 2.x의 `migrate`가 만든 백업에는 원래 기록 폴더 경로를 확인하는 정보가 들어 있다. 실습용 사본에서 만든 백업은 그 사본에서만 쓴다.

```sh
aapb migrate rollback "<project>" --backup "<backup>" --json
```

미리보기에 예상한 변경만 나오고 충돌이 없으면 적용한다.

```sh
aapb migrate rollback "<project>" --backup "<backup>" --apply --json
```

이전 결과가 그대로일 때만 원래 내용을 복구하거나 검토용 문서를 지운다. 끝나면 원본을 다시 확인한다. 이후 편집, 설정 변경이나 원문 수정으로 복구가 막히면 두 버전을 보존하고 직접 대조한다. 도중에 중단됐다면 오류에 나온 백업으로 복구를 미리 본다.

1.3의 숫자 형식 구성 백업에는 원래 복구 한도인 1,000,000바이트가 적용된다. 초기화할 때 반환된 복구 파일은 [초기화 복구 안내](commands.ko.md)에 따라 `aapb migrate bootstrap-rollback`으로 처리한다. 워크스페이스 등록 정보 백업도 별도로 구분한다.
