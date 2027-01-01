# 컴포넌트 명세 — AI · 대화 · 관측 (13종)

대상: `attachment`, `bubble`, `command`, `marker`, `message`, `message-scroller`, `questionnaire`, `trace`, `trace-waterfall`, `time-series-chart`, `sparkline`, `heatmap`, `flame-graph`.

## 공통 불변식

- AI 인터페이스에서도 장식 그라데이션·말풍선 둥근 꼬리·큰 반경을 금지합니다.
- 모든 타임스탬프·파일 크기·스팬 지속 시간(`ms`)은 `font-mono tabular-nums`.
- `Bubble`, `Message`, `Marker`, `Trace`, `Sparkline`은 Server Component이며, 상호작용이 있는 `Attachment`, `MessageScroller`, `Command`, `Questionnaire`, `TraceWaterfall`, `TimeSeriesChart`, `Heatmap`, `FlameGraph`는 `'use client'` 모듈로 분리되어 있습니다.
- **문구**: 컴포넌트가 스스로 그리는 글자와 접근성 이름은 `labels`(`SharpeningLabels`의 묶음)와 `LocaleProvider`로 바꿉니다. 넘기지 않으면 기본 문구가 나옵니다. 우선순위와 예는 `docs/adapters/nextjs-shadcn.md` 5절입니다.

## 1. Message · Bubble · Message Scroller · Attachment (`message`, `bubble`, `message-scroller`, `attachment`)

- `Message`: `author` + `timestamp`(`font-mono tabular-nums`) 헤더 + `Bubble` 본문 + 선택적 `footer`.
- `Bubble`: `roleVariant` 3종 — `user`(`bg-muted`), `assistant`(`bg-card`), `system`(`border-s-2 border-s-signal bg-sidebar font-mono text-2xs`, 강조선은 글이 시작하는 쪽).
- `MessageScroller`: 내부 스크롤 컨테이너 + 끝 쪽 아래(LTR 오른쪽 아래 · RTL 왼쪽 아래) 최신 메시지 이동 버튼(`shadow-md`, `28px`, `inset-e-3 bottom-3`, 굵은 포인터에서 중앙 `44px` 터치 영역). 스크롤 영역은 `p-3 pb-13`으로, 아래 패딩 `52px`(버튼 오프셋 `12` + 버튼 `28` + 간격 `12`)가 목록 끝까지 스크롤했을 때 마지막 내용을 버튼 위 `12px`에서 끝내고 굵은 포인터의 터치 영역(버튼 위 `8px`까지)도 내용에 닿지 않게 합니다(`docs/ai/RULES.md` 7절, `docs/bug/2026-12-04-message-scroller-button-covers-last-content.md`). 스크롤 도중에는 내용이 버튼 아래를 지나갑니다.
- `MessageScroller` 문구: `labels`(`messageScroller` 묶음의 `scrollToLatest`, 기본 `최신 메시지로 이동`)로 이동 버튼의 접근성 이름을 바꿉니다.
- `Attachment`: `'use client'` 선언으로 `onRemove` 콜백 유무와 관계없이 안전하게 렌더링되며, `16px` 제거 버튼은 칩 끝 쪽 패딩으로 `2px` 당겨 붙고(`-me-0.5`) `COARSE_POINTER_TOUCH_TARGET`으로 굵은 포인터에서 중앙 `44px` 터치 영역을 가집니다(예전 `-inset-2.5`는 `36px`). 칩(`28px`)을 `flex-wrap`으로 여러 줄에 늘어놓는 묶음은 굵은 포인터에서 줄 중심 거리가 `44px` 이상이 되도록 `pointer-coarse:gap-y-4`(`28 + 16`)를 줍니다. 줄 간격이 `gap-1.5`면 위아래 칩의 제거 버튼 터치 영역이 겹쳐 아래 줄 첨부가 대신 제거됩니다(`/examples/ai-workbench` 입력 폼, `docs/bug/2026-12-04-attachment-row-touch-targets-overlap.md`).
- `Attachment` 문구: `labels`(`attachment` 묶음의 `remove`, 기본 `{name} 제거`)로 제거 버튼의 접근성 이름을 바꿉니다. `{name}`은 파일 이름입니다.

## 2. Trace & Marker (`trace`, `marker`)

