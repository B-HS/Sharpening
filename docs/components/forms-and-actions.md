# 컴포넌트 명세 — 폼 · 입력 · 액션 (17종)

대상: `button`, `button-group`, `input`, `input-group`, `input-otp`, `textarea`, `label`, `field`, `checkbox`, `radio-group`, `switch`, `slider`, `native-select`, `select`, `combobox`, `calendar`, `date-picker`.

## 공통 불변식

- 반경: 컨트롤 전역 `var(--sp-radius-control)` (기본 `2px`, `sharp` 모드 `0px`). 슬라이더·스위치 썸 `var(--sp-radius-thumb)` (`1px`). 바(Bar) 일체형 사이즈(`Button`의 `bar`, `bar-sm`, `bar-icon`, `Toggle`의 `bar`)는 `rounded-none border-0`(네 면 `0`)이고, 이웃 셀과의 선은 한쪽 `border-s` 또는 `border-e`만 더합니다. `flush` 묶음(`ButtonGroup` · `ToggleGroup` · `Pagination`)은 시작 쪽 선(`border-s`) 하나를 가집니다.
- 높이 리듬 및 동일 행 높이 일치: `xs` `24px`, `sm` `28px`, `default` `32px`(폼·단일 행 기본값), `lg` `36px`, `bar` `100%`(`h-full`). 같은 행에 배치되는 `Input`·`InputGroup`·`InputOtp`·`Select`·`Combobox`·`DatePicker`·`Button`은 반드시 동일한 높이 토큰(기본 `32px`, 툴바 내부 `36px` `h-9`)으로 맞추며, 다줄 `Textarea` 옆에 단줄 `Button`을 나란히 배치하지 않습니다.
- 수직 중앙 정렬: 텍스트와 SVG 아이콘이 함께 들어가는 모든 액션·입력 보조 요소는 `leading-none`과 `[&_svg]:block [&_svg]:shrink-0`을 적용해 한글 베이스라인 편차를 제거합니다.
- 포커스 및 호버: 테두리(`border`)가 있는 모든 컨트롤은 `outline-none`으로 전역 아웃라인을 끄고 외부 `ring-1` 중첩 없이 **`focus-visible:border-ring` `1px` 단독**으로 포커스를 표시합니다. 바 셀(`Button`의 `bar`, `bar-sm`, `bar-icon`, `Toggle`의 `bar`)과 `ButtonGroup` 안 `Button`은 이웃과 테두리를 나누므로 테두리 색은 그대로 두고 `focus-visible:ring-1 focus-visible:ring-inset` 한 줄만 씁니다(`Button`은 `focus-visible:border-ring`을 바 밖 크기에만 둡니다). 선택 · 켜짐 · 오류 상태가 테두리 색을 바꾸는 컨트롤은 `data-[state=checked]:focus-visible:border-ring`, `data-[state=on]:focus-visible:border-ring`, `aria-invalid:focus-visible:border-ring`으로 포커스 동안 포커스 테두리가 상태 색을 이깁니다. 호버 시에는 테두리 흑화(`hover:border-foreground`) 없이 배경만 미세 전환(`hover:bg-muted/60`)합니다. 오류 상태는 `aria-invalid:border-destructive`(포커스가 없을 때).
- 터치 영역 확장: 아이콘 버튼 `icon`(`32px`), `icon-sm`(`28px`), `icon-xs`(`24px`)는 `relative` + `COARSE_POINTER_TOUCH_TARGET`(`internal/touch-target.ts`)을 가집니다. 굵은 포인터에서만 버튼 중앙에 `--sp-dim-touch-min`(`44px`) 정사각형 `::after`를 두므로 크기와 무관하게 히트 영역이 `44px` 이상입니다. 예전 `-inset-2`는 `::after`의 기준이 테두리 안쪽 패딩 박스라 `1px` 테두리가 있는 `icon-xs`에서 `38px`, `icon-sm`에서 `42px`에 그쳤습니다(`docs/bug/2026-12-04-icon-touch-target-below-44px.md`). `24px` 아이콘 버튼을 나란히 둘 때는 묶음에 `COARSE_POINTER_ICON_XS_ROW_GAP`(굵은 포인터에서 `gap-5`, `20px`)을 주어 이웃 버튼의 히트 영역이 겹치지 않게 합니다. 바 높이를 채우는 셀(`bar`, `bar-sm`, `bar-icon`, `flush` 페이지네이션 링크)과 `icon-lg`(`36px`)에는 확장을 적용하지 않습니다. 이유는 `docs/ai/RULES.md` 7절을 따릅니다.
- 문구: 컴포넌트가 스스로 그리는 글자와 접근성 이름은 `labels`(`SharpeningLabels`의 묶음)와 `LocaleProvider`로 바꿉니다. 넘기지 않으면 기본 문구가 나옵니다. 우선순위와 예는 `docs/adapters/nextjs-shadcn.md` 5절입니다.

