# 컴포넌트 명세 — 에디토리얼 · 스크롤 · 커뮤니티 15종

`bblog`과 `scrollbar-toc`의 핵심 컴포넌트를 Sharpning 불변식(`0px/2px`, `1px` 헤어라인, `600` 굵기 상한, 무그림자 표면, SSR 우선)으로 재구축·고도화한 15종 명세입니다.

## 1. 스크롤 · 내비게이션 · 목차

### VirtualScroll (`@shared/ui/virtual-scroll`, `'use client'`)

- **주요 Props**: `mode?: 'window' | 'container'` (생략 시 `children`이 있으면 `container`, 없으면 `window`), `orientation?: 'vertical' | 'horizontal' | 'both'` (기본 `vertical`), `alwaysVisible?: boolean` (`isAlwaysVisible?: boolean` 별칭, `alwaysVisible`이 우선), `hideDelayMs?: number` (기본 `1200`), `enableWheelHorizontal?: boolean` (기본 `true`), `enableDragSwipe?: boolean` (기본 `true`), `friction?: number` (기본 `0.94`), `targetRef`, `viewportClassName`, `className`.
- **성능 및 물리 엔진**:
    - 스크롤·드래그·관성 루프 중 React `setState`를 호출하지 않고 DOM `ref`의 `transform: translate3d(...)` 및 `data-visible`만 직접 갱신합니다.
    - 마우스 드래그 스와이프는 다음 조건을 모두 만족할 때만 시작합니다: `enableDragSwipe`, `mode='container'`, 가로 방향 포함(`orientation`이 `horizontal` 또는 `both`), `pointerType`이 `touch`가 아님, 주 버튼(`button === 0`), 포인터 대상이 `input`, `textarea`, `select`, `[contenteditable='true']` 안이 아님. 시작 후 `4px` 데드존을 넘으면 포인터 캡처와 `data-dragging='true'`가 켜지고, 놓으면 `data-dragging='false'`와 함께 `requestAnimationFrame` 기반 지수 마찰 감쇠($v' = v \cdot f^{\Delta t / 16.667}$) 관성이 실행됩니다. 드래그가 일어난 직후의 클릭 한 번은 억제됩니다. `orientation='both'`일 때만 세로 이동도 따라갑니다.
    - 모바일 터치(`pointerType === 'touch'`)는 JS 드래그 경로에 들어가지 않고 네이티브 스크롤로 통과시킵니다. 터치 스와이프 동안 뷰포트에는 `pointerdown`과 브라우저의 `pointercancel`만 오가며 `data-dragging`은 바뀌지 않습니다(터치 포인터의 암묵적 포인터 캡처는 네이티브 경로에서도 발생합니다).
    - 가로 스크롤 영역 위 세로 휠 입력은 가로 이동으로 변환되며(컨테이너 모드 + 가로 방향 + `enableWheelHorizontal`), 좌·우 끝 경계에 도달한 뒤에는 문서 세로 스크롤로 통과합니다.
    - `prefers-reduced-motion: reduce`에서는 관성 코스팅을 시작하지 않습니다. 휠 변환은 가속 없이 `scrollLeft`에 `deltaY`를 직접 더하고, 드래그는 손을 뗀 위치에서 그대로 멈춥니다.
- **스크롤바 표시**:
    - 트랙은 `data-slot='virtual-scroll-track-x'` / `'virtual-scroll-track-y'`, 썸은 `'virtual-scroll-thumb-x'` / `'virtual-scroll-thumb-y'`입니다. 트랙의 `data-scrollable`은 내용이 넘칠 때만 `'true'`, `data-visible`은 현재 표시 여부(`'true'` / `'false'`)이며 CSS(`.sp-virtual-track`)가 `opacity`와 `pointer-events`로 반영합니다. 드래그 상태는 컨테이너 모드의 뷰포트(`data-slot='virtual-scroll-viewport'`)의 `data-dragging`에 있습니다.
    - `alwaysVisible`이어도 `data-scrollable='false'`(넘치지 않음)이면 트랙을 표시하지 않고 호버에도 숨은 상태를 유지합니다. `alwaysVisible`이면 뷰포트에 스크롤바 자리(가로 `pb-3`, 세로 `pr-3`, `12px`)를 넘침 여부와 무관하게 예약합니다.
    - `alwaysVisible`이 아니면 스크롤·드래그·휠 입력 때 트랙이 나타나고 마지막 입력 후 `hideDelayMs`(기본 `1200ms`)가 지나면 숨습니다. 컨테이너나 트랙 위에 마우스가 있거나 썸을 끄는 중에는 숨지 않고, 벗어난 시점부터 지연이 다시 시작됩니다.

### ScrollbarToc (`@shared/ui/scrollbar-toc`, `'use client'`)

- **의존성**: `scrollbar-toc@1.0.3`(`vendor/scrollbar-toc`)의 하위 API(`parseHeading`, `calculateHeadingPositions`, `renderButtons`). `setScrollToc`는 쓰지 않고 래퍼가 직접 조립합니다. 래퍼는 `null`을 렌더링하며 인디케이터는 `document.body`에 직접 추가됩니다.
- **주요 Props**: `containerSelector?: string` (기본 `'article'`), `containerRef`, `scrollOffset?: number` (기본: `html`의 `scroll-padding-block-start` 계산값), `rightOffset?: number` (기본 `8`), `buttonHeight?: number` (기본 `22`), `exceptLevel?: number[]`, `contentKey?: string | number`.
- **`scrollOffset`의 의미와 부호**: 항상 **양수 px = 인디케이터 클릭 시 헤딩 위에 남길 여백**입니다. 넘기지 않으면 인디케이터를 조립할 때마다 `html`의 `scroll-padding-block-start` 계산값을 읽어 쓰므로, 클릭 이동 위치가 해시 이동 · 키보드 포커스 이동과 같은 기준(고정 크롬 바로 아래)에 놓입니다. `@sharpning/css/reset`은 이 값을 고정 크롬 높이(`40` · `44` · `84px`, `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`)로 두고, `reset`을 쓰지 않는 앱에서는 `0`입니다. 클릭 목표는 `floor(헤딩 문서 top - scrollOffset)`(문서 top = `getBoundingClientRect().top + scrollY`)이며, 라이브러리에는 `-scrollOffset`이 전달됩니다. 라이브러리 원래 관례(음수 전달)를 따라 음수를 넘기면 반대로 동작합니다.
- **인디케이터 위치 하한과 표시 조건**: 인디케이터는 `scrollOffset + 8px`보다 위에 놓이지 않아 고정 헤더 · 보조 헤더 셀을 덮지 않습니다(`docs/bug/2026-12-04-scrollbar-toc-indicator-over-sticky-bars.md`). 문서가 스크롤되지 않으면(최대 스크롤 `0`) 인디케이터를 그리지 않습니다.
- **라이브러리 옵션 범위**: `scrollbar-toc@1.0.3`의 `ButtonOptions` 타입에는 `buttonTopOffset`이 있지만 `dist/index.js`, `dist/index.cjs` 어디에서도 읽지 않아 효과가 없으므로 래퍼 prop에서 제거했습니다. 래퍼가 라이브러리에 넘기는 옵션은 `scrollOffset`, `rightOffset`, `buttonHeight`(`renderButtons`)와 `exceptLevel`(`parseHeading`)입니다.
- **DOM 계약**:
    - 인디케이터 묶음은 `div[data-slot='scrollbar-toc-group']`(`position: fixed`, `z-index: var(--sp-z-scroll-indicator)`)이며 `data-bscroll-toc`는 이 묶음에서 제거됩니다. 가까운 인디케이터가 한 묶음으로 모입니다.
    - 항목은 묶음 안의 `button[type='button'][data-bscroll-toc='true'][data-heading-level='1'..'6']`이며 텍스트는 헤딩 텍스트입니다. 스타일은 `packages/css/components.css`의 `[data-bscroll-toc='true']`에서 Sharpning 토큰으로 정의됩니다(접힌 높이 `2px`, 폭은 `h1` `18px`, `h2` `14px`, `h3` `10px`, 그 외 `12px`, 호버 시 모든 항목이 `168x22px` 라벨로 펼쳐짐).
- **표시 폭 조건**: 뷰포트 폭 `1023px` 이하(`lg` 미만)에서는 CSS(`display: none !important`)로 항목이 숨습니다. DOM에는 계속 렌더링됩니다.
- **클릭 이동 방식**: 각 묶음에 캡처 단계 `click` 리스너를 달아, 눌린 항목에 대응된 헤딩의 **클릭 시점** 문서 top에서 `scrollOffset`을 빼고 내린 위치(최대 스크롤로 제한)로 `window.scrollTo({ behavior: 'smooth' })` 하고 전파를 멈춥니다. 라이브러리가 항목에 단 낡은 값 기반 핸들러는 실행되지 않으며, 인디케이터 클릭은 `document`에 버블 단계로 붙인 클릭 리스너에 전달되지 않습니다. 헤딩과 대응되지 않은 항목은 가로채지 않습니다.
- **재계산**: `ResizeObserver`가 컨테이너, `document.documentElement`, `document.body`를 관찰하고 `MutationObserver`가 컨테이너 내용을 관찰하며 창 `resize`에도 반응해, 다음 프레임에 인디케이터를 다시 그립니다. 문서 높이가 그대로인 채 본문만 밀리는 변화는 관찰자가 감지하지 못하지만 클릭 이동은 클릭 시점 계산이라 정확합니다. `contentKey`를 바꾸면 강제로 다시 조립합니다.
- **활성(현재 위치) 항목**:
    - 정의: 화면 상단에서 `scrollOffset`만큼 내려온 기준선을 지난 **마지막 헤딩**입니다. 각 헤딩의 목표는 `min(floor(헤딩 문서 top - scrollOffset), 최대 스크롤)`이고(최대 스크롤 = `document.documentElement.scrollHeight - window.innerHeight`), 판정식은 `목표 <= window.scrollY`입니다. 클릭 이동도 같은 목표로 스크롤합니다. 첫 헤딩이 기준선에 닿기 전에는 활성 항목이 없습니다.
    - 문서 끝: 짧은 마지막 절처럼 목표가 최대 스크롤보다 큰 헤딩은 목표가 문서 끝으로 제한되므로, 끝까지 스크롤하면 **마지막 헤딩**이 활성입니다(`/examples/tech-blog` `3840x2160`은 최대 스크롤 `156px`로 다섯 헤딩 모두 해당).
    - 클릭 기억: 목표가 문서 끝으로 제한된 항목을 클릭하면 그 헤딩을 기억해, 스크롤이 문서 끝에 닿아 있는 동안 마지막 헤딩 대신 **클릭한 항목**을 활성으로 둡니다. 문서 끝에 한 번 닿은 뒤 끝을 벗어나면 기억을 지우고 위치 기준으로 돌아갑니다(다시 끝에 닿으면 마지막 헤딩). 그 밖의 항목을 클릭하면 기억을 지웁니다. 따라서 어느 항목을 클릭해도 이동을 마치면 그 항목이 활성입니다. 기억은 헤딩 요소 기준이라 인디케이터를 다시 그려도 유지됩니다.
    - DOM: 활성 항목 버튼에만 `data-active='true'`와 `aria-current='location'`을 두고, 활성이 바뀌면 이전 버튼에서 두 속성을 지웁니다.
    - 갱신: 창 `scroll`(`passive`)을 `requestAnimationFrame` 한 번으로 묶어 헤딩의 현재 문서 top을 읽고 바뀐 경우에만 DOM 속성을 직접 고칩니다. React 상태를 쓰지 않으므로 스크롤 중 리렌더는 0회입니다. 인디케이터를 다시 그릴 때(문서 크기 변화, `contentKey` 변경 등)에는 새 버튼을 붙인 같은 프레임에 활성을 다시 계산해 활성 상태가 끊기지 않습니다.
    - 시각: 색만 바꿉니다. 접힌 상태에서 활성 항목의 막대는 `--sp-foreground`, 비활성 항목은 수준별 기존 톤(`h1` `foreground`, `h2` `muted-foreground`, 그 외 `border`)을 유지하고, 호버로 펼친 라벨에서는 활성 항목 글자만 `--sp-foreground`(비활성 `muted-foreground`)입니다. 크기와 위치는 바뀌지 않습니다. 전환은 기존 인디케이터 전환(`--sp-motion-fade-duration` `150ms`, `--sp-motion-ease-standard`)을 따르고 `prefers-reduced-motion: reduce`에서는 `reset.css`의 전역 규칙으로 즉시 바뀝니다. `h1` 막대는 비활성 톤이 이미 `foreground`라 접힌 상태에서는 활성 여부가 색으로 구분되지 않으며, 펼친 라벨 색과 `aria-current`로 구분됩니다.
- **본문과의 배치 규칙**: 인디케이터는 뷰포트 오른쪽 `rightOffset`(기본 `8px`) + 최대 폭 `18px` = **`26px` 띠를 화면 전체 높이로** 차지합니다. 풀블리드 화면에서는 `lg`(`1024px`) 이상에서 이 띠를 본문 컨트롤이 쓰지 않도록 페이지 전체 높이의 우측 레일을 예약합니다(특정 영역에만 거터를 두면 스크롤에 따라 다른 영역이 겹칩니다). `/examples/tech-blog`는 `<div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-8 shrink-0 border-l border-border bg-sidebar lg:block' />`(`32px`)를 본문 행의 세 번째 열로 둡니다. 호버 시 `168px`로 펼쳐지는 라벨은 의도된 일시적 오버레이입니다. 가운데 열(`max-w-* mx-auto`) 배치로 양옆을 비우는 방식은 전 해상도 공백 제어 규칙(`docs/ai/RULES.md` 6절)과 맞지 않아 쓰지 않습니다.

### GoToTop (`@shared/ui/go-to-top`, `'use client'`)

- **주요 Props**: `threshold?: number` (기본 `200`), `targetRef`, `isSmooth?: boolean`, `ariaLabel?: string`.
- **고도화**: 전역 `window.onscroll` 덮어쓰기 대신 `{ passive: true }` `addEventListener` + `requestAnimationFrame` 스로틀링을 사용하며, `150ms` 페이드·리프트 애니메이션과 `44px` 터치 영역을 제공합니다.

### Paginator (`@shared/ui/paginator`, `'use client'`)

- **주요 Props**: `currentPage`, `totalPages`, `windowSize?: number`, `variant?: 'default' | 'flush'`, `hasEdgeButtons?: boolean`, `onPageChange`, `getHref`.
- **특징**: `1 ... p-1 p p+1 ... N` 스마트 윈도우 + `PaginationEllipsis` + `tabular-nums`, 클라이언트 제어와 URL 링크 방식을 모두 지원합니다. `variant='flush'`는 바 높이를 채우는 셀이라 링크의 터치 영역 확장 `::after`를 끕니다(`docs/ai/RULES.md` 7절).

## 2. 마크다운 · 에디터 · 코드

### Markdown (`@shared/ui/markdown`, Server Component)

- **주요 Props**: `content: string`, `hasHardBreaks?: boolean`, `className?: string`. 보조 유틸 `extractMarkdownToc(content)` 제공.
- **고도화**: 클라이언트 `useEffect` 비동기 파싱 대신 순수 TypeScript 동기 GFM 파서(`internal/markdown-parser.ts`)로 서버(RSC)에서 즉시 렌더링합니다. 한글·영문 결정적 헤딩 슬러그, `CodeBlock` 구문 강조 연동, GFM 표, 체크리스트, GitHub 콜아웃(`[!NOTE]`~`[!CAUTION]`), 안전 URL 검증(`javascript:` 차단) 및 `<u>`/`<kbd>` 화이트리스트를 지원합니다.
- **해시 이동 위치**: 헤딩과 `.sp-prose` 헤딩 규칙에는 `scroll-margin`이 없고, `reset.css`의 `html` `scroll-padding-block-start` 하나가 이동 위치를 정합니다. 값은 고정 크롬 높이입니다: 기본 `40px`(모바일 주 헤더), `768px` 이상 `44px`(주 헤더), `768px` 이상에서 `[data-sticky-chrome='sub-bar']`가 있으면 `84px`, `.sp-sub-header`가 있으면 `68px`(`docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`). 헤딩에 `scroll-margin`을 함께 두면 오프셋이 두 번 더해져 헤딩이 고정 크롬보다 그만큼 아래에 놓입니다(`docs/bug/2026-12-04-markdown-anchor-double-offset.md`).

### Editor (`@shared/ui/editor`, `'use client'`)

- **주요 Props**: `value`, `defaultValue`, `onChange`, `onUploadImage?: (file: File) => Promise<string>`, `placeholder`, `defaultViewMode?: 'write' | 'split' | 'preview'`, `minHeightClassName`.
- **Undo/Redo 선택 영역 복원**: 실행 취소는 되돌리기 직전 내용과 되돌아갈 스냅샷의 공통 접두사·접미사를 제외한 **변경 구간**을 선택 영역으로 복원합니다(입력을 되돌리면 입력했던 위치의 커서, 굵게 같은 감싸기를 되돌리면 원래 선택 범위). 다시 실행은 스냅샷에 기록된 편집 직후 커서 하나로 복원하며 선택 범위는 기록하지 않습니다. 두 동작 모두 미리보기 전용 모드가 아니면 편집기에 포커스를 돌려줍니다.
- **고도화**: 최대 500단계 Undo/Redo 히스토리(`100ms` 디바운스 + Undo 직전 플러시), 한국어 IME 조합 안전성, 단축키(`Ctrl/Cmd+B/I/U/D`, `Ctrl/Cmd+Z` 실행 취소, `Ctrl/Cmd+Shift+Z` · `Ctrl/Cmd+Y` 다시 실행, `Tab`(공백 2칸), `Enter`), 커서 위치 활성 스타일 감지, 비차단 인라인 링크 입력 바, 이미지 업로드 콜백 및 실시간 분할 `<Markdown>` 미리보기를 제공합니다.

## 3. 에디토리얼 · 프로필 · 커뮤니티

### PostCard (`@shared/ui/post-card`, Server Component)

- `p-0` `0px`-반경 아티클 카드, 공지 `Marker tone='signal'`, `600` 굵기 제목, `tabular-nums` 날짜·읽기 시간, 풀블리드 하단 태그 스트립.

### ArticleFilter (`@shared/ui/article-filter`, `'use client'`)

- 가로 `VirtualScroll` 카테고리 셀 + 생성형 다중 태그 `Popover` 콤보박스 + `h-8` 높이 일치 검색 `Input`·`Button` 통합 바.
- **접근성 이름**: 태그 필터 트리거는 `role='combobox'`이며 `tagFilterLabel?: string`(기본 `'태그 필터'`)이 트리거의 `aria-label`과 선택 전 표시 문구에 함께 쓰입니다. 태그를 선택해 표시 문구가 `태그 (N)`으로 바뀌어도 접근성 이름은 `tagFilterLabel` 그대로입니다. 직접 `role='combobox'`를 지정하는 트리거에는 보이는 문구가 있어도 `aria-label` 또는 `aria-labelledby`를 함께 줍니다. 검색 입력(`게시글 검색`), 태그 검색(`태그 검색`), 카테고리 `nav`(`카테고리 필터`)도 각각 접근성 이름을 가집니다.

### UserCard (`@shared/ui/user-card`, Server Component)

- `p-0` 아키텍처 프로필 카드 (`Avatar`, `Badge`, `handle`, `bio`, 통계 개수만큼 균등 분할한 한 줄 `tabular-nums` 통계 띠(`grid-flow-col auto-cols-fr`, 셀 사이 `border-s`, 첫 셀 `first:border-s-0`), 하단 풀블리드 `LinkGroup`).
- 이름 줄은 `flex-wrap`이라 폭이 모자라면 `roleLabel` 배지가 다음 줄로 내려가고, 그래도 넘치는 이름만 말줄임됩니다. 링크 바 `LinkGroup`의 접근성 이름은 `<name> 링크`입니다.

### LinkGroup (`@shared/ui/link-group`, Server Component)

- `variant?: 'bordered' | 'flush'`, `showLabels?: boolean`, 아이콘 전용 모드에서 `Tooltip` 자동 연결.
- 나머지 `nav` 속성(`aria-label` 등)은 루트 `nav`로 전달됩니다. 기본 접근성 이름은 `링크 모음`이고, 한 화면에 여러 묶음이 있으면 묶음마다 다른 `aria-label`을 줍니다(`UserCard`는 `<name> 링크`).

### LogInfoList (`@shared/ui/log-info-list`, Server Component)

- 아이콘+라벨+값/링크 헤어라인 목록 (행 `py-2 leading-4` 한 줄 `32px`, `items-center` 아이콘 정렬, `tabular-nums`, `last:border-b-0`). 말줄임(`truncate`) 문구에는 `leading-none`을 주지 않아 `g` · `p` · `y` 하강부가 잘리지 않습니다.

### CommentThread (`@shared/ui/comment-thread`, `'use client'`)

- `IntersectionObserver` 지연 활성화(`isLazy`), 비밀글 마스킹, 인라인 수정, `AlertDialog` 삭제 확인, 다줄 `Textarea` 하단 액션 바 분리.
- 작성자의 `댓글 수정` · `댓글 삭제` `icon-xs` 버튼 묶음은 굵은 포인터에서 `COARSE_POINTER_ICON_XS_ROW_GAP`(`gap-5`, `20px`)으로 벌어져 두 버튼의 `44px` 히트 영역이 맞닿기만 하고 겹치지 않습니다.

### LogFeed (`@shared/ui/log-feed`, `'use client'`)

- 마이크로 로그 작성, 첨부 이미지 썸네일 그리드(`ImageLightbox` 연동), `IntersectionObserver` 무한 스크롤(`onLoadMore` + `Spinner`), `AlertDialog` 삭제 확인.

### ImageLightbox (`@shared/ui/image-lightbox`, `'use client'`)

- **Props**: `images: readonly { id, url, alt?, caption? }[]`, `initialIndex?: number`, `isOpen`, `onOpenChange`, `className?`.
- `Dialog` 기반 풀뷰포트 라이트박스, 좌우 방향키 탐색(이미지 2장 이상일 때, 처음과 끝은 순환), `h-sub-bar` 헤더의 `tabular-nums` 페이지 카운터(`n / total`)와 `bar-icon` 닫기 버튼(`aria-label='라이트박스 닫기'`). 카운터는 `shrink-0 whitespace-nowrap`이라 좁은 폭에서도 한 줄이고, 모자란 폭은 캡션의 말줄임이 흡수합니다. `Trigger` 없이 `isOpen`으로 열지만 닫으면 포커스가 연 요소로 돌아옵니다(`DialogContent`의 `useOpenerFocus`).
- 이전/다음 버튼(`aria-label='이전 이미지'` / `'다음 이미지'`)은 `variant='outline' size='icon'`이며 세로 중앙 정렬을 `absolute inset-y-0 my-auto`로 합니다. `-translate-y-1/2`는 `Button`의 `active:translate-y-px`와 같은 변수를 공유해 누르는 동안 버튼이 튀므로 쓰지 않습니다(`Button`을 절대 위치로 가운데 놓을 때 공통 규칙).
- **이미지 영역의 좌우 여백**: 이전/다음 버튼은 이미지 영역 가장자리에서 `12px` 안쪽(`left-3`, `right-3`)에 뜨므로, 버튼이 있을 때(이미지 2장 이상) 이미지 영역의 좌우 패딩은 `px-14`(`56px` = `12` + 버튼 `32` + 간격 `12`)입니다. 이미지는 어떤 크기여도 버튼에서 `12px` 이상 떨어지고 버튼에 가려지지 않습니다. 이미지가 1장이면 버튼이 없어 `px-4 sm:px-8`을 씁니다. 위아래 패딩은 `py-4 sm:py-8`입니다.
- 본문 이미지는 `MediaImage`를 사용합니다.

### MediaImage (`@shared/ui/media-image`, `'use client'`)

- **Props**: `src`, `alt`, `subSrc?`, `containerClassName?`, `fallbackLabel?`(기본 `'이미지를 불러올 수 없습니다'`), 그 외 `img` 속성.
- 로딩 `Skeleton`, 보조 URL(`subSrc`) 2차 폴백, 최종 오류 시 Sharpning 직각 플레이스홀더(`role='img'`, `data-slot='media-image'`)를 표시하는 이미지 프리미티브입니다. `src`가 바뀌면 로딩 상태로 되돌아갑니다.
- **하이드레이션 전 로드·오류 동기화**: 서버 렌더링된 `img`는 React가 리스너를 붙이기 전에 `load` 또는 `error`가 끝날 수 있어, 마운트와 `activeSrc` 변경 직후 한 번 DOM 상태를 확인합니다.
    - 이미 로드가 끝났으면(`complete`, `naturalWidth > 0`) 스켈레톤만 걷어내며 `onLoad`는 호출하지 않습니다.
    - `complete`인데 `naturalWidth`가 `0`이고 이 주소의 `load`·`error`를 받은 적이 없으면 같은 주소를 `image.src`에 다시 넣어 브라우저가 이벤트를 다시 발생시키게 합니다. 깨진 이미지는 기존 오류 경로(`subSrc` 전환, 실패 표시, `onError`)를 타고, 고유 크기가 없는 정상 이미지(SVG 등)는 `onLoad` 경로를 탑니다. 처리한 주소는 기록해 같은 이벤트를 두 번 처리하지 않으며, 이 경우 하이드레이션 전에 실패한 이미지는 한 번 더 요청됩니다.
