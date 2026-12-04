# Slider — 썸에 접근성 이름을 줄 경로가 없던 문제

## 대상 파일

- `packages/shadcn/components/slider.tsx` (`Slider`, `SliderProps`, `resolveThumbLabelProps`)
- 데모와 문서: `apps/showcase/src/features/component-demo/slider-demo.client.tsx`, `apps/showcase/src/entities/component-doc/content/slider.ts`

## 증상

- `/components/slider`에서 `role="slider"` 썸 5개를 재면 단일 값 썸 3개는 `aria-label`과 `aria-labelledby`가 모두 없었고, 범위 슬라이더의 두 썸은 영어 `Minimum` · `Maximum`이었습니다.
- 사용처가 `Slider`에 `aria-label`을 줘도 역할이 없는 루트 `span`에 붙어 썸의 이름이 되지 않았습니다(WCAG 4.1.2).

## 재현

1. 수정 전 빌드에서 `/components/slider`를 열고 `document.querySelectorAll('[role="slider"]')`의 `aria-label`을 읽습니다.
2. `null`, `Minimum`, `Maximum`, `null`, `null`이 나옵니다.

## 원인

- Radix `SliderThumb`는 `aria-label`을 `props['aria-label'] || getLabel(index, total)`로 정합니다(`@radix-ui/react-slider` `dist/index.mjs` 513 · 528행). `getLabel`은 값이 하나면 `undefined`, 둘이면 `Minimum` · `Maximum`을 돌려줍니다(645~653행).
- 래퍼는 나머지 props를 모두 루트에 넘기고 `RadixSlider.Thumb`에는 아무 라벨도 넘기지 않았습니다.

## 해결

- 루트의 `aria-label` · `aria-labelledby`를 꺼내 썸이 하나면 그 썸에 옮깁니다.
- 썸이 둘 이상이면 루트에 `role="group"`과 함께 그 라벨을 두어 묶음 이름으로 쓰고, 새 prop `thumbLabels`(값 순서의 이름 배열)를 썸마다 `aria-label`로 줍니다. `thumbLabels`가 없으면 Radix 기본 이름이 남습니다.
- 데모의 슬라이더 4개를 보이는 라벨의 `id`와 `aria-labelledby`로 연결하고, 범위 슬라이더에 `thumbLabels={['경고 시작', '경고 끝']}`을 줍니다.

## 적용 시점

- 단일 값 슬라이더에는 `aria-label` 또는 `aria-labelledby`를, 범위 슬라이더에는 묶음 라벨과 `thumbLabels`를 함께 줍니다. 기존 사용처(`workspace-general-form.client.tsx`, `scanner-inspector.client.tsx`)도 같은 방식으로 이름을 줘야 합니다.