## 1. Button & Button Group (`button`, `button-group`)

- `variant`: `default` | `outline` | `secondary` | `ghost` | `destructive` | `signal` | `link`
- `size`: `xs` | `sm` | `default` | `lg` | `bar` | `bar-sm` | `bar-icon` | `icon` | `icon-xs` | `icon-sm` | `icon-lg`
- `ButtonGroup`은 `variant='default' | 'flush'`를 지원하며, 헤더·툴바 내에서는 `ButtonGroup variant='flush'`와 `Button size='bar'`를 조합해 상하 여백·상하 테두리 없는 일체형 셀을 구성합니다.
- 가로 `default` 묶음은 묶음이 높이를 소유합니다. 기본 `h-8`(`32px`)이고 자식 `Button`의 `size`가 `sm` · `xs` · `lg`(`icon-*` 포함)이면 `h-7` · `h-6` · `h-9`가 되며, 자식 버튼은 `h-full`로 테두리 안쪽을 채웁니다. 묶음 높이가 같은 크기의 단독 `Button`과 같아 한 행에 나란히 둘 수 있습니다. 한 묶음 안의 버튼 크기는 하나로 맞춥니다(`docs/bug/2026-12-04-button-group-default-height-exceeds-button.md`).
- 묶음 안 구분선은 논리 방향(`border-e`, 마지막 자식 `border-e-0`, `flush` 묶음의 시작선 `border-s`)이라 `dir='rtl'`에서도 이웃 쪽에 한 줄로 놓입니다(`docs/bug/2026-12-04-button-group-input-group-rtl-separator.md`).
- `bar-icon`은 `h-full w-10`(폭 `40px`) 아이콘 셀이며 `relative`만 유지하고 터치 확장 `::after`는 없습니다. 화면 오른쪽 끝에 붙는 셀(ThemeBar 프리셋 버튼 등)에 확장이 있으면 굵은 포인터에서 확장이 문서 밖으로 나가 가로로 넘칩니다.
- 바 사이즈(`bar`, `bar-sm`, `bar-icon`)는 **4면 `border-0`이 기본**입니다. 인접 셀과의 분할선은 `className`에 `border-s border-border`(시작 쪽) 또는 `border-e border-border`(줄 끝 쪽) 중 **한쪽만** 추가해 이중 보더를 방지합니다. 논리 방향이라 `dir='rtl'`에서도 선이 이웃 쪽에 남습니다(`border-l` · `border-r`은 RTL에서 반대쪽이 됨).
- 둘 다 Server Component 호환이며, `Button asChild`로 `next/link`의 `<Link>`를 감싸 라우트 이동 버튼으로 사용할 수 있습니다.

## 2. Field · Label · Input · Input Group · Textarea (`field`, `label`, `input`, `input-group`, `textarea`)

