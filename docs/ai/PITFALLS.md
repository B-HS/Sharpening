# 함정 목록 (PITFALLS)

버그 · 피드백 · 결정 · QA 기록(`docs/bug`, `docs/feedback`, `docs/acknowledge`, `docs/quality-assurance`)에서 나온 교훈 가운데 규칙 문서에 아직 없는 것을 모은 문서입니다.

- 규칙 문서(`docs/ai/RULES.md` 등)와 겹치거나 다르면 규칙 문서가 정본입니다.
- 항목 앞의 ID 는 교훈 번호이고, 끝의 경로는 근거 기록입니다. 본문의 "QA 문서"는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`입니다.
- 새 기록에서 다른 화면이나 컴포넌트에도 적용할 교훈이 나오면 여기에 더하고, 규칙 문서로 올린 교훈은 여기서 지웁니다.

## 1. 화면과 컴포넌트를 만들 때

### 레이아웃 · 반응형

- **Y-01** grid · flex 항목 안에 가로 스크롤 컨테이너(`TabsList`, `CodeBlock`, 표)나 긴 내용을 두면 그 항목에 `min-w-0`을 줍니다. 항목의 `min-width: auto`가 콘텐츠 최소 폭을 따라 열 전체를 밀어내 문서가 가로로 넘칩니다. 근거: `docs/bug/2026-12-04-developer-portal-mobile-horizontal-overflow.md`
- **Y-15** 사용처가 넣는 내용에 `sr-only`나 절대 위치 요소가 들어갈 수 있는 `overflow` 래퍼(`Table`은 `table-container` 안 `VirtualScroll`의 뷰포트, `viewportClassName='relative'`)에는 `relative`도 함께 둡니다. 이미 `absolute` · `fixed` · `sticky`인 래퍼에는 더하지 않습니다. 래퍼가 `static`이면 그런 자손이 잘리지 않고 문서 스크롤 영역을 넓힙니다. 근거: `docs/bug/2026-12-04-table-container-sr-only-overflows-page.md`
- **Y-04** 한 줄 높이로 고정되는 컨트롤과 격자 행(`Questionnaire` 선택지, `Trace` 머리 · 스팬 행)의 높이는 패딩 + 상속 줄 높이로 정하지 않습니다. 높이 토큰(`h-7`, `h-8`)이나 `min-h-8` + 정수 px 줄 높이(`leading-4`)로 정수에 맞춥니다. 소수 높이는 행마다 테두리 반올림이 달라집니다. 근거: `docs/bug/2026-12-04-questionnaire-legend-gap-fractional-option-height.md`, `docs/bug/2026-12-04-trace-span-label-clipped-fractional-rows.md`
- **Y-06** 같은 행에 높이가 다른 패널을 나란히 두고 짧은 패널 안에 남는 높이를 채울 영역(편집 영역, 빈 상태 `Empty`)이 있으면, `items-start` 대신 격자 기본값(`items-stretch`)을 쓰고 짧은 패널에 `flex-1`을 줍니다. 내용 높이를 그대로 보여야 하는 항목(`AspectRatio` 비율 상자 등)은 `items-start`를 유지합니다. 격자가 `items-start`이거나 패널 안쪽에 남는 높이를 채울 수단이 없으면 짧은 패널 아래가 빕니다. 근거: `docs/bug/2026-12-04-demo-columns-uneven-height.md`
- **Y-12** 문서 끝 띠 `GoToTopRail`은 `gap-px` 격자 안에 넣지 않고 세로 `flex` 열의 마지막 자식으로 둡니다(위젯 최상위 `flex flex-1 flex-col`, 격자 다음 형제). 격자 항목이 되면 틈 선을 하나 더 얻고 여러 열에서는 한 칸 폭만 차지합니다. 줄 끝 쪽 세로 레일 `scrollbar-toc-rail`은 대상이 아니며 본문 가로 행의 형제 열로 둡니다(`docs/ai/RULES.md` 6절). 근거: `docs/bug/2026-12-05-workspace-settings-go-to-top-rail-in-grid.md`
- **Y-05** `fieldset`을 flex · grid 컨테이너로 쓸 때 첫 `legend`에는 아래 여백을 직접 줍니다(`FieldLegend`의 `mb-3`). `legend`를 안쪽 제목으로 쓰는 합성은 `float-left`를 줘 일반 flex 자식으로 만듭니다(`Questionnaire`). 첫 `legend`는 `fieldset`의 테두리 영역에 놓이는 렌더링된 legend 라 flex 항목이 아니어서 부모 `gap`을 받지 않습니다. 근거: `docs/bug/2026-12-04-field-legend-gap-collapsed.md`, `docs/bug/2026-12-04-questionnaire-legend-gap-fractional-option-height.md`

### 선 · 테두리 · 상태 표현

- **B-07** `gap-px bg-border`로 선을 만드는 격자에 넣는 카드 컴포넌트(`PostCard`)는 상태(공지, 호버)와 관계없이 불투명 배경을 유지합니다. 상태 틴트는 `bg-muted/25` 같은 알파 색 대신 `bg-[color-mix(in_oklab,var(--sp-muted)_25%,var(--sp-card))]`처럼 `card`와 섞은 불투명 색으로 주고, 칸에 알파 배경이 필요하면 틈 대신 칸의 한쪽 보더로 선을 그립니다(`UserCard` 통계 띠). `tailwind-merge`가 `bg-muted/25`를 `bg-card`와 같은 그룹으로 보고 `bg-card`를 지워 틈 색이 비칩니다. 쇼케이스 격자 칸의 `hover:bg-muted/60` · `bg-muted/20`까지 불투명으로 바꿀지는 정해지지 않았습니다. 근거: `docs/bug/2026-12-04-post-card-translucent-background.md`, `docs/bug/2026-12-04-user-card-stats-border-tinted-cells.md`
- **B-08** `gap-px bg-border` 격자에 들어가는 셀의 숨김 흐림은 루트가 아니라 직계 자식에 줍니다(`*:opacity-50`). 포커스 가능한 자식에는 `focus-visible:opacity-100`을 둬 포커스 표시가 흐려지지 않게 합니다. 루트 `opacity`는 셀 배경까지 반투명하게 만들어 틈 색이 비칩니다. 컨트롤의 비활성 표현(`disabled:opacity-40`)은 대상이 아닙니다. 근거: `docs/bug/2026-12-04-post-card-translucent-background.md`
- **B-09** 세로로 쌓이는 영역을 `border-t`로 나누는 래퍼(좁은 폭에서 `flex-col`이 되는 바 포함)에는 `gap`을 두지 않습니다. `border-t`가 앞 영역에 바로 붙어야 하고 간격은 영역 안쪽 패딩으로 줍니다. `gap-2`는 영역 사이에 `8px` 빈 띠를 만들어 세로 구분선이 끊깁니다. 근거: `docs/bug/2026-12-04-article-filter-stacked-gap.md`
- **B-10** 한쪽 테두리를 가진 셀이 줄어드는 스크롤 영역과 이웃하면 넘침 여부(`scrollWidth > clientWidth`)를 상태로 두고 넘칠 때만 한쪽 선을 지웁니다. 이 경계에는 음수 마진으로 선을 겹치지 않습니다. 폭이 소수이면 최대 `scrollLeft`가 정수로 잘려 두 선이 나란히 남습니다. 스크롤과 무관한 정적 이웃의 겹침(`.sp-btn-group`, 아바타 묶음 `-ms-px`)은 대상이 아닙니다. 근거: `docs/bug/2026-12-04-editor-toolbar-double-border.md`
- **B-11** 한 컴포넌트가 같은 자리에서 번갈아 그리는 상태(`MediaImage`의 성공 컨테이너와 실패 플레이스홀더)는 사용처가 준 같은 클래스(`containerClassName`)를 받고, 한 상태에만 기본 `border`를 두지 않습니다. 한 상태만 기본 `border`를 가지면 테두리를 가진 부모 안에서 그 상태에서만 선이 겹칩니다. 근거: `docs/bug/2026-12-04-media-image-failure-placeholder-double-border.md`
- **ST-01** `@sharpening/core` 컨트롤의 비활성 모양은 `opacity-40` 하나로 통일합니다. `disabled`를 받는 요소는 `disabled:opacity-40`(`Button` · `Toggle` · `ToggleGroupItem` · `AccordionTrigger`는 `disabled:pointer-events-none`과 함께), Radix 가 `data-disabled`를 붙이는 항목(메뉴 항목, `SelectItem`, `Slider`)은 `data-[disabled]:opacity-40`, 컨트롤 옆 장식 요소(`Label`, `NativeSelect` 아이콘)는 `peer-disabled:opacity-40`, `disabled`를 가질 수 없는 링크(`Paginator`의 이전 · 다음)는 `aria-disabled`와 `pointer-events-none opacity-40`을 씁니다. 비활성 변형이 빠지면 클릭만 막히고 모양과 호버 배경은 활성과 같습니다. 근거: `docs/bug/2026-12-04-accordion-disabled-trigger-unstyled.md`, `docs/bug/2026-12-04-toggle-group-disabled-no-visual-state.md`, `docs/bug/2026-12-04-native-select-invalid-width-disabled-icon.md`

### 바 · 고정 크롬 · 스크롤

- **S-07** `overflow`가 `visible`이 아닌 고정 높이 영역(데스크톱 분할 워크벤치 외곽) 안의 서브 바에는 `lg:static`을 더합니다(`md:sticky md:top-header md:z-20 lg:static`). 고정 높이 외곽이 sticky 의 스크롤 기준이 되어 이미 헤더 아래인 위치에서 `md:top-header` 오프셋 `44px`가 한 번 더 들어갑니다. 근거: `docs/bug/2026-12-05-media-studio-sub-bar-offset-in-fixed-workbench.md`
- **C-02** 포털 없이 바 아래로 `absolute` 배치되는 드롭다운을 가진 바(`NavigationMenu`의 `NavigationMenuContent`)는 가로 스크롤 래퍼로 감싸지 않고, 좁은 폭에서는 보조 표시를 숨겨 폭을 확보합니다. 드롭다운이 래퍼의 `overflow-y-hidden`에 잘립니다. 포털로 그리는 `DropdownMenu`의 트리거는 가로 스크롤 바 안에 둘 수 있습니다(`ThemeBar`의 `theme-bar-scroll` 안 `SiteNav`). 근거: `docs/bug/2026-12-04-developer-portal-sub-bar-nav-label-wraps-on-mobile.md`
- **C-03** 현재 상태를 나타내는 셀(`Editor`의 보기 전환 `작성` · `분할` · `미리보기`)은 그 상태가 해당 폭에서도 유효하면 숨기지 않습니다. 폭이 모자라면 셀 대신 문구를 숨깁니다(문구를 숨긴 셀의 접근성 이름은 A-04). 셀을 숨기면 그 상태일 때 채워진 셀이 하나도 없어 현재 상태를 알 수 없습니다. 근거: `docs/bug/2026-12-04-editor-view-mode-cells.md`
- **S-08** 바 안에 놓인 헤딩을 `ScrollbarToc` 대상으로 쓸 때는 헤딩 요소가 바 높이를 채우게 합니다(`flex items-center self-stretch`, 글자는 안쪽 `span`). `ScrollbarToc`는 헤딩 요소의 상단을 기준선에 맞추므로, 바 안에서 세로 가운데에 놓인 헤딩은 섹션 상단과 어긋나 `scrollOffset` 보정값이 따로 필요해집니다. 근거: `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`
- **V-05** 사용처가 요소 위치로 직접 `scrollTo`할 때는 목표를 동작 시점에 계산합니다. `offsetTop` 대신 `getBoundingClientRect().top + window.scrollY`를 쓰고, 오프셋은 `html`의 `scroll-padding-top` 계산값으로 두며, `Math.floor(문서 위치 - 오프셋)`를 `0`과 최대 스크롤 사이로 제한합니다. 미리 계산한 좌표는 위쪽 레이아웃이 바뀌면 낡고, 정수로 반올림되는 `offsetTop`은 목표를 고정 헤더 밑으로 밀어 넣습니다. 근거: `docs/bug/2026-12-04-scrollbar-toc-stale-position-after-layout-shift.md`, `docs/bug/2026-12-05-scrollbar-toc-navigation-and-layout.md`, `docs/bug/2026-12-05-scrollbar-toc-heading-under-header-subpixel.md`
- **M-02** JS 로 `scrollTo`에 `behavior: 'smooth'`를 줄 때는 동작 시점마다 `matchMedia('(prefers-reduced-motion: reduce)')`를 판정해 맞으면 `'instant'` 또는 `'auto'`로 바꿉니다(`ScrollbarToc`, `GoToTop`). 명시한 `'smooth'`는 `reset.css`의 `scroll-behavior: auto !important`를 덮습니다(`'auto'`는 CSS 값을 따름). 근거: `docs/bug/2026-12-05-scrollbar-toc-navigation-and-layout.md`
- **E-27** `@sharpening/css/reset`은 `html`과 `body`의 네이티브 스크롤바를 숨깁니다(`scrollbar-width: none`, `::-webkit-scrollbar { display: none }`). 스크롤 위치 표시가 필요하면 앱이 `VirtualScroll mode='window'`를 전역에 둡니다. 이 숨김이 있어 모달이 열려도 문서 스크롤바 폭만큼 화면이 밀리지 않습니다(숨김을 지운 변형에서는 `position: fixed` 요소가 `15px` 이동). 근거: `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 3.4절
- **S-10** 뷰포트에 고정해 스크롤 위치를 나타내는 표시(`ScrollbarToc` 막대, `VirtualScroll mode='window'` 썸)는 스크롤 위치를 좌표로 옮기는 구간(시작, 끝, 여백, 썸 최소 길이)을 한 출처에서 가져옵니다. 화면에서는 `ScrollbarToc`에 `scrollOffset`을 따로 넘기지 않고(넘기면 `html`의 `scroll-padding-top`에서 시작하는 스크롤바 트랙과 어긋남), `ScrollbarToc`를 두는 풀블리드 화면에는 레일 `data-slot='scrollbar-toc-rail'`을 함께 둡니다(레일이 라벨 펼침의 포인터 영역). 근거: `docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`

