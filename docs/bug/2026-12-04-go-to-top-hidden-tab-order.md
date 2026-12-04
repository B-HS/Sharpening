# GoToTop — 숨은 버튼이 Tab 순서에 남던 문제

## 대상 파일

- `packages/shadcn/components/go-to-top.tsx`

## 증상

- 스크롤이 `threshold`를 넘기 전(`data-visible="false"`, `opacity-0`)에도 버튼이 `Tab`으로 포커스를 받아, 키보드 사용자가 보이지 않는 컨트롤에 머물렀습니다.

## 재현

1. `/components/go-to-top`에서 첫 스크롤 영역(`릴리스 노트`)에 포커스하고 스크롤하지 않은 채 `Tab`을 누릅니다.
2. `document.activeElement`가 `릴리스 노트 맨 위로 이동` 버튼입니다(380 · 1440 모두).

## 원인

- 숨김 상태에 `pointer-events-none opacity-0`만 주어 포인터만 막고 포커스와 접근성 트리는 그대로였습니다.

## 해결

- 래퍼에 `inert={!isVisible}`을 줍니다. 숨은 동안 버튼은 포커스 · 클릭 · 접근성 트리에서 빠지고, 나타나면 원래대로 돌아옵니다. React 19의 `inert` 불리언 속성을 씁니다(`@types/react` 19.3 `HTMLAttributes.inert?: boolean`).

## 적용 시점

- `opacity-0`으로 숨기는 인터랙티브 요소는 `pointer-events-none`과 함께 `inert`(또는 `tabIndex={-1}` + `aria-hidden`)로 키보드 · 보조 기술에서도 숨깁니다.
