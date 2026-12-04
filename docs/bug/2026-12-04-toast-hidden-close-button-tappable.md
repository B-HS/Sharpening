# Toast — 접힌 더미의 숨은 뒤쪽 닫기 버튼이 탭을 받아 읽지 않은 토스트가 닫히던 문제

## 대상 파일

- `packages/shadcn/components/toast.tsx` (`Toaster`의 `toastOptions.classNames.toast`)
- 회귀 방지: `apps/showcase/e2e/interaction/touch-viewport.e2e.ts`(접힌 토스트 더미의 숨은 닫기 버튼, `380` · `768`), `apps/showcase/e2e/geometry/toast-stack.e2e.ts`(접힌 · 펼친 더미의 자식 `pointer-events`)

## 증상

- 토스트 2개 이상이 접혀 있을 때, 뒤쪽 토스트 내용은 `opacity: 0`으로 보이지 않지만 포인터 이벤트는 그대로 받았습니다.
- 굵은 포인터에서는 닫기 버튼의 `44px` 터치 영역(`::after`)이 앞 토스트 위 띠로 튀어나왔습니다. `/paas-console` `380x812`에서 앞 토스트 위쪽 `43x8px`(토스트 3개면 `49x21px`)의 `elementFromPoint`가 뒤쪽 토스트의 `[data-close-button]`이었고, 그곳을 탭하면 내용이 보이지 않던 토스트가 닫혔습니다. `768x1024`도 같습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/interaction/touch-viewport.e2e.ts --grep "숨은 닫기"`를 실행합니다.
2. `380` · `768` 2건이 실패합니다. 뒤쪽 닫기 버튼의 `44x44` 정사각형 1936점 중 326점이 그 버튼에 맞습니다(기대 `0`).
3. 같은 빌드에서 `e2e/geometry/toast-stack.e2e.ts --grep "접힌 토스트"`도 뷰포트 5종 5건이 뒤쪽 자식 `pointer-events` `auto`(기대 `none`)로 실패합니다.

## 원인

- `docs/bug/2026-12-04-toast-stack-behind-content-visible.md`에서 sonner의 숨김 규칙을 옮기면서 `opacity-0`만 옮겼습니다. 닫기 버튼에 터치 확장이 없던 때에는 `20px` 버튼이 앞 토스트에 완전히 가려 드러나지 않았지만, `COARSE_POINTER_TOUCH_TARGET`을 더한 뒤로 숨은 버튼의 터치 영역이 보이는 띠 위로 나왔습니다.

## 해결

- 같은 선택자에 `[&[data-expanded=false][data-front=false]>*]:pointer-events-none`을 더했습니다. 뒤쪽 토스트 `li` 자체는 이벤트를 계속 받으므로 더미를 펼치는 동작(호버 · 포커스)은 그대로이고, 펼치면(`data-expanded='true'`) 모든 내용이 다시 이벤트를 받습니다.

## 적용 시점

- 보이지 않게 숨긴(`opacity: 0`) 컨트롤에는 `pointer-events: none`을 함께 줍니다. 특히 터치 영역 확장(`::after`)을 가진 컨트롤은 자기 상자 밖까지 탭을 가로챕니다(`docs/ai/RULES.md` 7절).
