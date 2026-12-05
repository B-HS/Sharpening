# RTL — 쇼케이스에 남아 있던 물리 방향 구분선 · 한쪽 패딩 · 한쪽 밀기

## 대상 파일

- `apps/showcase/src/features/component-demo/*`: `hover-card`, `sheet`, `checkbox`, `collapsible`, `data-table`, `tooltip`, `message`, `avatar`, `marker`, `dropdown-menu`, `scrollbar-toc`, `scroll-area`, `spinner`, `markdown`, `breadcrumb`, `table`, `virtual-scroll`
- 사이트 셸: `features/component-doc/component-doc-shell.client.tsx` · `component-doc-nav.client.tsx`, `features/paas-console/console-shell.client.tsx` · `console-header-actions.client.tsx`, `features/site-nav/site-nav.client.tsx`, `features/theme-switcher/theme-switcher.client.tsx`, `widgets/theme-bar/theme-bar.tsx`
- 예시 화면: `app/page.tsx`, `app/examples/page.tsx`, `features/paas-console/deployment-explorer.client.tsx`, `features/workspace-settings/*`, `features/tech-blog/*`, `features/coverage-matrix/coverage-matrix.client.tsx`, `features/media-studio/scanner-studio.client.tsx`, `widgets/*`(`tech-blog`, `paas-console`, `workspace-settings`, `developer-portal`, `media-studio`, `component-doc-*`, `example-coverage-matrix`)
- 내용 파일: `entities/component-doc/content/*.ts`(클래스 설명)

## 증상

- 쇼케이스가 `docs/ai/RULES.md` 4절(논리 방향 규칙)과 달리 물리 방향 클래스를 쓰고 있었습니다. `dir='rtl'`에서 바 셀 구분선이 묶음 바깥벽 쪽으로 가 이중 선이 되거나 빠지고, 한쪽 패딩(`pr-0 pl-3` 등)이 쓰기 방향을 따르지 않고, 줄 끝으로 미는 `ml-auto`가 제목 바로 옆에 놓였습니다.
- 숫자 열의 `text-right`는 `DataTable` 오른쪽 정렬 열을 논리 방향으로 바꾸는 결정(1번)과 어긋나 같은 화면에서 표마다 정렬 방향이 달라집니다.

## 원인

- 쇼케이스 조립 코드는 패키지 컴포넌트를 LTR 만 보고 조립했고, 패키지 쪽 논리 방향 변환(`docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`)이 끝난 뒤에도 사용처 클래스가 물리 방향으로 남았습니다.

## 해결

LTR 계산값은 그대로이고 RTL 에서만 거울 배치됩니다. 논리 방향 유틸리티가 물리 방향 유틸리티와 같은 값으로 계산되고, Tailwind 4 의 속성 순서(`border-inline-*` 다음 `border-right-*`)와 `tailwind-merge` 의 충돌 해석이 사용처 덮어쓰기와 같아 결과가 같습니다.

| 수정 전                                          | 수정 후                               |
| ------------------------------------------------ | ------------------------------------- |
| `border-l` · `border-r` (`-0` 포함, 접두어 포함) | `border-s` · `border-e`               |
| `pl-*` · `pr-*`                                  | `ps-*` · `pe-*`                       |
| `ml-*` · `mr-*` · `-ml-px` · `-mr-px`            | `ms-*` · `me-*` · `-ms-px` · `-me-px` |
| `text-left` · `text-right`                       | `text-start` · `text-end`             |
| `scanner-studio` 로우프 라벨 `right-2`           | `inset-e-2`                           |

- 사용처가 물리 방향으로 덮어쓰던 쌍은 함께 바꿨습니다: `border-r-0 border-l` -> `border-e-0 border-s`, `pr-0 pl-0 md:pl-3` -> `pe-0 ps-0 md:ps-3`, `-mr-px` 목록 + `border-r` 셀 -> `-me-px` + `border-e`, `first:ml-0` -> `first:ms-0`, 부모 `border-t border-l` + 셀 `border-r border-b` -> `border-s` · `border-e`.
- 숫자 열 · 페이지 이전 / 다음 글 정렬(`items-start text-left` / `items-end text-right`)은 `text-start` · `text-end`로 바꿨습니다. 페이저는 `items-start` · `items-end`가 이미 논리 방향이라 글 정렬만 물리 방향이면 RTL 에서 서로 어긋납니다.
- 내용 파일의 클래스 설명을 같은 클래스로 맞췄습니다(`card` `ms-auto`, `avatar` `-ms-px`, `dropdown-menu` · `menubar` `ms-auto`, `paginator` `ms-auto`, `table` `text-end`, `scrollbar-toc` 레일 `border-s`, `article-filter` `border-e` · `border-s`, `alert` · `toast` · `bubble` 시작 쪽 막대, `attachment` · `data-table` 줄 끝 쪽 표현, `dialog` · `sheet` · `drawer` 닫기 버튼과 `pe-11`).

## 그대로 둔 물리 방향(이유)

- 소비자가 쪽을 고르는 API: `Sheet` `side`(`right` · `left`), `Tooltip` `side`, `ResizableSplit` `left` · `right` 패널, `ToggleGroup` 문서 정렬 값(`left` · `right` · `center`), `DataTableColumn` `align`(`left` | `right`) 값.
- 뷰포트에 고정된 배치: `go-to-top-demo` 의 `right-auto left-4`(패키지 `GoToTop` 기본 `right-4`를 덮어 화면 왼쪽 아래로 옮겨 보이는 데모). `inset-e-auto inset-s-4`로 바꾸면 `tailwind-merge`가 기본 `right-4`를 지우지 않아 `left` · `right`가 함께 걸립니다.
- `MessageScroller` 이동 버튼 · `NavigationMenuContent` · `Select` · `NativeSelect` · `DropdownMenu` 표시의 위치는 같은 날 패키지 쪽에서 논리 방향으로 바꿨습니다(`docs/bug/2026-12-05-rtl-physical-direction-leftovers.md` 후속 수정). 내용 파일 서술도 그 클래스(`inset-e-3`, `inset-s-0`, `inset-e-2`, `ps-7` · `inset-s-2`)로 맞췄습니다.

## 적용 시점

- 쇼케이스에 방향이 있는 여백 · 선 · 배치를 새로 쓸 때도 논리 속성(`ms-*`, `me-*`, `ps-*`, `pe-*`, `border-s`, `border-e`, `inset-s-*`, `inset-e-*`, `text-start`, `text-end`)을 씁니다. 위치 유틸리티 `start-*` · `end-*`는 Tailwind 4.2 부터 폐기 예정이라 쓰지 않습니다.
