# 배포 점검표

소스 버전과 커밋, 시험한 npm 압축 파일과 체크섬, 레지스트리에 게시한 버전과 태그를 각각 기록합니다. 실제로 배포할 압축 파일을 먼저 시험하고, 게시한 뒤에는 레지스트리에서 받은 패키지로 기본 동작을 다시 확인합니다.

## 릴리스 후보 준비

1. 저장소, 브랜치, 작업 중인 변경과 릴리스 diff를 확인합니다. 관련 없는 사용자 변경은 보존합니다.
2. `src/version.mjs`가 `package.json`의 버전을 읽는지 확인합니다. 한영 [버전 목록](versions/README.ko.md)에 후보를 추가하고 변경 이력, 이전 안내, CLI 출력, 릴리스 노트를 맞춥니다. 레지스트리 태그는 따로 확인합니다.
3. 동작 테스트와 번역·공개 문서·압축 파일 검증을 포함한 [유지보수 검사](maintenance.ko.md)를 실행합니다. 통과한 운영체제와 Node 버전을 기록합니다.
4. 격리된 폴더에서 [빠른 시작](quick-start.ko.md)과 바뀐 명령 예시를 실행합니다. 한영 README가 어떻게 표시되는지 보고, 한국어 문장만으로도 절차를 따라갈 수 있는지 확인합니다.
5. 압축 파일에 CLI, 이전 코드, 양식, 안내와 연결된 예시·이미지가 있는지 확인합니다. 비공개 기록, 백업, 원본 로그, 시험 설치본, 배포를 종료한 스킬, 참고 자료 모음과 엔진은 제외합니다.

## 게시 전에 압축 파일 설치하기

처음 두 명령은 소스 체크아웃에서 실행합니다. `<archive.tgz>`에는 `npm pack`이 출력한 파일의 경로를 넣고, `<demo-prefix>`에는 소스 폴더 밖의 새 설치 위치를 지정합니다.

```powershell
npm pack --dry-run --json
npm pack
Get-FileHash -LiteralPath "<archive.tgz>" -Algorithm SHA256
npm install --prefix "<demo-prefix>" --ignore-scripts "<archive.tgz>"
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --version
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --help
```

SHA-256을 기록하고 설치된 `ai-agent-playbook`과 `aapb` 명령이 모두 실행되는지 확인합니다. 같은 압축 파일을 새 설치 환경 두 곳에서 각각 시험합니다.

| 설치 환경 | 확인할 동작 |
| --- | --- |
| 선택 의존성 없이 설치 | 시험용 프로젝트를 초기화하고 `CURRENT.md`를 읽습니다. 전체 검색과 범위를 좁힌 검색을 비교하고 기록 검증을 실행합니다. MCP 의존성이 없을 때 활성화 방법이 표시되는지 확인합니다. [기록 이전](migration.ko.md)을 미리 본 뒤 별도 사본에서 적용과 복구를 시험합니다. 사용자가 나중에 편집한 파일에서 복구를 시도하는 경우도 포함합니다. |
| 호환되는 `@modelcontextprotocol/sdk`와 `zod`를 함께 설치 | 같은 압축 파일을 설치합니다. 실제 클라이언트에서 표준 입출력으로 [기록 도구](mcp-permission-model.ko.md) 네 개의 목록을 보고 각각 호출합니다. 호출 전후의 프로젝트 파일을 비교합니다. |

설치한 패키지 안에서 `docs/versions/README.md`와 `translations/ko/docs/versions/README.ko.md`를 엽니다. 각 목록에서 릴리스 후보 안내를 열어 버전이 `--version` 출력과 일치하는지 확인합니다. Markdown 상대 링크, HTML 이미지와 링크 속성, 본문에 적은 경로도 확인합니다. README 이미지는 Git과 압축 파일 양쪽에서 확인합니다. [로컬 패키지 실습](demo.ko.md)을 참고합니다.

## 게시와 게시 후 확인

게시를 승인받은 압축 파일만 사용합니다. 사전 릴리스에는 `next` 태그를 사용합니다. `latest`로 게시하려면 정식 압축 파일을 별도로 승인받아야 합니다.

```powershell
npm publish "<verified-archive.tgz>" --tag next --dry-run
```

이 명령은 게시를 미리 봅니다. 실제 게시가 허용되면 `--dry-run`을 제거해 실행합니다. 레지스트리 인증, 권한, 업로드와 공개 여부는 실제 게시와 레지스트리 검사로 확인합니다. `latest`는 명시적으로 승인된 정식 압축 파일에만 사용합니다.

게시 후 레지스트리에서 정확한 버전과 태그를 확인합니다. 새 설치 위치에 그 버전을 설치하고 실행 명령을 다시 확인합니다.

```powershell
npm view "ai-agent-playbook@<version>" version
npm view ai-agent-playbook dist-tags --json
npm install --prefix "<registry-check-prefix>" --ignore-scripts "ai-agent-playbook@<version>"
```

npm 게시, Git 푸시, PR, 병합, 로컬 설치는 각각 기록합니다. 설치 후 기존 기록, 호스트 설정, 1.x 스킬이 보존됐는지 확인합니다.

## 같은 파일로 GitHub 릴리스 만들기

릴리스 변경을 병합한 뒤 검증한 소스 커밋을 확인합니다. npm에 게시할 때 시험한 압축 파일과 그 체크섬 파일을 GitHub 릴리스에 첨부합니다. 명령의 자리표시자를 검증한 파일명과 커밋으로 바꿉니다.

```sh
gh release create "<release-tag>" "<verified-archive.tgz>" "<checksum-file>" --target "<verified-commit>" --title "AI Agent Playbook <version>" --notes-file "<release-notes.md>" --prerelease
```

이 사전 릴리스 예시에는 후보 태그와 버전을 사용합니다. 승인된 정식 릴리스에서는 `--prerelease`를 빼고 `--latest`를 지정합니다.

태그가 없으면 `--target`으로 지정한 커밋을 가리키는 태그가 만들어집니다. 이미 있는 태그는 가리키는 커밋을 확인하고 그대로 둡니다. GitHub 릴리스와 npm 게시 결과를 각각 확인합니다. [GitHub CLI 릴리스 생성](https://cli.github.com/manual/gh_release_create)과 [npm 게시](https://docs.npmjs.com/cli/v10/commands/npm-publish/)를 참고합니다.

## 복구와 릴리스 안내

이전에 설치한 버전과 소스 태그는 따로 기록합니다. 기존 스킬 백업과 기록 복구 파일을 보존합니다. CLI를 다시 설치하거나 이전 버전으로 고정할 때는 [설치·복구 안내](lifecycle.ko.md)를 따릅니다. 바뀐 기록은 [이전 안내](migration.ko.md)에 따라 복구합니다.

릴리스 노트에는 변경된 명령과 도구, 지원을 끝낸 기능, 복구할 때 고정할 버전, 영향받는 경로, 검증 결과와 남은 한계를 적습니다. 비공개 근거는 로컬에 두고 한영 릴리스 안내를 맞춥니다.
