# 컴포넌트 명세 — 오버레이 · 피드백 · 상태 (18종)

대상: `alert`, `alert-dialog`, `dialog`, `drawer`, `sheet`, `popover`, `hover-card`, `dropdown-menu`, `context-menu`, `tooltip`, `toast`, `empty`, `skeleton`, `spinner`, `progress`, `pagination`, `toggle`, `toggle-group`.

## 공통 불변식

- **그림자 경계**: `Alert`, `Toast`, `Empty`, `Skeleton`, `Progress`, `Pagination`, `Toggle`은 `shadow-none`. 떠 있는 표면(`Dialog`, `AlertDialog`, `Drawer`, `Sheet`, `Popover`, `HoverCard`, `DropdownMenu`, `ContextMenu`, `MenubarContent`, `SelectContent`, `NavigationMenuContent`, `Tooltip`)과 떠 있는 스크롤 버튼(`GoToTop`, `MessageScroller` 이동 버튼, `shadow-md`)만 `shadow-md ~ shadow-2xl` 허용(정본 목록과 단계는 `docs/ai/RULES.md` 4절).
- 오버레이 반경은 `rounded-none`(Tooltip과 Toast만 `var(--sp-radius-control)`).
- **문구**: 컴포넌트가 스스로 그리는 글자와 접근성 이름은 `labels`(`SharpeningLabels`의 묶음)와 `LocaleProvider`로 바꿉니다. 넘기지 않으면 기본 문구가 나옵니다. 우선순위와 예는 `docs/adapters/nextjs-shadcn.md` 5절입니다.

## 1. Dialog · Alert Dialog · Sheet · Drawer (`dialog`, `alert-dialog`, `sheet`, `drawer`)

- `Dialog`: 입력 폼(`max-w-md`), 헤더·본문·푸터를 `1px` `border-border`로 분리. `hasCloseButton`(기본 `true`)으로 기본 닫기 버튼을 끌 수 있습니다.
- `AlertDialog`: 파괴적 작업 2차 확인 전용. 좌측 `AlertDialogCancel`(`ghost sm`) + 우측 `AlertDialogAction`(`destructive sm`).
- `Sheet`: `right` / `left` / `top` / `bottom` 4방향 슬라이드 보조 패널 및 모바일 사이드바 드로어(`SheetFooter` 포함). `hasCloseButton`(기본 `true`)을 `false`로 두면 기본 닫기 버튼을 그리지 않습니다. 고정 높이 바 헤더를 쓰는 시트는 기본 버튼을 끄고 헤더에 바 높이 닫기 셀(`SheetClose asChild` + `Button size='bar-icon'`)을 둡니다(`Sidebar`의 모바일 시트).
- `Drawer`: 상단 핸들 포인터 드래그(`setPointerCapture`, 64px 임계치)로 닫을 수 있는 하단 시트(`DrawerFooter` 포함).
- **가운데 정렬**: `DialogContent`와 `AlertDialogContent`는 `fixed inset-0 m-auto h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md`로 자동 여백에 맡겨 가운데에 놓습니다. `-translate-x-1/2 -translate-y-1/2`는 높이가 홀수나 소수일 때 표면을 반 픽셀 위치에 놓아 `1px` 테두리와 글자를 번지게 하므로 쓰지 않습니다. 모든 뷰포트에서 좌우 `16px` 이상 여백을 유지합니다.
- **닫기 버튼**: `Dialog` · `Sheet` · `Drawer`의 기본 닫기 버튼(기본 `aria-label='닫기'`, `24px`)은 `absolute inset-e-3 top-3`으로 표면 끝 쪽 위(LTR 오른쪽 위 · RTL 왼쪽 위)에서 `12px` 안쪽에 놓이고, `COARSE_POINTER_TOUCH_TARGET`으로 굵은 포인터에서 중앙 `44px` 터치 영역을 가집니다(영역은 표면 안에 들어옵니다). `absolute`가 `::after`의 기준 박스이므로 `relative`를 함께 적지 않습니다. 둘을 같이 적으면 `relative`가 이겨 버튼이 표면 아래로 밀려납니다. 버튼이 있으면 헤더가 끝 쪽 `44px`를 비웁니다. `DialogHeader` · `SheetHeader`는 표면의 `data-has-close-button='true'`일 때만 `pe-11`(`group-data-[has-close-button=true]/dialog-content` · `/sheet-content`)을, 늘 버튼이 있는 `DrawerHeader`는 `ps-4 pe-11 pb-3`을 가져 긴 제목이 버튼 아래로 들어가지 않습니다(`docs/bug/2026-12-04-dialog-header-under-close-button.md`, `docs/bug/2026-12-04-sheet-header-under-close-button.md`, `docs/bug/2026-12-04-drawer-header-under-close-button.md`).
- **포커스**: 열리면 포커스가 표면 안으로 가고(`AlertDialog`는 취소 버튼), `Escape`로 닫으면 연 요소로 돌아옵니다. `Trigger` 없이 `open` 상태로 여는 경우에도 `internal/use-opener-focus.ts`의 `useOpenerFocus`가 열릴 때 포커스가 있던 요소를 기억했다가 돌려줍니다. 소비자가 `onCloseAutoFocus`에서 `preventDefault`하면 관여하지 않고, 연 요소가 사라졌으면 Radix 기본 동작(`Trigger`)을 따릅니다.
- **닫기 버튼 문구**: `DialogContent` · `SheetContent` · `DrawerContent`의 `labels`(각각 `dialog` · `sheet` · `drawer` 묶음의 `close`)나 `LocaleProvider`로 바꿉니다.
- **푸터**: `DialogFooter`와 `AlertDialogFooter`는 `640px` 미만에서 `flex-col-reverse`(실행 버튼이 위, 취소가 아래, 전폭), `sm` 이상에서 `flex-row justify-end`(취소 왼쪽, 실행 오른쪽)입니다.

