# Tooltip — 화면 가장자리 트리거에서 표면이 뷰포트 밖으로 0.14px 나가던 문제

## 대상 파일

- `packages/shadcn/components/tooltip.tsx` (`TooltipContent`의 `collisionPadding`)
- 회귀 방지: `apps/showcase/e2e/geometry/floating-overlays.e2e.ts`(뷰포트 안 배치), `apps/showcase/e2e/visual/floating-overlays.e2e.ts`(`home/theme-toggle-tooltip`)

## 증상

- ThemeBar 오른쪽 끝의 테마 전환 버튼에 호버하면 툴팁(`다크 테마 · 클릭 시 라이트 전환`, 폭 `158.140625px`)의 오른쪽 변이 뷰포트 폭보다 `0.140625px` 큰 곳에 놓였습니다. 뷰포트 5종 모두 같았습니다(`380`에서 오른쪽 `380.140625`, `1440`에서 `1440.140625`).
- 표면의 오른쪽 `1px` 테두리가 화면 끝에 걸쳐 일부만 그려지고, 툴팁이 화면 가장자리에 빈틈 없이 붙었습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/floating-overlays.e2e.ts --grep "테마 전환 Tooltip 는 뷰포트 안"`을 실행합니다.
2. 뷰포트 5종 5건이 `outside.right` `0.140625`(기대 `0`)로 실패합니다.

## 원인

- Radix `Tooltip`은 Floating UI의 `shift`로 표면을 뷰포트 안으로 밀어 넣습니다. 기본 `collisionPadding`이 `0`이라 `x = 뷰포트 폭 - 표면 폭 = 221.859375`가 됩니다.
- Floating UI는 그 뒤 위치를 기기 픽셀에 맞춰 반올림합니다(`roundByDPR`, `deviceScaleFactor` 1에서 `Math.round`). `221.859375`가 `222`로 올라가 오른쪽 변이 뷰포트 밖으로 `0.140625px` 나갑니다.
- 툴팁 폭은 글자 폭에서 정해져 소수가 되기 쉽고, 가장자리에 붙는 경우에만 드러납니다. 메뉴 · 팝오버는 고정 폭(`w-56`, `min-w-44`)이라 같은 상황에서도 정수 폭이었습니다.

## 해결

- `TooltipContent`의 `collisionPadding` 기본값을 `8`(`TOOLTIP_COLLISION_PADDING_PX`)로 둡니다. 밀어 넣은 위치가 뷰포트 끝에서 `8px` 안쪽이므로 반올림으로 `0.5px`까지 움직여도 밖으로 나가지 않고, 툴팁이 화면 끝에 딱 붙지 않습니다.
- 소비자는 `collisionPadding` prop으로 덮어쓸 수 있습니다.
- 메뉴 · 팝오버에는 적용하지 않았습니다. 화면 끝 트리거(`ThemeBar` 프리셋 메뉴, `align='end'`)에 맞춰 표면 끝을 트리거 끝과 맞추는 배치가 의도이고, 지금 폭이 정수라 넘치지 않습니다.

## 적용 시점

- 글자 폭으로 크기가 정해지는 떠 있는 표면을 새로 만들면 `collisionPadding`을 `0`보다 크게 둡니다.
- 뷰포트 안 배치를 단언할 때 허용 오차를 두지 않습니다. 반올림 때문에 생기는 `1px` 미만의 넘침도 테두리를 자릅니다.
