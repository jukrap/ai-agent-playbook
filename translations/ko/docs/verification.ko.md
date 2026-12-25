# 2.x 후보 검증

게시하려는 후보에서 [유지보수 검사](maintenance.ko.md)를 실행한다. 운영체제, Node와 npm 버전, 시험 수, 실패, 패키지 해시와 확인하지 못한 연동을 기록한다. 링크 검사를 통과해도 명령이 안내대로 동작하는지는 별도 확인이 필요하다.

| 실습 | 남길 근거 |
| --- | --- |
| [버전 기록](versions/README.ko.md) | 설치한 패키지의 한영 목록에서 해당 버전 안내로 이동하고, 소스 버전과 레지스트리 게시 상태를 각각 확인 |
| [새 세션 인계](../examples/continuity/README.ko.md) | 한국어를 포함해 처음 읽는 사람이 현재 결정과 남은 검증을 찾는지 확인 |
| [초기화](quick-start.ko.md)와 워크스페이스 선택 | 미리보기 무변경, 기존 편집 보존, 미등록 저장소 제외 |
| [검색](record-responses.ko.md) | 전체·작업 범위 검색, 페이지 경계, 필터와 불완전한 결과 비교 |
| [복구](migration.ko.md) | 복구 후 원본 바이트 대조. 이후 수정한 파일은 복구를 시도해도 보존 |
| [패키지](demo.ko.md) | 압축 내용 확인, 소스 밖에서 두 실행 이름과 선택 패키지 없는 기본 명령 확인 |
| [MCP](mcp-permission-model.ko.md) | 의존성 누락 안내 확인 후 선택 패키지를 갖춘 별도 설치본에서 네 도구 모두 호출 |

게시 여부는 [게시 점검표](publishing-checklist.ko.md)를 따른다. [1.3.0 검증 근거](https://github.com/jukrap/ai-agent-playbook/blob/v1.3.0/translations/ko/docs/verification.ko.md)는 따로 보관한다. 폐지된 엔진과 해당 시험은 2.x 범위에서 제외했다.
