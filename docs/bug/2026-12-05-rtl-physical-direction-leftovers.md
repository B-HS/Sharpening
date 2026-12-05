# RTL — `/examples/ai-workbench` 전환 화면에 남아 있던 물리 방향 배치

## 대상 파일

- `apps/showcase/src/features/ai-workbench/agent-session-panel.client.tsx` (보조 바 패딩)
- `packages/shadcn/components/bubble.tsx` (`system` 변형 강조선)
- `packages/shadcn/components/code-block.tsx` (코드 본문 방향)
- 앞선 기록: `docs/bug/2026-12-04-tabs-rtl-trigger-border.md`, `docs/bug/2026-12-04-button-group-input-group-rtl-separator.md`

## 확인 방법

- `/components/direction`(같은 내용의 `ltr` · `rtl` 영역)과 `/examples/ai-workbench`(`텍스트 방향 전환` 전후)에서 세로선(좌우 보더, 폭 `1px` 요소)의 위치를 모아, RTL 화면의 선이 LTR 화면을 좌우로 뒤집은 위치와 같은지 비교했습니다(`380` · `768` · `1440`). 맞닿은 평행선 스캔도 함께 돌렸습니다.

## 증상

- `/components/direction`: 차이 `0`건, 맞닿은 평행선 `0`건. 고칠 것이 없었습니다.
- `/examples/ai-workbench` RTL: 맞닿은 평행선은 `0`건이지만 뒤집힌 위치와 다른 선이 세 묶음 있었습니다.
    1. 보조 바 도구 묶음(`Ctrl+K`, 방향 전환)이 화면 왼쪽 끝에서 `14px` 떨어져 놓였습니다. 마지막 셀 왼쪽에 닫는 선이 없고 빈 띠가 남았으며, 반대쪽 제목은 화면 오른쪽 끝에 여백 없이 붙었습니다.
    2. `Bubble` `system` 변형의 `2px` 강조선이 글이 시작하는 오른쪽이 아니라 왼쪽에 남았습니다.
    3. `MessageScroller`의 `최신 메시지로 이동` 버튼이 오른쪽 아래에 그대로 있었습니다(아래 '남은 범위').
- 선은 아니지만 같은 화면에서 `CodeBlock`의 코드가 양방향 재배열로 깨졌습니다(`} = export const sharpeningRule`, `,'radiusStructure: '0px`).

## 원인

1. 보조 바가 `pr-0 pl-3.5`(물리 방향 패딩)라, RTL에서 순서가 뒤집혀도 패딩은 왼쪽에 남았습니다.
2. `border-l-2 border-l-signal`(물리 방향 보더)입니다.
3. `CodeBlock`의 `pre`가 주변 방향을 물려받았습니다. 코드는 문서 방향과 상관없이 왼쪽에서 오른쪽으로 읽습니다.

## 해결

1. 보조 바를 `ps-3.5 pe-0`으로 바꿨습니다.
2. `Bubble` `system` 변형을 `border-s-2 border-s-signal`로 바꿨습니다. LTR 계산값은 그대로입니다.
3. `CodeBlock`의 `pre`에 `dir='ltr'`을 줬습니다. 헤더(언어, 파일 이름, 복사 버튼)는 주변 방향을 따릅니다.

수정 후 측정: `/examples/ai-workbench` RTL에서 뒤집힌 위치와 다른 선은 `MessageScroller` 버튼의 좌우 보더뿐입니다(`380` · `768` · `1440`). 맞닿은 평행선 `0`건.

## 남은 범위

- `MessageScroller`의 이동 버튼(`absolute right-3`)은 RTL에서도 오른쪽 아래에 있습니다. 선 문제가 아니라 배치 정책이라 바꾸지 않았습니다.
- `Bubble` `system` 변형의 `2px` 선 굵기는 상태색 강조선 정책(미결)에 속해 그대로 뒀습니다.
- 두 화면 밖에서 물리 방향 클래스를 쓰는 컴포넌트(`ArticleFilter`, `Editor`, `Attachment`의 `-mr-0.5`, `Trace`의 `text-right`, `Accordion` · `Questionnaire`의 `text-left`, `NavigationMenu`의 `border-r`과 `left-0` 등)는 확인하지 않았습니다.

## 후속 수정 (2026-12-05) — 같은 패턴이 남아 있던 컴포넌트와 `.sp-*` 클래스

### 증상

- 구분선 결함을 `TabsTrigger`, `ButtonGroup`, `InputGroupAddon`에서만 고쳤고, 같은 패턴(셀마다 물리 방향 한쪽 선 + `last:` · `first:`로 말단 선 제거, 한쪽 패딩)이 다른 컴포넌트와 순수 CSS에 남아 있었습니다. `dir='rtl'`에서는 셀이 오른쪽부터 놓이므로 첫 셀의 선이 묶음 외곽선과 맞닿아 `2px`가 되고, 왼쪽 끝 두 셀 사이에는 선이 없습니다(`docs/bug/2026-12-04-tabs-rtl-trigger-border.md`에서 같은 클래스 조합을 측정).
- `.sp-btn-group`은 버튼 겹침(`margin-left: -1px`)과 처음 · 마지막 버튼의 모서리 반경이 물리 방향이라, RTL에서 겹침이 바깥쪽에 걸려 `2px` 선이 되고 둥근 모서리가 안쪽 모서리에 붙습니다.

### 해결