- `FieldSet`, `FieldLegend`, `FieldGroup`, `Field`, `FieldLabel`, `FieldDescription`, `FieldError` 합성 구조를 제공합니다.
- `FieldLegend`는 아래 여백 `mb-3`(`12px`)을 직접 가집니다. `legend`는 `fieldset`의 flex 항목이 아니라 `FieldSet`의 `gap-3`을 받지 못하기 때문입니다(`docs/bug/2026-12-04-field-legend-gap-collapsed.md`).
- `InputGroup`은 안쪽 `Input`의 테두리를 지우므로 오류 테두리를 묶음이 이어받습니다. 안에 `aria-invalid='true'`인 요소가 있으면 `has-[[aria-invalid=true]]:border-destructive`, 포커스 동안에는 `has-[[aria-invalid=true]]:focus-within:border-ring`입니다. `InputGroupAddon`의 구분선은 `first:border-e last:border-s`입니다.
- `Textarea`: Server Component. 글이 넘치면 `VirtualScroll` 막대가 호버 · 스크롤 중에 나타납니다. 막대는 `<textarea>` 앞의 형제(`internal/textarea-scrollbar.client.tsx`)이고 CSS 앵커 위치로 겹치므로 `className` · `ref`는 `<textarea>`에 그대로 갑니다(`docs/acknowledge/2026-12-30-inner-virtual-scroll.md`).
- 다필드 폼은 `react-hook-form` + `zodResolver`로 검증하고 `FieldError errors={[form.formState.errors.fieldName]}`으로 인라인 오류(`role='alert'`)를 표시합니다. 인라인 오류가 있을 때는 중복 토스트를 띄우지 않습니다.

```tsx
<Field>
    <FieldLabel htmlFor='ws-name' data-invalid={Boolean(errors.workspaceName)}>
        워크스페이스 이름
    </FieldLabel>
    <Input id='ws-name' aria-invalid={Boolean(errors.workspaceName)} {...form.register('workspaceName')} />
    <FieldError errors={[errors.workspaceName]} />
</Field>
```

## 3. Input OTP (`input-otp`)

- `size`: `'sm'`(`28px`) | `'default'`(`32px`, 기본값) | `'lg'`(`36px`). 기본 `size-8`(`32px`)이 `Button size='default'`(`h-8`) 및 `Input`(`h-8`)과 정확히 일치합니다.
- 고정 길이 슬롯 배열을 유지해 중간 자리 `Backspace`/`Delete` 시 뒤쪽 숫자가 밀리지 않으며, `ArrowLeft`/`ArrowRight` 이동, `autoComplete='one-time-code'`, 6자리 클립보드 `onPaste` 일괄 입력을 지원합니다.
- 슬롯은 `maxLength={1}`이라 내용이 선택돼 있어야 새 숫자로 바뀝니다. `onFocus`에서 내용을 선택하고, 값이 있는데 선택이 접히면 `onSelect`에서 다시 선택하므로 채워진 슬롯을 눌러 바로 다른 숫자를 입력할 수 있습니다(`docs/bug/2026-12-04-input-otp-filled-slot-ignores-click-input.md`).
- 문구: 그룹 이름은 `ariaLabel`(기본 `인증 코드`)이나 `LocaleProvider`의 `inputOtp` 묶음으로 바꿉니다. 슬롯 이름은 `<그룹 이름> <번호>`입니다. `labels`는 받지 않습니다.

## 4. Checkbox · Radio Group · Switch (`checkbox`, `radio-group`, `switch`)

- `Checkbox`와 `RadioGroupItem`은 `rounded-[var(--sp-radius-control)]` 직각 기반(원형 금지).
- `Checkbox`의 `checked='indeterminate'`는 선택 상태와 같은 `primary` 채움에 `Minus` 아이콘으로 표시하고, 포커스 동안 `data-[state=indeterminate]:focus-visible:border-ring`입니다(`docs/bug/2026-12-04-checkbox-indeterminate-unstyled.md`).
- `Switch`는 `h-5 w-9` 트랙 + `size-3.5` `1px` 반경 썸.

