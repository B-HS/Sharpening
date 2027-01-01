# 컴포넌트 명세 — 레이아웃 · 내비게이션 (12종)

대상: `sidebar`, `breadcrumb`, `tabs`, `accordion`, `collapsible`, `menubar`, `navigation-menu`, `resizable`, `scroll-area`, `separator`, `aspect-ratio`, `direction`.

## 공통 불변식

- 구조 컨테이너 반경은 전부 `0px`(`rounded-none`).
- 치수: 사이드바 펼침 `256px`(`w-64`), 접힘 `48px`(`w-12`), 모바일 시트 `288px`(`w-72`), 주 헤더 `44px`(모바일 `40px`), 보조 바·사이드바 헤더 `40px`(`h-sub-bar`), 메뉴 항목·탭·메뉴바 `36px`(`h-9`).
- 모든 Radix 기반 컴포넌트는 원시 점 표기 재export 없이 명시적 `FC` + `data-slot`으로 래핑되어 있습니다.
- **문구**: 컴포넌트가 스스로 그리는 글자와 접근성 이름은 `labels`(`SharpeningLabels`의 묶음)와 `LocaleProvider`로 바꿉니다. 넘기지 않으면 기본 문구가 나옵니다. 우선순위와 예는 `docs/adapters/nextjs-shadcn.md` 5절입니다.

## 1. Sidebar (`sidebar`)

- 데스크톱(`md:flex`) 접이식 레일(`isCollapsed` + `hasKeyboardShortcut`으로 `Ctrl/Cmd+B` 토글)과 모바일(`md:hidden`) 좌측 `Sheet` 드로어(`isMobileOpen` / `onMobileOpenChange`)를 동시에 지원합니다.
- `SidebarNavItem`은 `asChild`를 지원합니다. `asChild`이면 넘긴 요소 하나(`<Link>` 등)가 루트가 되고, 아이콘 `span`과 라벨 `span`(원래 요소의 자식)이 그 안에 들어갑니다. `Slot`의 단일 자식 계약만 써서 `radix-ui` `^1.0.0` 전체에서 같은 마크업입니다(`docs/bug/2026-12-04-sidebar-nav-item-as-child-throws.md`). 접힘 상태에서도 문자열 라벨(`asChild`이면 넘긴 요소의 문자열 자식)을 `aria-label`과 `title`로 자동 보존합니다.
- `SidebarNavItem`의 포커스는 전역 아웃라인을 `focus-visible:-outline-offset-1`로 항목 안쪽에 그립니다. 목록(`nav`)이 `overflow-y-auto`라 바깥 아웃라인은 좌우가 잘립니다(`docs/bug/2026-12-04-sidebar-nav-item-focus-outline-clipped.md`). 라벨은 `truncate leading-normal`입니다(`docs/bug/2026-12-04-truncate-leading-none-clips-descenders.md`).
- `SidebarNavItem`의 `trailing?: ReactNode`는 라벨 뒤 줄 끝(`ms-auto shrink-0`)에 놓이는 값 자리입니다. 숫자와 문자열은 `font-mono text-2xs tabular-nums`, 숫자 `0`은 `text-muted-foreground`이고, 한글이 섞인 값이나 `Badge`는 요소로 넘겨 글꼴을 더하지 않습니다. 폭이 모자라면 라벨이 먼저 말줄임됩니다. 접으면 감추고(`invisible`), 숫자나 문자열이면 접힌 항목의 `aria-label`과 `title`이 `<라벨>, <값>`이 됩니다. 링크 안이라 버튼을 넣지 않습니다.
- **`data-slot`**: 데스크톱 `aside`는 `data-slot='sidebar'`(접힘 상태는 `data-collapsed`), 상단 헤더는 `data-slot='sidebar-header'`(`h-sub-bar` `40px` + `border-b`), 항목은 `data-slot='sidebar-nav-item'`(활성 `data-active`)입니다. `sidebar-header`는 우측 페이지 2단 헤더(`h-sub-bar`)와 하단 경계 좌표 일치를 E2E가 검증하는 앵커이므로 지우거나 높이 토큰을 바꾸지 않습니다.
- 헤더의 접기·펼치기 버튼은 `size-8`(`32px`)에 `COARSE_POINTER_TOUCH_TARGET`(`internal/touch-target.ts`)으로 굵은 포인터에서 중앙 `44px` 터치 영역을 확보합니다.
- **접힌 상태**: 레일 폭 `48px`(우측 `1px` 선 포함), 헤더 높이는 그대로 `h-sub-bar`라 우측 보조 헤더와 하단 경계가 일치하고, 보조 헤더는 레일의 `1px` 선이 끝나는 `x = 48px`에서 시작합니다. 항목은 아이콘만 레일의 가운데(`x = 24px`)에 남습니다. `footer`로 넘기는 내용은 접으면 `47px` 폭 안에 놓이며 그 폭에 들어가는 형태를 호출부가 따로 줍니다(`/examples/paas-console`은 키캡 문구를 `Ctrl+B`에서 `^B`로 줄이고 패딩을 없앱니다). ThemeBar 브랜드 셀의 수직선(`x = 256px`)은 접힘과 무관하게 그대로입니다.
- **접고 펴는 동안**: 폭만 바뀌고 아이콘은 제자리에 있습니다. 아이콘이 있는 항목의 여백은 두 상태 모두 `px-4`이고, 라벨과 `brand`는 지우지 않고 줄어드는 폭에 잘립니다. 사용처에서 접힘 상태에 따라 항목의 시작 여백이나 정렬을 바꾸지 않습니다(`docs/bug/2026-12-31-sidebar-icons-jump-on-collapse.md`).
- **모바일 시트**: `SheetContent side='left'`(`w-72`)에 `hasCloseButton={false}`를 주고, `h-sub-bar` 헤더 오른쪽 끝에 바 높이 닫기 셀(`SheetClose asChild` + `Button size='bar-icon'`, 기본 `aria-label='닫기'`, `border-s`)을 둡니다. 헤더 패딩은 시작 쪽만(`ps-3 pe-0`)입니다. 헤더 하단선은 모바일 ThemeBar(`40px`) 하단선과 같은 높이에서 이어집니다. 닫으면 포커스가 시트를 연 버튼으로 돌아옵니다.
- **문구**: `labels`(`sidebar` 묶음)로 접기 · 펼치기 버튼(`collapse` · `expand`), 데스크톱 목록(`navigation`), 모바일 시트(`mobileTitle` · `mobileDescription` · `mobileClose` · `mobileNavigation`)의 이름을 바꿉니다. 시트 제목은 `brand`가 있으면 `brand`입니다.