물리 방향을 논리 방향으로만 바꿨습니다. LTR에서는 논리 속성이 같은 물리 속성으로 계산되고, 선택자와 명시도는 그대로라 계산값이 같습니다.

| 대상                                                                            | 수정 전                                                                                    | 수정 후                                                                                        |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| `ToggleGroupItem`                                                               | `border-r` · `last:border-r-0`                                                             | `border-e` · `last:border-e-0`                                                                 |
| `ToggleGroup` `flush`                                                           | `border-r-0 border-l`                                                                      | `border-e-0 border-s`                                                                          |
| `LinkGroup` 링크                                                                | `border-r` · `last:border-r-0`                                                             | `border-e` · `last:border-e-0`                                                                 |
| `UserCard` 통계 칸                                                              | `border-l` · `first:border-l-0`                                                            | `border-s` · `first:border-s-0`                                                                |
| `NavigationMenuTrigger` · `NavigationMenuLink`                                  | `border-r`, 드롭다운 안 `[&_[data-slot=navigation-menu-link]]:border-r-0`                  | `border-e`, `...:border-e-0`                                                                   |
| `MenubarTrigger`                                                                | `border-r`                                                                                 | `border-e`                                                                                     |
| `PaginationLink` · `PaginationEllipsis` `flush`                                 | `border-l`                                                                                 | `border-s`                                                                                     |
| `ArticleFilter` 카테고리 셀 · 검색 영역                                         | `border-r`, `lg:border-l`                                                                  | `border-e`, `lg:border-s`                                                                      |
| `Editor` 툴바 버튼 · 넘칠 때 마지막 선 · 보기 전환 묶음 · 보기 버튼 · 분할 경계 | `border-r`, `[&>*:last-child]:border-r-0`, `border-l`, `border-r`, `md:border-r`           | `border-e`, `...:border-e-0`, `border-s`, `border-e`, `md:border-e`                            |
| `Sidebar` 레일 경계 · 모바일 시트 헤더 · 닫기 셀                                | `border-r`, `pr-0 pl-3`, `border-l`                                                        | `border-e`, `ps-3 pe-0`, `border-s`                                                            |
| `ImageLightbox` 헤더 · 닫기 셀                                                  | `pr-0 pl-4`, `border-l`                                                                    | `ps-4 pe-0`, `border-s`                                                                        |
| `.sp-tab`, `.sp-tabs[data-variant='fitted'] > .sp-tab:last-child`               | `border-right`                                                                             | `border-inline-end`                                                                            |
| `.sp-segmented-item`(`:last-child` 포함), `.sp-segmented[data-variant='flush']` | `border-right`                                                                             | `border-inline-end`                                                                            |
| `.sp-btn-group`                                                                 | `margin-left: -1px`, `border-top-left` · `bottom-left` / `top-right` · `bottom-right` 반경 | `margin-inline-start: -1px`, `border-start-start` · `end-start` / `start-end` · `end-end` 반경 |
| `.sp-sidebar` 경계                                                              | `border-right`                                                                             | `border-inline-end`                                                                            |
| `.sp-page-header` 시작 패딩                                                     | `padding: 0 0 0 inset`                                                                     | `padding: 0; padding-inline-start: inset`                                                      |

- 사용처 덮어쓰기와의 관계(LTR 동일성 확인): Tailwind v4는 같은 층 안에서 논리 속성 유틸리티를 물리 속성 유틸리티보다 앞에 출력하고(`tailwindcss` 4.3.5의 속성 순서 `border-inline-start-width` · `border-inline-end-width` 다음 `border-right-width` · `border-left-width`), `tailwind-merge` 3.7.3은 `border-0` · `border-x-0`이 `border-s` · `border-e`를 지웁니다. 그래서 사용처가 물리 방향으로 덮어쓰던 곳의 LTR 결과가 같습니다: `/examples/paas-console` 집계 `ToggleGroup`의 `border-l-0 border-r`(오른쪽 선만), `/examples/tech-blog` 세로 `LinkGroup`의 `[&>a]:border-r-0`(명시도 `0,1,1`로 링크의 `border-e`를 이김).
- 통합 단계에서 쇼케이스 쪽을 맞췄습니다. 컴포넌트 문서 내용 파일의 클래스 설명(`toggle-group`, `link-group`, `navigation-menu`, `menubar`, `paginator`, `user-card`, `image-lightbox`, `sidebar`)을 `border-s` · `border-e`로 고쳤고, 바 셀 구분선 안내(`button`, `select`, `toggle`, `combobox`, `date-picker`, `alert-dialog`, `card`)도 `docs/ai/RULES.md` 4절과 같이 `border-s` · `border-e` · `ps-*` · `pe-*`로 바꿨습니다. 사용처 덮어쓰기도 논리 방향으로 바꿨습니다: `/examples/tech-blog`의 `[&>a]:border-e-0`, `/examples/paas-console`의 `border-s-0 border-e`(LTR 계산값 같음, `tailwind-merge` 결과 `border-y-0 ... border-s-0 border-e`).
- 안내 문구를 논리 방향으로 바꾼 문서의 데모 조립 코드도 같은 클래스로 맞췄습니다. 한 페이지 안에서 안내 문구는 `border-s`를 권하는데 '코드' 탭의 데모 소스는 `border-l`을 보여 주면 서로 어긋나기 때문입니다: `button-demo.tsx`(바 버튼 3개), `card-demo.tsx`(바 머리글 · 푸터 `ps-3 pe-0`, 바 버튼 2개), `select-demo.tsx`(바 안 `SelectTrigger`와 새로고침 버튼), `toggle-demo.client.tsx`, `combobox-demo.client.tsx`, `date-picker-demo.client.tsx`, `alert-dialog-demo.client.tsx`(바 버튼 2개)는 `border-s`, `sidebar-demo.client.tsx`의 `md:hidden` 열기 버튼은 `border-e`입니다. LTR 무대 기준 이미지는 바뀌지 않았습니다(전체 스위트 통과).

