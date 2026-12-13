# ScrollbarToc — 막대의 세로 위치가 window 스크롤바 썸과 맞지 않던 문제

## 대상 파일

- 수정: `packages/scrollbar-toc/src/core/track-layout.ts`(`layoutTrack`, `TrackItem`), `packages/scrollbar-toc/src/dom/render-items.ts`(`renderItems`, 이전 `render-groups.ts`), `packages/scrollbar-toc/src/dom/create-scrollbar-toc.ts`(옵션 `trackInset` · `minThumbLength`), `packages/shadcn/components/scrollbar-toc.tsx`, `packages/shadcn/components/virtual-scroll.tsx`(`window` 트랙 시작), `packages/shadcn/internal/virtual-scroll-physics.ts`(`SCROLL_TRACK_MARGIN_PX` · `SCROLL_THUMB_MIN_SIZE_PX`), `packages/css/components.css`
- 회귀 테스트: `packages/shadcn/tests/scrollbar-toc-track.test.ts`, `packages/scrollbar-toc/tests/track-layout.test.ts`, `render-items.test.ts`, `create-scrollbar-toc.test.ts`(`배치`), `apps/showcase/e2e/interaction/scrollbar-toc.e2e.ts`(`ScrollbarToc 스크롤바 썸 위치 정합`, `ScrollbarToc 레일 호버`)
- 결정: `docs/acknowledge/2026-12-13-scrollbar-toc-rail-hover-and-thumb-alignment.md`

## 증상

헤딩의 막대를 눌러 이동한 뒤 전역 스크롤바(`VirtualScroll mode='window'`) 썸의 위쪽 끝이 그 막대와 다른 높이에 놓였습니다. `1440x900`에서 잰 `막대 위쪽 끝 - 썸 위쪽 끝`입니다.

| 화면                        | 헤딩               | 막대    | 썸      | 차이    |
| --------------------------- | ------------------ | ------- | ------- | ------- |
| `/examples/tech-blog`       | 첫 헤딩            | `225.8` | `260.6` | `-34.8` |
| `/examples/tech-blog`       | 넷째 헤딩          | `560.3` | `575.2` | `-14.9` |
| `/components/scrollbar-toc` | `설치와 import`    | `92`    | `78.4`  | `13.6`  |
| `/components/scrollbar-toc` | `설명`             | `136`   | `168.8` | `-32.8` |
| `/components/scrollbar-toc` | `사용 지침`        | `206.8` | `243`   | `-36.1` |
| `/components/scrollbar-toc` | `쓰인 페이지 예시` | `435`   | `438.9` | `-3.9`  |

차이가 헤딩마다 달라 한 값으로 보정할 수 없었습니다.

## 재현

- 수정 전 빌드에서 `1440x900`으로 `/components/scrollbar-toc`를 열고 `button[data-bscroll-toc]`를 누른 뒤 `[data-mode='window'] [data-slot='virtual-scroll-thumb-y']`와 그 버튼의 `getBoundingClientRect().top`을 비교합니다.
- 수정 전 커밋(`2a26152`)의 worktree 에 새 E2E 스펙을 넣어 돌리면 `ScrollbarToc 스크롤바 썸 위치 정합` 4건과 `ScrollbarToc 레일 호버` 8건이 모두 실패합니다.

## 원인

