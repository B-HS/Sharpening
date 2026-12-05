# ArticleFilter — 380 폭에서 태그 팝오버가 화면 왼쪽 끝에 붙던 문제

## 대상 파일

- `packages/shadcn/components/article-filter.tsx` (태그 `PopoverContent`)

## 증상

- 380 폭에서 태그 트리거가 왼쪽에 있고 팝오버가 `align="end"`, 폭 `256px`이라, 충돌 처리로 밀려 들어온 팝오버의 왼쪽 테두리가 `x = 0`에 붙었습니다.

## 재현

1. `/components/article-filter`를 380 폭에서 열고 `기술 태그` 콤보박스를 엽니다. `popover-content`의 `left`가 `0`입니다.

## 원인

- `PopoverContent`의 `collisionPadding` 기본값이 `0`이라 화면 가장자리까지 밀착합니다.

## 해결

- 태그 팝오버에 `collisionPadding={8}`(`POPOVER_COLLISION_PADDING_PX`)을 줍니다. 좁은 화면에서도 팝오버가 가장자리에서 `8px` 안쪽에 놓입니다.
- 이후 변경(2026-12-05): `PopoverContent`의 `collisionPadding` 기본값이 `8`이 되어 태그 팝오버의 개별 지정은 지웠습니다. 결과 위치는 같습니다(`docs/bug/2026-12-05-floating-surface-viewport-edge-margin.md`).

## 적용 시점

- 화면 가장자리에 올 수 있는 트리거의 떠 있는 표면은 `collisionPadding`을 두어 네 변이 화면 끝과 떨어지게 합니다(`TooltipContent` 기본 `8`과 같은 값).
