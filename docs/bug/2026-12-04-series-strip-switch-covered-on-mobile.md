# /tech-blog 시리즈 레일 — 모바일에서 alwaysVisible 스위치가 카드 뒤에 가려져 누를 수 없는 문제

## 대상 파일

- `apps/showcase/src/features/tech-blog/horizontal-series-strip.client.tsx` (`HorizontalSeriesStrip` 머리 바)
- 회귀 방지: `apps/showcase/e2e/interaction/virtual-scroll.e2e.ts`의 `mobile-380x812` `alwaysVisible` 테스트(스위치 클릭 가능성)

## 증상

- `380x812`에서 시리즈 레일 머리 바(`h-9`, `36px`)의 설명 문구가 두 줄로 줄바꿈되고, `alwaysVisible` 스위치가 다음 줄로 밀려 머리 바 아래(`861 ~ 881px`, 머리 바 하단 `867px`)로 넘쳤습니다.
- 넘친 스위치를 아래의 `VirtualScroll`(`position: relative`)이 덮어 Playwright 클릭이 `<article> ... intercepts pointer events`로 끝나지 않았습니다. 실제 기기에서도 스위치를 누를 수 없고, 기준 이미지에는 스위치 윗부분 몇 픽셀만 보였습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/interaction/virtual-scroll.e2e.ts --grep mobile-380x812`를 실행합니다.
2. `alwaysVisible` 테스트가 스위치 클릭에서 테스트 시간 초과로 실패합니다.

## 원인

- 머리 바가 `h-9` 고정 높이에 `flex-wrap`을 함께 써서, 좁은 폭에서 줄바꿈된 두 번째 줄이 높이 밖으로 넘쳤습니다. 설명 문구에 `min-w-0`과 줄임 처리가 없어 스위치와 한 줄을 공유하지 못했습니다.

## 해결

- `flex-wrap`을 제거해 바 높이 `36px` 한 줄을 유지하고, 설명 그룹에 `min-w-0`, 스위치 라벨에 `shrink-0`, 설명 문구에 `max-sm:truncate`를 추가했습니다.
- `640px` 이상에서는 문구가 한 줄에 들어가므로 렌더링이 바뀌지 않습니다(`768`, `1440` 기준 이미지 변화 없음). `380` 기준 이미지 4개만 갱신했습니다.

## 적용 시점

- 고정 높이 바(`h-9`, `h-sub-bar`)에는 `flex-wrap`을 쓰지 않습니다. 좁은 폭에서 남는 공간은 텍스트 줄임(`min-w-0` + `truncate`)으로 흡수하고 컨트롤은 `shrink-0`으로 지킵니다.
