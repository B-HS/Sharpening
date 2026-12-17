# 결정 기록 — `Table` 가로 스크롤을 `VirtualScroll`로

- **일자**: 2026-12-17
- **요청**: `CodeBlock`에 한 일(`docs/acknowledge/2026-12-17-code-block-virtual-scroll.md`)을 `Table`(`packages/shadcn/components/table.tsx`)에도 적용. 순수 CSS `.sp-table`은 대상이 아닙니다.

## 결정

1. 표를 `VirtualScroll orientation='horizontal'`로 감쌉니다. `Table`은 서버 컴포넌트로 남고, 표는 `children`이라 표 글자는 서버가 그린 HTML 에 들어 있습니다. `Markdown` 표와 `DataTable`은 `Table`을 쓰므로 함께 바뀝니다.
2. `enableDragSwipe={false}`: 표 글자는 끌어서 선택할 수 있어야 합니다.
3. `enableWheelHorizontal={false}`: 표는 글 흐름 안에 여러 번 놓입니다. 세로 휠은 문서를 스크롤합니다.
4. 래퍼 `data-slot='table-container'`는 맨 바깥에 그대로 둡니다. 클래스는 `relative w-full overflow-x-auto overflow-y-hidden`에서 `isolate w-full`로 바뀌고, 스크롤되는 요소는 그 안의 `virtual-scroll-viewport`입니다. `Table`은 서버 컴포넌트라 `targetRef`로 래퍼를 스크롤 요소로 지정할 수 없고, `VirtualScroll`의 뷰포트에는 `data-slot`을 줄 수 없습니다.
5. `viewportClassName='relative'`: 셀 안 `sr-only` 같은 절대 위치 요소가 스크롤 요소 안에서 잘리게 합니다(`docs/ai/PITFALLS.md` Y-15). 없으면 이 요소의 기준이 `VirtualScroll` 루트가 되어 잘리지 않고 문서 가로 넘침을 만들 수 있습니다.
6. 래퍼의 `isolate`: 막대의 층(`--sp-z-scroll-indicator` `40`)이 고정 헤더(`30`)보다 높아, 가두지 않으면 표가 헤더 아래로 지나갈 때 막대가 헤더 위에 뜹니다. 표 안에 `z-index`를 가진 비포털 요소가 있어도 표 안에서만 쌓입니다. 사용처를 확인했을 때 표 안의 `sticky` 요소는 없고, 팝오버 · 메뉴는 포털로 그려져 영향이 없습니다.
7. 막대와 마지막 행: `alwaysVisible`이나 아래 여백을 쓰지 않고 마지막 행 셀의 아래 패딩에 맡깁니다. 썸은 높이 `6px`에 트랙 아래 끝에서 `2px` 떨어져 위쪽 끝이 표 아래 끝에서 `8px`이고, `TableCell`의 아래 패딩도 `8px`(`py-2`)라 글자를 덮지 않습니다. 고른 이유는 아래와 같습니다.
    - 넘치지 않는 표의 높이와 모양이 그대로입니다. `alwaysVisible`은 모든 표에 `pb-3`을 더합니다.
    - 넘칠 때만 여백을 더하는 방법(`data-scrollable`을 보는 `:has` 선택자)은 하이드레이션 뒤에 표 높이가 `12px` 늘어 아래 내용이 밀리고, 넘치는 표에만 빈 띠가 생깁니다.
    - 남는 위험: 사용처가 셀의 세로 패딩을 `8px`보다 줄이면 넘치는 표에서 막대가 마지막 행 글자 아래쪽에 겹칠 수 있습니다. 내용 문서의 사용 지침에 적었습니다.
8. 방향은 고정하지 않습니다. 표는 문서 방향을 따르므로 `dir='ltr'`을 주지 않습니다.
9. `VirtualScroll`의 RTL 처리: 확인해 보니 다루지 못했습니다. RTL 뷰포트의 `scrollLeft`는 `-max ~ 0`인데 썸 계산이 `0 ~ max`로 잘라, 썸이 늘 왼쪽 끝에 머물고 썸 끌기 · 트랙 클릭이 움직이지 않았습니다. 브라우저 스크롤바였던 지금보다 나빠지므로 `VirtualScroll`에서 고쳤습니다. 뷰포트의 계산된 `direction`으로 범위(`LTR 0 ~ max`, `RTL -max ~ 0`)를 정하고 썸 위치 · 끌기 · 트랙 클릭 · 관성 · 휠 변환이 이 범위를 씁니다. LTR 의 계산 결과는 같습니다. `window` 모드의 가로 위치는 대상이 아닙니다.

## 함께 고친 사용처

- 쇼케이스 `component-doc-section.tsx`와 `skills-guide.tsx`가 `[data-slot=table-container]:focus-visible`에 안쪽 윤곽선(`-outline-offset-1`)을 걸고 있었습니다. 포커스를 받는 스크롤 요소가 뷰포트로 바뀌어 선택자를 `[data-slot=table-container] [data-slot=virtual-scroll-viewport]:focus-visible`로 옮겼습니다.

## 바꾸지 않은 것

- 순수 CSS `.sp-table`.
- `skills-guide.tsx`의 `[&_pre:focus-visible]`는 `CodeBlock` 변경 뒤 스크롤 요소가 `pre`가 아니게 되어 맞지 않을 수 있습니다. 이번 범위 밖이라 그대로 두었습니다.

## 확인

- E2E `interaction/table-scroll.e2e.ts` 7건(`/components/table`, `380x812`): 넘치는 표만 막대 표시와 넘치지 않는 표의 높이, 문서 가로 넘침 없음, 막대가 마지막 행 글자를 덮지 않음, 막대 끌기, 세로 휠의 문서 스크롤, 드래그의 글자 선택, 고정 헤더 아래 층 순서, RTL 시작 위치와 썸 끌기, 첫 HTML 의 표 글자.
