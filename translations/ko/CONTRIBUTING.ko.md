# AI Agent Playbook에 기여하기

[프로젝트 소개](README.ko.md) · [English](../../CONTRIBUTING.md) · [버전별 안내](docs/versions/README.ko.md)

## 어디에 남길까요?

| 내용 | 시작할 곳 |
| --- | --- |
| 설정이나 기록 사용법에 관한 질문 | [질문과 답변](https://github.com/jukrap/ai-agent-playbook/discussions/categories/q-a) |
| 함께 검토하고 싶은 아이디어 | [아이디어](https://github.com/jukrap/ai-agent-playbook/discussions/categories/ideas) |
| 재현할 수 있는 오류, 구체적인 개선안, 번역 수정 | [이슈 양식](https://github.com/jukrap/ai-agent-playbook/issues/new/choose) |
| 확인 방법이 분명한 작은 수정 | 해당 수정만 담은 PR을 바로 엽니다 |

재현 예시에는 가상 기록을 사용합니다. 공유하기 전에 절대 경로, 인증 정보, 대화 원문, 복구 파일을 제거합니다.

**취약점은 비공개로 신고합니다.** 저장소의 Security 탭에 비공개 신고 기능이 있으면 그 기능을 사용합니다. 기능이 없으면 비공개 연락 방법만 요청하고 세부 내용은 공개하지 않습니다.

## 변경 준비

1. [유지보수 안내](docs/maintenance.ko.md)를 읽고 기존 절차에서 문제가 어떻게 나타나는지 확인합니다. 사용자가 겪는 문제와 수정 결과를 확인할 방법을 적습니다.
2. 이번 변경에 쓸 브랜치를 만들고 관련 없는 작업은 분리합니다. CLI를 수정하면 터미널 출력, 구조화된 결과, 도움말을 확인합니다. 파일을 바꾸는 기능은 시험용 기록에서 취소 또는 복구까지 확인합니다.
3. 영문과 한국어 문서를 함께 갱신합니다. 버전을 바꾸면 [버전별 안내](docs/versions/README.ko.md)와 [변경 이력](CHANGELOG.ko.md)도 수정합니다. `package.json`과 `package-lock.json`은 서로 일치하도록 관리합니다.
4. 새로 체크아웃한 저장소에서 지원 중인 Node.js LTS 버전으로 다음 검사를 실행합니다. 첫 명령은 이 작업 폴더의 의존성 디렉터리를 교체합니다.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npm run typecheck
npm test
npm run validate:all
```

Windows에서는 [PowerShell 검사](docs/maintenance.ko.md#변경-단위별-검증)도 실행합니다. 릴리스를 준비할 때는 [배포 점검표](docs/publishing-checklist.ko.md)를 따릅니다.

## 제출과 검토

`fix(bootstrap): 검토한 작업 공간 유지`처럼 유형과 범위가 드러나는 Conventional Commits 형식으로 제목을 작성합니다. PR에는 관련 이슈를 연결하고 변경 내용, 실행한 검사, 확인하지 못한 범위를 적습니다. 호환성이 달라지는 경우에는 이전 절차와 복구 방법도 안내합니다.

PR에 포함된 변경을 검토하고 **AAPB validation** 결과를 확인합니다. 관리자는 릴리스 노트에서 변경을 분류할 수 있도록 PR에 `bug`, `enhancement`, `documentation` 라벨을 붙일 수 있습니다. 패키지 게시는 별도 릴리스 절차에서 진행합니다.