### 그대로 둔 물리 방향(같은 패턴이 아님)

- 화면 쪽이 정해진 배치: `SheetContent`의 `side='left' | 'right'` 경계, 닫기 버튼 `absolute right-3`과 그 자리를 비우는 `pr-11`(`Dialog` · `Sheet` · `Drawer`), `Select` · `NativeSelect`의 화살표 `right-2`와 `pr-7`, `DropdownMenu` 표시 `left-2`와 `pl-7`, `ArticleFilter` 검색 아이콘 `left-2.5`와 `pl-8`, `Editor` 자리 표시 문구 `left-3`, `GoToTop` · `MessageScroller` 버튼, `NavigationMenuContent`의 `left-0`과 가로 위치 보정. 아이콘과 패딩이 같은 물리 방향이라 RTL에서 겹치지는 않지만 거울 배치는 아닙니다. (해소: `SheetContent` `side`와 `GoToTop`을 뺀 나머지는 아래 '후속 수정' 절에서 논리 방향으로 바꿈)
- 상태색 강조선: `Alert` · `Toaster` · `Markdown` 콜아웃과 인용 · `.sp-alert` · `.sp-toast`의 `border-l-4`(`border-left-width: 4px`). `Bubble` `system`만 `border-s-2`이고, 강조선 정책(미결)과 함께 정합니다. (해소: 아래 '후속 수정' 절, 강조선은 시작 쪽)
- 칩 · 배지 한쪽 여백: `ArticleFilter`의 `ACTIVE TAGS` `mr-1`과 태그 배지 `pr-1`, `Attachment` 제거 버튼 `-mr-0.5`. (해소: 아래 '후속 수정' 절)
- `ScrollArea` 세로 막대의 투명 `border-l`(Radix가 RTL에서 막대를 왼쪽으로 옮김), 글자 정렬 `text-left` · `text-right`. (글자 정렬은 해소: 아래 '후속 수정' 절과 `docs/bug/2026-12-05-showcase-rtl-physical-direction.md`. `ScrollArea` 막대는 남음)
- 쇼케이스 데모 조립 코드의 바 셀 한쪽 선 중 안내 문구가 물리 방향을 그대로 설명하는 문서의 데모(`apps/showcase/src/features/component-demo/*`의 `tooltip`, `dropdown-menu`, `sheet`, `collapsible`, `breadcrumb`, `marker`, `spinner`, `scrollbar-toc`, `hover-card`, `scroll-area`, `data-table`, `markdown`)와 예시 화면 · 사이트 셸의 같은 패턴(`console-shell.client.tsx` · `component-doc-shell.client.tsx`의 `md:hidden` 열기 버튼 `border-r`, `workspace-members-card.client.tsx` · `deployment-explorer.client.tsx`의 바 `pr-0 pl-3`, 랜딩 · 예시 목록의 `pr-0 pl-4`와 `border-l` 등). LTR 화면만 보여 주는 코드라 페이지 안 문구와 어긋나는 곳만 고쳤고, 나머지 일괄 변환은 `docs/ai/RULES.md` 4절 규칙 적용 범위를 정할 때 함께 합니다. (해소: 사용자 결정 3에 따라 일괄 변환, `docs/bug/2026-12-05-showcase-rtl-physical-direction.md`)
- 끝으로 미는 자동 여백과 목록 들여쓰기(통합 단계 RTL 측정에서 확인): `CardAction`의 `ml-auto`, `DropdownMenuShortcut` · `MenubarShortcut`의 `ml-auto`, `DataTable` `align: 'right'` 열의 `ml-auto`, `Markdown` 체크 목록 항목의 `-ml-5`(목록 `pl-5`와 짝). `/components/card` 무대를 RTL로 뒤집으면 `CardAction`의 `bar-icon` 버튼이 머리글 끝이 아니라 제목 바로 옆(LTR 거울 위치 `64px` 대신 `261.5px`)에 놓입니다. 선 자체는 버튼의 시작 쪽에 있어 이중 선은 생기지 않습니다. 여백 · 들여쓰기는 이번 지적(구분선)의 패턴 밖이라 고치지 않았고, 남은 RTL 정책 결정과 함께 `ms-auto` · `-ms-5` + `ps-5`로 바꿀지 정합니다. (해소: 아래 '후속 수정' 절)

### 확인 (통합 단계, macOS Chromium)

