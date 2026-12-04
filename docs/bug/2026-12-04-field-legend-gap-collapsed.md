# FieldLegend — 제목과 첫 필드 사이가 `4px`로 붙던 문제

## 대상 파일

- `packages/shadcn/components/field.tsx` (`FieldLegend`, `FieldSet`)
- 확인 페이지: `/components/field`

## 증상

- `FieldSet`(`flex flex-col gap-3`) 안에서 `FieldLegend` 아래 첫 자식이 `4px` 떨어져 붙었고, 나머지 자식 사이는 `12px`였습니다. 1440 측정: 왼쪽 묶음 legend `238~254`, `FieldGroup` 시작 `258`. 오른쪽 묶음 `FieldDescription` `258~275.8`, `FieldGroup` 시작 `287.8`(`gap-3`).

## 재현

1. `/components/field`를 열고 `fieldset > *`의 `getBoundingClientRect()`를 비교합니다.
2. legend 아래 간격은 `4`, 그 밖의 형제 사이 간격은 `12`입니다.

## 원인

- 플롯되지 않은 첫 `<legend>`는 `<fieldset>`의 테두리 영역에 놓이는 렌더링된 legend라 flex 항목이 아닙니다. 그래서 `FieldSet`의 `gap-3`이 legend 아래에 적용되지 않고, `FieldLegend`의 `mb-1`(`4px`)만 남았습니다.

## 해결

- `FieldLegend`의 아래 여백을 `mb-3`(`12px`)으로 바꿔 `FieldSet` 자식 사이 간격과 같게 했습니다. `FieldLegend`는 저장소 안에서 이 데모 말고는 쓰이지 않습니다.

## 적용 시점

- `<fieldset>`을 flex · grid 컨테이너로 쓸 때 첫 `<legend>`는 `gap`을 받지 않으므로 여백을 legend 쪽에 따로 둡니다.
- `FieldSet`에 다른 `gap`을 주면 `FieldLegend`에도 같은 아래 여백을 줍니다.
