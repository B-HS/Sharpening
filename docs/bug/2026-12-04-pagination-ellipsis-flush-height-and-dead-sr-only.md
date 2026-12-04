# Pagination — flush 바에서 생략 표시가 위로 붙던 문제와 읽히지 않는 sr-only 문구

## 대상 파일

- `packages/shadcn/components/pagination.tsx` (`PaginationEllipsis`)
- 영향: `packages/shadcn/components/paginator.tsx`의 `variant="flush"`(블로그 아카이브 바 등)
- 확인 화면: `/components/pagination`의 `flush · 바 일체형`(현재 페이지를 옮겨 생략 표시가 나오는 상태)

## 증상

- `variant="flush"` 바(`h-9` · `h-10`)에서 `PaginationEllipsis`가 바 높이를 채우지 않고 `28px`로 위쪽에 붙어, 아이콘이 세로 중앙보다 위에 놓였습니다. 이웃 링크와 달리 왼쪽 `1px` 선도 없어 셀 경계가 끊겼습니다.
- `PaginationEllipsis` 루트가 `aria-hidden="true"`인데 안에 `sr-only` `더 많은 페이지` 문구를 두고 있어, 그 문구는 어떤 보조기술에도 읽히지 않았습니다.

## 재현

1. 수정 전 빌드에서 `/components/pagination`을 열고 `flush` 바의 항목 `li`에 `PaginationEllipsis` 복제본을 넣어 높이를 재면 바 `38px` 안에서 `28px`, 위 간격 `1px`입니다(기대: `38px`, `1px`).
2. 접근성 트리에서 생략 표시는 `aria-hidden`으로 통째로 빠지고 `sr-only` 문구는 나타나지 않습니다.

## 원인

- `flush`의 `PaginationItem`은 `flex h-full items-stretch`지만 자식이 `size-7`로 높이가 고정돼 있으면 늘어나지 않습니다. 링크는 `flush`용 `h-full` · `border-l` · `min-w-9` · `px-3` 클래스를 갖는데 생략 표시에는 없었습니다.
- `aria-hidden`과 `sr-only`는 의도가 서로 반대입니다. 문서(`pagination.ts` · `paginator.ts`)는 생략 표시를 스크린리더가 건너뛰는 장식으로 설명합니다.

## 해결

- `PaginationEllipsis`에 링크와 같은 `flush` 전용 클래스(`h-full w-auto min-w-9 border-l border-border px-3`)를 `group-data-[variant=flush]/pagination:` 접두로 더했습니다.
- 장식 의도에 맞춰 읽히지 않던 `sr-only` 문구를 지우고 루트 `aria-hidden="true"`는 유지했습니다.
- 쇼케이스 데모의 `flush` 바에도 생략 표시가 나오도록 페이지 창을 고쳤습니다.

## 적용 시점

- 바 안에서 높이를 채우는 셀(`variant="flush"`)은 링크뿐 아니라 같은 목록의 모든 항목이 같은 `flush` 클래스를 가져야 합니다. `aria-hidden` 안에는 보조기술용 텍스트를 두지 않습니다.
