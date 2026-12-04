# /tech-blog 시리즈 레일 — 고해상도에서 카드 오른쪽에 보더색 빈 블록이 생기는 문제

## 대상 파일

- `apps/showcase/src/features/tech-blog/horizontal-series-strip.client.tsx` (`HorizontalSeriesStrip`)
- 회귀 방지: `apps/showcase/e2e/geometry/series-strip.e2e.ts`

## 증상

- 카드 8장의 폭 합(`2055px`)보다 레일이 넓은 화면에서 마지막 카드 오른쪽 남는 영역 전체가 `--sp-border` 색으로 칠해졌습니다. `2560px`에서 `249x120px`, `3840px`에서 `1529x120px` 블록이었습니다.
- 스크롤바 자리로 비워 둔 하단 `12px` 띠도 모든 뷰포트에서 보더색이었습니다.
- 기준 이미지 `tech-blog/qhd-2560x1440--*.png`, `tech-blog/uhd-3840x2160--*.png` 8개가 이 상태를 담고 있었습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/geometry/series-strip.e2e.ts`를 실행합니다.
2. 뷰포트 5종의 배경 단언이 `oklch(1 0 0 / 0.15)`로 실패하고, `2560`, `3840`의 채움 단언이 남는 폭 때문에 실패합니다.

## 원인

- 스크롤 뷰포트에 `flex items-stretch gap-px bg-border`를 주어 카드 사이 `1px` 틈을 뷰포트 배경으로 만들었습니다. 카드가 뷰포트를 다 덮지 못하면 덮이지 않은 면이 모두 보더색으로 드러납니다. `docs/ai/RULES.md` 4절이 빈 칸이 생길 수 있는 격자에 `gap-px bg-border`를 금지하는 이유와 같습니다.

## 해결

- 뷰포트에서 `bg-border`를 빼고, 카드 묶음을 `flex w-max min-w-full items-stretch gap-px bg-border` 래퍼로 감쌌습니다. 래퍼 폭은 카드 폭 합과 뷰포트 폭 중 큰 값입니다.
- 카드에 `grow`를 더해, 레일이 카드 폭 합보다 넓으면 남는 폭을 카드가 고르게 나눠 채웁니다(`2560px`에서 카드 `283.125px`, `3840px`에서 `443.125px`). 레일이 좁으면 카드는 `256px`을 유지하고 기존처럼 가로로 스크롤됩니다.
- 보더색은 카드 사이 `1px` 틈에만 남고, 스크롤바 띠는 `VirtualScroll` 루트의 `bg-background`가 보입니다.
- `/tech-blog` 기준 이미지 20개가 바뀌었습니다. `380`, `768`은 하단 `12px` 띠 색만 달라졌습니다.

## 남은 관찰

- 레일이 넘치지 않는 화면에서도 `alwaysVisible`이 켜져 있으면 스크롤바 자리 `12px`(`pb-3`)가 `bg-background` 띠로 남습니다. `VirtualScroll`이 `alwaysVisible`일 때 넘침 여부와 무관하게 자리를 예약하기 때문이며, 컴포넌트 동작이라 이번 수정에 포함하지 않았습니다.

## 적용 시점

- 가로 스크롤 레일의 카드 구분선을 `gap-px bg-border`로 만들 때는 스크롤 뷰포트가 아니라 카드 폭에 맞는 내부 래퍼에 배경을 줍니다. 레일이 내용보다 넓어질 수 있으면 카드가 남는 폭을 채우게 합니다.