- `/components/direction`(`ToggleGroup` · `ButtonGroup` 데모 추가 뒤), `380` · `1440`: 두 묶음 모두 높이 `32px`, 외곽 `1px`, 왼쪽 끝 셀 왼쪽 선 `0`, 오른쪽 끝 셀 오른쪽 선 `0`, 이웃 셀 사이 선 합 `1px`입니다. RTL 오른쪽 끝 셀은 `border-left-width` `1px` · `border-right-width` `0`이고, RTL 셀 위치와 선은 LTR을 좌우로 뒤집은 값과 같습니다.
- 무대(`[data-slot='component-doc-stage']`)에 `dir='rtl'`을 주고(무대 안 Radix 루트의 `dir`도 `rtl`로 바꿈) 세로선을 모아 LTR 거울상과 비교했습니다(`1440`). `link-group` · `user-card` · `navigation-menu` · `menubar` · `pagination` · `article-filter` · `sidebar`와 연 `ImageLightbox` 표면은 차이 `0`건, 맞닿은 평행선 `0`건입니다. 데모 코드를 맞춘 `button` · `select` · `toggle` · `combobox` · `date-picker` · `alert-dialog` 무대도 차이 `0`건, 맞닿은 평행선 `0`건입니다. `card` 무대는 맞닿은 평행선 `0`건이고, 차이는 `CardAction`의 `ml-auto` 때문에 버튼 위치가 달라진 `1`건뿐입니다(위 '그대로 둔 물리 방향').
- 처음 측정에서 데모 조립 코드의 물리 방향 선 3곳이 RTL 이중 선을 만들었습니다: `link-group-demo.tsx`의 `flush` 바 래퍼 `border-l`, `editor-demo.client.tsx` 머리 바 버튼 2개의 `border-l`. `border-s`로 바꿔 차이와 맞닿은 평행선이 `0`건이 됐고, LTR 무대 기준 이미지는 바뀌지 않았습니다.
- `editor`에 남는 차이는 정책상 예외입니다: 마크다운 인용의 상태색 강조선(`border-l-4`, 아래 '그대로 둔 물리 방향')과, RTL 문단 안 LTR 인라인 코드가 양방향 재배열로 놓이는 위치(구분선이 아님).
- 순수 CSS(`packages/css/dist/sharpening.css`, 고정 HTML): `.sp-tabs[data-variant='fitted'] > .sp-tab`, `.sp-segmented`(기본 · `flush`), `.sp-btn-group > .sp-btn`의 LTR 계산값(선 · 바깥 여백 · 모서리 반경 · 위치)이 `7560c24` CSS와 같고, RTL은 그 거울상이며 맞닿은 평행선 `0`건입니다. RTL `.sp-btn-group`의 둥근 모서리는 오른쪽 끝 첫 버튼의 위 · 아래 오른쪽과 왼쪽 끝 마지막 버튼의 위 · 아래 왼쪽에만 있습니다.
- 측정 스크립트: `/private/tmp/claude-501/s/266993026106/scratchpad/fix5-integrate2/verify/checks.verify.ts`(임시 경로, 저장소 밖).

## 후속 수정 (2026-12-05) — 정책 결정 1 · 2 적용: 패키지의 한쪽 밀기 · 들여쓰기 · 강조선 · 표면 안 배치

`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md`의 사용자 결정 1(한쪽으로 미는 여백 · 들여쓰기는 쓰기 방향을 따름)과 2(상태색 강조선은 시작 쪽, 표면 안 한쪽 배치는 거울 배치)를 `packages/shadcn`과 `packages/css`에 적용했습니다.

### 증상

- 위 '그대로 둔 물리 방향'의 끝으로 미는 자동 여백 · 목록 들여쓰기 · 칩 한쪽 여백 · 상태색 강조선 · 표면 안 한쪽 배치가 `dir='rtl'`에서도 LTR 과 같은 물리 쪽에 남았습니다. 예: `/components/card` 무대를 RTL로 뒤집으면 `CardAction` 버튼이 머리글 끝이 아니라 제목 바로 옆에 놓입니다(통합 단계 측정, LTR 거울 위치 `64px` 대신 `261.5px`). 닫기 버튼은 RTL 제목이 시작하는 오른쪽 위에, 경고 · 토스트 막대는 글이 끝나는 왼쪽에 놓입니다.
- 같은 검색에서 `Table`의 기본 머리글 정렬 `text-left`가 RTL에서 셀 글자(시작 쪽 = 오른쪽)와 반대쪽에 섭니다.

### 원인

- 물리 방향 유틸리티(`ml-auto`, `pl-*` · `pr-*`, `-ml-*` · `-mr-*`, `left-*` · `right-*`, `border-l-*`, `text-left` · `text-right`)와 순수 CSS 물리 속성(`border-left-*`, `text-align: left`)은 쓰기 방향과 상관없이 같은 화면 쪽에 붙습니다.

### 해결

물리 방향을 논리 방향으로만 바꿨습니다. 위치는 Tailwind 4.2부터 권장하는 `inset-s-*` · `inset-e-*`를 씁니다(`start-*` · `end-*`는 4.2.0에서 폐기 예정). LTR 에서는 논리 속성이 같은 물리 속성으로 계산되고, Tailwind 4.3.5는 같은 층에서 논리 속성 유틸리티를 물리 속성 유틸리티보다 앞에 출력하므로(`inset-inline-end` 다음 `right`, `margin-inline-start` 다음 `margin-left`, `padding-inline-end` 다음 `padding-right`) 사용처의 물리 방향 덮어쓰기도 LTR 결과가 같습니다.

