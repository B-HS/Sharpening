# Pagination — 굵은 포인터에서 이웃 링크의 터치 영역이 겹치고 이전 · 다음에 확장이 없던 문제

## 대상 파일

- `packages/shadcn/components/pagination.tsx` (`PaginationContent`, `PaginationPrevious`, `PaginationNext`)
- `apps/showcase/src/features/component-demo/pagination-demo.client.tsx`, `paginator-demo.client.tsx`
- 규칙: `docs/ai/RULES.md` 7절(28px 이하 버튼은 굵은 포인터에서 `44px` 이상, 이웃 중심 거리 `44px` 이상)

## 증상

`hasTouch` + `isMobile`(`pointer: coarse`) `380x812`, `/components/pagination` 기본 변형:

- 페이지 링크(`28px`, 간격 `4px`)는 중앙 `44px` 터치 영역을 갖지만 이웃 중심 거리가 `32px`이라 영역이 `12px` 겹쳤습니다(`4 ~ 5`, `5 ~ 6`). 나중에 그려진 링크의 영역이 앞 링크의 보이는 부분을 덮습니다.
- `PaginationPrevious` · `PaginationNext`(`36x28px`)에는 확장 요소가 없어 히트 영역이 `32x28`이었고, 옆 링크와의 중심 거리는 `36px`이었습니다.

## 재현

1. 수정 전 빌드를 `hasTouch: true`, `isMobile: true`, `380x812`로 열고 `/components/pagination`으로 갑니다.
2. `[data-slot='pagination-link']`마다 중심에서 `elementFromPoint`가 같은 링크를 돌려주는 가로 · 세로 길이와, 이웃 링크 중심 사이 거리를 잽니다.

## 원인

- `PaginationContent`의 간격이 포인터 종류와 상관없이 `gap-1`이었습니다.
- `PaginationPrevious` · `PaginationNext`는 `Button`의 `sm` 크기를 쓰는데, 터치 영역 확장은 아이콘 크기(`icon*`)에만 들어 있습니다. `640px` 미만에서는 라벨이 숨어 아이콘 버튼과 같은 크기가 됩니다.

## 해결

- `PaginationContent`: 기본 변형에서만 굵은 포인터일 때 간격을 `16px`로 넓힙니다(`group-data-[variant=default]/pagination:pointer-coarse:gap-4`). `28 + 16 = 44px`이고, 줄바꿈된 줄 사이도 같은 간격입니다. `flush` 변형은 바 높이를 채우는 셀이라 그대로 `gap-0`입니다.
- `PaginationPrevious` · `PaginationNext`: `relative`와 `COARSE_POINTER_TOUCH_TARGET`(중앙 `44px` 정사각형 `::after`)을 줬습니다. `flush`에서는 `PaginationLink`의 `after:hidden`이 그대로 끕니다.
- 데모: 간격이 넓어지면 `380px`에서 9칸이 한 줄에 들어가지 않아 `다음` 버튼만 다음 줄로 내려갑니다. `640px` 미만에서는 현재 페이지의 이웃 번호를 생략한 목록(7칸, `308px`)을 보이게 했습니다. `Paginator` 데모의 가로 스크롤 래퍼는 좌우에도 `8px` 패딩을 둬서 첫 링크의 터치 영역이 스크롤 영역 끝에서 잘리지 않습니다(수정 전 `36x44`).

수정 후 측정(`380` · `768`, 굵은 포인터): 기본 변형의 보이는 링크는 모두 `::after` `44x44`, 히트 영역 `44x44`이고, 이웃 중심 거리 `44px` 미만인 쌍이 `0`건입니다. 문서 가로 넘침 `0`.

## 적용 시점

- `28px` 링크 · 버튼을 나란히 두는 묶음은 굵은 포인터에서 간격을 `16px` 이상으로 둡니다. 굵은 포인터에서 넓어진 폭으로 `380px`에 들어가는지도 함께 확인합니다.