### 타이포그래피 · 한글 줄바꿈 · 말줄임

- **P-04** 말줄임(`truncate`) 요소의 상자 높이가 줄 상자 하나와 같을 때(`items-center` 행 안의 `span` 등)와 여러 줄이 되는 문구에는 `leading-none`을 주지 않습니다. 줄 높이는 `leading-normal`(또는 `leading-4`)로 두고 수직 중앙은 부모의 `items-center`로 맞춥니다. `truncate`는 세로로도 잘라 `g` · `p` · `y` 하강부가 잘립니다. `items-stretch` 바에서 바 높이만큼 늘어난 말줄임 요소는 상자가 줄 상자보다 커서 잘리지 않습니다. 근거: `docs/bug/2026-12-04-truncate-leading-none-clips-descenders.md`, `docs/bug/2026-12-04-media-image-placeholder-label-wrap.md`
- **P-05** 말줄임(`truncate`)은 flex 컨테이너가 아니라 그 안의 자식 요소에 주고, 그 자식을 감싼 flex 항목에는 `min-w-0`을 둡니다. 플렉스 컨테이너에는 `text-overflow`가 적용되지 않아 말줄임 없이 잘리기만 합니다. 근거: `docs/bug/2026-12-04-trace-span-label-clipped-fractional-rows.md`
- **P-03** `overflow-wrap: anywhere`는 넓은 범위에 주지 않고 필요한 곳에만 `wrap-anywhere`로 지정합니다. 줄바꿈 기회를 최소 내용 폭 계산에 넣어, 내용 폭으로 크기가 정해지는 flex · grid 항목과 표 칸이 한 글자 폭까지 좁아질 수 있습니다. 근거: `docs/bug/2026-12-05-hangul-midword-line-break.md`
- **P-10** `uppercase` 헤더 안의 단위 표기(`ms` 등)에는 `normal-case`를 줍니다. 헤더 전체의 `uppercase`가 단위까지 대문자(`480MS`)로 만듭니다. 근거: `docs/bug/2026-12-04-trace-span-label-clipped-fractional-rows.md`
- **P-08** `<button>` 트리거의 선택 전 문구는 `placeholder:` 변형이 아니라 상태 속성(`data-[placeholder]:text-muted-foreground`)이나 선택 여부로 흐리게 합니다. `<button>`에는 `::placeholder`가 없어 `placeholder:` 변형이 듣지 않습니다. 근거: `docs/bug/2026-12-04-select-placeholder-not-muted.md`, `docs/bug/2026-12-04-date-picker-combobox-trigger-name-disabled.md`