## 2. Popover · Hover Card · Dropdown Menu · Context Menu · Tooltip (`popover`, `hover-card`, `dropdown-menu`, `context-menu`, `tooltip`)

- `DropdownMenu`: `Item`, `CheckboxItem`, `RadioGroup`, `RadioItem`, `Label`, `Separator`, `Shortcut`을 모두 지원합니다. `CheckboxItem` · `RadioItem`의 선택 표시는 행 시작 쪽(`inset-s-2`, 행 패딩 `ps-7 pe-2`)에, `Shortcut`은 끝 쪽(`ms-auto`)에 놓여 `dir='rtl'`에서 거울 배치됩니다(`MenubarShortcut`도 `ms-auto`).
- `TooltipProvider`: `@shared/providers/app-providers.client.tsx`에서 전역 마운트합니다.
- **메뉴 행 높이**: `DropdownMenuItem` · `DropdownMenuCheckboxItem` · `DropdownMenuRadioItem` · `ContextMenuItem` · `MenubarItem`(그리고 `SelectItem`, `Combobox` · `ArticleFilter` 옵션 행)은 `h-7`(`28px`) `items-center leading-none`으로 고정합니다. 아이콘(`14px`), `Kbd`(`20px`), 선택 표시가 들어가도 같은 메뉴의 모든 행 높이가 같고 행 세로 중앙에 놓입니다. `py-1.5`처럼 패딩으로 높이를 정하면 내용에 따라 `24` · `26` · `32px`로 달라집니다(`docs/bug/2026-12-04-menu-row-height-inconsistent.md`).
- **가장자리 배치**: 표면은 Floating UI가 뷰포트 안으로 밀어 넣은 뒤 정수 픽셀로 반올림합니다. Popper 기반 표면 `PopoverContent` · `HoverCardContent` · `DropdownMenuContent` · `ContextMenuContent` · `TooltipContent`와 `MenubarContent` · `SelectContent`(`position='popper'`)는 모두 `collisionPadding` 기본값 `8`을 가집니다. 화면 끝 트리거(`align='end'` 포함)에서도, 포인터 위치에서 여는 `ContextMenuContent`를 화면 아래 · 오른쪽 끝 근처에서 열어도 표면이 뷰포트 끝에서 `8px` 떨어지고, 소수 폭 · 높이가 반올림으로 뷰포트 밖에 나가지 않습니다(`docs/bug/2026-12-05-floating-surface-viewport-edge-margin.md`, `docs/bug/2026-12-04-tooltip-overflows-viewport-edge.md`, `docs/bug/2026-12-04-context-menu-overflows-viewport-edge.md`). 사용처는 `collisionPadding` prop으로 덮어쓸 수 있습니다. Popper를 쓰지 않고 `absolute`로 놓이는 `NavigationMenuContent`는 항목의 시작 쪽 끝에 맞춰(`inset-s-0`) 열리고, 열릴 때 시작 쪽 위치(`inset-inline-start`)를 뷰포트 양 끝 `8px` 안으로 보정합니다(`dir='rtl'`이면 항목 오른쪽 끝 기준). `PopoverContent`는 바깥 패딩이 없고(`p-0`) 내용이 영역별 패딩을 가지며, 짧은 문구만 담을 때는 소비자가 `p-3`을 줍니다(`docs/bug/2026-12-04-popover-content-default-padding.md`).
- **닫기와 포커스**: 모든 표면은 `Escape`로 닫힙니다. 모달 메뉴(`DropdownMenu`, `Select`)는 바깥 클릭에도 포커스를 트리거로 돌려주고, 비모달 표면(`Popover` 기반 `Combobox` · `DatePicker` · 태그 필터, `Menubar`, `NavigationMenu`)은 바깥 클릭이면 클릭한 곳으로 포커스를 넘깁니다(빈 곳이면 `body`). `ContextMenu`는 우클릭으로 포커스를 받은 요소로, 호버 표면(`Tooltip`, `HoverCard`)은 포커스를 옮기지 않습니다.