1. **트랙이 달랐습니다.** 막대는 `(헤딩 위치 - scrollOffset) / 문서 높이 × 뷰포트 높이`로 뷰포트 전체 높이(`0` ~ `900`)에 비례 배치했고, 썸은 주 헤더 아래 트랙에서 양 끝 `4px`를 뺀 구간(`48` ~ `896`)을 움직였습니다. 같은 스크롤 위치가 서로 다른 길이의 구간에 옮겨져 위쪽에서는 썸이 아래에, 아래쪽에서는 위에 놓였습니다.
2. **고정 크롬 하한이 막대를 옮겼습니다.** 막대는 `scrollOffset + 8px`보다 위에 놓이지 않게 제한했는데 썸 트랙은 주 헤더(`44px`) 아래에서 시작해, 고정 서브 바가 있는 문서 화면(`scrollOffset` `84`)에서는 문서 위쪽 헤딩의 막대가 `92px`에 걸리고 썸은 그보다 위 서브 바 높이 안에 놓였습니다.
3. **펼친 라벨 자리에 막대를 그렸습니다.** 펼친 라벨(`22px`)이 겹치지 않게 가까운 항목을 한 묶음으로 쌓고 뒤 묶음을 앞 묶음의 펼친 높이 아래로 밀었는데, 접힌 막대도 그 자리에 그려 묶인 항목은 `6px`씩, 밀린 묶음은 `20px` 넘게 벗어났습니다.

## 해결

- 막대와 썸이 같은 트랙을 씁니다. 트랙은 `scrollOffset + trackInset`에서 뷰포트 아래 끝 `trackInset` 위까지이고, 썸 길이는 `round(뷰포트 높이 / 문서 높이 × 트랙 길이)`를 `minThumbLength` 이상으로 제한한 값입니다. 막대의 위쪽 끝은 `트랙 시작 + (헤딩 위치 - scrollOffset) × (트랙 길이 - 썸 길이) / (문서 높이 - 뷰포트 높이)`로, 그 헤딩으로 이동했을 때 썸의 위쪽 끝이 놓이는 자리입니다. 래퍼는 `trackInset` · `minThumbLength`에 `VirtualScroll`이 쓰는 상수를 넘깁니다.
- `VirtualScroll`의 `window` 세로 트랙이 `html`의 `scroll-padding-top` 계산값에서 시작합니다. `ScrollbarToc`의 `scrollOffset` 기본값과 같은 값이라 두 트랙의 시작이 같고, 썸이 고정 서브 바 위에 놓이지 않습니다.
- 접힌 막대와 펼친 라벨의 자리를 따로 계산합니다. 막대는 계산한 자리에 두고 `6px`보다 가까운 막대만 아래로 밉니다. 라벨은 막대의 세로 가운데에 맞추고 겹칠 라벨만 쌓아 옮깁니다. 항목은 막대 자리에 고정하고 라벨까지의 거리를 `--scrollbar-toc-label-offset`으로 넘겨, CSS 가 펼칠 때 `translate`로 옮깁니다.
- 묶음 요소가 필요 없어져 DOM 을 인스턴스마다 `div[data-slot='scrollbar-toc']` 하나와 항목 버튼으로 바꿨습니다.
- 수정 후 같은 조건의 차이는 `0.3px` 이하입니다(이동 목표를 `floor`로 내리는 만큼). 이동 위치가 같은 두 헤딩은 첫 막대가 썸과 맞고 다음 막대가 `6px` 아래입니다.

## 남긴 곳

- 끝까지 스크롤해도 닿지 못하는 헤딩의 막대는 썸의 위쪽 끝과 맞지 않고 문서 끝에 멈춘 썸의 안쪽에 놓입니다(의도, 결정 문서).
- 네이티브 스크롤바를 그대로 보이는 앱(`@sharpening/css/reset`을 쓰지 않는 경우)에서 막대를 네이티브 썸에 맞추는 방법은 정하지 않았습니다(`docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md` 2절 9번).

## 적용 시점

- 뷰포트에 고정된 두 표시가 같은 값(스크롤 위치)을 나타내면 값에서 좌표로 옮기는 구간(시작, 끝, 여백, 최소 길이)을 한 출처에서 가져오고, 두 표시의 좌표가 같은지 E2E 로 잽니다.
- 접힌 모양과 펼친 모양이 다른 표시는 두 모양의 자리를 따로 계산합니다. 펼친 모양의 겹침 방지가 접힌 모양의 자리를 정하게 두지 않습니다.