### 접근성 이름 · 역할 · 포커스

- **A-03** `aria-hidden` 요소 안에는 `sr-only` 문구를 두지 않습니다. 읽혀야 하는 표시는 루트에 `aria-hidden` 없이 아이콘만 숨기고(`BreadcrumbEllipsis`), 장식 표시는 `aria-hidden`만 둡니다(`PaginationEllipsis`). `aria-hidden`은 자손 전체를 접근성 트리에서 빼 `sr-only` 문구가 읽히지 않습니다. 근거: `docs/bug/2026-12-04-breadcrumb-ellipsis-dead-sr-only.md`, `docs/bug/2026-12-04-pagination-ellipsis-flush-height-and-dead-sr-only.md`
- **A-04** 반응형으로 문구를 숨겨 아이콘만 남기는 버튼에는 `aria-label`을 항상 둡니다. 현재 상태를 나타내는 토글이면 `aria-pressed`도 줍니다. `display: none` 문구는 접근성 이름에서 빠집니다. 근거: `docs/bug/2026-12-04-editor-view-mode-cells.md`
- **A-05** 상태에 따라 완전히 숨는 인터랙티브 요소(스크롤 전의 `GoToTop`)는 `pointer-events-none`과 함께 `inert`(React 19 불리언 속성) 또는 `tabIndex={-1}` + `aria-hidden`으로 키보드와 보조 기술에서도 숨깁니다. `opacity-0`만으로는 탭 순서와 접근성 트리에 남습니다. 포커스를 받으면 드러나는 컨트롤(`Markdown` 헤딩 섹션 링크의 `focus-visible:opacity-100`)과 접힌 토스트 더미의 뒤쪽 내용(`pointer-events-none`만 둠)은 대상이 아닙니다. 근거: `docs/bug/2026-12-04-go-to-top-hidden-tab-order.md`, `docs/bug/2026-12-04-toast-hidden-close-button-tappable.md`
- **A-06** 루트가 랜드마크(`nav`)인 컴포넌트(`LinkGroup`, `Breadcrumb`, `Pagination`)는 나머지 속성을 루트에 전달해 사용처가 `aria-label`을 바꿀 수 있게 하고, 기본 이름은 내용과 무관한 일반 명사(`링크 모음`)로 둡니다. 한 화면에 같은 컴포넌트가 여러 번 놓이면 묶음마다 다른 `aria-label`을 줍니다(`UserCard`는 `<name> 링크`). 이름을 고정하면 같은 이름의 `navigation` 랜드마크가 여러 개 생깁니다. 근거: `docs/bug/2026-12-04-link-group-fixed-external-aria-label.md`
- **A-12** `Empty`의 `title`은 `<p>`로 그려집니다. 빈 상태 하나가 화면 본문 전체인 페이지(404 등)는 `Empty`를 쓰지 않고 같은 클래스로 조립해 제목을 `<h1>`으로 둡니다. 화면에 제목 요소가 하나도 없으면 스크린리더의 제목 탐색으로 안내에 갈 수 없습니다. 근거: `docs/bug/2026-12-05-not-found-page-missing-heading.md`
- **F-09** 포커스 강조가 배경(`focus:bg-muted`)인 메뉴 · 목록 항목은 선택 · 현재 상태를 같은 배경으로 표시하지 않습니다. 체크 아이콘처럼 포커스와 독립된 모양으로 표시하고, 현재 위치에는 `aria-current`를 남깁니다(선택 상태는 `Combobox` 옵션처럼 `aria-selected`). 배경이 같으면 포커스 전후 모습이 같습니다. 근거: `docs/bug/2026-12-05-site-nav-current-example-hides-focus.md`

