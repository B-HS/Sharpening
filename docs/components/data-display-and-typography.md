# 컴포넌트 명세 — 데이터 표시 · 타이포그래피 (11종)

대상: `card`, `badge`, `avatar`, `item`, `kbd`, `table`, `data-table`, `chart`, `carousel`, `code-block`, `typography`.

## 공통 불변식

- 카드·테이블·코드 블록 반경 `0px`(`rounded-none`), 표면 그림자 `shadow-none`.
- 모든 숫자 열·배지·차트·라인 번호는 `tabular-nums`, 값이 `0`이면 `text-muted-foreground`로 명도를 낮춥니다.
- 폰트 굵기 `400 / 500 / 600` 상한 준수(`font-bold` 금지).
- **문구**: 컴포넌트가 스스로 그리는 글자와 접근성 이름은 `labels`(`SharpeningLabels`의 묶음)와 `LocaleProvider`로 바꿉니다. 넘기지 않으면 기본 문구가 나옵니다. 우선순위와 예는 `docs/adapters/nextjs-shadcn.md` 5절입니다.

## 1. Card & Item (`card`, `item`)

- 둘 다 순수 Server Component입니다.
- 격자 배치 시 부모 `grid gap-px bg-border` + 자식 `Card className='border-0'`, 행 목록은 `Item`을 사용합니다.
- `CardAction`은 `ms-auto`로 `flex-row` 머리글의 끝 쪽(LTR 오른쪽 · RTL 왼쪽)에 붙습니다.

## 2. Badge · Avatar · Kbd (`badge`, `avatar`, `kbd`)

- `Badge`: 높이 `20px`(`h-5`), `text-2xs tabular-nums`, `variant`: `default | secondary | outline | signal | destructive | warning | success`.
- `Avatar`: `size-8 rounded-[var(--sp-radius-control)] border border-border bg-muted` 사각 아바타.
- `Kbd`: 단축키 표기(`h-5 min-w-5 font-mono text-3xs bg-muted border border-border`). 화면에 `Kbd` 단축키를 표기할 때는 실제 `keydown` 리스너도 함께 연결합니다.

## 3. Table & Data Table (`table`, `data-table`)

- `Table`: Server Component. 표는 `isolate w-full` 래퍼(`data-slot='table-container'`) 안의 `VirtualScroll orientation='horizontal' enableDragSwipe={false} enableWheelHorizontal={false} viewportClassName='relative'`에 놓입니다. 넘치는 표는 브라우저 스크롤바 대신 가상 막대가 호버 · 스크롤 중에 나타나고, 마우스 드래그는 글자 선택, 세로 휠은 문서 스크롤로 남습니다. 막대는 마지막 행 셀의 아래 패딩(`8px`) 안에 놓여 높이를 늘리지 않고, `isolate`가 막대의 층을 고정 헤더 아래에 가두며, 뷰포트의 `relative`가 셀 안 절대 위치 요소를 가둡니다. 방향은 고정하지 않고 문서 방향을 따릅니다(`VirtualScroll`이 RTL 의 음수 `scrollLeft`를 다룸). `TableHead`의 기본 글자 정렬은 `text-start`라 `dir='rtl'`에서 머리글이 셀 글자와 같은 오른쪽에 섭니다(순수 CSS `.sp-table` 셀은 `text-align: start`). 숫자 열은 사용처가 `TableHead` · `TableCell`에 `text-end`를 줍니다.
- `DataTable`: Client Component. 숫자와 문자열을 구분해 정렬(`12ms -> 18ms -> 64ms -> 142ms`)하며, 정렬 가능한 `<TableHead>`에 `aria-sort`(`ascending` / `descending` / `none`)를 자동 부여합니다. `align: 'right'` 열은 머리글과 셀이 줄 끝 쪽(`text-end`, LTR 오른쪽 · RTL 왼쪽)에 정렬됩니다.
- `DataTable` 문구: 빈 상태 문구는 `emptyMessage`(기본 `표시할 데이터가 없습니다.`)나 `LocaleProvider`의 `dataTable` 묶음으로 바꿉니다. 문자열 정렬 기준은 한국어(`ko`)로 고정이고 `locale`을 따르지 않습니다.

## 4. Chart & Carousel (`chart`, `carousel`)

- `Chart`: Server Component. 음수 입력 방어, `0`값 `text-muted-foreground` 처리, `role='img'` 접근성 라벨을 제공합니다. 값 열은 줄 끝 쪽 정렬(`text-end`)입니다.
- `Carousel`: Client Component. `role='region'`, `aria-roledescription='carousel'`, 좌우 방향키 탐색을 지원합니다. `24px` 이전/다음 버튼은 `COARSE_POINTER_TOUCH_TARGET`으로 굵은 포인터에서 중앙 `44px` 터치 영역을 가지며, 두 버튼 묶음은 굵은 포인터에서 `gap-5`(`20px`)로 벌어져 히트 영역이 겹치지 않습니다.
- `Carousel` 문구: `labels`(`carousel` 묶음의 `ariaLabel` · `roleDescription` · `slideRoleDescription` · `previousSlide` · `nextSlide`)로 바꿉니다. `ariaLabel` 속성을 함께 넘기면 그 속성을 씁니다.

## 5. Code Block & Typography (`code-block`, `typography`)

- `CodeBlock`: **Server Component**. 줄 번호와 `<pre><code>` 마크업은 서버에서 렌더링되고, 복사 버튼(내부 `CodeBlockCopy`, `try/catch` 및 언마운트 타이머 정리 내장)과 본문을 감싸는 `VirtualScroll`만 클라이언트 리프입니다. 본문은 `VirtualScroll orientation='horizontal' enableDragSwipe={false} enableWheelHorizontal={false}`라 브라우저 스크롤바 대신 가상 막대가 호버 · 스크롤 중에 나타나고, 마우스 드래그는 글자 선택, 세로 휠은 문서 스크롤로 남습니다. 루트의 `isolate`가 막대의 층을 블록 안에 가둬 고정 헤더 위로 올라오지 않게 하고, 방향 고정(`dir='ltr'`)은 스크롤 영역을 감싼 요소가 가집니다.
- `CodeBlock` 강조: 규칙은 `internal/code-highlight.tsx`에 있습니다. 따옴표 밖의 `이름://` 뒤에 글자가 이어지면 공백 · 따옴표 · 꺾쇠 앞까지 주소 하나로 묶어 본문 색으로 둡니다. `x: // 설명`처럼 `//` 뒤가 공백이면 주석입니다.
- `CodeBlock` 문구: `labels`(`codeBlock` 묶음의 `copy` · `copied` · `copyCode` · `codeCopied` · `copySuccessMessage` · `copyErrorMessage`)로 복사 버튼과 토스트의 문구를 바꿉니다. 문구가 클라이언트인 복사 버튼에만 있어 `LocaleProvider`도 따릅니다.
- `Typography`: **Server Component**. `variant`에 따라 시맨틱 태그(`display/h1 -> h1`, `h2 -> h2`, `h3 -> h3`, `code -> code`, 나머지 `p`)를 자동 선택하며 `asChild` 오버라이드를 지원합니다.
