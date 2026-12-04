# DatePicker · Combobox — 트리거 이름 · id · 비활성을 줄 수 없고 선택 전 문구가 흐려지지 않던 문제

## 대상 파일

- `packages/shadcn/components/date-picker.tsx` (`DatePickerProps`, `DatePicker`)
- `packages/shadcn/components/combobox.tsx` (`ComboboxProps.disabled`, 트리거 문구 `span`)
- 데모와 문서: `apps/showcase/src/features/component-demo/date-picker-demo.client.tsx`, `combobox-demo.client.tsx`, `apps/showcase/src/entities/component-doc/content/date-picker.ts`, `combobox.ts`

## 증상

- `DatePickerProps`에 `id`, `aria-label`, `disabled`가 없어 트리거를 `FieldLabel`이나 이름으로 연결할 수 없었습니다. `/components/date-picker` 트리거 5개의 접근성 이름은 `2026-12-18`, `마감일 선택` 같은 보이는 문구뿐이라 어떤 날짜 필드인지 전달되지 않았습니다.
- `Combobox`에도 `disabled`가 없었습니다.
- 선택 전 문구가 흐려지지 않았습니다. `Combobox` 트리거의 `서비스 선택`은 `text-foreground`였고, `DatePicker`의 `마감일 선택`은 버튼 전체에 걸린 `font-mono` 때문에 한글이 고정폭 글꼴(`JetBrains Mono` 대체)로 넓게 벌어져 보였습니다.

## 재현

1. 수정 전 빌드에서 `/components/date-picker`의 `[data-slot="date-picker"]` 5개에서 `aria-label`을 읽으면 모두 `null`이고, 계산된 `font-family`가 모두 `"JetBrains Mono", ui-monospace`로 시작합니다.
2. `/components/combobox`의 `배포할 서비스` 트리거 문구 `span`의 `color`가 값이 있는 트리거와 같습니다.

## 원인

- 두 컴포넌트가 트리거 `Button`에 넘기는 props를 고정된 몇 개로 제한했고, 선택 전 상태의 색 · 글꼴을 따로 두지 않았습니다.

## 해결

- `DatePicker`에 `id`, `ariaLabel`, `disabled`를 더합니다. `ariaLabel`이 있으면 접근성 이름은 `배포 예정일, 2026-12-18`처럼 필드 이름과 현재 문구를 함께 읽습니다. `Combobox`의 기존 `ariaLabel` 이름 규칙에 맞춰 camelCase prop으로 둡니다.
- `Combobox`에 `disabled`를 더해 트리거 `Button`에 넘깁니다(`disabled:opacity-40`, Radix 트리거가 열지 않음).
- `DatePicker`의 `font-mono tabular-nums`를 날짜 문구에만 주고, 선택 전 문구는 본문 글꼴의 `text-muted-foreground`로 그립니다. `Combobox`도 선택 전 문구에 `text-muted-foreground`를 줍니다.
- 데모에 `ariaLabel`과 비활성 묶음을 더했습니다.

## 적용 시점

- 보이는 문구가 값뿐인 트리거에는 필드 이름을 접근성 이름으로 줍니다. 고정폭 글꼴은 날짜 · 숫자 값에만 쓰고 한글 안내 문구에는 쓰지 않습니다.