### 터치 영역

- **T-04** 터치 영역 확장은 `Button`의 `icon*` 크기에만 들어 있습니다. `sm` 크기인데 좁은 폭에서 라벨이 숨어 아이콘만 남는 버튼(`PaginationPrevious` · `PaginationNext`)처럼 `icon*`가 아닌 크기로 만든 아이콘 버튼에는 `relative`와 `COARSE_POINTER_TOUCH_TARGET`을 직접 줍니다. 확장이 없으면 굵은 포인터에서 히트 영역이 `44px`에 못 미칩니다(수정 전 `32x28`). 근거: `docs/bug/2026-12-05-pagination-touch-targets.md`, `docs/bug/2026-12-04-icon-touch-target-below-44px.md`
- **T-05** 굵은 포인터에서 터치 영역이 버튼 밖으로 나가는 버튼(`28px` 버튼은 양쪽 `8px`, `24px` 버튼은 `10px`)이 가로 스크롤 래퍼의 끝에 닿으면 래퍼에 그만큼 패딩을 둡니다(`Paginator` 데모의 `-m-2`와 `p-2`). 굵은 포인터에서 넓어진 간격이 `380px`에 들어가는지도 확인합니다. `::after` 터치 영역은 스크롤 영역 끝에서 잘립니다(수정 전 `36x44`). 근거: `docs/bug/2026-12-05-pagination-touch-targets.md`, `docs/bug/2026-12-04-icon-touch-target-below-44px.md`

### 쓰기 방향

- **R-05** 컴포넌트 기본 클래스를 사용처에서 덮어쓸 때는 기본값과 같은 방향 계열(물리 또는 논리)로 씁니다(`GoToTop` 기본 `right-4`는 `right-auto left-4`로 덮음). `tailwind-merge`는 한쪽 물리 방향 클래스와 한쪽 논리 방향 클래스를 같은 충돌 그룹으로 보지 않아, 다른 계열로 덮으면 기본 클래스가 남습니다. 근거: `docs/bug/2026-12-05-showcase-rtl-physical-direction.md`
- **R-03** 코드 블록 본문과 그 줄 번호처럼 방향이 고정된 내용에는 `dir='ltr'`을 줍니다(`CodeBlock`은 `VirtualScroll`을 감싼 요소. 스크롤 영역 안쪽에만 주면 RTL 문서에서 스크롤 시작점이 오른쪽이 됩니다). 헤더(언어, 파일 이름, 복사 버튼)는 주변 방향을 따르고, 문단 안 인라인 코드(`Markdown`의 `code`)는 대상이 아닙니다. 코드는 문서 방향과 상관없이 왼쪽에서 오른쪽으로 읽습니다. 근거: `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`

### 오버레이 · 하이드레이션

- **O-09** 구분선이 든 자유 내용을 담는 표면(`PopoverContent`, `HoverCardContent`)은 기본 바깥 패딩이 없습니다(`p-0`). 영역이 나뉘지 않는 짧은 내용은 사용처가 `p-3`을 줍니다. 표면에 기본 패딩이 있으면 구분선이 좌우 끝에서 `12px`씩 떨어집니다. 메뉴 표면(`DropdownMenuContent` · `ContextMenuContent` · `MenubarContent`의 `p-1`)과 `TooltipContent`는 대상이 아닙니다. 근거: `docs/bug/2026-12-04-popover-content-default-padding.md`, `docs/bug/2026-12-05-hover-card-content-default-padding.md`
- **H-06** 렌더 결과가 현재 시각에 따라 달라지는 클라이언트 컴포넌트는 렌더 중에 `new Date()`를 직접 쓰지 않고 서버 스냅샷을 고정한 `useSyncExternalStore`로 읽습니다(`Calendar`의 `readCurrentMonthKey` · `readServerMonthKey`). 서버 렌더링 결과와 첫 화면을 같게 해야 하면 사용처가 값을 prop 으로 넘깁니다(`Calendar`의 `defaultMonth`). 하이드레이션 일치를 위해 값을 상수로만 두면 클라이언트에서 현재 값으로 바뀌지 않습니다. 근거: `docs/bug/2026-12-04-calendar-fixed-default-month.md`

## 2. 패키지 컴포넌트를 더하거나 고칠 때

### Radix 상태 · 접근성 패턴 · `asChild`

- **ST-02** Radix 프리미티브가 붙이는 `data-state` 값을 모두 열거해 값마다 스타일이 있는지 확인합니다(`Checkbox`는 `checked` · `unchecked` · `indeterminate`). 채움 스타일이 `data-[state=checked]`에만 있으면 `indeterminate`가 스타일 없이 그려집니다. 근거: `docs/bug/2026-12-04-checkbox-indeterminate-unstyled.md`
- **F-08** 포커스를 입력에 둔 채 목록 강조를 옮기는 위젯은 입력에 `role='combobox'`, `aria-expanded`, `aria-controls`, `aria-activedescendant`를 주고 옵션에 `id`와 `tabIndex={-1}`을 줍니다. 화살표로 옮긴 옵션은 `scrollIntoView({ block: 'nearest' })`로 보이게 합니다. `aria-activedescendant`가 없으면 스크린리더가 강조 이동을 알 수 없습니다. 근거: `docs/bug/2026-12-04-combobox-active-option-not-announced.md`
- **A-08** `role='grid'`를 쓰면 줄마다 `role='row'`를 두고 로빙 `tabIndex`와 화살표 키 탐색을 함께 구현합니다. 화살표 탐색을 두지 않을 거라면 `grid` 역할을 쓰지 않습니다. `row` 없는 `grid`는 axe `aria-required-children` 위반이고, 로빙 `tabIndex`가 없으면 칸마다 `Tab` 정지가 생깁니다. 근거: `docs/bug/2026-12-04-calendar-grid-without-rows.md`
- **A-10** 고정 자식(아이콘, 라벨)을 함께 그리는 컴포넌트의 `asChild`는 소비자 요소를 복제해 고정 자식을 그 안에 넣고 요소 하나만 `Slot.Root`에 넘깁니다. `asChild`를 선언하면 실제로 `asChild`로 렌더링하는 사용처나 테스트를 하나 이상 둡니다. `Slot.Root`에 여러 자식을 넘기면 예외가 나는데, 사용처가 없으면 드러나지 않습니다. 근거: `docs/bug/2026-12-04-sidebar-nav-item-as-child-throws.md`

