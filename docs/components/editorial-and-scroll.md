# 컴포넌트 명세 — 에디토리얼 · 스크롤 · 커뮤니티 15종

`bblog`과 `scrollbar-toc`의 핵심 컴포넌트를 Sharpening 불변식(`0px/2px`, `1px` 헤어라인, `600` 굵기 상한, 무그림자 표면, SSR 우선)으로 재구축·고도화한 15종 명세입니다.

컴포넌트가 스스로 그리는 글자와 접근성 이름은 `labels`(`SharpeningLabels`의 묶음)와 `LocaleProvider`로 바꿉니다. 아래 접근성 이름은 넘기지 않았을 때의 기본 문구입니다. 우선순위와 예는 `docs/adapters/nextjs-shadcn.md` 5절입니다.

## 1. 스크롤 · 내비게이션 · 목차

### VirtualScroll (`@shared/ui/virtual-scroll`, `'use client'`)

- **주요 Props**: `mode?: 'window' | 'container'` (생략 시 `children`이 있으면 `container`, 없으면 `window`), `orientation?: 'vertical' | 'horizontal' | 'both'` (기본 `vertical`), `alwaysVisible?: boolean` (`isAlwaysVisible?: boolean` 별칭, `alwaysVisible`이 우선), `hideDelayMs?: number` (기본 `1200`), `enableWheelHorizontal?: boolean` (기본 `true`), `enableDragSwipe?: boolean` (기본 `true`), `friction?: number` (기본 `0.94`), `targetRef`, `viewportClassName`, `className`.
- **성능 및 물리 엔진**:
    - 스크롤·드래그·관성 루프 중 React `setState`를 호출하지 않고 DOM `ref`의 `transform: translate3d(...)` 및 `data-visible`만 직접 갱신합니다.
    - 마우스 드래그 스와이프는 다음 조건을 모두 만족할 때만 시작합니다: `enableDragSwipe`, `mode='container'`, 가로 방향 포함(`orientation`이 `horizontal` 또는 `both`), `pointerType`이 `touch`가 아님, 주 버튼(`button === 0`), 포인터 대상이 `input`, `textarea`, `select`, `[contenteditable='true']` 안이 아님. 시작 후 `4px` 데드존을 넘으면 포인터 캡처와 `data-dragging='true'`가 켜지고, 놓으면 `data-dragging='false'`와 함께 `requestAnimationFrame` 기반 지수 마찰 감쇠($v' = v \cdot f^{\Delta t / 16.667}$) 관성이 실행됩니다. 드래그가 일어난 직후의 클릭 한 번은 억제됩니다. `orientation='both'`일 때만 세로 이동도 따라갑니다.
    - 모바일 터치(`pointerType === 'touch'`)는 JS 드래그 경로에 들어가지 않고 네이티브 스크롤로 통과시킵니다. 터치 스와이프 동안 뷰포트에는 `pointerdown`과 브라우저의 `pointercancel`만 오가며 `data-dragging`은 바뀌지 않습니다(터치 포인터의 암묵적 포인터 캡처는 네이티브 경로에서도 발생합니다).
    - 가로 스크롤 영역 위 세로 휠 입력은 가로 이동으로 변환되며(컨테이너 모드 + 가로 방향 + `enableWheelHorizontal`), 좌·우 끝 경계에 도달한 뒤에는 문서 세로 스크롤로 통과합니다.
    - 컨테이너 모드의 가로 위치는 뷰포트의 계산된 `direction`을 따라 범위를 정합니다. LTR 은 `scrollLeft` `0 ~ max`, RTL 은 `-max ~ 0`(시작이 오른쪽)이며, 썸 위치 · 썸 끌기 · 트랙 클릭 · 관성 · 휠 변환이 모두 이 범위로 계산합니다. 그래서 RTL 에서 썸은 오른쪽 끝에서 시작합니다. 방향은 위치를 맞출 때 읽으므로 `dir`를 바꾼 뒤에는 다음 스크롤 · 크기 변화에서 반영됩니다. `window` 모드의 가로 위치는 대상이 아닙니다.
    - `prefers-reduced-motion: reduce`에서는 관성 코스팅을 시작하지 않습니다. 휠 변환은 가속 없이 `scrollLeft`에 `deltaY`를 직접 더하고, 드래그는 손을 뗀 위치에서 그대로 멈춥니다.
- **스크롤바 표시**:
    - 트랙은 `data-slot='virtual-scroll-track-x'` / `'virtual-scroll-track-y'`, 썸은 `'virtual-scroll-thumb-x'` / `'virtual-scroll-thumb-y'`입니다. 트랙의 `data-scrollable`은 내용이 넘칠 때만 `'true'`, `data-visible`은 현재 표시 여부(`'true'` / `'false'`)이며 CSS(`.sp-virtual-track`)가 `opacity`와 `pointer-events`로 반영합니다. 드래그 상태는 컨테이너 모드의 뷰포트(`data-slot='virtual-scroll-viewport'`)의 `data-dragging`에 있습니다.
    - `alwaysVisible`이어도 `data-scrollable='false'`(넘치지 않음)이면 트랙을 표시하지 않고 호버에도 숨은 상태를 유지합니다. `alwaysVisible`이면 뷰포트에 스크롤바 자리(가로 `pb-3`, 세로 `pr-3`, `12px`)를 넘침 여부와 무관하게 예약합니다.
    - 숨기는 타이머는 컴포넌트를 치울 때만 지웁니다. 막대가 보이는 동안 다시 그려져도 `hideDelayMs` 뒤에 숨습니다.
    - 위치는 스크롤 · 크기 변화 · 스크롤 요소의 `input`과 `pointerenter`에서 다시 맞춥니다. `<textarea>`는 글이 늘어도 크기가 그대로라 크기 변화만으로는 알 수 없습니다.
    - 누르는 항목이나 글 위에 겹치는 막대(`Textarea`, `Command`, `Combobox`, `DatePicker`)는 `internal/overlay-track.ts`의 `OVERLAY_TRACK_CLASS_NAME`으로 트랙의 빈 자리가 포인터를 받지 않게 합니다. 트랙을 눌러 건너뛰기는 할 수 없고 썸은 끌 수 있습니다.
    - `alwaysVisible`이 아니면 스크롤·드래그·휠 입력 때 트랙이 나타나고 마지막 입력 후 `hideDelayMs`(기본 `1200ms`)가 지나면 숨습니다. 컨테이너나 트랙 위에 마우스가 있거나 썸을 끄는 중에는 숨지 않고, 벗어난 시점부터 지연이 다시 시작됩니다.
    - 썸이 움직이는 구간은 트랙 요소의 양 끝에서 `4px`(`SCROLL_TRACK_MARGIN_PX`) 안쪽이고, 썸 길이는 `round(뷰포트 / 내용 × 구간 길이)`를 `28px`(`SCROLL_THUMB_MIN_SIZE_PX`) 이상으로 제한한 값입니다. 두 상수는 `packages/shadcn/internal/virtual-scroll-physics.ts`에 있고 `ScrollbarToc`가 같은 값을 씁니다.
    - `window` 모드의 세로 트랙은 `html`의 `scroll-padding-top` 계산값에서 시작해 뷰포트 아래 끝에서 끝납니다(위치를 맞출 때마다 읽어 트랙 요소의 `top`에 씀). `@sharpening/css/reset`이 이 값을 고정 크롬 높이로 두므로 트랙은 주 헤더 아래에서, 고정 서브 바가 있는 화면에서는 서브 바 아래(`84px`)에서 시작해 썸이 고정 크롬의 줄 끝 셀을 덮지 않습니다. 계산값이 길이가 아니면(`reset`을 쓰지 않는 앱) 클래스의 `top-header-mobile md:top-header`가 그대로 쓰입니다. 이 구간이 `ScrollbarToc`의 트랙과 같아, 헤딩으로 이동했을 때 썸의 위쪽 끝이 그 헤딩의 막대와 같은 높이에 놓입니다(`docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`).

### ScrollbarToc (`@shared/ui/scrollbar-toc`, `'use client'`)

- **의존성**: 워크스페이스 패키지 `@sharpening/scrollbar-toc`(`packages/scrollbar-toc`, `peerDependencies` `workspace:^`). 래퍼는 효과에서 `createScrollbarToc(container, options)`(`@sharpening/scrollbar-toc/dom`)로 컨트롤러를 만들고 정리 함수에서 `destroy()`를 부르는 얇은 껍데기이며 `null`을 렌더링합니다. `container`로는 `containerRef.current ?? document.querySelector(containerSelector)`를 돌려주는 함수를 넘겨, 다시 그릴 때마다 컨테이너를 새로 찾습니다. 그래서 효과의 의존 값이 그대로인 채 본문 요소가 교체되거나(레이아웃에 둔 `ScrollbarToc`와 클라이언트 이동으로 다시 마운트되는 본문) 효과 뒤에 나타나도 새 요소의 헤딩을 그립니다. 인디케이터는 `document.body`에 직접 추가됩니다. 래퍼는 패키지 옵션 `trackInset`과 `minThumbLength`에 `VirtualScroll`의 트랙 여백 `4px`와 썸 최소 길이 `28px`(`internal/virtual-scroll-physics.ts`의 `SCROLL_TRACK_MARGIN_PX` · `SCROLL_THUMB_MIN_SIZE_PX`)를 넘겨, 전역 `VirtualScroll mode='window'`와 같은 트랙을 씁니다.
- **주요 Props**: `containerSelector?: string` (기본 `'article'`), `containerRef`, `scrollOffset?: number` (기본: `html`의 `scroll-padding-block-start` 계산값), `rightOffset?: number` (기본 `8`), `buttonHeight?: number` (기본 `22`), `exceptLevel?: number[]`(`1`~`6` 밖의 값은 무시), `contentKey?: string | number`. 래퍼는 `rightOffset`을 패키지 옵션 `inlineEndOffset`으로, `exceptLevel`을 `exceptLevels`로 넘깁니다.
- **`scrollOffset`의 의미와 부호**: 항상 **양수 px = 인디케이터 클릭 시 헤딩 위에 남길 여백**입니다. 넘기지 않으면 인디케이터를 그릴 때마다 `html`의 `scroll-padding-top` 계산값을 읽어 쓰므로, 클릭 이동 위치가 해시 이동 · 키보드 포커스 이동과 같은 기준(고정 크롬 바로 아래)에 놓입니다. `@sharpening/css/reset`은 이 값을 고정 크롬 높이(`40` · `44` · `84px`, `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`)로 두고, `reset`을 쓰지 않는 앱에서는 `0`입니다. 클릭 목표는 `floor(헤딩 문서 top - scrollOffset)`(문서 top = `getBoundingClientRect().top + scrollY`)를 `0`과 최대 스크롤 사이로 제한한 값입니다. 패키지도 같은 양수 관례를 씁니다.
- **인디케이터 세로 위치**(`docs/acknowledge/2026-12-13-scrollbar-toc-rail-hover-and-thumb-alignment.md`, `docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`):
    - 트랙: `scrollOffset + trackInset`에서 뷰포트 아래 끝 `trackInset` 위까지입니다(래퍼는 `trackInset` `4px`). 이 트랙을 움직이는 스크롤바 썸의 길이는 `round(뷰포트 높이 / 문서 높이 × 트랙 길이)`를 `minThumbLength`(래퍼 `28px`) 이상 트랙 길이 이하로 제한한 값이고, 썸은 스크롤 범위(`문서 높이 - 뷰포트 높이`) 동안 `트랙 길이 - 썸 길이`를 움직입니다.
    - 접힌 막대: 막대의 위쪽 끝은 **그 헤딩으로 이동했을 때 썸의 위쪽 끝이 놓이는 자리**입니다. 식은 `트랙 시작 + max(0, 헤딩 레이아웃 위치 - scrollOffset) × (트랙 길이 - 썸 길이) / (문서 높이 - 뷰포트 높이)`(레이아웃 위치 = `offsetParent`를 따라 더한 `offsetTop`)이고, 막대(`2px`)가 트랙 끝을 넘지 않게 제한합니다. `scrollOffset`보다 위에 있는 헤딩은 트랙 시작에 놓이므로 막대가 고정 헤더 · 보조 헤더 셀을 덮지 않습니다(`docs/bug/2026-12-04-scrollbar-toc-indicator-over-sticky-bars.md`). 끝까지 스크롤해도 닿지 못하는 헤딩은 같은 비율로 이어진 자리, 곧 문서 끝에 멈춘 썸의 안쪽에 놓입니다. 활성 판정이 `목표 <= scrollY`이므로 썸의 위쪽 끝이 막대를 지나는 순간 그 막대가 활성이 됩니다.
    - 막대 간격: 위쪽 끝이 `6px`(막대 `2px` + 간격 `4px`)보다 가까운 막대는 위 막대가 제자리를 지키고 아래 막대가 `6px` 아래로 밀립니다. 트랙 끝에 막히면 그만큼 위로 당기고 앞 막대는 간격이 모자랄 때만 따라 올립니다. 같은 행에 놓인 두 헤딩처럼 이동 위치가 같은 헤딩은 첫 막대만 썸과 맞고 다음 막대는 `6px` 아래입니다.
    - 펼친 라벨: 라벨은 막대와 따로 배치합니다. 라벨(`buttonHeight`)은 자기 막대의 세로 가운데에 맞고(`라벨 위쪽 끝 = 막대 위쪽 끝 + (2 - buttonHeight) / 2`), 서로 `4px` 간격을 둡니다. 겹칠 라벨은 간격 `4px`로 붙여 쌓고, 쌓인 전체를 막대들에서 움직인 거리의 제곱 합이 가장 작은 자리로 옮기며, 트랙 시작과 끝을 넘지 않습니다. 그래서 떨어져 있는 헤딩의 라벨은 막대 위에서 펼쳐지고 몰린 헤딩의 라벨은 막대 무리 가운데에 모입니다.
    - 순서: 항목은 트랙 위에서 아래 순서이고 같은 자리의 헤딩은 문서 순서입니다. 문서가 스크롤되지 않으면(최대 스크롤 `0`) 인디케이터를 그리지 않습니다.
- **넘침 포개기**(`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 결정 4, `docs/bug/2026-12-05-scrollbar-toc-overflow-overlapping-groups.md`): 트랙에 들어가는 라벨 수는 `floor((트랙 길이 + 4) / (buttonHeight + 4))`(적어도 `1`)입니다. 헤딩이 이보다 많으면 막대 위치가 서로 가장 가까운 이웃 두 항목을 인디케이터 하나로 포개기를 그 수가 될 때까지 반복합니다. 거리가 같으면(차이 `1e-6px` 이하, 비율 계산의 소수 오차 흡수) 문서에서 더 앞선 헤딩을 품은 쌍을, 그것도 같으면 트랙 위쪽 쌍을 먼저 포개므로 같은 간격의 문서는 앞쪽부터 고르게 포개집니다. 포갠 인디케이터는 포갠 헤딩 중 문서에서 가장 앞선 헤딩의 자리에 놓이고 다음 포개기 거리도 그 자리로 잽니다. 라벨 하나도 들어가지 않는 트랙(`scrollOffset`이 뷰포트보다 큰 경우 등)에서는 모든 헤딩을 하나로 포개 트랙 시작에 둡니다. 다 들어가는 문서는 포개지 않습니다.
- **헤딩 수집**: `exceptLevels`를 뺀 `h1`~`h6`를 문서 순서로 모읍니다. 라벨은 앞뒤 공백을 다듬은 `textContent`이고, 라벨이 빈 헤딩과 상자를 그리지 않는 헤딩(`getClientRects()`가 비는 `display: none`, `hidden`, 숨은 조상 아래)은 항목을 만들지 않습니다. 모든 수준을 빼면 예외 없이 아무것도 그리지 않습니다. 버튼과 헤딩은 요소 참조로 대응하므로 같은 텍스트의 헤딩이 있어도 누른 항목의 헤딩으로 이동합니다.
- **DOM 계약**:
    - 인디케이터 요소는 인스턴스마다 `div[data-slot='scrollbar-toc']` 하나이며(`position: fixed`, 크기 없음) `document.body` 끝에 붙습니다. 쌓임 순서는 `packages/css/components.css`의 `[data-slot='scrollbar-toc'] { z-index: var(--sp-z-scroll-indicator) }`가 정합니다. 항목이 없으면 이 요소도 만들지 않습니다.
    - 항목은 인디케이터 요소의 자식 `button[type='button'][data-bscroll-toc='true'][data-heading-level='1'..'6']`이며 텍스트는 헤딩 라벨입니다. 인라인 스타일은 `position: fixed`, 접힌 막대의 `top`, 줄 끝 쪽 거리(`right` 또는 `left`), 그리고 막대 위쪽 끝에서 펼친 라벨 위쪽 끝까지의 거리 `--scrollbar-toc-label-offset`뿐입니다. 스타일은 `packages/css/components.css`의 `[data-bscroll-toc='true']`에서 Sharpening 토큰으로 정의됩니다(접힌 높이 `2px`, 폭은 `h1` `18px`, `h2` `14px`, `h3` `10px`, 그 외 `12px`, 펼치면 모든 항목이 `168x22px` 라벨이 되고 `translate: 0 var(--scrollbar-toc-label-offset)`로 라벨 자리로 옮겨짐).
    - 포갠 인디케이터도 버튼 하나이며 텍스트(접근성 이름) · `data-heading-level` · 클릭 이동 대상은 포갠 헤딩 중 문서에서 가장 앞선 헤딩의 것입니다. 포갠 헤딩 수(`2` 이상)를 `data-heading-count`로 두고, 포개지 않은 항목에는 이 속성이 없습니다. 포갠 인디케이터의 모양은 포개지 않은 항목과 같습니다.
- **펼침**: 다음 중 하나이면 화면의 모든 항목이 라벨로 펼쳐집니다(`body:has(...)`). 레일(`[data-slot='scrollbar-toc-rail']`) 위에 포인터가 있을 때, 전역 스크롤바의 세로 트랙(`[data-mode='window'] > [data-slot='virtual-scroll-track-y']`) 위에 포인터가 있을 때, 항목 위에 포인터가 있을 때, 항목에 `:focus-visible`이 있을 때입니다. 그래서 `2px` 막대에 정확히 닿지 않아도 레일 어디에든 포인터를 올리면 목차가 보입니다. 스크롤바 트랙은 보이는 동안(스크롤 직후와 호버 중) 레일의 줄 끝 `10px`를 덮어 포인터를 받으므로 조건에 함께 넣었고, 썸을 끄는 동안에도 라벨이 펼쳐진 채입니다. 레일은 화면이 예약하는 요소이므로(아래 본문과의 배치 규칙) 레일이 없는 화면에서는 항목 호버와 키보드 포커스만 펼칩니다. 포인터가 올라간 라벨은 테두리 `--sp-signal`, 배경 `--sp-card`, 글자 `--sp-foreground`로 표시됩니다. 펼침과 접힘은 `--sp-motion-fade-duration`(`150ms`) 전환이며 위치는 `translate`로 옮깁니다.
- **방향**: 항목은 문서(`html`)의 쓰기 방향을 따라 줄 끝(inline-end) 쪽에 놓입니다. `html`의 계산된 `direction`이 `rtl`이면 왼쪽 끝에서, 아니면 오른쪽 끝에서 `rightOffset`만큼 띄우고, 라벨은 `text-align: start`입니다. `DirectionProvider`로 일부만 RTL인 화면은 문서 방향이 LTR이므로 오른쪽 그대로입니다. 방향은 인디케이터를 그릴 때 읽으므로 `html`의 `dir`를 바꾼 뒤에는 다음 재계산(`resize` 등)에서 반영됩니다.
- **표시 조건**: 뷰포트 폭 `1023px` 이하(`lg` 미만)와 굵은 포인터(`pointer: coarse`, 터치) 기기에서는 CSS(`display: none !important`)로 항목이 숨습니다. `2px` 막대에는 `44px` 터치 영역을 둘 수 없기 때문입니다. DOM에는 계속 렌더링됩니다.
- **키보드**: 항목에 `:focus-visible`이 오면 호버와 같이 모든 라벨이 펼쳐집니다. 포커스 항목은 전역 아웃라인 대신 테두리 색만 `--sp-ring`으로 바꿔 포커스 표시가 한 줄입니다(`outline: none`, `border-color: var(--sp-ring) !important`). 다시 그릴 때 포커스가 있던 항목은 그 항목이 대표하던 헤딩(포갠 인디케이터면 문서에서 가장 앞선 헤딩)을 품은 새 항목으로 포커스를 옮깁니다. 다시 포개 그 헤딩이 다른 인디케이터에 들어가면 그 인디케이터로 옮깁니다.
- **클릭 이동 방식**: 항목마다 `click` 리스너가 있어, 대응된 헤딩의 **클릭 시점** 문서 top으로 목표를 계산해 `window.scrollTo`합니다. `prefers-reduced-motion: reduce`이면 `behavior: 'instant'`, 아니면 `'smooth'`이고 클릭할 때마다 판정합니다(패키지 옵션 `scrollBehavior`로 고정할 수 있음). 전파를 막지 않으므로 `document`에 버블 단계로 붙인 클릭 리스너도 인디케이터 클릭을 받습니다.
- **재계산**: `ResizeObserver`가 컨테이너, `document.documentElement`, `document.body`를 관찰하고 `MutationObserver`가 컨테이너 내용을 관찰하며 창 `resize`에도 반응해, `requestAnimationFrame` 한 번으로 묶어 다음 프레임에 인디케이터를 새 버튼으로 다시 그립니다. 다시 그릴 때 찾은 컨테이너가 바뀌었으면 컨테이너 관찰 대상을 새 요소로 옮깁니다. 컨테이너가 `body`처럼 인디케이터를 품는 요소여도 인디케이터 요소(`data-slot='scrollbar-toc'`)를 붙이고 떼는 변화로는 다시 그리지 않습니다. 자기 요소뿐 아니라 다른 인스턴스의 요소도 같으므로 `body` 컨테이너 인스턴스를 둘 두어도 서로를 깨우지 않습니다. 변화가 없는 동안에는 프레임을 예약하지 않고, 전역 `history`를 바꾸지 않습니다. 문서 높이가 그대로인 채 본문만 밀리는 변화는 관찰자가 감지하지 못하지만 클릭 이동은 클릭 시점 계산이라 정확합니다. `contentKey`를 바꾸면 래퍼가 컨트롤러를 새로 만듭니다.
- **활성(현재 위치) 항목**:
    - 정의: 화면 상단에서 `scrollOffset`만큼 내려온 기준선을 지난 **마지막 헤딩**입니다. 각 헤딩의 목표는 클릭 이동과 같은 값이고(최대 스크롤 = `document.documentElement.scrollHeight - window.innerHeight`), 판정식은 `목표 <= window.scrollY`입니다. 첫 헤딩이 기준선에 닿기 전에는 활성 항목이 없습니다. 판정은 순수 함수 `resolveActiveHeading`(`@sharpening/scrollbar-toc/core/active-heading`)이 합니다.
    - 문서 끝: 짧은 마지막 절처럼 목표가 최대 스크롤보다 큰 헤딩은 목표가 문서 끝으로 제한되므로, 끝까지 스크롤하면 **마지막 헤딩**이 활성입니다(`/examples/tech-blog` `3840x2160`은 최대 스크롤 `156px`로 다섯 헤딩 모두 해당).
    - 클릭 기억: 목표가 문서 끝으로 제한된 항목을 클릭하면 그 헤딩을 기억해, 스크롤이 문서 끝에 닿아 있는 동안 마지막 헤딩 대신 **클릭한 항목**을 활성으로 둡니다. 문서 끝에 한 번 닿은 뒤 끝을 벗어나면 기억을 지우고 위치 기준으로 돌아갑니다(다시 끝에 닿으면 마지막 헤딩). 그 밖의 항목을 클릭하거나, 사용자가 휠 · 터치(`touchstart`) · 스크롤 키(`ArrowUp`, `ArrowDown`, `PageUp`, `PageDown`, `Home`, `End`, `Space`)로 입력하면 기억을 지웁니다. 그래서 부드러운 이동 도중 다른 곳으로 스크롤해도 나중에 문서 끝에서 엉뚱한 항목이 활성이 되지 않습니다. `Tab`처럼 스크롤하지 않는 키는 기억을 지우지 않습니다. 기억은 헤딩 요소 기준이라 인디케이터를 다시 그려도 유지됩니다.
    - DOM: 활성 항목 버튼에만 `data-active='true'`와 `aria-current='location'`을 두고, 활성이 바뀌면 이전 버튼에서 두 속성을 지웁니다. 포갠 인디케이터는 포갠 헤딩 중 하나가 활성 헤딩이면 활성이고, 포갠 헤딩 사이에서 활성 헤딩이 바뀌는 동안에는 속성을 고치지 않습니다. 포갠 인디케이터를 누르면 대표 헤딩으로 이동하므로 문서 끝 클릭 기억도 대표 헤딩을 기억합니다.
    - 갱신: 창 `scroll`(`passive`)을 `requestAnimationFrame` 한 번으로 묶어 헤딩의 현재 문서 top을 읽고 바뀐 경우에만 DOM 속성을 직접 고칩니다. React 상태를 쓰지 않으므로 스크롤 중 리렌더는 0회입니다. 인디케이터를 다시 그릴 때(문서 크기 변화, `contentKey` 변경 등)에는 새 버튼을 붙인 같은 프레임에 활성을 다시 계산해 활성 상태가 끊기지 않습니다.
    - 시각: 색만 바꿉니다. 접힌 상태에서 활성 항목의 막대는 `--sp-foreground`, 비활성 항목은 수준별 기존 톤(`h1` `foreground`, `h2` `muted-foreground`, 그 외 `border`)을 유지하고, 호버나 키보드 포커스로 펼친 라벨에서는 활성 항목 글자만 `--sp-foreground`(비활성 `muted-foreground`)입니다. 크기와 위치는 바뀌지 않습니다. 전환은 기존 인디케이터 전환(`--sp-motion-fade-duration` `150ms`, `--sp-motion-ease-standard`)을 따르고 `prefers-reduced-motion: reduce`에서는 `reset.css`의 전역 규칙으로 즉시 바뀝니다. `h1` 막대는 비활성 톤이 이미 `foreground`라 접힌 상태에서는 활성 여부가 색으로 구분되지 않으며, 펼친 라벨 색과 `aria-current`로 구분됩니다.
- **본문과의 배치 규칙**: 인디케이터는 뷰포트 줄 끝 쪽(LTR 문서에서는 오른쪽) `rightOffset`(기본 `8px`) + 최대 폭 `18px` = **`26px` 띠를 화면 전체 높이로** 차지합니다. 풀블리드 화면에서는 `lg`(`1024px`) 이상에서 이 띠를 본문 컨트롤이 쓰지 않도록 페이지 전체 높이의 우측 레일을 예약합니다(특정 영역에만 거터를 두면 스크롤에 따라 다른 영역이 겹칩니다). `/examples/tech-blog`는 `<div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />`(`40px`)를 본문 행의 세 번째 열로 둡니다. 이 레일은 펼침의 포인터 영역이기도 해서, 레일 위에 포인터가 올라가면 라벨이 펼쳐집니다. 전역 `VirtualScroll mode='window'`의 썸(`right 2px`, 폭 `6px`)은 막대의 줄 끝 쪽 바로 옆(`rightOffset` `8px` 안쪽)에서 같은 레일을 움직입니다. `168px`로 펼쳐지는 라벨은 의도된 일시적 오버레이입니다. 가운데 열(`max-w-* mx-auto`) 배치로 양옆을 비우는 방식은 전 해상도 공백 제어 규칙(`docs/ai/RULES.md` 6절)과 맞지 않아 쓰지 않습니다.

#### `@sharpening/scrollbar-toc` 패키지

- **위치와 빌드**: `packages/scrollbar-toc`(`@sharpening/scrollbar-toc`, `1.0.0`, MIT 공개 패키지, 원본 `LICENSE` 유지, 게시는 `docs/memory/npm-publishing.md`의 태그 기반 흐름). 다른 패키지와 같이 `tsc`(`tsconfig.build.json`) + `scripts/lib/module-specifiers.ts`의 `fixDistImports`로 ESM `.js`와 `.d.ts`만 `dist/`에 냅니다(`scripts/build-dist.ts`). `prepare`와 `prepack`이 `build`를 실행하므로 깨끗한 체크아웃에서도 `bun install` 뒤에 `dist/`가 생깁니다. 런타임 · peer 의존성은 없습니다.
- **exports**: 배럴 없이 하위 경로만 둡니다. `./core/*`는 브라우저 전역을 참조하지 않는 순수 계산(`heading-levels` · `track-layout` · `scroll-target` · `active-heading`), `./dom`은 DOM 계층 진입점 `create-scrollbar-toc`입니다. 두 경로 모두 import 시점 부작용이 없어 서버 렌더링 중 import해도 안전합니다.
- **공개 API**:
    - `createScrollbarToc(container, options?) => { refresh, destroy }`. `container`: `HTMLElement` 또는 `() => HTMLElement | null`(`ScrollbarTocContainer`). 함수는 다시 그릴 때마다 불러 교체되거나 나중에 생긴 컨테이너를 따르고, `null`이면 그리지 않습니다. `options`: `exceptLevels?: readonly HeadingLevel[]`, `scrollOffset?: number`(기본 `html` `scroll-padding-top`), `inlineEndOffset?: number`(기본 `0`), `buttonHeight?: number`(펼친 라벨 높이, 기본 `16`, `0`도 그대로 씀), `trackInset?: number`(고정 크롬과 트랙 시작 사이, 트랙 끝과 뷰포트 아래 끝 사이 거리, 기본 `8`), `minThumbLength?: number`(옆에 놓인 스크롤바 썸의 최소 길이, 기본 `0`), `scrollBehavior?: ScrollBehavior`(기본 동작 줄이기 판정). 만들 때 바로 그리고, `refresh()`는 즉시 다시 그리며, `destroy()`는 인디케이터 요소 · 리스너 · 관찰자 · 예약 프레임을 모두 정리합니다(여러 번 불러도 안전). 컨테이너가 페이지를 떠날 때 `destroy()`를 부르는 것은 호출하는 쪽의 책임입니다.
    - `core/heading-levels`: `HeadingLevel`(`1`~`6`), `HEADING_LEVELS`, `isHeadingLevel`, `toHeadingSelector`. `core/track-layout`: `layoutTrack`(`TrackItem[]`, `TrackItem = { headingIndexes, markerTop, labelTop }`, `headingIndexes`는 그 항목이 나타내는 헤딩 번호 목록(문서 순서, 포개지 않은 항목은 원소 하나), `markerTop`은 접힌 막대의, `labelTop`은 펼친 라벨의 뷰포트 기준 위쪽 끝), `ITEM_GAP_PX`(`4`), `MARKER_HEIGHT_PX`(`2`). `core/scroll-target`: `resolveScrollTarget`, `resolveMaxScrollY`. `core/active-heading`: `resolveActiveHeading`, `pinNavigationTarget`.
    - 원본 `scrollbar-toc@1.0.3`의 공개 API(`setScrollToc`, `parseHeading`, `calculateHeadingPositions`, `renderButtons`)와 옵션 `className` · `onClick` · `buttonTopOffset`은 두지 않습니다.
- **테스트**: `packages/scrollbar-toc/tests`(루트 `bun test`에 포함). 순수 계산 테스트는 DOM 없이, DOM 테스트는 파일마다 `@happy-dom/global-registrator`를 `beforeAll`에서 등록하고 `afterAll`에서 해제해(`tests/support/dom-environment.ts`) `scripts/` 테스트로 전역이 새지 않습니다. `package-build.test.ts`가 exports 대상 · `.js` 확장자 · tarball 내용 · DOM 없는 Node import와 `core`의 DOM 비참조(DOM 타입 없는 타입 검사)를 확인합니다.

### GoToTop (`@shared/ui/go-to-top`, `'use client'`)

- **주요 Props**: `threshold?: number` (기본 `200`), `targetRef`, `isSmooth?: boolean`, `className?: string`, `ariaLabel?: string`.
- **고도화**: 전역 `window.onscroll` 덮어쓰기 대신 `{ passive: true }` `addEventListener` + `requestAnimationFrame` 스로틀링을 사용하며, `150ms` 페이드·리프트 애니메이션과 `44px` 터치 영역을 제공합니다.
- **문구**: 버튼 이름은 `ariaLabel`(기본 `맨 위로 이동`)이나 `LocaleProvider`의 `goToTop` 묶음으로 바꿉니다. `labels`는 받지 않습니다.
- **`GoToTopRail`**(같은 파일의 공개 export, `threshold?: number` 기본 `200`과 `div` props): 창 스크롤 문서의 끝에 두는 `60px`(`h-15`) 띠(`border-t border-border bg-sidebar`, `aria-hidden`, `data-slot='go-to-top-rail'`)로, 문서 끝에서 전역 버튼(`fixed right-4 bottom-4`)이 마지막 내용을 가리지 않게 합니다. 스크롤 가능 거리가 `threshold` 이하이면 버튼이 나타나지 않으므로 렌더링하지 않습니다. 문서가 스크롤되는 페이지는 스크롤 내용의 끝에 두고, 고정 `Sidebar`가 있는 화면은 본문 열 안 끝에, 데스크톱 높이가 고정된 워크벤치는 `lg:hidden`으로 둡니다(`docs/bug/2026-12-05-go-to-top-covers-end-of-document.md`).

### Paginator (`@shared/ui/paginator`, `'use client'`)

- **주요 Props**: `currentPage`, `totalPages`, `windowSize?: number`, `variant?: 'default' | 'flush'`, `hasEdgeButtons?: boolean`, `onPageChange`, `getHref`, `labels`.
- **특징**: `windowSize`(기본 `5`)개 쪽을 현재 쪽 중심으로 보이는 `1 … p-2 … p+2 … N` 스마트 윈도우(전체가 `windowSize + 2` 이하이면 모두 표시) + `PaginationEllipsis` + `tabular-nums`, 클라이언트 제어와 URL 링크 방식을 모두 지원합니다. `variant='flush'`는 바 높이를 채우는 셀이라 링크의 터치 영역 확장 `::after`를 끕니다(`docs/ai/RULES.md` 7절).
- **문구**: `labels`(`pagination` 묶음의 `navigation` · `firstPage` · `previousPage` · `previous` · `nextPage` · `next` · `lastPage`). 한 화면에 여러 개를 두면 `navigation`으로 이름을 서로 다르게 줍니다.

## 2. 마크다운 · 에디터 · 코드

### Markdown (`@shared/ui/markdown`, Server Component)

- **주요 Props**: `content: string`, `hasHardBreaks?: boolean`, `labels`, `className?: string`. 보조 유틸 `extractMarkdownToc(content)` 제공.
- **고도화**: 클라이언트 `useEffect` 비동기 파싱 대신 순수 TypeScript 동기 GFM 파서(`internal/markdown-parser.ts`)로 서버(RSC)에서 즉시 렌더링합니다. 한글·영문 결정적 헤딩 슬러그, `CodeBlock` 구문 강조 연동, GFM 표, 체크리스트, GitHub 콜아웃(`[!NOTE]`~`[!CAUTION]`), 안전 URL 검증(`javascript:` 차단) 및 `<u>`/`<kbd>` 화이트리스트를 지원합니다.
- **문구**: `labels`(`markdown` 묶음의 `headingLink`(기본 `{heading} 섹션 링크`) · `checked` · `unchecked`). Server Component 라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다. 본문 안 `CodeBlock`의 복사 버튼과 `MediaImage`는 `LocaleProvider`를 따르고, 콜아웃 표시(`NOTE` 등)는 고정입니다.
- **방향**: 인용과 콜아웃의 `4px` 강조선은 시작 쪽(`border-s-4`, LTR 왼쪽 · RTL 오른쪽)에, 목록 들여쓰기는 시작 쪽 패딩(`ps-5`)에 둡니다. 체크리스트 항목은 같은 폭을 `-ms-5`로 되돌려 체크 상자가 목록 시작선에 붙습니다. GFM 표의 열 정렬(`:---` · `---:`)은 작성자가 고른 물리 방향(`text-left` · `text-right`) 그대로입니다.
- **해시 이동 위치**: 헤딩과 `.sp-prose` 헤딩 규칙에는 `scroll-margin`이 없고, `reset.css`의 `html` `scroll-padding-block-start` 하나가 이동 위치를 정합니다. 값은 고정 크롬 높이입니다: 기본 `40px`(모바일 주 헤더), `768px` 이상 `44px`(주 헤더), `768px` 이상에서 `[data-sticky-chrome='sub-bar']`가 있으면 `84px`, `.sp-sub-header`가 있으면 `68px`(`docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`). 헤딩에 `scroll-margin`을 함께 두면 오프셋이 두 번 더해져 헤딩이 고정 크롬보다 그만큼 아래에 놓입니다(`docs/bug/2026-12-04-markdown-anchor-double-offset.md`).

### Editor (`@shared/ui/editor`, `'use client'`)

- **주요 Props**: `value`, `defaultValue`, `onChange`, `onUploadImage?: (file: File) => Promise<string>`, `placeholder`, `defaultViewMode?: 'write' | 'split' | 'preview'`, `minHeightClassName`, `labels`.
- **Undo/Redo 선택 영역 복원**: 실행 취소는 되돌리기 직전 내용과 되돌아갈 스냅샷의 공통 접두사·접미사를 제외한 **변경 구간**을 선택 영역으로 복원합니다(입력을 되돌리면 입력했던 위치의 커서, 굵게 같은 감싸기를 되돌리면 원래 선택 범위). 다시 실행은 스냅샷에 기록된 편집 직후 커서 하나로 복원하며 선택 범위는 기록하지 않습니다. 두 동작 모두 미리보기 전용 모드가 아니면 편집기에 포커스를 돌려줍니다.
- **고도화**: 최대 500단계 Undo/Redo 히스토리(`100ms` 디바운스 + Undo 직전 플러시), 한국어 IME 조합 안전성, 단축키(`Ctrl/Cmd+B/I/U/D`, `Ctrl/Cmd+Z` 실행 취소, `Ctrl/Cmd+Shift+Z` · `Ctrl/Cmd+Y` 다시 실행, `Tab`(공백 2칸), `Enter`), 커서 위치 활성 스타일 감지, 비차단 인라인 링크 입력 바, 이미지 업로드 콜백 및 실시간 분할 `<Markdown>` 미리보기를 제공합니다.
- **자리 표시 문구**: 빈 편집 영역의 `placeholder`는 시작 쪽 위(`inset-s-3 top-3`)에 놓여 `dir='rtl'`에서 입력이 시작하는 오른쪽에 섭니다.
- **문구**: `labels`(`editor` 묶음 25개: 툴바 버튼, 보기 전환, 링크 입력 바, 토스트, 상태 바). `lineCount` · `characterCount`는 `{count}` 자리를 쓸 수 있고, `placeholder` 속성을 함께 넘기면 그 속성을 씁니다. 미리보기 본문의 문구는 `LocaleProvider`의 `markdown` 묶음을 따릅니다. 단축키와 `MARKDOWN · GFM`은 고정입니다.

## 3. 에디토리얼 · 프로필 · 커뮤니티

### PostCard (`@shared/ui/post-card`, Server Component)

- `p-0` `0px`-반경 아티클 카드, 공지 `Marker tone='signal'`, `600` 굵기 제목, `tabular-nums` 날짜·읽기 시간, 풀블리드 하단 태그 스트립.
- **문구**: `labels`(`postCard` 묶음의 `notice`(기본 `NOTICE`) · `hiddenTitle`(기본 `[숨김] {title}`)). Server Component 라 `LocaleProvider`를 읽지 않습니다.

### ArticleFilter (`@shared/ui/article-filter`, `'use client'`)

- 가로 `VirtualScroll` 카테고리 셀 + 생성형 다중 태그 `Popover` 콤보박스 + `h-8` 높이 일치 검색 `Input`·`Button` 통합 바.
- **방향**: 검색 아이콘은 입력의 시작 쪽(`inset-s-2.5`, 입력 `ps-8`)에, `ACTIVE TAGS` 라벨 뒤 여백(`me-1`)과 태그 배지의 제거 버튼 쪽 패딩(`pe-1`)은 끝 쪽에 둬 `dir='rtl'`에서 거울 배치됩니다.
- **접근성 이름**: 태그 필터 트리거는 `role='combobox'`이며 `tagFilterLabel?: string`(기본 `'태그 필터'`)이 트리거의 `aria-label`과 선택 전 표시 문구에 함께 쓰입니다. 태그를 선택해 표시 문구가 `태그 (N)`으로 바뀌어도 접근성 이름은 `tagFilterLabel` 그대로입니다. 직접 `role='combobox'`를 지정하는 트리거에는 보이는 문구가 있어도 `aria-label` 또는 `aria-labelledby`를 함께 줍니다. 검색 입력(`게시글 검색`), 태그 검색(`태그 검색`), 카테고리 `nav`(`카테고리 필터`)도 각각 접근성 이름을 가집니다.
- **문구**: `labels`(`articleFilter` 묶음 13개). `selectedTags`는 `{count}`, `createTag` · `removeTag`는 `{tag}` 자리를 쓸 수 있습니다. `tagFilterLabel` 속성을 함께 넘기면 그 속성을 씁니다.

### UserCard (`@shared/ui/user-card`, Server Component)

- `p-0` 아키텍처 프로필 카드 (`Avatar`, `Badge`, `handle`, `bio`, 통계 개수만큼 균등 분할한 한 줄 `tabular-nums` 통계 띠(`grid-flow-col auto-cols-fr`, 셀 사이 `border-s`, 첫 셀 `first:border-s-0`), 하단 풀블리드 `LinkGroup`).
- 이름 줄은 `flex-wrap`이라 폭이 모자라면 `roleLabel` 배지가 다음 줄로 내려가고, 그래도 넘치는 이름만 말줄임됩니다. 링크 바 `LinkGroup`의 접근성 이름은 `<name> 링크`입니다.
- **문구**: `labels`(`userCard` 묶음의 `links`, 기본 `{name} 링크`). Server Component 라 `LocaleProvider`를 읽지 않습니다.

### LinkGroup (`@shared/ui/link-group`, Server Component)

- `variant?: 'bordered' | 'flush'`, `showLabels?: boolean`, 아이콘 전용 모드에서 `Tooltip` 자동 연결.
- 나머지 `nav` 속성(`aria-label` 등)은 루트 `nav`로 전달됩니다. 기본 접근성 이름은 `링크 모음`이고, 한 화면에 여러 묶음이 있으면 묶음마다 다른 `aria-label`을 줍니다(`UserCard`는 `<name> 링크`).

### LogInfoList (`@shared/ui/log-info-list`, Server Component)

- 아이콘+라벨+값/링크 헤어라인 목록 (행 `py-2 leading-4` 한 줄 `32px`, `items-center` 아이콘 정렬, `tabular-nums`, 값은 줄 끝 쪽 정렬 `text-end`, `last:border-b-0`). 말줄임(`truncate`) 문구에는 `leading-none`을 주지 않아 `g` · `p` · `y` 하강부가 잘리지 않습니다.

### CommentThread (`@shared/ui/comment-thread`, `'use client'`)

- `IntersectionObserver` 지연 활성화(`isLazy`), 비밀글 마스킹, 인라인 수정, `AlertDialog` 삭제 확인, 다줄 `Textarea` 하단 액션 바 분리.
- 작성자의 `댓글 수정` · `댓글 삭제` `icon-xs` 버튼 묶음은 굵은 포인터에서 `COARSE_POINTER_ICON_XS_ROW_GAP`(`gap-5`, `20px`)으로 벌어져 두 버튼의 `44px` 히트 영역이 맞닿기만 하고 겹치지 않습니다.
- **문구**: `labels`(`commentThread` 묶음 19개: 제목, 작성 폼, 로그인 안내, 빈 상태, 수정 · 삭제 버튼, 삭제 확인). `secret`은 작성 폼 · 수정 폼 · 배지에 함께 쓰입니다.

### LogFeed (`@shared/ui/log-feed`, `'use client'`)

- 마이크로 로그 작성, 첨부 이미지 썸네일 그리드(`ImageLightbox` 연동), `IntersectionObserver` 무한 스크롤(`onLoadMore` + `Spinner`), `AlertDialog` 삭제 확인.
- **문구**: `labels`(`logFeed` 묶음 14개: 작성 폼, 빈 상태, 이미지 · 삭제 버튼, 더 불러오기, 삭제 확인). `characterCount`는 `{count}`, `openImage`는 `{name}` 자리를 쓸 수 있습니다. 안의 `ImageLightbox`는 `LocaleProvider`를 스스로 읽습니다.

### ImageLightbox (`@shared/ui/image-lightbox`, `'use client'`)

- **Props**: `images: readonly { id, url, alt?, caption?, previewUrl?, status? }[]`, `initialIndex?: number`, `isOpen`, `onOpenChange`, `labels?`, `className?`.
- `Dialog` 기반 풀뷰포트 라이트박스, 좌우 방향키 탐색(이미지 2장 이상일 때, 처음과 끝은 순환), `h-sub-bar` 헤더의 `tabular-nums` 페이지 카운터(`n / total`)와 `bar-icon` 닫기 버튼(`aria-label='라이트박스 닫기'`). 카운터는 `shrink-0 whitespace-nowrap`이라 좁은 폭에서도 한 줄이고, 모자란 폭은 캡션의 말줄임이 흡수합니다. `Trigger` 없이 `isOpen`으로 열지만 닫으면 포커스가 연 요소로 돌아옵니다(`DialogContent`의 `useOpenerFocus`).
- 이전/다음 버튼(`aria-label='이전 이미지'` / `'다음 이미지'`)은 `variant='outline' size='icon'`이며 세로 중앙 정렬을 `absolute inset-y-0 my-auto`로 합니다. `-translate-y-1/2`는 `Button`의 `active:translate-y-px`와 같은 변수를 공유해 누르는 동안 버튼이 튀므로 쓰지 않습니다(`Button`을 절대 위치로 가운데 놓을 때 공통 규칙).
- **이미지 영역의 좌우 여백**: 이전/다음 버튼은 이미지 영역 가장자리에서 `12px` 안쪽(`left-3`, `right-3`)에 뜨므로, 버튼이 있을 때(이미지 2장 이상) 이미지 영역의 좌우 패딩은 `px-14`(`56px` = `12` + 버튼 `32` + 간격 `12`)입니다. 이미지는 어떤 크기여도 버튼에서 `12px` 이상 떨어지고 버튼에 가려지지 않습니다. 이미지가 1장이면 버튼이 없어 `px-4 sm:px-8`을 씁니다. 위아래 패딩은 `py-4 sm:py-8`입니다.
- 본문 이미지는 `MediaImage`를 사용합니다. `status`나 `previewUrl`을 한 번이라도 넘긴 이미지는 `id`로 기억해 아래 상태를 라이트박스가 직접 그리고, 실패 상자는 `MediaImage`와 같은 내부 모듈(`internal/media-failure.client.tsx`)입니다.
- **불러오는 중과 실패**: 원본 주소를 나중에 받는 이미지는 `status: 'loading'`으로 창을 먼저 엽니다(`url`은 빈 문자열). 닫기 버튼 왼쪽 `40px` 칸에 `Spinner`가 돌고 그림 자리에는 `previewUrl`의 작은 그림, 없거나 아직 내려오지 않았으면 `16:9` `Skeleton`이 보입니다. `status`를 빼고 `url`을 채우면 `previewUrl`이 없어도 원본이 준비될 때까지 같은 표시를 두었다가 바꿉니다. 이때 `id`는 그대로여야 합니다. `status: 'error'`이거나 원본을 내려받지 못하면 실패 상자를 보이고 보이지 않는 `role='status'` 칸으로 이름(`alt`, 비어 있으면 `caption`, `id`)과 이유를 알리며, 이전 · 다음 이동과 닫기는 그대로 동작합니다. 상태는 이미지마다 둡니다.
- **문구**: `labels`(`imageLightbox` 묶음의 `title` · `close` · `previousImage` · `nextImage` · `loading` · `failureMessage`). `title`은 `{name}` 자리(`caption`, 없으면 `alt`, `id`)를 쓸 수 있습니다. `failureMessage`는 기본이 빈 문자열이고, 비어 있으면 `MediaImage`의 실패 문구 규칙을 따릅니다. `status`나 `previewUrl`을 쓰는 이미지에서는 `alt` 대신 `mediaImage` 묶음의 `fallbackLabel`을 보입니다.

### MediaImage (`@shared/ui/media-image`, `'use client'`)

- **Props**: `src`, `alt`, `subSrc?`, `containerClassName?`, `fallbackLabel?`(기본 `'이미지를 불러올 수 없습니다'`), `labels?`, 그 외 `img` 속성.
- 로딩 `Skeleton`, 보조 URL(`subSrc`) 2차 폴백, 최종 오류 시 Sharpening 직각 플레이스홀더(`role='img'`, `data-slot='media-image'`)를 표시하는 이미지 프리미티브입니다. `src`가 바뀌면 로딩 상태로 되돌아갑니다.
- **문구**: `labels`(`mediaImage` 묶음의 `fallbackLabel` · `failureMessage`). 실패하면 `failureMessage`, 없으면 `alt`, `alt`도 비어 있으면 `fallbackLabel`을 보입니다. `failureMessage`는 기본이 빈 문자열이라 넘기지 않으면 `alt`가 보이고, 넘기면 접근성 이름이 `<alt>, <failureMessage>`가 됩니다. `alt`가 파일 이름처럼 실패를 설명하지 못할 때 씁니다. `LocaleProvider`에 넣으면 `alt`를 비우고 `fallbackLabel`을 넘긴 곳에도 `failureMessage`가 보입니다. `fallbackLabel` 속성을 함께 넘기면 `labels.fallbackLabel`보다 그 속성을 씁니다.
- **하이드레이션 전 로드·오류 동기화**: 서버 렌더링된 `img`는 React가 리스너를 붙이기 전에 `load` 또는 `error`가 끝날 수 있어, 마운트와 `activeSrc` 변경 직후 한 번 DOM 상태를 확인합니다.
    - 이미 로드가 끝났으면(`complete`, `naturalWidth > 0`) 스켈레톤만 걷어내며 `onLoad`는 호출하지 않습니다.
    - `complete`인데 `naturalWidth`가 `0`이고 이 주소의 `load`·`error`를 받은 적이 없으면 같은 주소를 `image.src`에 다시 넣어 브라우저가 이벤트를 다시 발생시키게 합니다. 깨진 이미지는 기존 오류 경로(`subSrc` 전환, 실패 표시, `onError`)를 타고, 고유 크기가 없는 정상 이미지(SVG 등)는 `onLoad` 경로를 탑니다. 처리한 주소는 기록해 같은 이벤트를 두 번 처리하지 않으며, 이 경우 하이드레이션 전에 실패한 이미지는 한 번 더 요청됩니다.
