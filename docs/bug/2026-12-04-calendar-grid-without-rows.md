# Calendar — 행 없는 grid 와 날짜 버튼 전부가 Tab 순서에 들어가던 문제

## 대상 파일

- `packages/shadcn/components/calendar.tsx` (`Calendar`, `resolveKeyboardTarget`)
- 문서: `apps/showcase/src/entities/component-doc/content/calendar.ts`

## 증상

- `role="grid"`의 직계 자식이 `role="columnheader"` 7개와 `role="gridcell"` 날짜 버튼이었고 `role="row"`가 없었습니다. ARIA 필수 소유 관계(axe `aria-required-children` · `aria-required-parent`) 위반입니다.
- `/components/calendar` 첫 달력에서 `Tab`으로 닿는 버튼이 33개(이동 버튼 2개 + 날짜 31개)였고, grid 패턴의 화살표 키 탐색이 없었습니다.
- 날짜 버튼의 전역 포커스 아웃라인(`outline-offset: 2px`)이 `gap-px` 격자의 이웃 칸(선택된 날짜의 채운 면)에 걸쳐 그려졌습니다.

## 재현

1. 수정 전 빌드에서 `/components/calendar`를 열고 `[role="grid"]`의 자식 역할을 읽으면 `columnheader` 7개 뒤에 `null`(빈 칸)과 `gridcell`이 바로 옵니다.
2. 달력 안 `button` 중 `tabIndex >= 0`인 것을 세면 33개입니다.
3. `2026년 12월 18일` 아래 칸으로 키보드 포커스를 옮기면 포커스 선이 18일 칸 아래 끝에 겹칩니다.

## 원인

- 격자를 `grid grid-cols-7` 한 덩어리로 그리면서 의미 구조(행)를 두지 않았고, 날짜 버튼마다 기본 `tabIndex`를 그대로 두었습니다.

## 해결

- 요일 머리글 줄과 주마다 `role="row"`(`grid grid-cols-7 gap-px`) 줄을 두고, 격자는 `flex flex-col gap-px`로 쌓아 겉모양을 그대로 유지합니다. 첫 주 앞과 마지막 주 뒤의 빈 칸도 `role="gridcell"`입니다.
- 로빙 탭 인덱스: 날짜 버튼 하나만 `tabIndex=0`(키보드로 옮긴 날짜, 없으면 선택된 날짜, 없으면 1일)이고 나머지는 `-1`입니다.
- 날짜 버튼의 `onKeyDown`에서 `ArrowLeft` · `ArrowRight`(하루), `ArrowUp` · `ArrowDown`(일주일), `Home` · `End`(그 주의 처음 · 끝), `PageUp` · `PageDown`(한 달)을 처리합니다. 달 경계를 넘으면 표시 월을 옮기고, 렌더 뒤 `useEffect`가 새 탭 정지 버튼에 포커스를 줍니다.
- 날짜 버튼에 `focus-visible:-outline-offset-1`을 주어 포커스 선을 칸 안쪽에 그립니다(RULES 4절의 테두리 없는 요소 규칙).

## 적용 시점

- `role="grid"`를 쓰는 위젯은 `row`를 두고 로빙 탭 인덱스와 화살표 키 탐색을 함께 구현합니다. 화살표 탐색을 두지 않을 거라면 grid 역할을 쓰지 않습니다.
