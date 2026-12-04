# Checkbox — 부분 선택(`indeterminate`) 상태가 보이지 않던 문제

## 대상 파일

- `packages/shadcn/components/checkbox.tsx` (`Checkbox`)
- 데모: `apps/showcase/src/features/component-demo/checkbox-demo.client.tsx`(목록 머리 전체 선택 체크박스)

## 증상

- `checked='indeterminate'`이면 루트가 투명한 채로 남고, `text-primary-foreground` 색의 `Check` 아이콘이 투명 배경 위에 그려져 거의 보이지 않았습니다. 보이더라도 체크 모양이라 선택 상태와 구분되지 않았습니다.

## 재현

1. `@radix-ui/react-checkbox` 1.4.1 `dist/index.mjs`의 `CheckboxIndicator`는 `present: forceMount || isIndeterminate(context.checked) || context.checked === true`라 부분 선택일 때도 표시기를 렌더링하고, 루트와 표시기에 `data-state='indeterminate'`를 붙입니다.
2. `/components/checkbox`에서 체크박스를 하나 선택한 뒤 루트의 `data-state`를 `indeterminate`로 바꾸고 전환(`150ms`)이 끝난 뒤 계산 스타일을 읽으면 배경 `rgba(0, 0, 0, 0)`, 테두리 `border-input` 색, 아이콘 색 `primary-foreground`(다크 테마에서 거의 검정)입니다.

## 원인

- 채움 스타일이 `data-[state=checked]`에만 있었고, 표시기 안 아이콘이 `Check` 하나뿐이었습니다.

## 해결

- 루트에 `data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:focus-visible:border-ring`을 더해 선택 상태와 같은 면과 포커스 규칙을 줍니다.
- 루트에 이름 있는 그룹(`group/checkbox`)을 두고 표시기 안에 `Check`와 `Minus`를 함께 그립니다. 부분 선택이면 `Check`를 숨기고(`group-data-[state=indeterminate]/checkbox:hidden`) `Minus`를 보입니다(`hidden ... group-data-[state=indeterminate]/checkbox:block`). 제어 · 비제어(`defaultChecked='indeterminate'`) 모두 CSS로 처리됩니다.
- 데모의 목록 머리에 전체 선택 체크박스를 두어 일부 선택(초기 `2/4`)에서 부분 선택 상태가 보이게 했습니다.

## 적용 시점

- Radix 프리미티브가 붙이는 `data-state` 값을 모두 열거해 각 값의 스타일이 있는지 확인합니다(`Checkbox`는 `checked` · `unchecked` · `indeterminate`).
