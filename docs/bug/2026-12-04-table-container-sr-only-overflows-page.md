# Table — 셀 안 절대 위치 요소가 래퍼를 빠져나가 문서 가로 넘침을 만들던 문제

## 대상 파일

- `packages/shadcn/components/table.tsx` (`Table`의 `data-slot="table-container"` 래퍼)
- 확인 화면: `/components/table`의 `고정폭 값 · 행 액션 · 좁은 화면에서는 표 안쪽 가로 스크롤` 표

## 증상

- 380px 폭에서 표가 래퍼보다 넓어지면(래퍼 346px, 표 421px) 래퍼 안에서는 가로 스크롤이 되지만 문서 전체도 34px 가로로 넘쳤습니다(`documentElement.scrollWidth - clientWidth = 34`).

## 재현

1. 수정 전 빌드에서 `/components/table`을 `380x812`로 엽니다.
2. 둘째 표의 마지막 머리글 칸 `<span className='sr-only'>작업</span>`의 오른쪽 끝이 `x=414`이고, 문서 가로 넘침이 `414 - 380 = 34px`입니다.

## 원인

- 래퍼가 `overflow-x-auto`였지만 `position`이 `static`이었습니다. `sr-only`는 `position: absolute`라 포함 블록이 래퍼 바깥의 위치 지정 조상이 됩니다. 스크롤 컨테이너는 자기가 포함 블록 체인에 없는 절대 위치 자손을 자르지 않으므로, 스크롤 영역 바깥에 놓인 `sr-only` 칸이 문서의 스크롤 영역을 넓혔습니다.

## 해결

- 래퍼를 `relative w-full overflow-x-auto overflow-y-hidden`으로 바꿔 셀 안의 절대 위치 요소가 래퍼 기준으로 놓이고 래퍼 안에서 잘리게 했습니다(shadcn 원본 `Table` 래퍼도 `relative`입니다).
- 380px에서 문서 가로 넘침이 0이 되고, 래퍼 안쪽 가로 스크롤은 그대로입니다.

## 적용 시점

- `overflow`로 내용을 자르거나 스크롤하는 래퍼는 `relative`를 함께 둡니다. 자손에 `sr-only`, 절대 위치 배지 같은 요소가 들어갈 수 있으면 반드시 필요합니다.
