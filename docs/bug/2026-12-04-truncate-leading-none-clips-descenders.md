# Combobox · SidebarNavItem — `truncate leading-none` 라벨의 글자 아래쪽이 잘리던 문제

## 대상 파일

- `packages/shadcn/components/combobox.tsx` (트리거 문구 `span`, 옵션 문구 `span`)
- `packages/shadcn/components/sidebar.tsx` (`SidebarNavItem` 라벨 `span`)
- `packages/shadcn/components/code-block.tsx` (헤더 파일 이름 `span`, 이후 추가)
- `apps/showcase/src/features/component-demo/checkbox-demo.client.tsx`, `collapsible-demo.client.tsx` (같은 조합을 쓴 데모 문구)
- `apps/showcase/src/features/component-demo/alert-dialog-demo.client.tsx`, `context-menu-demo.client.tsx`, `progress-demo.client.tsx` (같은 조합을 쓴 데모 문구, 이후 추가)

## 증상

- `/components/combobox`의 `api-gateway`, `/components/checkbox` 목록의 `Staging` · `Preview` · `Development`처럼 `g`, `p`, `y`가 있는 라벨에서 글자 아래쪽 약 `1px`이 잘렸습니다.

## 재현

1. 수정 전 빌드에서 해당 `span`의 `scrollHeight`와 `clientHeight`를 읽으면 `13`과 `12`입니다.
2. `12px` Pretendard 의 글꼴 상자는 위 `12px` + 아래 `3px`이고 `api-gateway`의 실제 하강 높이는 `2.24px`입니다. 줄 높이가 `12px`이면 기준선이 `10.5px`에 놓여 글자 아래 끝이 `12.74px`이 되고, 상자 높이 `12px`을 `0.74px` 넘습니다.

## 원인

- `truncate`는 `overflow: hidden`이라 가로뿐 아니라 세로로도 자릅니다. 줄 높이를 글자 크기와 같게 만드는 `leading-none`과 함께 쓰면 줄 상자가 글꼴 상자보다 작아져 하강부가 상자 밖으로 나가고 잘립니다. 한글만 있는 라벨에서는 보이지 않습니다.

## 해결

- 말줄임 `span`의 `leading-none`을 `leading-normal`로 바꿨습니다. 높이가 고정된 행(`h-7`, `h-8`, `h-9`) 안에서 `items-center`로 가운데 놓이므로 글자 위치는 그대로이고 잘림만 없어집니다(재빌드 후 `scrollHeight`가 `clientHeight` 이하).
- 아이콘과 글자를 맞추는 `leading-none`은 바깥 컨트롤(`Button`, `Label`)에 그대로 둡니다.

## 남은 범위

- 같은 조합이 `attachment.tsx`, `link-group.tsx`, `log-info-list.tsx`에도 있었고 이후 고쳤습니다. 수정 전 `/components/attachment` 파일 이름(`13 > 12`), `/components/link-group` 라벨(`13 > 12`), `/components/log-info-list` 라벨과 값(`13 > 12`, 모노 값 `12 > 11`)이 잘렸습니다. `Attachment` · `LinkGroup` 라벨은 `leading-normal`, `LogInfoList` 는 행을 `leading-4`(한 줄 행 `32px`)로 바꾸고 라벨의 `leading-none`을 지웠습니다. 예시의 `scrollbar-toc` 파일 이름 줄과 `editor` 파일 이름 줄도 바깥 `span`을 `leading-normal`로 바꿨습니다. 재빌드 후 23종을 다시 재서 잘린 요소가 0건입니다.
- `code-block.tsx`는 이후 고쳤습니다. 수정 전 `/components/code-block`의 `redeploy.ts` · `regions.ts` · `deploy.config.ts`가 `scrollHeight 12 > clientHeight 11`이었습니다. 헤더 바가 `h-8 items-center`라 바 높이와 글자 위치는 그대로입니다.
- 오버레이 묶음의 데모 문구 `preview/billing-v2`(`13 > 12`), `릴리스 노트 v0.3.md` · `배포 정책.pdf`(`13 > 12`), `release-assets.zip`(`12 > 11`)도 같은 원인이라 `leading-normal`을 줬습니다.

## 전수 확인 (2026-12-05)

