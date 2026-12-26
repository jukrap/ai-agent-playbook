<a name="기존-기록을-aapb-2에서-이어-쓰기"></a>

# 기존 기록을 AAPB 2로 이전

[안내서 목록](README.ko.md) · [English](../../../docs/migration.md)

적용 전에 이전 계획을 확인합니다. 프로젝트에 읽을 수 있는 `CURRENT.md`가 있다면 바로 이어서 사용할 수 있습니다. [CLI 업데이트, 1.x 스킬 정리, MCP 전환](lifecycle.ko.md)은 기록 이전과 별도로 진행합니다.

[AAPB 2.2.0](versions/2.2.0.ko.md)에서 기존 2.0 기록을 그대로 읽을 수 있습니다. 빠진 `GUIDE.md`를 추가하려면 [초기 설정을 미리 봅니다](lifecycle.ko.md#기존-20-프로젝트-이어-쓰기).

<a name="1-무엇이-바뀌는지-확인하기"></a>

**2.3.0에서 2.4.0으로 업데이트할 때** 기존 기록을 그대로 사용하세요. 검증 옵션을 쓰기 위해 이전을 다시 실행할 필요는 없습니다. [검증 범위와 복구 방법](versions/2.4.0.ko.md)

## 1. 이전 계획 미리보기

프로젝트 폴더에서 AAPB 2.x를 실행합니다.

```sh
aapb --version
aapb records status --json
```

`layout`은 기록 구성, `entrypoint`는 처음 읽을 문서입니다. `layout`이 `missing`이면 대상 경로를 확인합니다. 새 기록을 시작하려면 [초기 설정](quick-start.ko.md)을 사용합니다.

| 실행 환경 | 명령 옵션 |
| --- | --- |
| [공통 작업 공간](workspaces.ko.md) | 등록된 저장소의 개별 기록을 선택하려면 상태 조회, 읽기, 검증, 이전, 복구 명령에 모두 `--record-source "repo:<id>"`를 추가합니다. `<id>`는 등록된 ID로 바꿉니다. |
| [실습 폴더](demo.ko.md) | 실습 폴더에서 `aapb` 대신 `node tools/node_modules/ai-agent-playbook/bin/aapb.mjs`를 실행합니다. `migrate old --json` 또는 `migrate rollback old --backup "<backup>" --json`처럼 대상 폴더 `old`를 지정합니다. |

```sh
aapb migrate --json
```

먼저 `conflicts`를 확인합니다. 항목이 있다면 적용을 중단하고 원본을 살펴봅니다. 시작 문서는 읽을 수 있는 UTF-8이며 500,000바이트 이하여야 합니다. 지원하지 않는 구성이나 변경된 관리 파일도 충돌로 표시될 수 있습니다.

| 미리보기 결과 | 처리 방법 |
| --- | --- |
| `current`이고 `operations`가 비어 있음 | `CURRENT.md`를 계속 사용합니다. 매니페스트 없이 직접 작성한 기록과 1.3의 `minimal`, `standard` 프로젝트가 대개 여기에 해당합니다. 첫 줄에 `aapb-review` 표시가 있다면 3단계에서 검토를 마칩니다. |
| `entrypoint` | `START_HERE.md`가 있습니다. 이전을 적용하면 원문 링크가 있는 `CURRENT.md` 초안이 생깁니다. 매니페스트에 `"lang": "ko"`가 있으면 한국어로 작성됩니다. |
| `layout`이고 `operations`에 두 항목이 있음 | 기존 `structured` 구성의 관리 정보와 저장된 해시를 확인한 상태입니다. 적용하면 `manifest.json`과 `.ai-agent-playbook-install.json`에서 구성이 `minimal`로 바뀝니다. |

이전 버전의 `migrate layout` 하위 명령은 종료되었습니다. 작업 일지, 참고 자료, 메모와 기존 `START_HERE.md`, `GUIDE.md`는 보존됩니다.

[2.3.0](versions/2.3.0.ko.md)에서 `backupPlanned: true`는 적용할 때 `archive/`에 복구 파일도 만든다는 뜻입니다. 파일을 쓴 뒤에는 `backup`에서 실제 경로를 확인하세요. `reviewPending: true`는 새 초안을 만들 예정이거나 기존 `CURRENT.md`에 검토 표시가 남아 있다는 뜻입니다.

`reviewMarkerInvalid: true`가 나오면 `CURRENT.md` 첫 줄의 검토 표시가 불완전합니다. 원문과 초안을 대조한 뒤 표시를 바로잡으세요. 이 경우 `migrate --apply`도 파일을 바꾸지 않습니다. 이 표시만으로 검증이 실패하거나 종료 코드가 바뀌지는 않습니다.

## 2. 검토한 변경 적용하기

먼저 `aapb records validate --json`을 실행하고 비교할 결과를 비공개로 보관하세요. `page.nextCursor`에 값이 있으면 [마지막 페이지까지](record-responses.ko.md) 확인합니다. `managed-modified`는 설치 당시와 파일 내용이 다르다는 뜻입니다. 어떤 내용을 편집했는지 확인한 뒤 진행하세요.

숨김 파일과 Git에서 제외한 파일을 포함해 기록 폴더 전체를 백업합니다. 먼저 별도 사본에서 연습합니다. 검증과 쓰기 사이에 파일이 바뀔 수 있으므로 이전이나 복구를 적용하는 동안 다른 편집을 멈춥니다.

```sh
aapb migrate --apply --json
```

`applied`가 `true`이면 반환된 `backup` 경로를 그대로 보관합니다. 이전을 한 번 적용할 때마다 `archive/` 아래에 복구 파일이 생깁니다.

## 3. 결과 확인하기

```sh
aapb records read
aapb records validate --json
```

이전 전후의 검증 결과에서 `path`와 `code`를 대조합니다. 예를 들어 같은 파일 네 개에서 `managed-modified`가 다시 나오고 `missing-link`가 한 건 추가됐다면, 네 파일의 편집 내용은 보존하고 새로 보고된 링크를 조사하세요. 경고가 나온 경로도 비교합니다. 어느 한쪽이라도 검사가 불완전하면 나머지 기록에 변화가 없다고 단정할 수 없습니다.

복구를 연습하고 있다면 파일을 편집하기 전에 4단계로 진행합니다.

**검사를 통과해도 첫 줄을 확인하세요.** 새로 만든 `CURRENT.md`가 아직 초안이어도 `aapb migrate --json`은 `"mode":"current"`를, `records validate`는 `"ok":true`를 반환할 수 있습니다. 두 명령 모두 문서에 적힌 결정이 지금도 유효한지 판단하지 않습니다.

`CURRENT.md`의 첫 줄이 `<!-- aapb-review: ... -->`라면 초안과 `START_HERE.md`를 현재 프로젝트 상태와 비교합니다. 확인한 결정과 근거 링크, 다음 작업을 기록한 뒤 첫 줄의 검토 표시를 지웁니다. 기록 구성도 바꿔야 한다면 `aapb migrate --json`을 다시 실행합니다. 검토 표시를 지운 뒤에 구성 변경을 미리 볼 수 있습니다.

<a name="4-이전-작업-한-번-되돌리기"></a>

## 4. 이전 작업 복구

이전할 때와 같은 프로젝트 폴더와 기록 출처를 사용합니다. 2.x 복구 파일은 생성 당시 기록 폴더 경로와 연결됩니다. 사본에서 만든 복구 파일은 실습용 사본에 사용합니다.

`<backup>`을 2단계에서 받은 신뢰할 수 있는 상대 경로로 바꿉니다. `archive/`도 경로에 포함합니다. 먼저 복구 내용을 미리 봅니다.

```sh
aapb migrate rollback --backup "<backup>" --json
```

예상한 파일이 표시되고 충돌이 없으면 복구합니다.

```sh
aapb migrate rollback --backup "<backup>" --apply --json
```

기존 관리 파일이 복원됐는지, 또는 수정하지 않은 초안이 삭제되고 `START_HERE.md`가 남았는지 확인합니다. 이후 편집 때문에 복구가 막히면 두 버전을 보존하고 직접 비교합니다. 이전 도중 작업이 중단됐다면 오류에 나온 백업 경로로 복구 미리보기를 실행합니다.

### 다른 종류의 복구 파일

| 복구 파일 | 복구 방법 |
| --- | --- |
| 초기 설정 복구 기록 | `aapb migrate bootstrap-rollback`을 사용합니다. [초기 설정 복구](commands.ko.md#이전과-복구)를 참고합니다. |
| 작업 공간 등록 목록 백업 | [작업 공간 등록 정보 복구](workspaces.ko.md#제외-규칙과-복구)를 참고합니다. |
| 1.3 숫자 형식의 구성 백업 | 기존 한도인 1,000,000바이트가 적용됩니다. |
