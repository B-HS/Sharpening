# 결정 기록 — `CodeBlock` 가로 스크롤을 `VirtualScroll`로

- **일자**: 2026-12-17
- **요청**: "markdown 의 code block에서, 가로로 스크롤이 생기는경우에도 virtual-scroll을 적용하게해줘 지금은 브라우저의 scroll이뜨네. 기술적으로 먼저 가능한지 파악하고 적용하면될거야" (bblog 운영 화면을 보고 한 요청)

## 가능한지

가능합니다. `CodeBlock`은 서버 컴포넌트이고 `VirtualScroll`은 `children`을 그대로 그리는 클라이언트 컴포넌트라, 감싸도 코드 글자는 서버가 그린 HTML 로 남습니다.

## 결정

1. 본문을 `VirtualScroll orientation='horizontal'`로 감싸고 `pre`는 `w-max min-w-full`로 내용 폭을 가집니다. `Markdown`의 코드 블록은 `CodeBlock`을 쓰므로 함께 바뀝니다.
2. `enableDragSwipe={false}`: 코드는 마우스로 끌어 선택하는 본문입니다. 켜 두면 선택 대신 스크롤이 됩니다.
3. `enableWheelHorizontal={false}`: 코드 블록은 글 흐름 안에 여러 번 놓입니다. 켜 두면 세로 휠이 블록마다 가로 이동으로 바뀌어 글을 내려 읽을 수 없습니다.
4. `alwaysVisible`은 쓰지 않습니다. 막대(`6px`)는 `pre`의 아래 여백(`12px`) 안에 나타나 코드 줄을 덮지 않고, 블록 높이도 그대로입니다.
5. 루트에 `isolate`: 막대의 층(`--sp-z-scroll-indicator` `40`)이 고정 헤더(`30`)보다 높아, 가두지 않으면 블록이 헤더 아래로 지나갈 때 막대가 헤더 위에 뜹니다.
6. `dir='ltr'`은 `pre`에서 스크롤 영역을 감싼 요소로 옮깁니다. 스크롤 요소가 RTL 을 물려받으면 시작점이 오른쪽이 됩니다.

## 바꾸지 않은 것

- `Editor` 입력 영역의 가로 스크롤은 브라우저 스크롤바 그대로입니다. 요청 범위가 코드 블록이었습니다.
- `Table`은 이 결정 당시 브라우저 스크롤바 그대로였고, 이후 같은 방식으로 바꿨습니다(`docs/acknowledge/2026-12-17-table-virtual-scroll.md`). 코드와 달리 방향을 고정하지 않습니다.

## 확인

- E2E `interaction/code-block-scroll.e2e.ts` 7건: 넘치는 블록만 막대 표시, 브라우저 스크롤바 숨김, 막대가 마지막 줄을 덮지 않음, 막대 끌기, 세로 휠의 문서 스크롤, 드래그의 글자 선택, 고정 헤더 아래 층 순서, RTL 시작 위치, 첫 HTML 의 코드 글자.
- 글자 선택은 수정 전 마크업과 같은 화면에서 `1px` 간격 80곳을 비교해 결과가 같았습니다. Playwright 마우스 좌표가 소수이면 수정 전 마크업에서도 첫 드래그가 선택되지 않을 수 있어, 스펙은 정수 좌표를 씁니다.
