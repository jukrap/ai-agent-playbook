# AI Agent Playbook에 기여하기

[프로젝트 소개](README.ko.md) · [English](../../CONTRIBUTING.md) · [버전별 안내](docs/versions/README.ko.md)

## 어디에 남길까요?

| 내용 | 시작할 곳 |
| --- | --- |
| 설정이나 기록에 관한 질문 | [질문과 답변](https://github.com/jukrap/ai-agent-playbook/discussions/categories/q-a) |
| 함께 검토하고 싶은 기능 | [아이디어](https://github.com/jukrap/ai-agent-playbook/discussions/categories/ideas) |
| 재현 가능한 오류, 구체적인 개선안, 번역 수정 | [이슈 양식](https://github.com/jukrap/ai-agent-playbook/issues/new/choose) |
| 확인 방법이 분명한 작은 수정 | 바로 해당 변경만 담은 PR 열기 |

가상 기록으로 재현하세요. 예시를 공유하기 전에 절대 경로, 인증 정보, 대화 원문, 복구 파일을 빼세요. **취약점은 공개 이슈나 토론에 올리지 마세요.** 저장소의 Security 메뉴에 비공개 신고 기능이 있으면 사용하세요. 해당 기능이 보이지 않으면 세부 내용을 공개하지 않고 비공개 연락 방법만 요청하세요.

## 변경 준비

1. [유지보수 안내](docs/maintenance.ko.md)와 기존 기록 방식을 확인하세요. 사용자가 겪는 문제와 해결 여부를 확인할 방법을 적으세요.
2. 작업별로 짧게 쓰는 브랜치를 만드세요. 관련 없는 변경은 분리하세요. 명령을 바꾸면 터미널 출력, 구조화된 결과와 도움말을 확인하세요. 파일을 변경하면 실습용 기록에서 취소나 복구까지 시험하세요.
3. 영문과 한국어 안내를 함께 고치세요. 버전을 바꾸면 [버전 목차](docs/versions/README.ko.md)와 변경 이력도 갱신하세요. 패키지 정보와 잠금 파일을 일치시키세요.
4. 새로 받은 소스에서 지원 중인 Node.js LTS 버전을 사용해 아래 명령을 실행하세요. 첫 명령은 해당 작업 폴더의 의존성 디렉터리를 교체합니다.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run check
npm run typecheck
npm test
npm run validate:all
```

Windows에서는 [PowerShell 검사](docs/maintenance.ko.md)도 진행하세요. 배포를 준비할 때는 [게시 점검표](docs/publishing-checklist.ko.md)를 따르세요.

## 제출과 검토

`fix(bootstrap): 검토한 작업 공간 유지`처럼 Conventional Commits 형식으로 제목을 쓰세요. 변경 내용, 관련 이슈, 시험 결과와 한계를 적으세요. 호환성이 바뀌면 이전과 복구 방법을 함께 설명하세요. 관리자는 릴리스 노트 분류를 위해 PR에 `bug`, `enhancement` 또는 `documentation` 라벨을 붙일 수 있습니다.

실제 변경분을 검토하고 **AAPB validation** 결과를 확인하세요. PR을 병합해도 패키지는 자동으로 게시되지 않습니다.
