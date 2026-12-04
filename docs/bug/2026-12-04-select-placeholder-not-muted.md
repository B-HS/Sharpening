# Select — 선택 전 placeholder 가 흐려지지 않던 문제

## 대상 파일

- `packages/shadcn/components/select.tsx` (`SelectTrigger`)

## 증상

- `/components/select`의 `배포 리전` 트리거에서 선택 전 문구 `리전 선택`이 값이 있는 트리거와 같은 `text-foreground`(다크 `lab(95.5 0 0)`)로 보여, 선택된 값과 구분되지 않았습니다.

## 재현

1. 수정 전 빌드에서 `/components/select`를 열고 `#select-demo-region`과 `배포 목록 정렬` 트리거의 계산된 `color`를 비교합니다. 둘이 같습니다.

## 원인

- 트리거의 `placeholder:text-muted-foreground`는 `::placeholder` 의사 요소를 대상으로 하는데 `<button>`에는 그 의사 요소가 없습니다.
- Radix는 값이 없을 때 트리거에 `data-placeholder` 속성을 붙입니다(`@radix-ui/react-select` `dist/index.mjs` 218행).

## 해결

- `placeholder:text-muted-foreground`를 지우고 `data-[placeholder]:text-muted-foreground`를 둡니다.

## 적용 시점

- `<button>` 트리거의 선택 전 문구는 `placeholder:` 변형이 아니라 상태 속성(`data-placeholder`)이나 선택 여부로 흐리게 합니다(`Combobox`, `DatePicker`도 같은 이유로 선택 전 문구에 `text-muted-foreground`를 직접 줍니다).