| 대상                                                                                                   | 수정 전                                       | 수정 후                                                           |
| ------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------------- |
| `CardAction`, `DropdownMenuShortcut`, `MenubarShortcut`                                                | `ml-auto`                                     | `ms-auto`                                                         |
| `Markdown` 목록 · 체크 항목                                                                            | `pl-5` · `-ml-5`                              | `ps-5` · `-ms-5`                                                  |
| `Trace` 깊이 들여쓰기                                                                                  | `style.paddingLeft`                           | `style.paddingInlineStart`                                        |
| `ArticleFilter` `ACTIVE TAGS` · 태그 배지                                                              | `mr-1` · `pr-1`                               | `me-1` · `pe-1`                                                   |
| `Attachment` 제거 버튼                                                                                 | `-mr-0.5`                                     | `-me-0.5`                                                         |
| `Alert`, `Toaster`, `Markdown` 인용 · 콜아웃                                                           | `border-l-4`, `border-l-<색>`                 | `border-s-4`, `border-s-<색>`                                     |
| `.sp-alert`, `.sp-toast`(변형 포함)                                                                    | `border-left-width` · `border-left-color`     | `border-inline-start-width` · `border-inline-start-color`         |
| `Dialog` · `Sheet` 닫기 버튼과 헤더                                                                    | `right-3`, `...:pr-11`                        | `inset-e-3`, `...:pe-11`                                          |
| `Drawer` 닫기 버튼과 헤더                                                                              | `right-3`, `pr-11 pb-3 pl-4`                  | `inset-e-3`, `ps-4 pe-11 pb-3`                                    |
| `Toaster` 닫기 버튼과 토스트 패딩                                                                      | `right-2`, `pr-10`                            | `inset-e-2`, `pe-10`                                              |
| `DropdownMenuCheckboxItem` · `DropdownMenuRadioItem`                                                   | 표시 `left-2`, 행 `pr-2 pl-7`                 | 표시 `inset-s-2`, 행 `ps-7 pe-2`                                  |
| `SelectItem`                                                                                           | 표시 `right-2`, 행 `pr-7 pl-2`                | 표시 `inset-e-2`, 행 `ps-2 pe-7`                                  |
| `NativeSelect`                                                                                         | 화살표 `right-2`, `select` `pr-7 pl-2.5`      | 화살표 `inset-e-2`, `select` `ps-2.5 pe-7`                        |
| `ArticleFilter` 검색                                                                                   | 아이콘 `left-2.5`, 입력 `pl-8`                | 아이콘 `inset-s-2.5`, 입력 `ps-8`                                 |
| `Editor` 자리 표시 문구                                                                                | `left-3`                                      | `inset-s-3`                                                       |
| `MessageScroller` 이동 버튼                                                                            | `right-3`                                     | `inset-e-3`                                                       |
| `NavigationMenuContent`                                                                                | `left-0`, 가로 보정 `style.left`              | `inset-s-0`, `style.insetInlineStart`(RTL 은 항목 오른쪽 끝 기준) |
| `TableHead`, `AccordionTrigger`, `Combobox` · `Command` · `ArticleFilter` 옵션, `Questionnaire` 선택지 | `text-left`                                   | `text-start`                                                      |
| `Chart` 값, `LogInfoList` 값, `Trace` `Duration`                                                       | `text-right`                                  | `text-end`                                                        |
| `DataTable` `align: 'right'` 열                                                                        | 머리글 · 셀 `text-right`, 정렬 버튼 `ml-auto` | 머리글 · 셀 `text-end`, `ml-auto` 제거                            |
| `.sp-table` 셀                                                                                         | `text-align: left`                            | `text-align: start`                                               |

- `DataTable` 정렬 버튼의 `ml-auto`는 원래 효과가 없었습니다. 머리글 칸(`th`)은 플렉스 컨테이너가 아니고 버튼은 `inline-flex`(원자 인라인)라 `auto` 여백의 사용값이 `0`입니다. 열의 쪽은 `text-end`가 정하므로 논리 방향으로 옮기지 않고 지웠습니다.
- `DataTable`의 `align: 'right'`는 결정 1의 대상('`DataTable` 오른쪽 정렬 열')이라 숫자 열 정렬(줄 끝 쪽)로 읽습니다. 이름은 그대로 두고 JSDoc 에 쪽을 적었습니다.
- `NavigationMenuContent`의 가로 보정은 항목의 시작 쪽 끝에서 뷰포트 시작 쪽 끝까지의 거리(`anchorStart`, LTR `rect.left`, RTL `clientWidth - rect.right`)로 같은 식을 풀어 `inset-inline-start`에 넣습니다. LTR 값은 이전 `left`와 같습니다.

### 그대로 둔 물리 방향(이번 결정 밖)

- 사용처가 쪽을 고르는 API: `SheetContent` `side`의 경계 · 위치 · 애니메이션, `Toaster` `position`, `Tooltip` `side`, `Markdown` GFM 표 열 정렬(`:---` · `---:`, `ALIGN_CLASS`).
- 뷰포트 고정 배치: `GoToTop`(`fixed right-4 bottom-4`). 같은 화면 고정 층의 `Toaster` `position`이 물리 방향이라 함께 둡니다. 쇼케이스 데모의 `right-auto left-4` 덮어쓰기도 그대로 맞습니다.
- 방향이 고정된 내용: `CodeBlock` 줄 번호 `text-right`(`pre dir='ltr'` 안).
- 방향 효과가 없는 것: `Questionnaire` `legend`의 `float-left`(플렉스 항목이라 `float`가 무시되고 범례 렌더링만 끔. `float: inline-start`는 `browserslist`의 Chrome 111~117이 지원하지 않음), `COARSE_POINTER_TOUCH_TARGET`의 `left-1/2` + `-translate-1/2` 가운데 맞춤.
- 결정되지 않은 범주(아래 '남은 범위').

