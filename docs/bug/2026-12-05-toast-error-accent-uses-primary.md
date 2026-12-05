# Toaster — `toast.error` 강조선이 `destructive`가 아니라 `primary` 색으로 그려짐

## 대상 파일

- `packages/shadcn/components/toast.tsx`(`Toaster`의 `toastOptions.classNames`)
- 문서 서술: `apps/showcase/src/entities/component-doc/content/toast.ts`(`toast.error`는 `destructive`), `docs/components/overlays-and-feedback.md`

## 증상

- `/components/toast`에서 `error` 버튼으로 띄운 토스트의 `4px` 강조선 색이 기본 토스트와 같은 `primary`(`oklch(1 0 0)`, 다크 테마)입니다. `success`(`success` 색) · `warning` · `info`는 문서대로입니다.
- 같은 날 RTL 통합 검증에서 수정 전(`c917406`, `border-l-*`)과 수정 후(`border-s-*`) 빌드 모두에서 확인했습니다. 논리 방향 변환과 무관한 기존 결함입니다.

## 원인

- sonner 는 모든 토스트에 `classNames.toast`(`border-s-primary`)를 달고, 종류가 있으면 `classNames.error`(`border-s-destructive`)를 함께 답니다. 두 유틸리티는 같은 속성(`border-inline-start-color`)이고 명시도가 같아 CSS 출력 순서로 승부가 납니다.
- Tailwind 는 같은 속성의 유틸리티를 이름순으로 출력하므로 `border-s-destructive`가 `border-s-primary`보다 앞에 나와 `primary`가 이깁니다. `success` · `warning` · `ring`은 이름이 `primary`보다 뒤라 우연히 맞습니다.

## 해결

- 미적용입니다. 고치면 LTR 오류 토스트의 색이 바뀌어 기준 이미지가 달라지므로 범위 결정이 필요합니다.
- 수정안: 기본 색을 `classNames.default`(sonner 의 기본 종류 키)와 `loading`으로 옮겨 종류별 키와 같은 토스트에 함께 붙지 않게 하거나, 종류별 색을 `data-[type=error]:border-s-destructive`처럼 변형으로 써서 명시도로 이기게 합니다. 두 안 모두 `success` · `warning` · `info`가 이름순에 기대지 않게 됩니다.

## 적용 시점

- 같은 속성의 유틸리티 두 개가 한 요소에 함께 붙는 구조(sonner `classNames`의 공통 키 + 종류 키 등)에서는 출력 순서에 기대지 말고 공통 키와 종류 키가 겹치지 않게 나누거나 변형으로 명시도를 올립니다.