## 5. Slider (`slider`)

- `image-crop-scanner`의 `.range-edge` DNA 계승: **`h-px`(`1px`) 트랙** + `bg-signal` 채움 + `h-3.5 w-2.5` `1px` 반경 시그널 썸 + 포커스 때 썸 테두리만 `ring` 색으로 전환(`focus-visible:border-ring`, 바깥 링 없음).
- 접근성 이름: 루트에 준 `aria-label` · `aria-labelledby`는 썸이 하나면 `role='slider'` 썸으로 옮겨집니다. 썸이 둘 이상이면 루트가 `role='group'`으로 이름을 갖고, `thumbLabels`로 썸마다 이름을 줍니다(없으면 Radix 기본 이름)(`docs/bug/2026-12-04-slider-thumb-missing-accessible-name.md`).
- 무손실 `PNG` 저장 시 품질 슬라이더처럼 맥락상 효력이 없는 슬라이더는 비활성 방치 대신 조건부로 생략합니다.

## 6. Native Select · Select · Combobox · Calendar · Date Picker (`native-select`, `select`, `combobox`, `calendar`, `date-picker`)

- `NativeSelect`: `className`은 `<select>`가 아니라 `data-slot='native-select'` 래퍼에 붙어 폭과 배치를 정하고, 아이콘은 래퍼 끝 쪽(`inset-e-2`, LTR 오른쪽 · RTL 왼쪽)을 따라갑니다. `<select>`는 아이콘 자리를 끝 쪽 패딩으로 비웁니다(`ps-2.5 pe-7`). `aria-invalid:border-destructive`와 `aria-invalid:focus-visible:border-ring`을 가지며, 비활성일 때 아이콘도 `peer-disabled:opacity-40`으로 흐려집니다(`docs/bug/2026-12-04-native-select-invalid-width-disabled-icon.md`).
- `SelectTrigger`: 선택 전 문구는 Radix 의 `data-placeholder`로 흐리게 합니다(`data-[placeholder]:text-muted-foreground`). `<button>`에는 `::placeholder`가 없어 `placeholder:` 변형이 듣지 않습니다. 오류 테두리는 `aria-invalid:border-destructive` + `aria-invalid:focus-visible:border-ring`입니다.
- `Select`: `position='popper'`(기본)에서 `SelectContent` 표면이 테두리를 포함해 트리거 폭을 최소 폭(`min-w-(--radix-select-trigger-width)`)으로 가지므로, 열린 목록의 왼쪽 · 오른쪽 끝이 트리거와 맞습니다. 최소 폭을 안쪽 뷰포트에 두면 표면 테두리만큼 `2px` 넓어집니다(`docs/bug/2026-12-04-select-list-wider-than-trigger.md`). `SelectItem` 행은 `h-7`(`28px`) `leading-none`이고, 선택 표시는 행 끝 쪽(`inset-e-2`, 행 패딩 `ps-2 pe-7`)에 놓입니다.
- `Combobox`: `size`는 `sm`(`28px`) | `default`(`32px`, 기본) | `lg`(`36px`) | `bar` | `bar-sm`(바 높이를 채우는 셀)이고 값을 트리거 `Button`의 `size`로 그대로 넘깁니다. `PopoverContent`는 외곽 패딩 없는 `p-0` 구조로 검색 `Input`의 `border-b`가 좌우 양끝에 밀착되며, `useId()` 기반 `aria-controls`, `role='listbox'`, `role='option'`, `aria-selected`, 키보드 탐색을 지원합니다. 목록은 `VirtualScroll`(`max-h-48`)로 스크롤합니다. 옵션 행은 `h-7`(`28px`)로 고정합니다.
- `Combobox` 키보드 · 상태: 검색 입력이 `role='combobox'`로 `aria-activedescendant`에 강조된 옵션의 `id`를 알리고, 옵션은 `tabIndex={-1}`이라 `Tab` 순서에 들지 않습니다. 화살표로 옮긴 옵션은 `scrollIntoView({ block: 'nearest' })`로 보이게 합니다. `disabled`를 지원하고, 선택 전 문구는 `text-muted-foreground`입니다. 트리거와 옵션의 말줄임 문구는 `truncate leading-normal`입니다(`leading-none`과 함께 쓰면 글자 아래쪽이 잘립니다, `docs/bug/2026-12-04-truncate-leading-none-clips-descenders.md`).
- `Combobox` 문구: `labels`(`combobox` 묶음의 `placeholder` · `searchPlaceholder` · `emptyMessage`)로 바꿉니다. 같은 이름의 속성을 함께 넘기면 그 속성을 씁니다.
- `Calendar`의 `24px` 이전 달 · 다음 달 버튼은 `COARSE_POINTER_TOUCH_TARGET`으로 굵은 포인터에서 중앙 `44px` 터치 영역을 가집니다. 테두리가 있는 원시 `button`이라 `outline-none focus-visible:border-ring`으로 포커스를 테두리 한 줄로 표시합니다.
- `Calendar` / `DatePicker`: `DatePicker`도 `size`가 `sm` | `default`(기본) | `lg` | `bar` | `bar-sm`이고 트리거 `Button`의 `size`로 넘기며, `role='grid'`, `aria-selected`, 외부 `selected` 변경 시 표시 월 자동 동기화 및 `tabular-nums` 고정폭 표기를 제공합니다.
- `Calendar` 격자: `role='grid'` 아래에 요일 머리글 줄과 주마다 `role='row'` 줄을 둡니다. 날짜 버튼은 로빙 `tabIndex`(키보드로 옮긴 날짜, 선택된 날짜, `hasTodayMark`를 켠 달력의 오늘, 1일 순)로 `Tab` 정지가 하나이고, `Arrow` · `Home` · `End` · `PageUp` · `PageDown`으로 옮기며 달 경계를 넘으면 표시 월이 따라갑니다. 날짜 버튼의 포커스 선은 `focus-visible:-outline-offset-1`로 칸 안쪽에 그립니다. `selected`와 `defaultMonth`가 없으면 브라우저의 이번 달을 보여 주고, 서버 렌더링과 하이드레이션 중에는 고정 기준 달을 씁니다. 유효하지 않은 날짜는 넘기지 않은 것으로 다룹니다(`docs/bug/2026-12-04-calendar-grid-without-rows.md`, `docs/bug/2026-12-04-calendar-fixed-default-month.md`).
- `Calendar` 오늘과 고를 수 없는 날: `hasTodayMark`(기본 `false`)는 브라우저 시계의 오늘을 `600` 굵기와 `1px` `border-border` 테두리로 표시하고 `aria-current='date'`를 줍니다. 고른 날과 겹치면 채운 바탕과 굵기만 남깁니다. 오늘 칸의 포커스는 테두리 한 줄(`outline-none focus-visible:border-ring`)입니다. `isDateDisabled?: (date: Date) => boolean`이 `true`를 돌려준 날은 `disabled`가 아니라 `aria-disabled='true'`라 방향키가 지나가고, 흐림(`opacity-40`)은 숫자에만 줘 포커스 선과 오늘 테두리가 흐려지지 않습니다. 고를 수 있는 기간도 이 함수로 정하며 달 이동은 막지 않습니다.
- `Calendar` 언어와 문구: 요일 머리글, 날짜 버튼 이름, `{yearMonth}`는 `LocaleProvider`의 `locale`(기본 `ko`)로 `Intl.DateTimeFormat`이 만듭니다. 버튼 이름과 연월 표시는 `labels`(`calendar` 묶음의 `previousMonth` · `nextMonth` · `heading` · `grid`)로 바꾸고, `heading`(기본 `{year}.{month}`)과 `grid`(기본 `{yearMonth} 달력`)는 `{year}` · `{month}` · `{yearMonth}` 자리를 쓸 수 있습니다. `locale` 속성은 없습니다.
- `DatePicker`: `id`, `name`, `ariaLabel`, `aria-invalid`, `aria-describedby`, `ref`, `disabled`를 받습니다. `name`을 뺀 나머지는 트리거에 붙습니다. `name`을 주면 숨은 입력이 `YYYY-MM-DD` 값을 폼으로 보냅니다. `ariaLabel`을 주면 트리거의 접근성 이름이 `<ariaLabel>, <표시 문구>`가 됩니다. 날짜에만 `font-mono tabular-nums`를 주고 선택 전 문구는 본문 글꼴 `text-muted-foreground`입니다(`docs/bug/2026-12-04-date-picker-combobox-trigger-name-disabled.md`).
- `DatePicker` 표기: `dateFormat`은 `'YYYY-MM-DD'`(기본) | `'YYYY.MM.DD'`이고 트리거의 문구와 접근성 이름, 입력 줄에 쓰입니다. 언어에 따라 바뀌지 않습니다. 문자열과 `Date`를 오갈 때는 `@sharpening/core/lib/date`의 `parseDate` · `formatDate`를 씁니다. `new Date('2026-12-25')`는 UTC 자정이라 시간대에 따라 하루가 어긋납니다.
- `DatePicker` 직접 입력: `hasDateInput`을 켜면 달력 위에 `32px` 입력 줄이 놓입니다. 연 · 월 · 일 순서의 숫자 8자리, `-` `.` `/` 공백으로 나눈 날짜, `2026년 12월 25일` · `2026年12月25日`을 읽고 붙여넣기도 받습니다. 월과 일이 두 자리면 적는 동안 바로, 한 자리면 `Enter` · 입력 줄 벗어나기 · 닫기에서 `onChange`를 부릅니다. 없는 날짜와 고를 수 없는 날짜는 입력 줄 아래 `FieldError`로 알리고 이전 값을 지킵니다. 비우기는 `onClear`로 알리며, 넘기지 않으면 이전 값으로 돌아갑니다. 눌러서 비우는 버튼은 사용처가 옆에 둡니다. 적는 동안 `onChange`가 여러 번 불릴 수 있습니다. 다른 창이나 탭에 다녀오는 동안에는 확정하지 않고, 달을 넘기거나 고를 수 없는 날을 눌러도 적던 글자와 오류를 남깁니다. 켠 팝오버는 화면에 남은 높이를 넘지 않고 안에서 스크롤해, 낮은 화면에서도 입력 줄이 화면 안에 있습니다. 키보드로 옮긴 포커스는 보이는 자리까지 스크롤하고, 적던 날짜는 `Tab`을 누를 때 포커스보다 먼저 확정합니다.
- `DatePicker` 열기: `hasDateInput`을 켠 곳은 달력에서 `Tab`이 멈추는 날에 포커스를 두어 휴대폰에서 열자마자 키보드가 달력을 가리지 않습니다. 켜지 않은 곳은 첫 버튼(`이전 달`)입니다. `value`가 없으면 `defaultMonth`의 달로 열립니다. `hasTodayMark`와 `isDateDisabled`는 안의 `Calendar`에 넘기고, `isDateDisabled`는 적은 날짜에도 씁니다. 규칙 전체는 `docs/acknowledge/2026-12-25-date-input-and-media-states.md` 1절입니다.
- `DatePicker` 문구: `labels`(`datePicker` 묶음의 `placeholder`(기본 `날짜 선택`) · `dateInput` · `invalidDateMessage` · `unavailableDateMessage`)로 바꿉니다. 두 오류 문구는 `{format}` 자리를 쓸 수 있습니다. `placeholder` 속성을 함께 넘기면 그 속성을 씁니다. 안의 `Calendar`는 `LocaleProvider`를 스스로 읽습니다.