### 확인 (이 단계, 정적)

- LTR 동일성: 바뀐 줄마다 수정 전 · 후 클래스를 Tailwind 4.3.5(`@tailwindcss/node` `compile` + `optimize`, 쇼케이스 테마)로 컴파일하고, 규칙 순서대로 선언을 쌓아 LTR 물리 속성으로 풀어 비교했습니다. 71쌍 중 차이는 `DataTable` `ml-auto` 제거 1건(효과 없음)뿐이고, RTL 결과는 모든 쌍에서 LTR 거울상입니다. `tailwind-merge` 3.7.3을 거치는 조합(`Input` + `ps-8`, `Badge` + `pe-1`, `TableHead` + `text-end`)도 같습니다. 스크립트: `/private/tmp/claude-501/s/266993026106/scratchpad/rtl-package/ltr-identity.ts`(임시 경로, 저장소 밖).
- 브라우저 측정(RTL 거울 위치, LTR 기준 이미지)은 통합 단계에서 합니다.

### 확인 (통합 단계, macOS Chromium 프로덕션 빌드)

- LTR 동일성: 수정 전(`c917406`) 빌드와 수정 후 빌드를 나란히 띄워 라우트 9개(`/`, `/examples`, `/components`, 예시 6개)는 `body` 전체, 컴포넌트 문서 81종은 무대 · 상단 바 · 사이드바 · 머리 · 이전/다음 영역의 모든 요소를 폭 `380` · `768` · `1440` · `1536`에서 비교했습니다(상자 위치 · 크기와 테두리 폭 · 색 · 모양, 패딩, 여백, 위치, 반경, `float`, 글자 정렬. LTR 에서 `start`는 `left`로 봄). 360건 중 차이는 `Alert` 요약 문구(내용 파일 서술 변경)로 머리 높이가 바뀐 8건뿐이고 스타일 차이는 `0`건입니다. 열린 표면(모달 · 플로팅 · 토스트)의 LTR 동일성은 전체 E2E 기준 이미지로 확인했습니다.
- RTL 무대: 컴포넌트 무대 40종(이번에 바뀐 패키지 컴포넌트와 쇼케이스 데모)의 `dir`을 `rtl`로 바꿔 `380` · `1440`에서 상자 · 글 · 세로선을 LTR 거울과 비교했습니다. 맞닿은 평행선은 `0`건이고, 남는 차이는 정책상 물리 방향인 GFM 표 열 정렬 · `Trace` 타임라인 막대 · `VirtualScroll` 막대와 숫자 · 구두점의 양방향 재배열로 글 폭이 `1px` 달라지는 것뿐입니다.
- 메뉴 표면(열린 표면의 `dir`을 `rtl`로): `DropdownMenu` 체크 · 라디오 표시가 행 오른쪽 `8px`, 행 패딩 오른쪽 `28px` · 왼쪽 `8px`, `DropdownMenuShortcut` · `MenubarShortcut`이 행 왼쪽 끝, `SelectItem` 표시가 행 왼쪽 `8px` · 패딩 왼쪽 `28px`입니다. 거울과의 차이 `0`건.
- `NavigationMenuContent`: 콘텐츠의 `dir` 속성은 Radix 방향 컨텍스트 값이라 무대 `dir`만 바꾸면 `ltr`로 남습니다. 컨텍스트가 `rtl`인 경우를 흉내 내 측정하면 `1440`에서 표면 오른쪽 끝이 항목 오른쪽 끝과 같고, `320`에서 넘치는 항목의 표면 왼쪽 끝이 뷰포트 왼쪽에서 `8px`입니다(LTR 은 오른쪽 끝이 `312px`).
- 포털 표면(`html` `dir='rtl'`): `Dialog` · `Drawer` 닫기 버튼이 표면 왼쪽 위 `12px`(테두리 안쪽), 머리글 패딩이 왼쪽 `44px` · 오른쪽 `16px`(`Drawer` 아래 `12px`)이고 내부 거울 차이 `0`건입니다. `Sheet` `side='right'`는 화면 오른쪽 그대로이며, 바깥 경계선이 `side`를 따르는 물리 방향(왼쪽 `1px`)이라 내부가 `1px` 어긋나는 것 외에는 같습니다.
- 토스트(`html` `dir='rtl'`): `1440`에서 화면 오른쪽 아래 그대로, `4px` 막대는 오른쪽 변(종류 색), 닫기 버튼은 왼쪽 `8px` 세로 가운데, 패딩은 왼쪽 `40px` · 오른쪽 `12px`입니다.
- 페이지 전체(`html` `dir='rtl'` 뒤 `resize`): 라우트 11개 x 폭 4개에서 맞닿은 평행선 `0`건입니다. 남는 차이는 뷰포트 고정 `GoToTop`, `VirtualScroll` 막대, `Trace` 타임라인, `Progress` 채움, `Slider` · `Switch` 손잡이(무대 `dir`만 바꾼 측정이라 Radix 컨텍스트가 `ltr`인 것 포함), GFM 표 정렬입니다. `ScrollbarToc` 인디케이터는 `resize` 뒤 왼쪽 끝으로 옮겨 가 레일(`border-s`)과 같은 쪽입니다.
- `DirectionProvider` 실제 전환: `/examples/ai-workbench`(`380` · `768` · `1440`)의 차이는 `Trace` 타임라인 4건뿐이고, `MessageScroller` 이동 버튼이 왼쪽 `12px` · 아래 `12px`, `Attachment` 제거 버튼이 `margin-left: -2px`입니다. `/components/direction`의 `ltr` · `rtl` 두 묶음은 거울 차이 `0`건입니다.
- 순수 CSS: `packages/css/dist/sharpening.css`의 LTR 계산값이 `c917406` 빌드와 같고, RTL `.sp-alert` · `.sp-toast`(변형 4종)는 오른쪽 `4px`(변형 색) · 왼쪽 `1px`, `.sp-table` 셀은 `text-align: start`입니다.
- 저장소 E2E `apps/showcase/e2e/geometry/rtl-logical-direction.e2e.ts` 42건으로 고정했습니다. 수정 전 빌드에서는 41건이 실패합니다(토스트 화면 쪽 유지 확인 1건은 원래 통과).
- 측정 스크립트: `/private/tmp/claude-501/s/266993026106/scratchpad/rtl-integrate/verify/`(임시 경로, 저장소 밖).