### 래퍼가 props · 상태 · 높이를 이어받는 방식

- **A-02 · A-09 · A-11** 래퍼가 props 를 가로챌 때는 접근성 경로를 끊지 않습니다. 사용처의 `aria-label` · `aria-labelledby`는 역할을 가진 요소에 닿게 하고(`Slider`: 썸이 하나면 썸으로 옮기고, 둘 이상이면 루트에 `role='group'`과 함께 두고 `thumbLabels`로 썸 이름을 줌), 값 범위 prop(`max`)은 시각 계산과 Radix 에 같은 값으로 넘기며(`Progress`), 보이는 문구가 값뿐인 트리거 컴포넌트는 필드 이름과 비활성을 트리거에 넘길 수 있게 엽니다(`DatePicker`의 `id` · `ariaLabel` · `disabled`, `Combobox`의 `ariaLabel` · `disabled`). 다시 잇지 않으면 사용처의 `aria-label`이 역할 없는 루트에 남아 썸의 이름이 되지 않고, `max`가 `aria-valuemax`만 바꿔 막대 비율과 어긋나며, 값만 보이는 트리거는 어떤 필드인지 전달되지 않습니다. 근거: `docs/bug/2026-12-04-slider-thumb-missing-accessible-name.md`, `docs/bug/2026-12-04-progress-max-ignored-in-indicator.md`, `docs/bug/2026-12-04-date-picker-combobox-trigger-name-disabled.md`
- **FV-02** 자식 입력의 테두리를 지우고 래퍼가 네 변 테두리를 소유하는 묶음(`InputGroup`)은 자식이 테두리 색으로 보이던 오류 상태를 래퍼가 `has-[...]`로 이어받습니다(`has-[[aria-invalid=true]]:border-destructive`, 포커스 동안 `has-[[aria-invalid=true]]:focus-within:border-ring`). 자식 테두리를 지우면 자식이 가지던 오류 표시도 함께 사라집니다. 이웃과 테두리를 나누는 셀 묶음(`ButtonGroup`)의 포커스 표시는 자식의 안쪽 `ring-1`로 둡니다(`docs/ai/RULES.md` 4절). 근거: `docs/bug/2026-12-04-input-group-invalid-border-hidden.md`
- **Y-02** 위아래 테두리를 가진 가로 묶음(`ButtonGroup` 가로 `default`, `ToggleGroup` `default`, `InputGroup`)에 컨트롤을 넣을 때는 묶음이 높이를 소유하고 자식이 `h-full`로 채웁니다. 자식 높이를 그대로 두면 묶음이 위아래 테두리 `2px`만큼 커집니다. 세로 묶음과 `flush` 변형은 대상이 아닙니다. 근거: `docs/bug/2026-12-04-button-group-default-height-exceeds-button.md`

### 서드파티 라이브러리 · 외부 코드 · peer 하한

- **V-04** 서드파티 라이브러리를 감쌀 때는 라이브러리가 실제로 어느 요소에 속성을 붙이는지 렌더링 결과로 확인하고, 옵션의 부호와 단위는 README 예시와 원본 사용처로 확인합니다. `scrollbar-toc@1.0.3`은 `data-bscroll-toc`를 버튼이 아니라 묶음 `div`에 붙였고 `scrollOffset`은 음수를 넘겨야 헤더 아래로 띄웠습니다(지금은 `packages/scrollbar-toc`로 옮겨 양수 관례를 씀). 근거: `docs/bug/2026-12-04-scrollbar-toc-offset-and-indicator-target.md`
- **O-10** 서드파티 컴포넌트를 `unstyled`로 쓸 때는 라이브러리 CSS 에서 `data-styled` 같은 조건 아래에만 있는 규칙(숨김, 포인터 차단, 기준 `relative`)을 클래스로 직접 옮깁니다. sonner 는 뒤쪽 토스트 내용 숨김과 아이콘 칸의 `position: relative`를 `data-styled='true'` 규칙에만 걸어 `unstyled`에서는 빠집니다. 근거: `docs/bug/2026-12-04-toast-stack-behind-content-visible.md`, `docs/bug/2026-12-04-toast-loading-spinner-detached-from-icon-slot.md`
- **O-12** 층(`@layer`) 없이 들어오는 서드파티 CSS 규칙을 덮어야 할 때는 그 규칙과 같은 미디어 조건 · 방향 변형으로 범위를 좁힌 뒤 `!`로 덮고 값은 라이브러리 변수를 씁니다. 층 밖 규칙은 명시도와 관계없이 층 안의 유틸리티를 이깁니다. 근거: `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`
- **K-07** 외부 코드를 저장소 패키지로 옮기면 저장소 컨벤션(arrow 함수, `any` · 검증용 `as` 제거, `??` 기본값, 한국어 테스트 설명)으로 다시 쓰고, 새 패키지의 소스 · 테스트 · 스크립트 디렉터리를 `scripts/verify-system.ts` 검사 대상과 루트 `typecheck`에 넣습니다. 검사 대상에 들어 있지 않은 소스는 규칙과 달라도 걸리지 않습니다. 근거: `docs/bug/2026-12-05-scrollbar-toc-library-lifecycle-and-globals.md`
- **V-10** 래퍼의 동작을 라이브러리로 옮길 때는 래퍼가 언제 무엇을 다시 읽었는지(재계산마다 다시 찾던 값)를 목록으로 만들어 옮깁니다. 다시 그릴 때마다 찾던 컨테이너를 한 번만 찾게 되면 본문 요소가 교체될 때 인디케이터가 사라집니다. 근거: `docs/bug/2026-12-05-scrollbar-toc-migration-review-regressions.md`
- **V-11** 접힌 모양과 펼친 모양이 다른 표시(막대와 라벨)는 두 모양의 자리를 따로 계산합니다. 펼친 모양이 겹치지 않게 잡은 자리에 접힌 모양을 그리면 접힌 모양이 나타내야 할 위치에서 벗어납니다. 같은 값을 나타내는 다른 표시가 있으면 두 표시의 좌표가 같은지 E2E 로 잽니다. 근거: `docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`
- **K-06** 의존 라이브러리의 새 API 를 쓰기 전에 그 API 가 `peerDependencies` 하한 버전에도 있는지 확인합니다. 없으면 하한을 올리고 `CHANGELOG.md`에 적거나 하한에도 있는 API 로 구현합니다. `Slot.Slottable`의 렌더 함수 형태는 `radix-ui` `1.5.0`부터 있는데 `@sharpening/core`의 peer 범위는 `^1.0.0`입니다. 근거: `docs/bug/2026-12-04-sidebar-nav-item-as-child-throws.md`