## 2. Breadcrumb · Tabs · Navigation Menu · Menubar (`breadcrumb`, `tabs`, `navigation-menu`, `menubar`)

- `Breadcrumb`: Server Component이며 `BreadcrumbLink asChild`에 `<Link>`를 결합해 소프트 내비게이션을 수행합니다. `leading-none`과 `block` SVG 정렬로 텍스트와 구분 아이콘 수직 중앙을 유지합니다.
- `BreadcrumbEllipsis`: 아이콘만 `aria-hidden`이고 `sr-only` 문구(기본 `생략됨`)는 스크린리더에 읽힙니다(루트에 `aria-hidden`을 두지 않습니다, `docs/bug/2026-12-04-breadcrumb-ellipsis-dead-sr-only.md`).
- `BreadcrumbEllipsis` 문구: `labels`(`breadcrumb` 묶음의 `ellipsis`)로 바꿉니다. Server Component 라 `LocaleProvider`를 읽지 않습니다.
- `Tabs`: `TabsList`는 `variant='bar' | 'fitted'`를 지원하며 항상 `px-0 gap-0 h-9 items-stretch`입니다. `bar`(기본, 오픈형 섹션 바)는 마지막 탭도 `border-r`을 유지하고, `fitted`(카드·인스펙터 내부 전폭)는 탭을 `flex-1`로 균등 분할하고 마지막 탭의 `border-r`을 제거합니다. 활성 탭은 `bg-card` + 하단 `1px` 인셋 막대(`shadow-[inset_0_-1px_0_0_var(--sp-foreground)]`)입니다.
- **Tabs rtl**: `dir='rtl'`에서는 `rtl:border-r-0 rtl:border-l`로 구분선이 왼쪽(줄 끝 방향)에 놓이고, `fitted`의 마지막 탭은 `rtl:last:border-l-0`으로 왼쪽 선을 지웁니다(`docs/bug/2026-12-04-tabs-rtl-trigger-border.md`).
- **Tabs 라벨 한 줄 유지**: `TabsTrigger`는 `whitespace-nowrap`이라 라벨이 `36px` 바 안에서 줄바꿈되지 않고, 탭은 라벨 폭 아래로 줄어들지 않습니다(`bar`는 `shrink-0`, `fitted`는 `flex-1`이어도 최소 폭이 라벨 폭). `TabsList`는 `overflow-x-auto overflow-y-hidden`(스크롤바 숨김)이라 탭 폭 합이 바보다 크면(좁은 화면의 `fitted`) 바 안에서 가로로 스크롤되며, 탭 폭 합이 바보다 작을 때만 `fitted`가 `flex-1`로 전폭을 채웁니다. 넘친 탭은 스크롤바 없이 잘린 라벨로만 더 있음을 알립니다.
- **TabsContent 포커스**: Radix 는 패널에 `tabIndex=0`을 주므로 키보드로 패널에 닿습니다. 패널은 `outline-none`으로 표시를 지우지 않고 전역 아웃라인을 `focus-visible:-outline-offset-1`로 패널 안쪽 `1px`에 그립니다. 바깥으로 그리면 가로 스크롤 · `overflow` 부모에 잘리고, `box-shadow` 링은 패널 자식 배경에 가려집니다.
- `Menubar`: `h-9 items-stretch px-0 gap-0 border-b bg-card` 오픈형 바이므로 마지막 트리거도 줄 끝 쪽 선(`border-e`)을 유지합니다. 데스크톱에서만 `md:sticky md:top-header`로 2단 고정할 수 있고, 상위 바와 `md:w-rail`(`256px`) 열 폭을 맞춰 수직선을 `1자`로 정렬합니다.
- `NavigationMenu`: 상단 오픈형 바에서 `h-full items-stretch gap-0`으로 동작하며 마지막 항목도 줄 끝 쪽 선(`border-e`)을 유지합니다. 드롭다운 `NavigationMenuContent` 내부 링크는 자동으로 다른 메뉴와 같은 `h-7`(`28px`) `w-full justify-start` 메뉴 행(시작 쪽 정렬, `items-center leading-none`)으로 전환되고, 드롭다운 자체는 항목의 시작 쪽 끝(`inset-s-0`, LTR 왼쪽 · RTL 오른쪽)에 맞춰 열리며, 바에 놓인 트리거 · 최상위 링크 셀의 모양은 그대로입니다. 링크와 트리거는 `outline-none`과 안쪽 링(`focus-visible:ring-1 focus-visible:ring-inset`) 한 줄로 포커스를 표시합니다. `NavigationMenuTrigger`와 `NavigationMenuLink` 라벨은 `whitespace-nowrap`으로 한 줄을 유지하며, 드롭다운이 잘리지 않도록 바를 가로 스크롤 래퍼로 감싸지 않고 좁은 폭에서는 보조 표시를 숨겨 폭을 확보합니다.

