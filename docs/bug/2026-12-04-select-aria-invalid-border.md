# Select — aria-invalid 를 줘도 트리거 테두리가 바뀌지 않던 문제

## 대상 파일

- `packages/shadcn/components/select.tsx` (`SelectTrigger`)
- 데모와 문서: `apps/showcase/src/features/component-demo/select-demo.tsx`(`오류 · 필수 선택` 묶음), `apps/showcase/src/entities/component-doc/content/select.ts`

## 증상

- `SelectTrigger`에 `aria-invalid='true'`를 줘도 테두리가 `border-input` 그대로였습니다. `Input` · `Textarea` · `Button`과 CSS 대응 `.sp-select[aria-invalid='true']`(`packages/css/components.css`)는 오류 테두리를 가집니다.

## 재현

1. `<SelectTrigger aria-invalid='true'>`를 렌더링하고 `border-top-color`를 읽으면 `--sp-border-input` 색입니다.

## 원인

- 트리거 클래스에 `aria-invalid:border-destructive`와 `aria-invalid:focus-visible:border-ring`이 없었습니다(RULES 4절: 상태가 테두리 색을 바꾸는 컨트롤은 `aria-invalid:focus-visible:border-ring`을 함께 둡니다).

## 해결

- `aria-invalid:border-destructive aria-invalid:focus-visible:border-ring`을 더합니다. 포커스되면 오류 테두리 대신 `ring` 색 한 줄이 보입니다.
- 데모에 `FieldLabel data-invalid` + `SelectTrigger aria-invalid` + `FieldError` 오류 묶음을 더했습니다.

## 적용 시점

- 테두리를 가진 폼 컨트롤을 새로 감싸면 오류 테두리와 오류 상태의 포커스 테두리를 함께 둡니다.