### 유틸리티 출력 순서 · 토큰 · 순수 CSS · 네이티브 · 기본값

- **O-11** 변형이 같은(또는 없는) 같은 속성의 유틸리티 두 개가 `cn()`을 거치지 않고 한 요소에 함께 붙는 구조(sonner `classNames`의 공통 키 + 종류 키, 템플릿 리터럴)에서는 출력 순서에 기대지 않습니다. 공통 값과 종류별 값이 겹치지 않게 나누거나 변형(`data-[type=error]:` 등)으로 명시도를 올립니다. Tailwind 는 같은 속성의 유틸리티를 이름순으로 출력해 `border-s-primary`가 `border-s-destructive`를 이겼습니다. `hover:`와 `data-[state=on]:`처럼 변형이 다른 조합(`Toggle`)은 대상이 아닙니다. 근거: `docs/bug/2026-12-05-toast-error-accent-uses-primary.md`
- **Q-03** 팔레트 · 테마와 무관한 정적 토큰 변수(반경, 간격, 타이포)는 색 규칙과 분리한 `:root` 규칙으로 색 규칙 앞에 출력합니다(`scripts/build-tokens.ts`). 색 규칙 선택자에 함께 두면 명시도 `(0,2,0)`이 `[data-radius='sharp']`(`(0,1,0)`)를 순서와 무관하게 이깁니다. 근거: `docs/bug/2026-12-04-sharp-radius-ignored-in-neutral-dark.md`
- **P-02** 언어마다 관례가 다른 속성(`word-break`, `line-break`, `hyphens`)을 전역에 줄 때는 `:lang()`으로 대상 언어에만 걸고(현행 `:where([lang]:lang(ko))`), `lang`이 다른 하위 요소를 기본값으로 되돌리는 규칙(`:where([lang]:not(:lang(ko)))`)을 함께 둡니다. `:lang(ko)`만 쓰면 `lang='ja'` 자식이 부모 계산값을 상속합니다. 근거: `docs/bug/2026-12-05-hangul-midword-line-break.md`
- **F-04** 순수 CSS(`packages/css/components.css`)의 `.sp-*` 컨트롤도 포커스 표시 한 줄 원칙(`docs/ai/RULES.md` 4절)을 따릅니다. 변형이 있는 `.sp-btn`은 `.sp-btn[data-variant]:focus-visible`로 변형 테두리 색을 이깁니다. 이 범위는 E2E 가 덮지 않으므로 수정하면 직접 확인합니다. 근거: `docs/bug/2026-12-04-focus-indicator-double-line.md`, `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`
- **R-06** `packages/native` 스타일에는 `border(Left|Right)*` · `margin(Left|Right)` · `padding(Left|Right)` 키를 쓰지 않고 논리 키(`borderEndWidth` 등)를 씁니다. 물리 키는 RTL 화면에서도 같은 쪽에 그려져 웹과 어긋나고, `sp-source-invariants.test.ts`가 이 키를 금지합니다. 근거: `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`
- **R-07** 물리 → 논리 변환은 LTR 계산값을 바꾸지 않아야 합니다(LTR 기준 이미지 변경 없음). 기준 이미지가 덮지 않는 화면의 클래스를 일괄 변환할 때는 바뀐 줄의 수정 전 · 후 클래스를 컴파일해 LTR 물리 속성이 같은지 비교합니다. 비교 하니스는 저장소에 없어 그런 화면은 자동으로 확인되지 않습니다. 근거: `docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md`, `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`, `docs/quality-assurance/2026-12-05-rtl-logical-direction-test-debt.md`
- **N-01** 생략할 수 있는 옵션 · prop 의 기본값은 `||` 대신 `??`로 처리합니다. `||`는 `0` 같은 유효한 값을 기본값으로 덮습니다(`buttonHeight: 0`이 `16`으로 바뀜). 빈 문자열을 대체 문구로 바꾸는 것처럼 falsy 값 자체를 대체하는 것이 의도일 때만 `||`를 씁니다(`MediaImage` 실패 상자의 `failureMessage || alt || fallbackLabel`). 근거: `docs/bug/2026-12-05-scrollbar-toc-navigation-and-layout.md`

## 3. 테스트와 검증

### 단언 작성

- **E-03** 계산 스타일이나 크기를 읽을 대상은 먼저 개수를 단언하고, 못 찾았을 때 다른 요소로 대신 읽는 대체값(`?? element`)을 두지 않습니다. 대체값이 있으면 있어야 할 요소가 없어도 다른 요소를 대신 읽어 단언이 통과합니다. 화면 끝 여백처럼 특정 배치에서만 드러나는 결함은 그 배치가 성립함을 먼저 단언합니다. 결함 회귀 단언은 수정 전 빌드에서, 그 밖의 새 단언은 결함을 넣은 변형(음성 대조)에서 실패하는지 확인하고, 확인하지 못했으면 기록에 남깁니다. 근거: `docs/bug/2026-12-05-e2e-checkbox-minus-assertion-vacuous.md`, `docs/bug/2026-12-05-floating-surface-viewport-edge-margin.md`, `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`
- **E-05 · E-11** 스펙을 쓸 때는 QA 문서 1절의 스펙 작성 규칙(뷰포트는 `applyViewport`와 `VIEWPORT` 키, 반복 단언 앞 개수 하한, 항상 참인 단언 금지, 닫히지 않음 단언에 `data-state='open'` 병기)을 따릅니다. 이 규칙은 QA 문서에만 있습니다. 근거: `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 1절
- **E-01** 문서 가로 오버플로 단언은 `overflow-hidden` 컨테이너 안의 잘림과 넘침 없는 줄바꿈을 잡지 못하므로 다른 단언을 함께 둡니다. 고정 높이 바(`h-9`, `h-sub-bar`)는 줄 수(`readTextLineCount`)와 요소별 `scrollWidth - clientWidth`를 `bar-label-line.e2e.ts`에서, 열린 표면과 접힌 `Sidebar`는 자손별 넘침(`readOverflowingDescendants`)을 단언합니다. 근거: `docs/bug/2026-12-04-ai-workbench-sub-bar-wraps-on-mobile.md`, `docs/bug/2026-12-04-developer-portal-sub-bar-nav-label-wraps-on-mobile.md`
- **E-02** 시각 스냅샷은 결함 상태도 기준 이미지로 굳히므로 스냅샷 통과만으로 결함이 없다고 보지 않습니다. 기준 이미지를 새로 만들거나 갱신할 때는 QA 문서 5절 갱신 절차대로 바뀐 PNG 를 직접 열어 확인합니다. 접힌 라벨이 `380` 기준 이미지 4개에 그대로 들어가 통과했습니다. 근거: `docs/bug/2026-12-04-developer-portal-sub-bar-nav-label-wraps-on-mobile.md`, `docs/bug/2026-12-04-focus-indicator-double-line.md`
- **E-19** 모드 토큰은 속성(`data-radius`)이 아니라 `html`의 계산된 CSS 변수(`--sp-radius-*`)로 단언합니다(`expectRadiusTokensResolved`). 속성이 붙어도 선택자 명시도 때문에 토큰 값이 바뀌지 않을 수 있습니다. 근거: `docs/bug/2026-12-04-sharp-radius-ignored-in-neutral-dark.md`

### 등록 목록 · 오버레이 스펙

- **E-06** 화면 · 표면 · 컨트롤을 추가하면 E2E 등록 목록에 넣습니다(체크리스트는 QA 문서 3.5절). `28px` 이하 아이콘 버튼(`Checkbox` · `RadioGroupItem` · `Switch` 제외)을 예시 라우트에 새로 두면 `touch-viewport.e2e.ts`의 `SMALL_ICON_BUTTON_ROUTE_PATHS`에 그 라우트가 들어 있는지 확인합니다. 스펙은 등록 목록을 돌며 단언하므로 목록에 없는 대상은 검증되지 않습니다. 근거: `docs/bug/2026-12-04-overlay-close-button-misplaced.md`, `docs/bug/2026-12-04-icon-touch-target-below-44px.md`, `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 3.5절
- **E-07 · E-08 · E-09** 오버레이 스펙의 열기 · 닫기 · 캡처 방식(호버로도 열리는 표면, 고정 탐침, 영역 캡처)은 QA 문서 3.2절 · 3.4절 · 3.6절 · 4절을 따릅니다. 트리거 호버로도 열리는 표면(`NavigationMenu` 드롭다운)은 호버로 열린 상태를 정리하지 않고 `Enter`로 열면 열림이 뒤집혀 닫힙니다. 근거: `docs/bug/2026-12-05-e2e-navigation-menu-hover-then-enter-closes.md`, `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`

