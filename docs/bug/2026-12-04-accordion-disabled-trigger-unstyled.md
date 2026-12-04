# AccordionTrigger — `disabled` 항목이 활성 항목과 똑같이 보이고 호버 배경이 켜지던 문제

## 대상 파일

- `packages/shadcn/components/accordion.tsx` (`AccordionTrigger`)

## 증상

- `<AccordionItem disabled>`의 트리거가 불투명도 `1`로 그려져 다른 항목과 구분되지 않습니다.
- 포인터를 올리면 `hover:bg-muted/40` 배경이 켜져 누를 수 있는 것처럼 보입니다. 같은 패키지의 `MenubarItem`(`data-[disabled]:opacity-40`), `Toggle` · `Textarea`(`disabled:opacity-40`)와 표현이 다릅니다.

## 재현

1. 쇼케이스 `/components/accordion` 1440x900에서 세 번째 트리거 버튼에 `disabled`, `data-disabled` 속성을 줍니다(Radix가 `AccordionItem disabled`일 때 트리거에 붙이는 속성과 같음).
2. 그 트리거에 포인터를 올리고 계산 스타일을 읽으면 `opacity: 1`, `pointer-events: auto`, `background-color`가 `muted/40`입니다. 옆의 활성 트리거도 `opacity: 1`입니다.

## 원인

- 트리거 클래스에 `disabled:` 또는 `data-[disabled]:` 변형이 없었습니다.
- Radix `Accordion.Trigger`(`@radix-ui/react-accordion` 1.3.1)는 항목이 비활성이면 버튼에 `disabled`와 `data-disabled`를 붙이고, `type="single"`에서 `collapsible` 없이 펼친 항목에는 `aria-disabled`만 붙입니다. 따라서 `disabled:` 변형은 실제 비활성 항목에만 걸리고 "펼친 채 고정된 항목"은 흐려지지 않습니다.

## 해결

- 트리거 기본 클래스에 `disabled:pointer-events-none disabled:opacity-40`을 넣었습니다. 패키지의 다른 컨트롤과 같은 `40%` 표현이고, 포인터 반응(호버 배경 포함)을 받지 않습니다.
- 아코디언 데모에 비활성 항목(`보안 스캔 · 소유자 전용`)을 추가하고, 문서 내용(`content/accordion.ts`)의 설명과 접근성 항목에 비활성 표현과 키보드 동작을 적었습니다.

## 적용 시점

- Radix 프리미티브를 감싸 `disabled`를 받을 수 있는 트리거 · 항목을 만들 때는 `disabled:`(네이티브 버튼) 또는 `data-[disabled]:`(Radix 메뉴 항목) 변형으로 `opacity-40`과 포인터 차단을 함께 둡니다.