### 남은 범위

- 방향 아이콘 · 화살표 키 · 진행 방향: `Breadcrumb` 구분 `ChevronRight`, `Pagination` · `Carousel` · `Calendar` · `ImageLightbox`의 이전 · 다음 아이콘과 `ArrowLeft` · `ArrowRight` 처리, `ImageLightbox` 이전 · 다음 버튼 `left-3` · `right-3`, `InputOTP` · `ResizableSplit` 화살표 키, `Switch` 손잡이 `translate-x-4`. 아이콘 뒤집기와 키 매핑을 함께 정해야 해서 이번 결정(여백 · 강조선 · 표면 안 배치) 밖입니다.
- 스크롤 막대: `ScrollArea` 세로 막대의 투명 `border-l`, `VirtualScroll` 자체 막대(`right-0`, 항상 표시일 때 `pr-3`)와 가로 막대 위치 계산(RTL 의 `scrollLeft`는 음수).
- `Trace` 타임라인 막대 위치(`style.left`, 시간 축).
- `Bubble` `system` 강조선 굵기(`2px`, 위치는 이미 시작 쪽).
- `packages/native` `SpTabs`의 `borderRightWidth`: 아래 '후속 수정 — React Native `SpTabs` 구분선'에서 `borderEndWidth`로 고쳤습니다.
- `Progress` 채움 방향(`translateX`)도 진행 방향 범주입니다.
- 모바일(`600px` 이하) RTL 토스트 배치: 토스트가 화면 왼쪽 `8px` · 오른쪽 `24px`에 놓입니다(LTR 은 양쪽 `16px`). 수정 전 빌드도 같아 이번 변경과 무관합니다. 아래 '후속 수정 — 모바일 RTL 토스트 좌우 여백'에서 양쪽 `16px`로 고쳤습니다.
- `NavigationMenuContent` RTL 보정은 저장소 E2E 가 없습니다. 무대 `dir`로는 Radix 방향 컨텍스트를 바꿀 수 없어, `/components/direction` 데모에 `NavigationMenu`를 두거나 `DirectionProvider` 무대를 둘 때 고정합니다.

## 후속 수정 (2026-12-05) — React Native `SpTabs` 구분선

`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md`의 후속 사용자 결정 4를 적용했습니다.

### 증상

- `SpTabs`의 탭 사이 구분선이 `borderRightWidth` · `borderRightColor`라, 방향이 오른쪽에서 왼쪽인 화면에서도 탭의 물리 오른쪽에 그려졌습니다. 웹 `TabsTrigger`(`border-e`)는 끝 쪽에 그려져 두 구현이 RTL 에서 어긋났습니다.

### 원인

- 구분선을 물리 방향 속성으로 썼습니다. React Native 는 방향 컨텍스트가 `rtl` 이면 `borderEndWidth`를 `borderLeftWidth`로 계산합니다(`react-native@0.88.1` `StyleSheetTypes`의 `borderEndWidth` · `borderEndColor`).

### 해결

- `packages/native/styles/create-sp-tabs-styles.ts`의 `borderRightWidth` · `borderRightColor`를 `borderEndWidth` · `borderEndColor`로 바꿨습니다. LTR 계산값은 같고, `fitted`의 마지막 탭은 여전히 선이 없습니다.
- 같은 패키지의 다른 스타일 빌더와 컴포넌트에는 좌우 물리 방향 선 · 여백 · 패딩 키가 없었습니다(활성 막대의 `left: 0` · `right: 0`은 양쪽을 모두 채워 방향과 무관).
- 재발 방지: `sp-source-invariants.test.ts`가 `border(Left|Right)*` · `margin(Left|Right)` · `padding(Left|Right)` 키를 금지하고, `sp-style-invariants.test.ts`가 `borderEndWidth`로 선 두께와 `fitted` 마지막 탭 제거를 검증합니다. 수정 전 코드에서 두 단언이 모두 실패했습니다.

## 후속 수정 (2026-12-05) — 모바일 RTL 토스트 좌우 여백

`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md`의 후속 사용자 결정 2를 적용했습니다.

### 증상