### 플랫폼 전제 · 검증 범위

- **E-12** Linux CI 의 e2e 잡은 한글을 `Noto Sans CJK KR`로 그립니다(`fonts-noto-cjk` 설치, `fonts-wqy-zenhei` 제거). 글자 폭에 기대는 기하 단언을 더하거나 헤더 문구 · 셀 폭을 바꾸면 그 폭으로도 들어가는지 확인하고(`380` 헤더 여유 약 `3px`), 글꼴 차이로 실패해도 단언을 바꾸지 않습니다. 플랫폼 전제와 재현 방법은 QA 문서 7절입니다. 근거: `docs/bug/2026-12-05-ci-linux-korean-fallback-font-theme-bar-overflow.md`, `docs/acknowledge/2026-12-05-linux-ci-korean-font.md`
- **E-14** 검증하지 않은 브라우저 엔진, 패키지 매니저, 분기는 지원하거나 동작한다고 쓰지 않습니다. 실행하지 못한 검사는 제약과 남은 위험으로 보고합니다. E2E 는 Chromium 하나만 실행하고 소비자 하니스는 bun 전용입니다. 근거: `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`, `docs/bug/2026-12-04-media-image-skeleton-stuck-after-hydration.md`

### 측정 방법

- **E-17** 포커스 복귀를 검증할 때는 문서를 내린 상태(`scrollY > 0`)에서 `window.scrollY`가 그대로인지도 함께 봅니다. 포인터로 여는 경로를 재현할 때는 좌표 클릭 `page.mouse.click(x, y)`를 씁니다. `locator.click()`은 클릭 전에 스스로 스크롤해 증상을 가립니다. 근거: `docs/bug/2026-12-05-focus-in-sticky-chrome-scrolls-page.md`
- **E-21** 글자 잘림을 전수 확인할 때는 처음 화면만 재지 않고 닫혀 있던 표면을 연 상태로도 잽니다. 포털로 그리는 `Sheet` · `HoverCard`의 내용은 열기 전 화면에 없어 스캔에 잡히지 않습니다. 모든 열린 표면을 순회하는 스캔은 없습니다(QA 문서 8절). 근거: `docs/bug/2026-12-04-truncate-leading-none-clips-descenders.md`
- **E-25** DOM 전역이 필요한 단위 테스트는 `bunfig` preload 대신 파일마다 `@happy-dom/global-registrator`를 `beforeAll`에서 등록하고 `afterAll`에서 해제합니다. happy-dom 은 `fetch` · `URL` · `setTimeout`까지 바꾸고 `bun test`는 파일 사이에 전역이 남습니다. 근거: `docs/bug/2026-12-05-scrollbar-toc-library-lifecycle-and-globals.md`
- **E-28** `bun test`의 `expect`에는 happy-dom 요소를 그대로 넣지 않고 원시 값(좌표, 속성, 텍스트)으로 바꿔 비교합니다. 요소 배열을 `toEqual([])`로 단언했다가 실패하면 차이 출력이 노드 그래프를 따라가 테스트 프로세스가 끝나지 않고 메모리를 수십 GB 씁니다. 테스트가 멈추면 `describe` 단위(`-t`)로 나눠 시간 제한을 두고 돌려 실패한 단언을 찾습니다. 근거: `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md` 0-1절

## 4. 작업 절차

