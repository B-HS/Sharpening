# Command 팔레트 항목 — 단축키가 있는 행이 `32px`로 다른 메뉴 행(`28px`)과 다르던 문제

## 대상 파일

- `packages/shadcn/components/command.tsx` (항목 `button[role='option']`)
- 회귀 방지: `apps/showcase/e2e/geometry/modal-overlays.e2e.ts`(`Command` 팔레트 항목 행 높이), 공용 단언 `apps/showcase/e2e/support/geometry.ts`(`expectFixedHeightRows`)

## 증상

- `/ai-workbench` `Ctrl+K` 팔레트의 항목 행 높이가 패딩(`py-1.5`)과 내용 높이의 합으로 정해져, `Kbd`(`20px`)가 있는 행(`스팬 워터폴 JSON 내보내기` 등)이 `32px`이었습니다. 내용 높이가 다른 행은 높이도 달라지는 구조이고, `leading-none`이 없어 글자 줄 높이가 글자 크기와 달랐습니다.
- 다른 메뉴 · 목록 행은 `docs/bug/2026-12-04-menu-row-height-inconsistent.md`에서 `h-7`(`28px`)로 고정했고, 그때 `Command`만 다음 단계로 미뤄 두었습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/modal-overlays.e2e.ts --grep "Command 팔레트 의 항목"`을 실행합니다.
2. 뷰포트 5종 모두 `Expected: 28`, `Received: 32`로 실패합니다.

## 원인

행 높이를 높이 토큰이 아니라 위아래 패딩(`6px` x 2)에 맡겼습니다. `Kbd`(`20px`)가 들어가면 `32px`이 되고, 글자만 있는 행은 글자 줄 높이에 따라 정해집니다.

## 해결

- 항목 클래스에서 `py-1.5`를 빼고 `h-7 items-center leading-none`으로 고정했습니다. `items-center`가 라벨과 `Kbd`를 행 세로 중앙에 놓습니다.
- 입력 줄(`h-9`)과 그룹 제목(`px-2 py-1`)의 높이는 바꾸지 않았습니다.
- 검색창에 포커스 표시가 없던 문제는 `2026-12-04-focus-indicator-double-line.md`에서 검색창 행의 `focus-within:border-ring`으로 고쳤습니다. 같은 기준 이미지에 함께 담깁니다.

## 적용 시점

- 팔레트 · 목록 항목을 새로 만들면 `h-7`, `items-center`, `leading-none`을 함께 둡니다.
- 기준 이미지 `ai-workbench/command-palette` 4장이 이 변경으로 바뀌었습니다.
