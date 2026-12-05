# Sharpening Design System — Claude Code Entrypoint

@AGENTS.md

이 파일은 Claude Code 진입점입니다. 제목 아래의 import 줄이 `AGENTS.md`를 불러옵니다. Claude Code 는 `CLAUDE.md`가 있으면 `AGENTS.md`를 자동으로 읽지 않으므로 이 줄을 지우지 않습니다.

이 저장소의 단일 AI 진입 규칙은 `AGENTS.md`와 `docs/llms.txt`입니다. 진입 순서와 검증 게이트의 정본은 `docs/ai/HARNESS-CONTRACT.md` 1절입니다.

- 문서 진입 순서, 디자인 핵심 불변식, Next.js SSR/CSR 경계 원칙, `llm-rules` 코드 컨벤션은 `AGENTS.md`에 있습니다.
- 전체 문서 인덱스와 상황별 필독 라우팅은 `docs/llms.txt`입니다.
- 설계 근거가 필요하면 `docs/foundations/PROVENANCE.md`(모든 시각·구조·코드 결정의 파일 근거 대장)를 봅니다.
- skills 는 `.claude/skills`에 있고, 도구별 연결과 skills 운영(구성, 고치거나 더할 때 지킬 것)의 정본은 `docs/ai/HARNESS-CONTRACT.md` 3절입니다.
- 작업 완료 전 `docs/ai/HARNESS-CONTRACT.md` 1절 4번(Verify)의 검증 게이트를 통과합니다. 명령 목록은 `AGENTS.md`의 문서 진입 순서 7번에도 있습니다.
