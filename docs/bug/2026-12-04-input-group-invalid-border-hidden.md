# InputGroup — 안의 `Input`에 `aria-invalid`를 줘도 오류 테두리가 없던 문제

## 대상 파일

- `packages/shadcn/components/input-group.tsx` (`InputGroup`)
- 데모: `apps/showcase/src/features/component-demo/input-group-demo.tsx`(같은 행 버튼 · 오류)

## 증상

- `InputGroup` 안의 `Input`에 `aria-invalid`를 줘도 묶음 테두리가 그대로였습니다. `docs/ai/RULES.md` 4절과 `docs/components/forms-and-actions.md` 공통 불변식은 모든 컨트롤의 오류 상태를 `aria-invalid:border-destructive`로 정합니다.

## 재현

1. `<InputGroup><InputGroupAddon>…</InputGroupAddon><Input aria-invalid /></InputGroup>`을 렌더링합니다.
2. 안의 `Input`은 `[&_[data-slot=input]]:border-0`으로 테두리 두께가 `0`이라 자기 `aria-invalid:border-destructive`가 보이지 않고, 묶음에는 오류 스타일이 없어 테두리가 `border-input` 색으로 남습니다.

## 원인

- 테두리를 묶음이 소유하도록 안의 `Input` 테두리를 지웠지만, `Input`이 가지던 오류 표시를 묶음으로 옮기지 않았습니다.

## 해결

- 묶음에 `has-[[aria-invalid=true]]:border-destructive`를 더했습니다. 포커스 규칙(`focus-within:border-ring`)과 특이성이 같고 CSS 순서상 뒤에 생성되므로, 포커스 동안 포커스 테두리가 이기도록 `has-[[aria-invalid=true]]:focus-within:border-ring`을 함께 둡니다(`Input`의 `aria-invalid:focus-visible:border-ring`과 같은 규칙).
- 내용 파일의 "오류 테두리가 보이지 않으니 `FieldError`로 알린다"는 안내를 실제 동작에 맞게 고쳤습니다.

## 적용 시점

- 자식의 테두리를 지우고 바깥이 테두리를 소유하는 래퍼는 자식의 상태 표시(`aria-invalid`, `disabled`)도 바깥에서 `has-[...]`로 이어받습니다.
