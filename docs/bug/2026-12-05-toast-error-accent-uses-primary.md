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

- 2026-12-05 사용자 결정(`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 후속 사용자 결정 1)으로 고쳤습니다. LTR · RTL 모두 오류 토스트의 강조선이 `destructive`입니다.
- 종류별 색을 sonner 가 토스트 `li`에 다는 `data-type` 변형으로 씁니다: `success` `data-[type=success]:border-s-success`, `error` `data-[type=error]:border-s-destructive`, `warning` `data-[type=warning]:border-s-warning`, `info` `data-[type=info]:border-s-ring`. 생성 규칙은 `.data-\[type\=error\]\:border-s-destructive[data-type=error]`(명시도 `(0,2,0)`)라 공통 `border-s-primary`(`(0,1,0)`)를 출력 순서와 상관없이 이깁니다. 기본 색 `border-s-primary`는 공통 `classNames.toast`에 그대로 둡니다.
- 두 수정안 중 변형 안을 골랐습니다. 기본 색을 `classNames.default` · `loading`으로 옮기는 안은 종류별 키가 없는 토스트(타입 정의의 `normal` · `action`, 이후 sonner 가 더할 종류)에서 강조선 색이 `border-border`로 떨어집니다. 변형 안은 모든 토스트가 기본 `primary`를 받고 종류가 있을 때만 명시도로 덮으며, 순수 CSS `.sp-toast[data-variant='…']`가 속성 선택자 명시도로 기본 색을 이기는 구조와 같습니다.
- 순수 CSS `.sp-toast`는 같은 문제가 없습니다. 기본 `.sp-toast`(`(0,1,0)`)의 `border-inline-start-color`를 `.sp-toast[data-variant='destructive']` 등(`(0,2,0)`)이 명시도로 덮습니다.
- 회귀 테스트: `apps/showcase/e2e/interaction/component-defect-regressions.e2e.ts`의 두 테스트가 `/components/toast`에서 기본 · `success` · `error` · `warning` · `info` 토스트를 함께 띄워 `border-inline-start-color`를 각 토큰(`--sp-primary` · `--sp-success` · `--sp-destructive` · `--sp-warning` · `--sp-ring`)의 계산값과 비교하고, `.sp-toast`의 변형 없음 · `destructive` · `warning` · `success` · `info`를 같은 방식으로 비교합니다. 수정 전 빌드에서는 `error`만 `oklch(1 0 0)`(기대 `oklch(0.704 0.191 22.216)`, `neutral-dark`)으로 실패했습니다.
- 기준 이미지 변경은 없습니다. 오류 토스트가 보이는 기준 이미지가 없고(`/components/toast` 무대 캡처는 버튼만, `/examples/paas-console` 쌓인 토스트는 `success` · `info`), 나머지 종류는 계산값이 같습니다.

## 적용 시점

- 같은 속성의 유틸리티 두 개가 한 요소에 함께 붙는 구조(sonner `classNames`의 공통 키 + 종류 키 등)에서는 출력 순서에 기대지 말고 공통 키와 종류 키가 겹치지 않게 나누거나 변형으로 명시도를 올립니다.
