# ToggleGroup — 비활성 그룹이 활성 그룹과 똑같이 보이던 문제

## 대상 파일

- `packages/shadcn/components/toggle-group.tsx` (`ToggleGroupItem`)
- 확인 화면: `/components/toggle-group`의 `크기 · 아이콘 전용 · 비활성` 행

## 증상

- `<ToggleGroup disabled>`로 그룹을 비활성화하면 항목이 클릭만 막히고 모양은 활성 그룹과 같았습니다(`opacity 1`, 호버 배경도 그대로). 같은 줄의 `Toggle disabled`는 `opacity-40`으로 흐려지는 것과 일관되지 않았습니다.

## 재현

1. 수정 전 빌드에서 `/components/toggle-group`을 `1440x900`으로 엽니다.
2. `aria-label="집계 시간 창 (비활성)"` 그룹의 항목 `opacity`를 읽으면 `1`입니다. 옆의 활성 그룹과 육안으로 구분되지 않습니다.

## 원인

- `ToggleGroupItem`의 클래스에 `disabled:` 상태 스타일이 없었습니다. Radix `ToggleGroup`은 `disabled`를 항목의 `disabled` 속성으로 전달하지만 `Toggle`과 달리 `disabled:pointer-events-none disabled:opacity-40`을 줄 곳이 없었습니다.

## 해결

- `ToggleGroupItem`에 `disabled:pointer-events-none disabled:opacity-40`을 더해 `Toggle`과 같은 비활성 표현으로 맞췄습니다.

## 적용 시점

- 비활성을 받는 컨트롤은 상태 클래스를 함께 둡니다. 같은 계열의 컨트롤(`Toggle` · `ToggleGroupItem`)은 비활성 모양이 같아야 합니다.