- 폭 `600px` 이하에서 `html` `dir='rtl'`이면 기본 위치(`bottom-right`)의 토스트가 화면 왼쪽 `8px` · 오른쪽 `24px`에 놓였습니다. LTR 은 양쪽 `16px`입니다. `top-right`도 같고, `*-left` · `*-center`는 RTL 에서도 양쪽 `16px`였습니다.

### 원인

- sonner 2.0.8 이 런타임에 넣는 CSS(층 없음)에서 데스크톱 규칙 `[data-sonner-toaster][data-x-position='right'] { right: var(--offset-right) }`(명시도 `(0,2,0)`)가 `@media (max-width: 600px)` 안의 `[data-sonner-toaster] { right: var(--mobile-offset-right) }`(`(0,1,0)`)를 이겨, 모바일에서도 목록(`ol`)의 `right`가 데스크톱 여백 `24px`로 남습니다.
- 모바일 목록은 `left` · `right` · `width: 100%`가 모두 정해진 과잉 제약 상자입니다. 포함 블록이 LTR 이면 `right`를 버려 문제가 드러나지 않지만, RTL 이면 `left`(`[dir='rtl']`의 `-16px`)를 버리고 `right: 24px`를 써서 목록이 왼쪽으로 `8px` 더 밀립니다. 토스트 폭은 모바일 여백 기준(`100% - 32px`)이고 RTL 토스트는 목록의 오른쪽 끝에 붙으므로 왼쪽 `8px` · 오른쪽 `24px`가 됩니다.
- 측정(`380`, 수정 전): LTR 목록 계산값 `left: 16px` · `right: 24px`, 상자 왼쪽 `16` · 오른쪽 `-16`. RTL 목록 계산값 `left: -16px` · `right: 24px`, 상자 왼쪽 `-24` · 오른쪽 `24`.

### 해결

- `packages/shadcn/components/toast.tsx`의 `Toaster`가 목록에 `[@media(max-width:600px)]:rtl:right-(--mobile-offset-right)!`를 줍니다(사용처의 `className`은 `cn`으로 뒤에 합침). sonner 규칙은 층 밖이라 명시도와 관계없이 층 안의 일반 유틸리티를 이기므로 `!important`로 덮습니다. 미디어 조건은 sonner 와 같은 `max-width: 600px`(Tailwind `max-[600px]`는 `width < 600px`라 `600px`에서 어긋남)이고, 값은 sonner 의 `mobileOffset`(기본 `16px`) 변수를 그대로 씁니다.
- RTL 모바일 목록이 `right: 16px`로 화면 왼쪽 `-16` · 오른쪽 `16`에 놓이고, 토스트는 양쪽 `16px`입니다(`380` · `600`). LTR(`380` · `600` · `601` · `1440`)과 RTL 데스크톱(`601` · `1440`)의 목록 계산값 · 토스트 상자는 수정 전과 같습니다. 정적 재현(sonner CSS + 같은 규칙)에서 `bottom-left` · `bottom-center` · `top-right`도 LTR · RTL 모두 양쪽 `16px`이고, 수정 전에 맞던 위치는 바뀌지 않았습니다.
- 재발 방지: `apps/showcase/e2e/geometry/rtl-logical-direction.e2e.ts`의 `mobile-380x812` 토스트 좌우 여백 단언(LTR 양쪽 `16px`, RTL 이 LTR 과 같음). 수정 전 빌드에서 `left: 8` · `right: 24`로 실패했습니다. 토스트 관련 스펙 5개(`rtl-logical-direction` · `toast-stack` · `floating-overlays` 시각 · `touch-viewport` · `component-defect-regressions`) 209건이 통과했고 기준 이미지 변경은 `0`장입니다.
- 측정 스크립트: `/private/tmp/claude-501/s/266993026106/scratchpad/followup-run/work/toast-rtl/`(임시 경로, 저장소 밖).

## 적용 시점

- 셀을 나누는 선과 한쪽 패딩은 논리 속성(`border-s` · `border-e`, `ps-*` · `pe-*`)으로 씁니다. 코드처럼 방향이 고정된 내용에는 `dir='ltr'`을 줍니다.
- 순수 CSS도 같습니다: `border-inline-start` · `border-inline-end`, `margin-inline-*`, `padding-inline-*`, `border-start-start-radius` 등 논리 속성을 씁니다. 한 컴포넌트에서 결함을 고치면 같은 클래스 조합을 `packages` 전체에서 검색해 함께 고칩니다.
- 한쪽으로 미는 여백(`ms-auto`), 들여쓰기(`ps-*` + `-ms-*`), 상태색 강조선(`border-s-4`), 표면 안 한쪽에 붙는 컨트롤과 그 자리를 비우는 패딩(`inset-s-*` · `inset-e-*` + `ps-*` · `pe-*`), 기본 글자 정렬(`text-start` · `text-end`)도 논리 속성으로 씁니다. 물리 방향은 사용처가 쪽을 고르는 API와 뷰포트 고정 배치에만 남깁니다.
- 층 없이 들어오는 서드파티 CSS(sonner 런타임 CSS 등)의 RTL 배치를 고칠 때는 층 안의 유틸리티가 명시도로 이길 수 없으므로, 그 라이브러리와 같은 미디어 조건 · 방향 변형으로 범위를 좁힌 뒤 `!`로 덮고 값은 라이브러리의 변수를 씁니다. 과잉 제약 상자(`left` · `right` · `width`가 모두 정해짐)는 RTL 에서 `left`를 버리므로 `right` 값까지 확인합니다.
