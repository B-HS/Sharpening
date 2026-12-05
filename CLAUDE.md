# Sharpning Design System — Claude Code Entrypoint

이 저장소의 단일 AI 진입 규칙은 `AGENTS.md`와 `docs/llms.txt`입니다. 진입 순서와 검증 게이트의 정본은 `docs/ai/HARNESS-CONTRACT.md` 1절입니다.

1. `AGENTS.md` — 디자인 핵심 불변식, Next.js SSR/CSR 경계 원칙 및 `llm-rules` 코드 컨벤션
2. `docs/PROCESS.md` — 진행 중·누적 작업 체크리스트
3. `docs/HANDOFF.md` — 현재 상태, 미결 사항, 검증 부채
4. `docs/llms.txt` — 전체 문서 인덱스 및 상황별 필독 라우팅
5. `docs/ai/HARNESS-CONTRACT.md` — Read -> Decide -> Build -> Verify 표준 실행 계약
6. `docs/ai/RULES.md` — 반경 · 선 · 그림자 · 색 · 모션 · 스크롤 · SSR/CSR 절대 규칙
7. `docs/ai/DECISION-MATRIX.md` — 레이아웃 · 경계 · 컴포넌트 선택 결정 트리

설계 근거가 필요하면 `docs/foundations/PROVENANCE.md`(모든 시각·구조·코드 결정의 파일 근거 대장)를 봅니다.

작업 완료 전 `docs/ai/HARNESS-CONTRACT.md` 1절 4번(Verify)의 검증 게이트를 통과합니다. 항상 `bun run format:check`, `bun run typecheck`, `bun run lint`, `bun run verify`, `bun test`, `bun run build`이고, 바꾼 대상에 따라 `bun run tokens:build`, `bun run components:build`, `bun run build:packages` · `bun run test:consumer`, `bun run test:e2e:ci`(darwin 은 `bun run test:e2e`)를 더합니다.