## 3. Alert & Toast & Tooltip (`alert`, `toast`, `tooltip`)

- `Alert` · `Toast` 공통 디자인(`Tooltip`에는 막대가 없음): `1px` `border-border` + **시작 쪽(LTR 왼쪽 · RTL 오른쪽) `4px` 의미 색상 막대**(`border-s-4`, 순수 CSS `.sp-alert` · `.sp-toast`는 `border-inline-start-width`) (`default: primary`, `destructive`, `warning`, `success`, `info: ring`) + `shadow-none`.
- `Toaster` (`AppToaster`): 상태 아이콘(`[data-icon]`)과 본문(`[data-content]`)을 수직(`flex-col`)이 아닌 **수평 중앙(`flex-row items-center gap-2.5`)**으로 배치하며, 닫기 버튼은 끝 쪽(`inset-e-2`, 토스트 패딩 `pe-10`) 수직 중앙(`top-1/2 -translate-y-1/2`)에 고정합니다. 막대와 닫기 버튼의 쪽은 sonner가 목록(`ol`)에 주는 `dir`(기본은 `html`의 방향)을 따르고, 토스트가 쌓이는 화면 모서리(`position`)는 사용처가 고른 물리 방향 그대로입니다. 폭 `600px` 이하에서는 sonner 모바일 규칙대로 토스트가 좌우 `16px`(`mobileOffset`)만 남기고 화면 폭을 채우며, RTL 에서도 양쪽 `16px`입니다. sonner 는 이 폭에서 `*-right` 목록의 `right`에 데스크톱 여백(`24px`)을 남겨 RTL 토스트가 왼쪽 `8px` · 오른쪽 `24px`로 밀리므로, `Toaster`가 목록에 `[@media(max-width:600px)]:rtl:right-(--mobile-offset-right)!`를 줍니다(사용처 `className`은 뒤에 합침. sonner CSS 가 층 밖이라 `!`로 덮음, `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`). 토스트가 쌓이면 sonner 규칙대로 최신 토스트만 내용을 보이고, 이전 토스트는 `14px`씩 위로 올라가며 `5%`씩 줄어든 테두리 띠만 드러냅니다. `unstyled` 모드에서는 sonner의 뒤쪽 내용 숨김 규칙이 빠지므로 토스트 클래스의 `[&[data-expanded=false][data-front=false]>*]:opacity-0`이 대신합니다(`docs/bug/2026-12-04-toast-stack-behind-content-visible.md`). 같은 선택자의 `pointer-events-none`이 숨은 내용의 탭도 끕니다. 숨은 닫기 버튼이 탭을 받으면 굵은 포인터에서 `44px` 터치 영역이 앞 토스트 위 띠로 튀어나와, 그 띠를 탭할 때 읽지 않은 뒤쪽 토스트가 닫힙니다(`docs/bug/2026-12-04-toast-hidden-close-button-tappable.md`). 토스트 `li` 자체는 이벤트를 계속 받습니다. 호버하면 `14px` 간격으로 겹치지 않게 펼쳐집니다. `20px` 닫기 버튼은 `COARSE_POINTER_TOUCH_TARGET`으로 굵은 포인터에서 중앙 `44px` 터치 영역을 가집니다. 막대 색은 공통 `classNames.toast`의 `border-s-primary`가 기본이고, 종류별 키(`success` · `error` · `warning` · `info`)는 sonner 가 토스트에 다는 `data-type` 변형(`data-[type=error]:border-s-destructive` 등)으로 씁니다. sonner 는 공통 키와 종류별 키를 한 토스트에 함께 달기 때문에, 변형의 명시도(`(0,2,0)`)로 이겨야 Tailwind 출력 순서(같은 속성은 이름순)와 상관없이 종류 색이 됩니다(`docs/bug/2026-12-05-toast-error-accent-uses-primary.md`).
- `TooltipContent`: 아이콘과 텍스트가 함께 들어갈 때 `inline-flex items-center gap-1.5 leading-none [&_svg]:block`으로 수평 중앙 정렬됩니다.
- `Toaster` 문구: `labels`(`toaster` 묶음)로 영역 이름 `containerAriaLabel`(기본 `Notifications`)과 닫기 버튼 이름 `close`(기본 `Close toast`)를 바꿉니다. 기본값은 sonner 의 영어 그대로이고, `containerAriaLabel` 속성을 함께 넘기면 그 속성을 씁니다. `LocaleProvider`를 쓰면 `Toaster`도 그 안에 둡니다.