- `Trace`: OpenTelemetry / 에이전트 실행 스팬 워터폴. 3열 고정 격자(`Span | Timeline (totalMs) | Duration`). `depth`별 `12px` 시작 쪽 들여쓰기(`paddingInlineStart`), `Duration` 열은 줄 끝 쪽 정렬(`text-end`), 상태별 막대 색상(`ok: bg-foreground`, `warn: bg-warning`, `error: bg-destructive`).
- `Trace` 문구: `labels`(`trace` 묶음의 `span` · `timeline` · `duration`)로 머리 행의 열 이름을 바꿉니다. Server Component 라 `LocaleProvider`를 읽지 않습니다.
- `Marker`: `size-1.5` 완전 직각(`rounded-none`) 상태 점 + `text-2xs font-medium tabular-nums` 라벨.

## 3. Command & Questionnaire (`command`, `questionnaire`)

- `Command`: `role='combobox'` 검색창 + `role='listbox'`/`role='option'` 그룹 목록. 목록은 `VirtualScroll`(`max-h-64`)로 스크롤합니다. 항목 행은 다른 메뉴와 같은 `h-7`(`28px`) `items-center leading-none`으로 고정되어 `Kbd` 단축키 유무와 관계없이 높이가 같고, 입력 줄(`h-9`)과 그룹 제목 높이는 별도입니다. 검색창은 테두리가 없으므로 입력 줄의 아래 선이 `focus-within:border-ring`으로 포커스를 표시합니다. `ArrowDown` / `ArrowUp` 항목 이동, `Enter` 즉시 실행, `Escape` 검색어 초기화 및 닫기(`onEscape`) 키보드 제어를 내장합니다. `Escape`는 검색어가 있으면 검색어만 지우고, 비어 있을 때 `onEscape`를 부릅니다. Radix `Popover` · `Dialog` 안에 둘 때는 Radix 의 `document` 캡처 리스너가 먼저 닫아 버리므로, 호스트의 `onEscapeKeyDown`에서 이벤트 대상이 값이 있는 `input`이면 `preventDefault`합니다(`/examples/ai-workbench`의 `WorkbenchToolbar`).
- `Command` 문구: `labels`(`command` 묶음의 `placeholder` · `list` · `emptyMessage`)로 바꿉니다. `placeholder` 속성을 함께 넘기면 그 속성을 씁니다. `ESC` 표시는 고정입니다.
- `Questionnaire`: `<fieldset>` 기반 선택 카드 목록. 모바일(`< 768px`)에서는 터치 조작을 위해 상하 1열(`grid-cols-1`)로 쌓고, 태블릿·PC(`md:grid-cols-2`)에서는 좌우 병렬로 배치합니다. 선택 항목은 `border-border bg-foreground text-background`로 반전되며 호버 시에는 배경만 미세하게 변합니다.

## 4. Time Series Chart · Sparkline · Heatmap (`time-series-chart`, `sparkline`, `heatmap`)

- 차트 라이브러리를 쓰지 않는 SVG 입니다. 선은 모두 `1px`이고 색은 `tone`으로만 고릅니다. 표면과 바깥 테두리는 감싸는 카드가 소유합니다.
- `TimeSeriesChart`: 선 · 면 · 막대와 쌓기를 지원합니다. 값이 없는 구간(`null`)은 잇지 않습니다. 포인터나 좌우 방향키로 시각을 고르면 그 시각의 값을 큰 순서로 보이고, `onRangeSelect`를 넘기면 끌어서 시간 범위를 고릅니다. 기준선(`thresholds`)과 눌러서 여는 표식(`markers`)을 둘 수 있습니다.
- `Sparkline`: 표의 행이나 카드에 넣는 축 없는 작은 추이입니다. 숫자를 반드시 글자로 함께 둡니다.
- `Heatmap`: 열은 시간, 행은 값의 구간입니다. 진하기는 값의 제곱근에 비례해 작은 값도 보입니다.
- 폭을 잰 뒤에 그리므로 서버가 만든 첫 화면에는 높이만 잡힌 빈 자리가 있습니다.

## 5. Trace Waterfall · Flame Graph (`trace-waterfall`, `flame-graph`)

- `TraceWaterfall`: 부모와 자식으로 이어진 작업을 접고 펴는 표입니다. 보이는 행만 그려 작업이 수천 개여도 됩니다. 높이는 부모가 정하고 안에서 스크롤합니다. 짧고 바뀌지 않는 목록에는 Server Component인 `Trace`를 씁니다.
- `TraceWaterfall` 키보드: 위아래로 행을 고르고, 왼쪽으로 접거나 부모로 가고, 오른쪽으로 펴거나 첫 자식으로 갑니다.
- `FlameGraph`: 위가 뿌리인 프로파일입니다. 누르면 그 아래만 크게 보이고 `처음으로`로 돌아옵니다. 너무 작아 보이지 않는 조각은 그리지 않습니다.
