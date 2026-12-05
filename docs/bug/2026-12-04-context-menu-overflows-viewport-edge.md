# ContextMenu — 화면 아래 끝 근처를 우클릭하면 표면 아래 테두리가 잘리던 문제

## 대상 파일

- `packages/shadcn/components/context-menu.tsx` (`ContextMenuContent`의 `collisionPadding`)
- 문서: `apps/showcase/src/entities/component-doc/content/context-menu.ts`

## 증상

- 380x812(`deviceScaleFactor` 2)에서 `/components/context-menu`의 마지막 문서 행 오른쪽 아래 끝(`x 359`, `y 691.6`)을 우클릭하면 표면이 `y 658.5`, 높이 `153.65625px`로 놓여 아래 변이 `812.15625`, 뷰포트(`812`)보다 `0.15625px` 밖에 있었습니다.
- 캡처에서 아래 테두리는 기기 픽셀 2줄 중 1줄만 그려졌습니다.

## 재현

1. 수정 전 빌드를 380x812로 열고 `/components/context-menu`로 갑니다.
2. 문서 목록 마지막 행의 오른쪽 아래 끝을 우클릭합니다.
3. `[data-slot='context-menu-content']`의 `getBoundingClientRect().bottom`이 `window.innerHeight`보다 큽니다.

## 원인

- `ContextMenu`는 누른 지점 오른쪽(`side='right'`)에 열리고, 세로로는 Floating UI `shift`가 표면을 뷰포트 안으로 밀어 넣습니다. 기본 `collisionPadding`이 `0`이라 위치가 `뷰포트 높이 - 표면 높이`가 됩니다.
- 표면 높이는 `ContextMenuLabel`(`text-2xs` 줄 높이, `22.66px`) 때문에 소수입니다. Floating UI가 위치를 기기 픽셀로 반올림하면서 아래 변이 `1px` 미만 밖으로 나갑니다. `Tooltip`과 같은 원인입니다(`docs/bug/2026-12-04-tooltip-overflows-viewport-edge.md`).
- `DropdownMenu`는 트리거 아래에 열리고 가로로만 밀리며, 폭(`min-w-44` 등)이 정수라 같은 문제가 생기지 않았습니다.

## 해결

- `ContextMenuContent`의 `collisionPadding` 기본값을 `8`(`CONTEXT_MENU_COLLISION_PADDING_PX`)로 둡니다. 밀어 넣은 위치가 뷰포트 끝에서 `8px` 안쪽이라 반올림으로 밖에 나가지 않습니다. 소비자는 prop으로 덮어쓸 수 있습니다.
- `ContextMenu`는 화면 끝 트리거에 맞춰 끝을 붙일 이유가 없어(누른 지점 기준 배치) 메뉴 · 팝오버의 `collisionPadding 0` 규칙에서 뺐습니다.
- 이후 변경(2026-12-05): 메뉴 · 팝오버도 화면 끝 트리거에서 뷰포트 끝에 붙던 문제로 모든 Popper 기반 표면의 기본값이 `8`이 되어, `collisionPadding 0` 규칙은 없어졌습니다(`docs/bug/2026-12-05-floating-surface-viewport-edge-margin.md`).

## 적용 시점

- 누른 지점이나 글자 폭처럼 위치 · 크기가 소수가 될 수 있는 떠 있는 표면은 `collisionPadding`을 `0`보다 크게 둡니다.
