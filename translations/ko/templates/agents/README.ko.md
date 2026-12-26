# 프로젝트 지침

[서식 모음](../README.ko.md) · [English](../../../../templates/agents/README.md)

프로젝트에 `.ai-agent-playbook/CURRENT.md`를 만든 뒤 AI 에이전트가 읽는 지침 파일에 다음 내용을 추가하세요.

> 이전 작업을 이어갈 때는 `.ai-agent-playbook/CURRENT.md`부터 읽습니다. 연결된 기록과 현재 코드를 대조합니다. 새 자료의 저장 위치를 정할 때는 `.ai-agent-playbook/GUIDE.md`를 참고합니다.

`GUIDE.md`가 없다면 마지막 문장은 빼세요. 기존 빌드, 테스트, 접근 권한, 배포 규칙은 유지하세요. [전체 예시](AGENTS.ko.md)에서 프로젝트에 필요한 항목만 골라 경로를 맞춰도 됩니다.

CLI로 지침을 추가하려면 프로젝트 루트에서 먼저 변경 계획을 확인하세요.

```sh
aapb bootstrap --kind single --agents link --lang ko --dry-run
```

변경할 내용을 검토한 뒤 적용하세요. 같은 지침을 직접 작성한 경우에는 중복으로 추가하지 마세요. [프로젝트 설정 옵션](../../docs/commands.ko.md)
