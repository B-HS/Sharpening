# 결정 기록 — `Textarea` · `Command` · `Combobox` · `DatePicker` 안쪽 스크롤을 `VirtualScroll`로

- **일자**: 2026-12-30
- **요청**: "sharpening의 디자인시스템을쓴다면 무조건 Virtual scroll이 사용되어야해". gumyo.net 의 사이트를 모두 바꾼 뒤, 스크롤이 컴포넌트 안에 있어 사이트에서 바꿀 수 없던 네 컴포넌트가 대상입니다.

## 결정

1. `Command` · `Combobox`의 목록과 `DatePicker`(`hasDateInput`)의 팝오버 본문을 `VirtualScroll`로 감쌉니다. 최대 높이는 뷰포트(`max-h-64` · `max-h-48` · 남은 화면 높이)에, 안쪽 여백은 `role='listbox'` 요소에 둡니다. 겉의 크기는 그대로입니다.
2. `Textarea`는 감싸지 않습니다. 사용처가 `className`으로 `flex-1`, `min-h-*`, `max-h-*`, `field-sizing-content`처럼 배치와 크기를 `<textarea>`에 주고 있어, 감싸면 그 클래스가 듣지 않습니다. 막대를 `<textarea>` 바로 앞의 형제로 두고 CSS 앵커 위치(`anchor-name`, `position-anchor`, `anchor-size()`)로 겹칩니다.
    - 뒤가 아니라 앞에 두는 이유: Tailwind CSS v4 의 `space-y-*` · `divide-y`는 마지막이 아닌 자식에 여백과 선을 줍니다. 뒤에 두면 마지막 자식이던 `<textarea>`에 여백과 선이 생깁니다.
    - `anchor-name`은 클라이언트에서 `<textarea>`의 `style`에 직접 씁니다. `ref`와 `style` 속성은 사용처의 것이라 가로채지 않습니다.
    - 앵커 위치를 지원하지 않는 브라우저에서는 막대를 그리지 않고 브라우저 스크롤바를 숨기지 않습니다(`@supports`).
    - 크기 조절 손잡이가 있으면(`resize`가 `none`이 아니면) 막대의 아래 끝을 `16px` 올려 손잡이를 가리지 않습니다.
3. 막대는 자리를 예약하지 않고 겹칩니다. 트랙의 빈 자리는 포인터를 받지 않아 줄 끝의 `Kbd` · 체크와 글을 그대로 누를 수 있습니다(`internal/overlay-track.ts`). 대신 트랙을 눌러 건너뛸 수 없습니다.
4. `VirtualScroll`의 숨기는 타이머를 다시 그릴 때마다 지우지 않습니다. `Combobox`는 방향키를 누를 때마다 다시 그려져, 고치지 않으면 막대가 남습니다.

## 감수한 점

- `<textarea>` 자체를 `absolute` · `fixed`로 두면 앞선 형제가 그 요소를 앵커로 쓸 수 없어 막대가 놓이지 않습니다. 감싼 요소에 위치를 줍니다.
- 스크롤되는 조상이 `position: static`이면 일부만 보이는 `<textarea>`의 막대가 그 조상의 경계에서 잘리지 않습니다. 조상에 `relative`를 둡니다(`VirtualScroll`의 뷰포트에는 `viewportClassName='relative'`).

## 바꾸지 않은 것

- `Sidebar` · `ArticleFilter` · `Editor` · `MessageScroller`의 안쪽 스크롤과 순수 CSS `.sp-textarea`. 이번 요청의 네 컴포넌트가 아닙니다.

## 확인

- E2E `interaction/inner-scrollbars.e2e.ts` 5건.
- 바꾸기 전과 같은 예시 화면(`flex-1`, `divide-y`, `space-y-3`, `field-sizing-content`, 스크롤되는 칸 안)에서 `Textarea` 6개, `Command`, `Combobox`와 `DatePicker` 팝오버의 위치와 크기가 같았습니다.
