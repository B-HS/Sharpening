# ScrollbarToc 레일 호버 펼침과 스크롤바 썸 위치 정합

## 배경

`ScrollbarToc`의 라벨은 `2px` 막대에 포인터가 정확히 닿아야 펼쳐졌고, 막대의 세로 위치는 전역 스크롤바(`VirtualScroll mode='window'`)의 썸 위치와 맞지 않았습니다(`docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`).

## 사용자 결정

2026-12-13 에 다음과 같이 정했습니다.

1. 목차 레일 위에 커서가 올라가면 막대에 닿지 않아도 목차를 펼칩니다.
2. 목차 인디케이터와 스크롤바의 위치를 정확히 맞춥니다.

## 메인 세션 결정

### 위치 정합

- 맞추는 대상은 전역 `VirtualScroll mode='window'`의 세로 썸입니다. 기준은 **헤딩으로 이동했을 때 썸의 위쪽 끝과 그 헤딩의 막대 위쪽 끝이 같은 높이**입니다. 활성 판정(`목표 <= scrollY`)과 같은 식이어서 썸의 위쪽 끝이 막대를 지나는 순간 그 막대가 활성이 됩니다.
- 두 컴포넌트가 같은 트랙을 씁니다: `html`의 `scroll-padding-top` 계산값 아래에서 시작해 뷰포트 아래 끝까지, 양 끝 여백 `4px`, 썸 최소 길이 `28px`. 값의 출처는 `packages/shadcn/internal/virtual-scroll-physics.ts`의 `SCROLL_TRACK_MARGIN_PX` · `SCROLL_THUMB_MIN_SIZE_PX` 하나입니다.
- `VirtualScroll`의 `window` 트랙 시작을 주 헤더 높이(`top-header`)에서 `scroll-padding-top` 계산값으로 바꿉니다. 고정 서브 바가 있는 화면(`/components/[slug]`)에서는 `84px`에서 시작합니다. 막대는 고정 크롬 위에 둘 수 없으므로(`docs/bug/2026-12-04-scrollbar-toc-indicator-over-sticky-bars.md`) 썸 트랙이 고정 크롬 아래에서 시작해야 문서 위쪽 헤딩까지 맞습니다. 이 변경으로 썸이 고정 서브 바의 줄 끝 셀을 덮지 않습니다.
- 접힌 막대의 위치와 펼친 라벨의 위치를 따로 계산합니다. 이전에는 펼친 라벨이 겹치지 않게 잡은 자리에 막대를 그려, 묶인 항목과 밀린 묶음이 실제 위치에서 벗어났습니다.
    - 막대: 정확한 자리에 둡니다. 위쪽 끝이 `6px`보다 가까운 막대만 위 막대를 그대로 두고 아래 막대를 `6px` 아래로 밉니다.
    - 라벨: 자기 막대의 세로 가운데에 맞추고, 겹칠 라벨은 `4px` 간격으로 쌓아 막대들에서 가장 덜 움직이는 자리에 둡니다.
- 끝까지 스크롤해도 닿지 못하는 헤딩의 막대는 같은 비율로 이어진 자리(문서 끝에 멈춘 썸의 안쪽)에 둡니다. 이동 목표처럼 문서 끝으로 제한하면 그런 헤딩의 막대가 모두 한 자리에 몰립니다.
- 넘침 포개기 정책(`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 결정 4와 메인 세션 결정)은 그대로입니다. 포갤지 여부는 라벨 수용량 `floor((트랙 길이 + 4) / (buttonHeight + 4))`로 정합니다.
- 패키지 `@sharpening/scrollbar-toc`에 옵션 `trackInset`(기본 `8`)과 `minThumbLength`(기본 `0`)를 더하고, 래퍼 `ScrollbarToc`가 `VirtualScroll`의 값을 넘깁니다. 래퍼의 공개 props 는 그대로입니다.

### DOM 계약

- 묶음 요소 `div[data-slot='scrollbar-toc-group']`를 없애고, 인스턴스마다 `div[data-slot='scrollbar-toc']` 하나가 항목 버튼을 모두 담습니다. 항목은 각자 `position: fixed`와 막대의 `top`을 갖고, 펼친 라벨까지의 거리를 `--scrollbar-toc-label-offset`으로 가집니다. 항목의 속성(`data-bscroll-toc`, `data-heading-level`, `data-heading-count`, `data-active`, `aria-current`, `type='button'`)은 그대로입니다.
- 패키지는 아직 npm 에 게시하지 않았으므로 이전 DOM 과 `core/track-layout` 반환 모양의 호환층을 두지 않습니다.

### 레일 호버

- 펼침 조건에 레일 호버를 더합니다: `body:has([data-slot='scrollbar-toc-rail']:hover, ...)`. 레일은 화면이 예약하는 요소(`docs/ai/RULES.md` 6절)입니다.
- 전역 스크롤바의 세로 트랙(`[data-mode='window'] > [data-slot='virtual-scroll-track-y']`) 호버도 같은 조건에 넣습니다. 트랙은 보이는 동안 레일의 줄 끝 `10px`를 덮어 포인터를 받으므로, 넣지 않으면 스크롤 직후 화면 끝으로 포인터를 옮겼을 때 라벨이 펼쳐지지 않습니다.
- 패키지가 포인터 영역용 요소를 따로 그리지 않습니다. 뷰포트에 고정된 투명 영역은 그 아래의 `GoToTop` 버튼과 스크롤바 썸의 클릭을 가로챕니다.
- 레일이 없는 화면에서는 이전과 같이 항목 호버와 키보드 포커스로만 펼칩니다.

## 미결

- 알려진 한계와 검증하지 못한 항목은 `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md` 2절 7 ~ 11번에 있습니다.

## 적용 시점

- 뷰포트에 고정해 스크롤 위치를 나타내는 표시를 더하거나 고칠 때는 트랙(시작, 끝, 여백, 썸 최소 길이)을 `VirtualScroll`과 같은 출처에서 가져옵니다.
- `ScrollbarToc`의 위치 계산을 고칠 때는 접힌 막대의 자리(썸 정합)와 펼친 라벨의 자리(겹침 방지)를 섞지 않습니다.
- 풀블리드 화면에 `ScrollbarToc`를 둘 때는 레일(`data-slot='scrollbar-toc-rail'`)을 함께 둡니다. 레일이 펼침의 포인터 영역입니다.
