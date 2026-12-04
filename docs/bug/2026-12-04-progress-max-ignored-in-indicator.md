# Progress — max를 100이 아닌 값으로 주면 막대가 가득 차 보이던 문제

## 대상 파일

- `packages/shadcn/components/progress.tsx`
- 확인 화면: `/components/progress`의 `max · 단계 진행`

## 증상

- `<Progress max={200} value={100} />`처럼 `max`를 `100`이 아닌 값으로 주면 `aria-valuemax`는 `200`이고 `aria-valuenow`는 `100`인데 막대는 가득 찬 것으로 그려졌습니다. 접근성 값과 화면이 어긋났습니다.
- `max={5} value={3}`은 `value`가 `3`으로 제한돼 막대가 `3%`만 채워졌습니다.

## 재현

1. 수정 전 코드에서 `<Progress value={100} max={200} />`를 그립니다. 지시자 `transform`이 `translateX(0%)`입니다(기대: `-50%`).
2. `<Progress value={3} max={5} />`는 `translateX(-97%)`입니다(기대: `-40%`).

## 원인

- `value`를 `Math.min(100, value)`로 제한하고 지시자도 `100 - clamped`로 `100`을 기준에 고정했습니다. `max` prop은 `{...props}`로 Radix에 그대로 넘어가 `aria-valuemax`만 바꿨습니다.

## 해결

- `max`(기본 `100`, `0` 이하는 `100`)를 읽어 `value`를 `0`~`max`로 제한하고 막대는 `value / max * 100`% 비율로 채웁니다. 같은 `max`를 Radix에도 넘깁니다. 기본 동작(`max` 생략)은 그대로입니다.
- 내용 파일 `progress.ts`의 `value`·`max` 설명을 맞추고 데모에 `max={5} value={3}` 예시를 더했습니다.

## 적용 시점

- Radix 프리미티브의 값 범위 prop(`max`)을 래퍼가 가로채 계산하는 값(막대 비율)에도 같이 반영합니다. 접근성 속성과 시각 계산은 같은 입력에서 나와야 합니다.
