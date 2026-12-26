# Markdown 서식

[빠른 시작](../docs/quick-start.ko.md) · [English](../../../templates/README.md)

CLI 없이 시작하려면 프로젝트 루트에 `.ai-agent-playbook/` 폴더를 만드세요. 프로젝트 정보를 적기 전에 누가 이 폴더를 읽을 수 있는지 확인하세요. [현재 상태 서식](project-playbook/CURRENT.ko.md)을 `CURRENT.md`로 저장하고 안내 문구를 실제 작업 내용으로 바꾸면 됩니다. 직접 작성한 메모에는 `manifest.json`이 필요하지 않습니다.

| 서식 | 사용 방법 |
| --- | --- |
| [저장 위치 안내](project-playbook/GUIDE.ko.md) | `CURRENT.md`와 같은 폴더에 `GUIDE.md`로 저장하세요. 사용하지 않으면 메모에서 안내 문구를 지우세요. |
| [프로젝트 지침](agents/README.ko.md) | 기존 프로젝트 규칙을 유지하면서 기록을 읽고 갱신하는 방법을 추가하세요. |
| [작업 일지](record-artifacts/worklog.ko.md) | 변경 내용과 직접 실행한 검사를 기록하세요. |
| [지식 문서](record-artifacts/knowledge.ko.md) | 결정 내용과 적용 범위, 판단 근거를 정리하세요. |

`aapb worklog new` 또는 `aapb knowledge new`를 실행하면 CLI가 `{{metadata}}`와 `{{title}}` 값을 채웁니다. 직접 작성할 때는 첫 줄의 `{{metadata}}`를 지우고 제목을 입력하세요. [로그인 기능 개발 예시](../examples/continuity/README.ko.md) · [기록 저장 위치](../docs/structured-playbook-layout.ko.md)