## 4. Empty · Skeleton · Spinner · Progress · Pagination (`empty`, `skeleton`, `spinner`, `progress`, `pagination`)

- `Empty`: Server Component. `hasReticle`(또는 `reticle`) 활성화 시 `.sp-reticle` **4코너 시그널 프레임**을 표시합니다.
- `Progress`: `value`를 `0`부터 `max`(기본 `100`, `0` 이하면 `100`) 사이로 자르고 막대를 `value / max` 비율로 채우며, 같은 `max`를 `aria-valuemax`로 넘깁니다(`docs/bug/2026-12-04-progress-max-ignored-in-indicator.md`).
- `Skeleton` / `Spinner`: 둘 다 Server Component. 데이터 첫 로딩의 기본은 `Skeleton`이며, `Spinner`는 인라인 상태 표시(`LIVE` 등)와 이미 보이는 목록 끝의 추가 로딩(`LogFeed` 더 불러오기)에만 씁니다.
- `Pagination`: **Server Component 합성 구조**(`Pagination`, `PaginationContent`, `PaginationItem`, `PaginationLink`, `PaginationPrevious`, `PaginationNext`, `PaginationEllipsis`). 단독 배치용 `variant='default'`와 테이블 하단 바 일체형 `variant='flush'`(`h-full`, `border-y-0`, `border-s border-border` 수직 셀 구분)를 모두 지원합니다. 기본 변형의 `icon-sm` 링크는 굵은 포인터에서 터치 영역을 확장하지만 `flush` 링크는 바 높이를 채우므로 확장 `::after`를 `after:hidden`으로 끕니다.
- `Pagination` 문구: `PaginationPrevious` · `PaginationNext`의 `labels`(`pagination` 묶음의 `previousPage` · `previous`, `nextPage` · `next`)로 접근성 이름과 보이는 글자를 바꿉니다. Server Component 라 `LocaleProvider`를 읽지 않습니다. 루트의 이름(기본 `페이지 이동`)은 `aria-label`로 바꿉니다.

## 5. Toggle & Toggle Group (`toggle`, `toggle-group`)

- `Toggle`: `size='sm' | 'default' | 'lg' | 'bar'`를 지원하며 활성 상태에서도 `1px` `border-border`를 유지합니다.
- `ToggleGroup`: 단독 배치(`variant='default'`) 시 `1px` `border-border bg-card` 외곽 프레임과 `border-e border-border last:border-e-0` 셀 구분선(줄 끝 쪽 선, RTL에서도 이웃 쪽)을 적용해 활성 항목과 비활성 항목의 높이를 일치시키고, 바 내부에서는 `variant='flush'`(`gap-0`, `h-full rounded-none border-y-0 border-e-0 border-s`, 시작 쪽 선 하나)로 밀착시킵니다. 헤더 유틸리티처럼 옵션이 많을 때는 모든 버튼을 펼치지 않고 아이콘 순환 버튼 또는 `DropdownMenu`로 대체합니다.
