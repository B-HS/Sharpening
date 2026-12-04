# 아이콘 버튼 터치 영역 — 굵은 포인터에서 44px 에 못 미치고 이웃 버튼과 겹치는 문제

## 대상 파일

- `packages/shadcn/internal/touch-target.ts` (신규: `COARSE_POINTER_TOUCH_TARGET`, `COARSE_POINTER_ICON_XS_ROW_GAP`)
- `packages/shadcn/components/button.tsx` (`icon`, `icon-sm`, `icon-xs`)
- `packages/shadcn/components/attachment.tsx`, `carousel.tsx`, `calendar.tsx`, `dialog.tsx`, `sheet.tsx`, `drawer.tsx`, `sidebar.tsx` (기존 `-inset-*` 확장)
- `packages/shadcn/components/message-scroller.tsx`, `toast.tsx` (확장이 없던 28px 이하 아이콘 버튼)
- `packages/shadcn/components/comment-thread.tsx`, `carousel.tsx` (나란히 놓인 `24px` 버튼 묶음의 간격)
- `packages/css/components.css` (`.sp-btn[data-size='icon*']::after`)
- 회귀 방지: `apps/showcase/e2e/interaction/touch-viewport.e2e.ts`, `apps/showcase/e2e/support/geometry.ts`의 `readTouchHitAreas`

## 증상

- `docs/ai/RULES.md` 7절은 28px 이하 아이콘 버튼이 굵은 포인터에서 44px 이상의 터치 영역을 갖는다고 정하지만, `hasTouch` + `isMobile` 에뮬레이션에서 실제 `::after` 크기는 아래와 같았습니다.
    - `Button size='icon-xs'`(`24px`, `1px` 투명 테두리): `38px`. `icon-sm`(`28px`): `42px`. `icon`(`32px`): `46px`.
    - `Carousel` · `Calendar` 이전/다음(`24px`, 테두리): `38px`. `Dialog` · `Sheet` · `Drawer` 닫기(`24px`, 테두리 없음): `40px`. `Attachment` 제거(`16px`): `36px`.
    - `MessageScroller` 최신 메시지 이동(`28px`)과 `Toaster` 닫기(`20px`)는 확장이 없어 버튼 크기 그대로였습니다.
- 나란히 놓인 `24px` 버튼(`CommentThread`의 `댓글 수정` · `댓글 삭제`, `Carousel`의 `이전 슬라이드` · `다음 슬라이드`)은 `gap-1`(`4px`)이라 뒤 버튼의 `::after`가 앞 버튼의 보이는 오른쪽 가장자리까지 덮었습니다. 굵은 포인터에서 `댓글 수정` 오른쪽 끝을 누르면 `댓글 삭제`가 눌렸습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/interaction/touch-viewport.e2e.ts`를 실행합니다(`380x812`, `768x1024`).
2. 새 단언 8건이 실패합니다. `/ai-workbench` `최신 메시지로 이동` 히트 런 `29`, `/media-studio` `이전 슬라이드` `28`, `/tech-blog` `댓글 수정` `28`, 토스트 닫기 `21`(모두 기대 `>= 44`).

## 원인

- 확장은 `pointer-coarse:after:absolute pointer-coarse:after:-inset-2`처럼 사방을 같은 양만큼 늘리는 방식이었습니다. 절대 위치 `::after`의 `inset` 기준은 버튼의 테두리 박스가 아니라 **패딩 박스**라서 `1px` 테두리가 있으면 한 변이 `2px` 줄어듭니다. 또 `inset` 값을 버튼 크기마다 따로 계산해야 하는데 `icon-xs`에 `icon`과 같은 `-inset-2`를 써 `44px`에 닿지 못했습니다.
- 규칙이 "28px 이하 아이콘 버튼"인데 `MessageScroller`와 `Toaster` 닫기 버튼에는 확장 자체가 빠져 있었습니다.
- 확장 영역끼리의 간격은 규칙에 없어서, 히트 영역이 커질수록 이웃 버튼의 영역과 겹쳤습니다. 겹친 부분은 DOM 순서상 뒤 버튼이 위에 그려져 탭을 가져갑니다.

## 해결

- `internal/touch-target.ts`에 `COARSE_POINTER_TOUCH_TARGET`을 두었습니다. 굵은 포인터에서 `::after`를 `top-1/2 left-1/2 size-(--sp-dim-touch-min) -translate-1/2`로 버튼 중앙의 `44px` 정사각형으로 놓으므로 버튼 크기와 테두리 유무에 관계없이 히트 영역이 `44px` 이상입니다(`icon`은 버튼 `32px`을 감싸는 `44px`). `::after`의 `translate`는 `@property`로 상속되지 않는 별도 변수라 `Button`의 `active:translate-y-px`와 섞이지 않습니다.
- 위 컴포넌트 모두를 이 상수로 바꾸고, 확장이 없던 `MessageScroller`와 `Toaster` 닫기 버튼에도 붙였습니다. `packages/css/components.css`의 `.sp-btn` 아이콘 크기도 같은 중앙 `44px` 상자로 바꿨습니다.
- 나란히 놓인 `24px` 버튼 묶음에는 `COARSE_POINTER_ICON_XS_ROW_GAP`(`pointer-coarse:gap-5`, `20px`)을 주어 중심 거리를 `44px`로 맞췄습니다. 히트 영역이 맞닿기만 하고 겹치지 않습니다.
- 굵은 포인터에서만 바뀌므로 마우스 환경(스냅샷 매트릭스) 렌더링은 바뀌지 않습니다. 확장이 버튼 밖으로 `10px`(`24px` 버튼 기준)까지 나가지만 7개 라우트의 문서 가로 넘침은 여전히 `0`입니다.
- 바 높이를 채우는 셀(`bar-icon`, `flush` 페이지네이션 링크)에 확장을 두지 않는 예외는 그대로입니다.

## 남은 한계

- 기본 변형 `Pagination`의 `28px` 링크는 `gap-1`이라 이웃 링크의 히트 영역이 겹칩니다. 쇼케이스에 기본 변형 페이지네이션이 없어 E2E 로 확인할 수 없어 이번에 고치지 않았습니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절).
- `Dialog` · `Sheet` · `Drawer` 닫기와 `Calendar` 이동 버튼은 오버레이나 팝오버 안에 있어 E2E 히트 측정 대상이 아닙니다. 같은 상수를 쓰므로 `::after` 크기는 같습니다.
- `Markdown` 헤딩 앵커 링크(`14px`)와 `Checkbox` · `RadioGroupItem`(`16px`)은 아이콘 버튼이 아니라 이번 범위에서 제외했습니다.

## 적용 시점

- 28px 이하 아이콘 버튼을 새로 만들면 `relative`(또는 `absolute`)와 `COARSE_POINTER_TOUCH_TARGET`을 함께 줍니다. `-inset-*`로 직접 늘리지 않습니다.
- 작은 아이콘 버튼을 나란히 둘 때는 중심 거리가 굵은 포인터에서 `44px` 이상이 되도록 간격을 줍니다.
- 쇼케이스 라우트에 작은 아이콘 버튼을 추가하면 `touch-viewport.e2e.ts`의 `SMALL_ICON_BUTTON_ROUTE_PATHS`에 라우트가 들어 있는지 확인합니다.
