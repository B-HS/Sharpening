# Toast — 접힌 토스트 더미에서 뒤쪽 토스트의 글자가 앞 토스트 위로 비치던 문제

## 대상 파일

- `packages/shadcn/components/toast.tsx` (`Toaster`의 `toastOptions.classNames.toast`)
- 회귀 방지: `apps/showcase/e2e/geometry/toast-stack.e2e.ts`(접힌 더미), `apps/showcase/e2e/visual/floating-overlays.e2e.ts`(`paas-console/toast-stack`)

## 증상

- 토스트가 2개 이상 쌓이면 sonner는 앞(최신) 토스트 뒤에 이전 토스트를 `14px`씩 위로 올리고 `5%`씩 줄여 테두리 띠만 보이게 합니다. 쇼케이스에서는 그 `13px` 남짓한 띠 안에 뒤쪽 토스트의 제목 글자 윗부분이 잘린 채 비쳐 보였습니다(`/paas-console`에서 `메트릭 새로고침`을 여러 번 누르면 `클러스터 메트릭을 동기화했습니다.`의 윗절반이 두 줄 보임).
- 뒤쪽 토스트의 아이콘 · 본문 · 닫기 버튼의 `opacity`가 모두 `1`이었습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/toast-stack.e2e.ts --grep "접힌 토스트"`를 실행합니다.
2. 뷰포트 5종 5건이 뒤쪽 토스트 자식의 `opacity` `1`(기대 `0`)로 실패합니다.

## 원인

- sonner는 접힌 더미의 뒤쪽 토스트 내용을 `[data-sonner-toast][data-expanded='false'][data-front='false'][data-styled='true'] > * { opacity: 0 }`으로 숨깁니다.
- `Toaster`는 시스템 디자인을 입히려고 `toastOptions.unstyled: true`를 쓰므로 토스트의 `data-styled`가 `false`이고, 이 규칙이 적용되지 않습니다. 쌓기 규칙(`transform`, `--front-toast-height`)은 `data-styled`와 무관해 그대로 동작하므로 내용만 비쳤습니다.

## 해결

- 토스트 클래스에 `[&[data-expanded=false][data-front=false]>*]:opacity-0`을 더해, sonner가 스타일 모드에서 적용하는 규칙을 그대로 옮겼습니다. 호버나 키보드로 더미를 펼치면(`data-expanded='true'`) 모든 토스트의 내용이 다시 보입니다.
- 앞 토스트와 펼친 더미의 배치, 그림자 없음(`shadow-none`), 왼쪽 `4px` 의미 막대는 바꾸지 않았습니다.

## 적용 시점

- 서드파티 컴포넌트를 `unstyled`로 쓸 때는 라이브러리가 스타일 모드에서만 거는 동작 규칙(숨김, 겹침, 포인터 차단)이 함께 빠지지 않았는지 라이브러리 CSS의 `data-styled` 같은 조건을 확인합니다.