## 3. Accordion · Collapsible (`accordion`, `collapsible`)

- 명시적 `FC` 래퍼로 Server Component(`widgets/developer-portal`, `widgets/ai-workbench`)에서 직접 import해 정적 본문을 전달할 수 있습니다.
- `AccordionItem disabled`의 트리거는 `disabled:pointer-events-none disabled:opacity-40`으로 흐려지고 호버 배경이 켜지지 않습니다(`docs/bug/2026-12-04-accordion-disabled-trigger-unstyled.md`).

## 4. Resizable · Scroll Area · Separator · Aspect Ratio · Direction (`resizable`, `scroll-area`, `separator`, `aspect-ratio`, `direction`)

- `ResizableSplit`: 전 시스템 선 두께 일관성을 위해 분할 핸들은 항상 **`1px`(`w-px`)** 단일 두께로 고정합니다(`2px`·`4px` 사용 금지). 투명 가상 요소(`after:-inset-x-1.5`)로 포인터 드래그 판정 폭을 유지하고, `setPointerCapture`·모바일 세로 스택 호환(`lg:basis-(--sp-split-ratio)`)·`role='separator'` WAI-ARIA 키보드 조작을 제공합니다.
- `ResizableSplit` 문구: `labels`(`resizable` 묶음의 `handle`, 기본 `패널 크기 조절`)로 핸들의 접근성 이름을 바꿉니다.
- `ScrollArea` / `ScrollBar`: 수직(`vertical`) 및 수평(`horizontal`) 직각 스크롤바를 모두 지원합니다.
