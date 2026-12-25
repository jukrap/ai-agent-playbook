# 배포 점검표

소스 버전, 시험한 압축 파일, npm에 게시된 태그를 각각 근거와 함께 기록합니다. 게시 전에 실제 배포할 압축 파일을 시험하고 게시 후에는 레지스트리에서 받은 파일로 확인합니다.

## 릴리스 후보 준비

1. 브랜치, 커밋하지 않은 상태, 의도한 변경, 보존할 사용자 변경을 확인합니다.
2. `src/version.mjs`가 `package.json`의 버전을 읽는지 확인합니다. 두 언어의 [버전 목록](versions/README.ko.md)에 후보를 추가하고 변경 이력, 이전 안내, CLI 출력과 릴리스 설명을 맞춥니다. 레지스트리 태그는 별도로 확인합니다.
3. 동작·번역·공개 문서·배포 압축 파일을 포함한 [유지보수 검사](maintenance.ko.md)를 실행합니다. 통과한 운영체제와 Node 버전을 기록합니다.
4. 격리된 폴더에서 초보자 실습과 바뀐 명령 예시를 따라 합니다. README 두 언어의 표현과 한국어 이해도를 검토합니다.
5. 압축 파일에 CLI, 이전 코드, 양식, 연결된 안내·예시·이미지가 있는지 확인합니다. 개인 기록, 백업, 원시 로그, 시험 설치본, 퇴역한 스킬과 참고 자료 모음, 엔진은 제외합니다.

## 게시 전에 압축 파일 설치하기

```powershell
npm pack --dry-run --json
npm pack
npm install --prefix "<demo-prefix>" --ignore-scripts "<archive.tgz>"
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --version
node "<demo-prefix>/node_modules/ai-agent-playbook/bin/aapb.mjs" --help
```

소스 폴더 밖에 새 설치 위치를 마련하고 압축 파일의 체크섬을 기록합니다. 설치한 패키지의 두 실행 이름을 모두 확인합니다. 먼저 선택 의존성 없이 시험합니다. 연습용 폴더에 기록을 만들고 CURRENT.md를 읽은 뒤 일반 검색과 범위를 좁힌 검색을 비교하고 검증을 실행합니다. MCP에 필요한 패키지가 없을 때 활성화 방법이 안내되는지 확인합니다. [기록 이전](migration.ko.md)을 미리 보고 사본에서 적용과 복구를 시험합니다. 이후 사용자가 편집한 사례도 포함합니다.

다른 새 폴더에는 같은 압축 파일과 호환되는 버전의 `@modelcontextprotocol/sdk`, `zod`를 함께 설치합니다. 실제 클라이언트에서 표준 입출력으로 [기록 도구](mcp-permission-model.ko.md) 네 개의 목록을 확인하고 각각 호출합니다. 프로젝트 파일이 그대로인지 확인합니다. [로컬 패키지 시험](demo.ko.md)을 참고하세요.

설치한 패키지에서 `docs/versions/README.md`와 `translations/ko/docs/versions/README.ko.md`를 엽니다. 각 목록에서 배포 후보 안내로 이동해 버전이 `--version` 출력과 일치하는지 확인합니다. Markdown 상대 링크와 HTML 이미지·링크 속성, 문장에 적힌 경로도 확인합니다. Git에 있는 README 이미지라도 배포 목록에서 제외되면 npm에는 없을 수 있습니다.

## 게시와 게시 후 확인

정확한 후보 파일과 게시가 허용된 뒤에 검증한 압축 파일을 게시합니다. 사전 릴리스는 `next` 태그를 사용하고 정식 `latest` 전환은 별도로 결정합니다.

```powershell
npm publish "<verified-archive.tgz>" --tag next --dry-run
```

위 명령은 사전 릴리스 게시 미리보기입니다. `latest`는 명시적으로 승인한 정식 압축 파일에만 선택합니다. 레지스트리 인증, 권한, 업로드 성공, 공개 상태를 확인한 것은 아닙니다. 실제 게시에는 `--dry-run`을 빼지만 압축 파일 생성에 성공했다는 이유만으로 진행하지 않습니다.

게시한 뒤에는 정확한 버전과 태그를 조회하고 새 폴더에 그 버전을 설치해 진입점을 다시 확인합니다. 게시, Git 푸시·PR·병합, 로컬 설치는 따로 기록하세요. 설치해도 기존 기록, 앱 설정과 1.x 스킬이 그대로 유지돼야 합니다.

## 같은 파일로 GitHub 릴리스 만들기

릴리스 변경을 병합한 뒤 검증한 소스 커밋을 확인합니다. GitHub와 npm에 같은 압축 파일과 체크섬 파일을 사용합니다. 다음 자리표시자를 검증한 파일로 바꾸세요.

```sh
gh release create "<release-tag>" "<verified-archive.tgz>" "<checksum-file>" --target "<verified-commit>" --title "AI Agent Playbook <version>" --notes-file "<release-notes.md>" --prerelease
```

이 사전 릴리스 예시에는 후보 태그와 버전을 사용합니다. 승인한 정식 릴리스에서만 `--prerelease`를 빼고 `--latest`를 선택하세요.

태그가 없으면 명시한 커밋에 연결해 만듭니다. 태그가 이미 있으면 대상을 확인하고 기존 릴리스 태그를 옮기지 않습니다. 두 게시 결과를 각각 확인하세요. [GitHub CLI 릴리스 생성](https://cli.github.com/manual/gh_release_create)과 [npm 게시](https://docs.npmjs.com/cli/v10/commands/npm-publish/) 안내를 참고할 수 있습니다.

## 복구와 릴리스 안내

이전에 설치한 버전과 소스 태그를 따로 기록합니다. 기존 스킬 백업과 기록 복구 파일을 보존합니다. 설치 버전을 바꿀 때는 [설치 안내](lifecycle.ko.md), 기록을 복구할 때는 [이전 안내](migration.ko.md)를 따릅니다. 패키지를 다시 설치해도 문서 편집 내용은 되돌아가지 않습니다.

릴리스 안내에는 바뀐 명령·도구 이름, 종료된 기능과 버전 고정 복구, 영향받는 경로, 완료한 검사, 남은 한계를 적습니다. 개인 기록은 로컬에 보관합니다. 영문·한국어 배포 안내를 함께 맞추세요.
