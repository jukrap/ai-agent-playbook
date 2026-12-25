<p align="center">
  <img src="../../docs/assets/logo-wide.png" alt="AI Agent Playbook" width="520">
</p>

<h1 align="center">AI Agent Playbook</h1>

<p align="center">
  새 대화에서도 지난 결정과 근거를 찾고, 다음에 확인할 일부터 이어가세요.
</p>

<p align="center">
  <a href="../../LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-2f9e44?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/ai-agent-playbook"><img alt="npm package" src="https://img.shields.io/npm/v/ai-agent-playbook?style=flat-square"></a>
  <img alt="Node 18 plus" src="https://img.shields.io/badge/node-18%2B-1c7ed6?style=flat-square">
  <img alt="npm installation" src="https://img.shields.io/badge/install-npm-cb3837?style=flat-square">
  <img alt="Agent agnostic" src="https://img.shields.io/badge/agents-Codex%20%7C%20Claude%20Code%20%7C%20more-e03131?style=flat-square">
</p>

<p align="center">
  <a href="../../README.md">English</a> · 한국어
</p>

## 지난 작업부터 이어가기

AI Agent Playbook(AAPB)은 프로젝트의 결정과 근거를 Markdown으로 남깁니다. 동료나 새 대화의 에이전트가 이전 채팅을 열어보지 않아도 다음에 할 일을 알 수 있습니다.

> **결정** 파일을 받을 수 없으면 404를 반환한다.
>
> **확인** 서버는 접근을 막지만 브라우저에는 링크가 남는다.
>
> **다음** 탭을 열어 둔 채 권한을 회수하고 링크가 사라지는지 확인한다.

[전체 예시](examples/continuity/README.ko.md) · [첫 10분 실습](docs/quick-start.ko.md)

## 프로젝트 시작하기

**편집기로 시작할 때** [서식](templates/project-playbook/CURRENT.ko.md)을 `.ai-agent-playbook/CURRENT.md`로 저장하세요. 공개 범위를 확인하고 안내 문장을 실제 내용으로 바꾼 뒤 다음 세션에 파일 위치를 알려주세요. 따로 설치할 필요가 없습니다.

**CLI로 시작할 때** [2.0.0](https://github.com/jukrap/ai-agent-playbook/releases/tag/v2.0.0)을 내려받거나 소스에서 실행하세요. Node.js 18 이상을 준비하고 소스 루트에서 빈 실습 폴더로 설정 화면을 확인해 보세요.

```sh
mkdir aapb-demo
node bin/aapb.mjs bootstrap aapb-demo --dry-run
```

언어를 고르고 **빠른 설정 → 미리보기 마치기**를 선택하세요. 적용하려면 `--dry-run`을 빼고 다시 실행합니다. 설치된 CLI가 2.x라면 프로젝트 폴더에서 `aapb bootstrap`을 실행하면 됩니다. CLI로 기록 검색과 검증도 할 수 있습니다. MCP는 선택 사항입니다.

**이미 AAPB를 쓰고 있다면** 기존 기록부터 읽고 도구를 전환하기 전에 [버전별 변경 안내](docs/versions/README.ko.md)를 확인하세요.

[전체 안내서](docs/README.ko.md) · [설치](docs/lifecycle.ko.md) · [명령](docs/commands.ko.md) · [이전](docs/migration.ko.md) · [MIT 라이선스](../../LICENSE)
