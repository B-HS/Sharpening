# VirtualScroll — 2축(both) 스크롤에서 두 썸이 오른쪽 아래 모서리에서 겹치던 문제

## 대상 파일

- `packages/shadcn/components/virtual-scroll.tsx` (`virtual-scroll-track-y`, `virtual-scroll-track-x`)

## 증상

- `orientation="both"`에서 세로 · 가로를 끝까지 스크롤하면 세로 썸의 아래 끝과 가로 썸의 오른쪽 끝이 모서리에서 겹쳐, 반투명 썸 두 개가 포개진 진한 사각형이 생겼습니다.

## 재현

1. `/components/virtual-scroll` 1440에서 세 번째 데모(리전별 표)의 뷰포트를 `scrollTop = scrollLeft = 최대`로 두고 포인터를 올립니다.
2. 썸 좌표: 세로 `985~991 × 593~716`, 가로 `857~989 × 712~718`. 확대 캡처에서 겹친 칸이 보입니다.

## 원인

- 두 트랙이 모두 컨테이너 가장자리 끝까지(`bottom-0`, `right-0`) 뻗어 모서리 `10x10` 영역을 함께 썼습니다.

## 해결

- `both`일 때 세로 트랙은 `bottom-2.5`, 가로 트랙은 `right-2.5`로 상대 트랙 두께만큼 비웁니다. 썸 길이는 트랙의 `clientWidth` · `clientHeight`로 계산하므로 자동으로 줄어듭니다.

## 적용 시점

- 두 축 오버레이 스크롤바를 그릴 때는 모서리를 한 축에만 주거나 둘 다 비웁니다.
