# ButtonGroup · InputGroup — rtl 에서 구분선이 반대쪽에 그려지던 문제

## 대상 파일

- `packages/shadcn/components/button-group.tsx` (`ButtonGroup`의 `default` 가로 묶음과 `flush`)
- `packages/shadcn/components/input-group.tsx` (`InputGroupAddon`)

## 증상

- rtl 에서 `ButtonGroup` 가로 묶음의 첫 버튼(오른쪽 끝)이 묶음 외곽선과 맞닿아 `2px` 이중 선이 되고, 마지막 버튼(왼쪽 끝)과 이웃 사이에는 선이 없었습니다.
- `flush` 묶음은 묶음의 `border-l`이 바의 왼쪽 벽 쪽에 남아 이중 선이 되고, 왼쪽 끝 두 셀 사이에 선이 없었습니다.
- `InputGroupAddon`은 앞 애드온(오른쪽 끝)의 `border-r`이 묶음 외곽선과 맞닿고, 애드온과 입력 사이에는 선이 없었습니다.

## 재현

1. 수정 전 빌드에서 `/components/button-group`, `/components/input-group`의 무대(`[data-slot='component-doc-stage']`)에 `dir='rtl'`을 주고 자식의 계산 보더를 읽습니다.
2. `ButtonGroup`: 첫 버튼 `border-right 1px`(x 끝 `993.33`, 묶음 외곽선 `993.33~994.33`), 마지막 버튼 `0px / 0px`.
3. `InputGroup`: 앞 애드온 `border-right 1px`(오른쪽 벽 쪽), 뒤 애드온 `border-left 1px`(왼쪽 벽 쪽).

## 원인

- 구분선을 물리 방향 `border-r` · `border-l`과 `:last-child`의 `border-r-0`으로 그렸습니다. rtl 에서는 자식 순서가 오른쪽에서 왼쪽으로 놓이므로 선이 이웃이 아니라 묶음 벽 쪽을 향합니다.

## 해결

- `ButtonGroup`: 자식 버튼 구분선을 `border-e`, 말단 제거를 `:last-child` `border-e-0`으로, `flush` 묶음의 시작선을 `border-s`로 바꿨습니다.
- `InputGroupAddon`: `first:border-r last:border-l`을 `first:border-e last:border-s`로 바꿨습니다.
- ltr 계산값은 그대로입니다. 재빌드 후 무대에 `dir='rtl'`을 준 측정과 `/examples/ai-workbench` RTL 전환(툴바 `ButtonGroup flush`, 세션 패널 `InputGroup`)에서 선이 이웃 쪽에 한 줄씩 놓이고 맞닿은 평행선이 0건인 것을 확인했습니다.

## 남은 범위

- `article-filter.tsx`, `editor.tsx` 등 다른 컴포넌트의 물리 방향 보더는 이번에 확인하지 않았습니다.

## 적용 시점

- 묶음 안 셀을 한쪽 보더로 나눌 때는 `border-s` · `border-e`와 `first:` · `last:`를 짝지어 씁니다.