- **D-07** 한 컴포넌트에서 결함을 고치면 같은 결함을 만드는 클래스 조합을 `packages` 전체(순수 CSS 포함)에서 검색해 함께 고치고, 같은 불변식을 가진 형제 컴포넌트(`PopoverContent`와 `HoverCardContent` 등)는 같은 변경에서 맞춥니다. 검색에 걸려도 `docs/ai/RULES.md` 4절 · 5절이 남겨 둔 곳(사용처가 쪽을 고르는 API, 뷰포트 고정 배치, 결정 대기 영역, `TabsTrigger`의 `border-r`)은 바꾸지 않고, 고치지 않은 곳과 이유를 `docs/bug` 기록에 적습니다. 불변식이 이름으로 든 컴포넌트만 고치면 같은 종류의 다른 컴포넌트에 결함이 남습니다. 근거: `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`, `docs/bug/2026-12-05-hover-card-content-default-padding.md`
- **D-06** 클래스를 안내하는 문구를 바꾸면 같은 페이지의 데모 조립 코드도 같은 클래스로 맞춥니다. 반대 방향도 같습니다. 안내 문구는 `border-s`를 권하는데 코드 탭의 데모 소스가 `border-l`을 보여 주면 서로 어긋납니다. 근거: `docs/bug/2026-12-05-showcase-rtl-physical-direction.md`, `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`
- **D-12** 유틸리티를 지우거나 바꾼 뒤에는 재빌드한 화면에서 그 속성의 계산 스타일을 확인합니다. 같은 요소에 걸린 `@sharpening/css` 규칙(`reset.css`의 전역 값, `.sp-prose` 같은 컴포넌트 클래스)이 지운 유틸리티에 가려져 있다가 드러날 수 있습니다(`scroll-mt-20`을 지우자 `.sp-prose`의 `scroll-margin-top: 5.5rem`이 드러남). 근거: `docs/bug/2026-12-04-markdown-anchor-double-offset.md`
- **D-11** 병렬 작업은 파일 소유권을 나눕니다. 루트 설정(`package.json`, `tsconfig.json`, `bun.lock`, `.gitignore`, `.prettierignore`), `scripts/verify-system.ts`, `scripts/build-tokens.ts`, `docs/PROCESS.md`는 메인 세션만 고치고, 토큰 생성 파일 4개도 메인 세션만 `bun run tokens:build`로 다시 생성합니다. 같은 작업 트리에서 쇼케이스 빌드와 Playwright 는 한 번에 한 에이전트만 실행하고(포트 `3288` 서버를 함께 씀), 따로 돌려야 하면 격리 복사본에서 실행합니다. 근거: `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`
- **D-10** 워크플로나 서브에이전트로 나눠 진행할 때는 띄우기 전과 끝난 직후에 검증된 변경을 논리 단위별로 커밋합니다. 서로 맞물린 파일(생성 산출물과 그 입력, 기준 이미지와 그것을 만든 빌드 설정)은 같은 커밋에 둡니다. 커밋을 끝으로 미루면 서로 다른 논리 단위의 변경이 같은 파일 안에 섞여 나누기 어려워집니다. 근거: `docs/feedback/2026-12-05-commit-at-each-verified-stage.md`
- **D-08** `docs/acknowledge`, `docs/PROCESS.md`에는 확정된 지시와 결정, 그 근거가 되는 사실만 적습니다. 사용자의 문장을 옮겨 표현을 평가하거나 해석 과정을 서술하지 않습니다. 지시가 모호하면 응답에서 묻고 확인된 결과만 남깁니다. 결정 문서는 무엇을 왜 정했는지를 남기는 곳입니다. 근거: `docs/feedback/2026-12-04-decision-docs-record-instruction-not-wording.md`
- **D-01** 새 전역 배치 위치를 더할 때는 카탈로그 표시, `ComponentDocGlobalPlacement` 타입, `GLOBAL_PLACEMENT_BY_CATALOG_MARKER`, `GLOBAL_PLACEMENT_NOTE`, 단위 테스트의 `GLOBAL_PLACEMENT_ENTRY_FILES`와 기대 집합, `docs/ai/EXTENDING-SHADCN.md` 10단계와 `docs/components/CATALOG.md` 머리말의 허용 표시 목록을 함께 고칩니다. 생성기는 허용 목록에 없는 표시가 있으면 생성을 멈추고, 단위 테스트는 표시를 실제 쇼케이스 import 와 대조합니다. 근거: `docs/bug/2026-12-05-component-doc-global-usage-note-placement.md`, `docs/bug/2026-12-05-component-doc-legacy-example-routes.md`
- **K-16** TypeScript 는 `5.9`를 유지합니다(`7.0`은 패키지 빌드 · 컴포넌트 문서 생성기가 쓰는 컴파일러 API 를 싣지 않음, `7.1` 안정판과 `typescript-eslint` 지원이 나오면 다시 검토). 쇼케이스 빌드는 Turbopack(`next build`)이고 Turbopack 이 실행되지 않는 환경용으로 `build:webpack`을 남기며, E2E 러너는 순정 Playwright 를 유지합니다. 근거: `docs/acknowledge/2026-12-04-toolchain-evaluation-vite-ts7-flashwright.md`

## 5. 결정 대기 · 알려진 한계

- **F-07** 모달 포커스 복귀는 연 요소가 문서에 남아 있을 때만 동작합니다(사라졌으면 Radix 기본 동작을 따름). 삭제 확정처럼 연 요소가 사라지는 경우 포커스를 어디에 둘지는 사용자 결정 대기입니다(`docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절 4번). 사용처가 `onCloseAutoFocus`에서 `preventDefault`하면 `useOpenerFocus`는 포커스를 옮기지 않습니다. Safari 는 마우스 클릭으로 버튼에 포커스를 주지 않아 연 요소를 알 수 없으므로, `Trigger` 없는 모달은 포커스 복귀가 안 될 수 있습니다(Chromium 에서만 검증). 근거: `docs/bug/2026-12-04-controlled-overlay-focus-not-restored.md`, `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`
- **A-13** `Tooltip` · `HoverCard`는 터치에서 열리지 않습니다(Radix 동작). 터치에서 그 정보에 접근하는 대체 경로와 지원 범위는 결정 대기입니다(`docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절 5번). 근거: `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`
- **K-17** 쇼케이스(`apps/showcase/package.json`)는 `browserslist`를 `chrome 111`, `edge 111`, `firefox 113`, `safari 16.4`로 명시합니다. Next.js 기본 대상(`firefox 111`)에서는 Turbopack 이 토큰의 `oklch()`를 16진 대체값과 `lab()`으로 낮춥니다. 빌드 도구나 대상 브라우저를 바꿀 때는 CSS 출력의 `oklch(` · `lab(` 개수를 비교하고 전체 페이지 스냅샷을 다시 확인합니다. 소비 앱에서 같은 변환이 일어나는지는 확인하지 않았습니다(소비자 검증 템플릿 `fixtures/consumer-next`는 `browserslist` 없이 `next build --webpack`으로 빌드하고, webpack 경로는 `oklch()`를 그대로 내보냄). 브라우저 지원 범위는 사용자 결정 대기입니다(`docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md` 6절 8번). 근거: `docs/bug/2026-12-05-turbopack-oklch-lowered-to-lab.md`, `docs/acknowledge/2026-12-04-toolchain-evaluation-vite-ts7-flashwright.md`
- **S-09** `GoToTopRail`은 하이드레이션 뒤 효과에서 예약 여부를 판정해 렌더링하므로, 레일이 생기는 화면에서는 문서 높이가 `60px` 늘어납니다. 해시 주소로 처음 열 때 문서 끝에 막히는 대상은 레일이 생기기 전의 최대 스크롤 위치에 멈춰 덜 올라간 곳에 놓일 수 있습니다. 레일을 서버 렌더링 높이에 포함할지는 정해지지 않았고, 해시 도착 단언은 닿을 수 있는 섹션으로 둡니다. 근거: `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`, `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절