- 방법: 81종 문서 페이지와 메인 · 개요 · 예시 6종(`380` · `1440`)에서 세로로 자르는(`overflow-y: hidden | clip`) 글자 요소마다 문구를 `gjpqy`로 바꿔, 글자의 실제 아래 끝(캔버스 `measureText`의 `actualBoundingBoxDescent`로 계산)이 상자 밖으로 나가는지 쟀습니다. `text-transform: uppercase`인 요소는 대문자로 쟀습니다.
- `packages/shadcn/components`: 잘리는 요소 `0`건. 이름이 지목된 `attachment.tsx`, `code-block.tsx`, `link-group.tsx`, `log-info-list.tsx`는 앞 단계에서 이미 고쳐져 재현되지 않았습니다. `truncate`에 글자 크기 유틸리티(`text-xs` 등)가 함께 있으면 그 유틸리티가 줄 높이를 다시 정하므로 부모의 `leading-none`을 물려받지 않습니다.
- 쇼케이스에 같은 조합이 세 곳 남아 있어 고쳤습니다.
    - `features/site-nav/site-nav.client.tsx`: 헤더 메뉴 트리거와 메뉴 항목의 예시 이름 `span`(`leading-none`인 셀 안, 잘림 `1.05px`) -> `truncate leading-normal`
    - `features/coverage-matrix/coverage-matrix.client.tsx`: 카드 하단 사용처 문구 `span`(잘림 `0.36px`) -> `truncate leading-normal`
    - `features/tech-blog/horizontal-series-strip.client.tsx`: `380`에서 말줄임되는 레일 제목(대문자라 글자는 잘리지 않지만 줄 상자가 `1px` 넘침) -> `max-sm:leading-normal`
- 세 곳 모두 높이가 고정된 바 · 셀 안에서 `items-center`로 놓이므로 세로 위치는 그대로입니다. 재빌드 후 같은 스캔에서 잘리거나 줄 상자가 넘치는 요소는 `0`건입니다.

## 열린 표면 안 확인 (2026-12-05 공통 다듬기)

- 위 전수 확인은 처음 화면에 보이는 요소만 쟀고, 닫혀 있다가 열리는 표면(포털로 그리는 `Sheet` · `HoverCard` 등)의 내용은 재지 않았습니다. 소스에서 `truncate`와 `leading-none`을 함께 쓴 곳을 다시 찾아 열린 상태로 쟀습니다.
- `features/component-demo/sheet-demo.client.tsx`: `탐색 메뉴` 시트의 바 제목 `sharpening-console`(`SheetTitle`, `self-center truncate leading-none`)이 글자 아래 끝 `27.13`, 상자 아래 `26.50`으로 `0.63px` 잘렸습니다(`scrollHeight 15 > clientHeight 14`). -> `leading-normal`. 바(`h-10 items-stretch`) 안에서 `self-center`라 세로 위치는 그대로입니다.
- `features/component-demo/hover-card-demo.tsx`: 구성원 미리보기의 이름 · 소속(`truncate leading-none`) 두 줄이 줄 상자를 `1px` 넘쳤습니다(`13 > 12`, `12 > 11`, 한글이라 글자 자체는 잘리지 않음). -> `leading-normal`로 바꾸고, 늘어난 줄 높이만큼 두 줄 사이 `gap-1`을 지웠습니다.
- 같은 조합이 남은 쇼케이스 바 셀 3곳(`app/page.tsx` 구역 바 제목, `app/examples/page.tsx` 카드 푸터 문구, `card-demo.tsx` 푸터 문구)은 `items-stretch` 바 높이(`36px`)로 늘어난 상자라 줄 상자보다 커서 잘리지 않습니다(전수 확인 스캔 `0`건).
- 회귀 테스트: `apps/showcase/e2e/interaction/component-defect-regressions.e2e.ts`의 `오버레이 데모의 말줄임 문구(HoverCard 구성원 이름 · 소속, Sheet 바 제목)는 글자 아래가 잘리지 않는다`. 두 표면을 열고 말줄임 요소가 있는지 먼저 확인한 뒤 `readVerticallyClippedEllipsisTexts`가 빈 목록인지 봅니다. 수정 전 빌드에서 실패했습니다.

## 적용 시점

- `truncate`를 주는 요소에는 `leading-none`을 함께 주지 않습니다. 줄 높이는 `leading-normal`(또는 `leading-4`)로 두고, 수직 중앙은 부모의 `items-center`로 맞춥니다.
