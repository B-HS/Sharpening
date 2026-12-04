# NavigationMenu 드롭다운 링크 — 메뉴 행인데 가운데 정렬 · `32px`이던 문제

## 대상 파일

- `packages/shadcn/components/navigation-menu.tsx` (`NavigationMenuContent`가 안쪽 `NavigationMenuLink`에 주는 클래스)
- 회귀 방지: `apps/showcase/e2e/geometry/floating-overlays.e2e.ts`(행 높이 · 세로 중앙, 드롭다운 링크 글자 시작 위치), `apps/showcase/e2e/support/floating-targets.ts`(`GETTING_STARTED_NAVIGATION_MENU.rowHeightPx`)

## 증상

- `/developer-portal` 보조 바 `시작하기` 드롭다운의 링크 2개(`빠른 설치 (Next.js / CSS / Expo)`, `81종 컴포넌트 커버리지`)가 표면 폭(`min-w-64`)을 채운 행 안에서 글자가 가운데에 놓였습니다. 같은 화면의 다른 메뉴(`DropdownMenu`, `ContextMenu`, `Menubar`, `Select`)는 모두 왼쪽 정렬입니다.
- 행 높이가 `32px`(`h-8`)로, 떠 있는 표면 안 행의 규칙(`docs/ai/RULES.md` 5절 "메뉴 · 목록 행 높이 고정", `h-7` `28px`)과 달랐습니다. `docs/ai/RULES.md`와 `docs/components/layout-and-navigation.md`도 `h-8`을 적고 있었습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/floating-overlays.e2e.ts --grep "시작하기 NavigationMenu 드롭다운"`을 실행합니다.
2. 행 높이 단언(`Expected: 28`, `Received: 32`)과 글자 시작 위치 단언(링크 왼쪽 + 테두리 + 왼쪽 패딩에서 글자가 시작해야 하는데 `0`이 아닌 값) 이 뷰포트마다 실패합니다.

## 원인

- `NavigationMenuLink`의 기본 클래스는 바에 놓인 셀용이라 `justify-center`입니다. `NavigationMenuContent`가 드롭다운 안 링크에 `h-8 w-full border-r-0 px-2.5`로 행 모양을 덧입히면서 정렬은 바꾸지 않았습니다.
- 드롭다운 링크를 "내비게이션 셀"로 보아 `h-8`을 남겼지만, 드롭다운 안에서는 다른 메뉴와 같은 떠 있는 표면의 행입니다.

## 해결

- `NavigationMenuContent`의 안쪽 링크 클래스를 `h-7 w-full justify-start`로 바꿨습니다. `items-center leading-none`은 링크 기본 클래스에 이미 있습니다.
- 바에 놓인 셀(`NavigationMenuTrigger`, 최상위 `NavigationMenuLink`)의 모양은 바꾸지 않았습니다. 클래스는 `NavigationMenuContent` 안쪽에만 적용됩니다.
- 같은 링크에 빠져 있던 `outline-none`은 포커스 표시 결함(`2026-12-04-focus-indicator-double-line.md`)에서 함께 고쳤습니다.

## 적용 시점

- 떠 있는 표면 안에 링크 · 버튼 행을 두면 바 셀용 클래스를 그대로 쓰지 말고 `h-7 justify-start items-center leading-none`으로 메뉴 행 모양을 맞춥니다.
- 기준 이미지 `developer-portal/getting-started-navigation-menu` 4장이 이 변경으로 바뀌었습니다.
