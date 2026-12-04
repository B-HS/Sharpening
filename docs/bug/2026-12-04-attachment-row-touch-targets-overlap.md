# Attachment — 두 줄로 접힌 첨부 칩의 제거 버튼 터치 영역이 겹치던 문제

## 대상 파일

- `apps/showcase/src/features/ai-workbench/agent-session-panel.client.tsx` (첨부 칩 묶음)
- 관련: `packages/shadcn/components/attachment.tsx` (제거 버튼의 `COARSE_POINTER_TOUCH_TARGET`)
- 회귀 방지: `apps/showcase/e2e/interaction/touch-viewport.e2e.ts`의 이웃 아이콘 버튼 터치 영역 겹침(`380` · `768` x 3 라우트)

## 증상

- `/ai-workbench` `380x812` 굵은 포인터에서 첨부 칩 두 개가 두 줄로 접히면 `tokens.json 제거`와 `nextjs-shadcn.md 제거` 버튼의 중심 거리가 가로 `31px`, 세로 `34px`이었습니다. `44px` 터치 영역이 `14x11px` 겹쳐, 첫 버튼 영역 안 154점이 둘째 버튼으로 판정되었고 `(178, 463)`을 탭하면 `nextjs-shadcn.md` 첨부가 제거되었습니다.
- `768px` 이상에서는 칩이 한 줄이라 겹치지 않습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/interaction/touch-viewport.e2e.ts --grep "중심 사이"`를 실행합니다.
2. `380` `/ai-workbench` 1건이 겹친 쌍 `tokens.json 제거 / nextjs-shadcn.md 제거`로 실패합니다.

## 원인

- 칩 묶음이 `flex flex-wrap gap-1.5`라 줄 중심 거리가 `28 + 6 = 34px`이었습니다. 제거 버튼의 터치 영역을 중앙 `44px` 정사각형으로 키운 뒤(`docs/bug/2026-12-04-icon-touch-target-below-44px.md`) 줄 사이 거리가 그보다 짧아졌습니다. 기존 히트 런 단언은 버튼 중심을 지나는 가로 · 세로 선만 재므로 모서리 겹침을 잡지 못했습니다.

## 해결

- 칩 묶음에 `pointer-coarse:gap-y-4`를 주어 굵은 포인터에서 줄 중심 거리를 `28 + 16 = 44px`로 맞췄습니다. 가는 포인터(마우스)의 배치와 기준 이미지는 그대로입니다. 쓰는 곳이 한 곳이라 공용 상수로 빼지 않았고, 규칙은 `docs/ai/RULES.md` 7절과 `docs/components/ai-and-observability.md`에 적었습니다.
- E2E 에 '`28px` 이하 버튼 쌍의 중심 가로 · 세로 거리 중 큰 값이 `44px` 이상' 단언을 더했습니다.

## 적용 시점

- 작은 버튼을 가진 칩이나 행을 `flex-wrap`으로 접는 묶음을 만들 때, 굵은 포인터에서 줄 간격이 `44px - 칩 높이` 이상인지 확인합니다.
