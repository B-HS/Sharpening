# E2E — 터치 스와이프 합성 제스처가 Linux 헤드리스에서 네이티브 패닝을 만들지 않던 문제

## 대상 파일

- `apps/showcase/e2e/interaction/virtual-scroll.e2e.ts` (`touchSwipeAndReadPointerLog`, `mobile-380x812 터치` 테스트)
- 검증 대상 컴포넌트: `packages/shadcn/components/virtual-scroll.tsx`의 터치 가드(`pointerType === 'touch'`이면 JS 드래그를 시작하지 않음). 이 컴포넌트는 고치지 않았습니다.

## 증상

- GitHub Actions `ubuntu-latest`(x86_64)의 e2e 잡에서 `터치 스와이프는 JS 드래그를 거치지 않고 네이티브 스크롤로 통과해 가로 레일과 문서 세로 스크롤이 모두 움직인다`가 첫 CI 실행(`715ba60`)부터 매번 실패했습니다.
- 가로 스와이프 기록이 기대 `['pointerdown:touch', 'pointercancel:touch']`와 달리 `['pointerdown:touch', 'pointerup:touch']`였습니다. macOS 에서는 통과했습니다.

## 재현

1. Linux 컨테이너(`mcr.microsoft.com/playwright:v1.65.2-noble`, aarch64)에서 `CI=true bunx playwright test e2e/interaction/virtual-scroll.e2e.ts --grep "터치 스와이프"`를 실행하면 CI 와 같은 메시지로 실패합니다. 단독 재실행에서도 실패해 결정적입니다. 명령은 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7.1절에 있습니다.
2. 같은 제스처(`Input.synthesizeScrollGesture`, `gestureSourceType: 'touch'`)를 탐침 스펙으로 재면 가로 `200` · `800` · `3000px/s`, 세로 `800px/s` 모두 레일 `scrollLeft` `0`, 창 `scrollY` 변화 `0`, `touchmove` `0`건이고 모든 포인터 이벤트가 취소 가능합니다. 순서는 `pointerdown` -> `gotpointercapture` -> `pointermove` 여러 번 -> `pointerup`입니다.

## 원인

- 테스트가 "CDP 합성 스크롤 제스처가 실제 터치처럼 네이티브 패닝을 시작한다"는 macOS 동작에 기대고 있었습니다. Linux 헤드리스 셸에서는 이 제스처가 터치 포인터 이벤트만 보내고 제스처 스크롤을 시작하지 않습니다. 브라우저가 패닝을 넘겨받지 않으니 Pointer Events 규칙대로 `pointercancel` 대신 `pointerup`이 옵니다.
- 컴포넌트 결함이 아닙니다. 레일은 최대 `1675px` 스크롤할 수 있고, 조상까지 `touch-action`이 `auto`이며, `380x812` · `pointer: coarse` · `maxTouchPoints` `1`이고, 제스처 지점의 요소가 레일 안입니다.
- 같은 지점에 `Input.dispatchTouchEvent`를 보내면 Linux 에서도 `pointerdown` -> `pointercancel`과 실제 스크롤(가로 `scrollLeft` `0` -> `317`, 세로 `scrollY` `509` -> `825`)이 생깁니다. x86_64 CI 와 aarch64 컨테이너가 같은 결과라 아키텍처 차이가 아닙니다. Chromium 안에서 두 입력이 다른 경로를 타는 이유(합성 제스처는 플랫폼별 `SyntheticGestureTarget`을 거침)는 소스를 읽고 세운 추정이고 계측하지 않았습니다.

## 해결

- 입력만 바꾸고 단언은 그대로 둡니다. `touchSwipeAndReadPointerLog`가 `Input.dispatchTouchEvent`로 `touchStart`, `16ms` 간격의 `touchMove` 20회(매번 거리의 `1/20`), 마지막 이동 `200ms` 뒤의 `touchEnd`를 보냅니다(`TOUCH_SWIPE_STEP_COUNT`, `TOUCH_SWIPE_STEP_MS`, `TOUCH_RELEASE_HOLD_MS`).
- 시각은 이벤트의 `timestamp`(초 단위 UNIX 시각, `MS_PER_SECOND`로 변환)로만 줍니다. 실제로 기다리지 않습니다. 놓기 직전 `200ms` 정지로 속도가 `0`이라 플링이 없습니다. `timestamp`를 주지 않으면 판독 뒤에도 `22 ~ 27px`이 더 미끄러졌습니다.
- 단언의 뜻은 그대로입니다. `MutationObserver` 기록에 `data-dragging` 변화가 없으면 JS 드래그 경로에 들어가지 않은 것이고, `pointercancel`이 오고 `pointerup`이 없으며 실제로 스크롤되면 브라우저가 네이티브 패닝을 처리한 것입니다.
- 판별력(Linux 컨테이너): 정상 코드는 `--repeat-each=10` 10건 통과, 터치 가드를 지운 변형은 기록에 `data-dragging:false->true` · `data-dragging:true->false`가 끼어 실패, 뷰포트에 `touch-action: pan-y`를 준 변형은 `pointerup:touch`로 실패했습니다.
- 통합 확인(2026-12-05, macOS Chromium 헤드리스 셸 1.65.2, 새 프로덕션 빌드): 바꾼 입력으로 `--repeat-each=10 --workers=2` 10건이 통과했고, 같은 두 변형(빌드 청크에서 터치 가드를 지움, 레일 뷰포트에 `touch-action: pan-y` 주입)은 각각 `data-dragging:false->true` · `data-dragging:true->false` 기록과 `pointerup:touch`로 실패했습니다. 플랫폼별 입력 분기는 필요 없습니다.

## 적용 시점

- E2E 에서 터치 스크롤을 흉내 낼 때는 `Input.synthesizeScrollGesture`(`gestureSourceType: 'touch'`)가 아니라 `Input.dispatchTouchEvent` 단계 입력을 쓰고, 플링을 막으려면 마지막 이동과 `touchEnd` 사이에 `timestamp` 정지를 둡니다.
- 입력 방식이 플랫폼에 따라 다르게 동작할 수 있는 테스트는 macOS 와 Linux(CI) 양쪽에서 판별력 변형까지 실행해 확인합니다.
