# E2E — NavigationMenu 호버 테두리 테스트에서 호버로 열린 메뉴를 Enter 가 닫던 경합

## 대상 파일

- `apps/showcase/e2e/geometry/floating-overlays.e2e.ts` (`의 트리거와 표면 항목에 호버해도 선 색이 바뀌지 않는다` 테스트)
- `apps/showcase/e2e/support/floating-targets.ts` (`FloatingTarget.isOpenedByTriggerHover`, `GETTING_STARTED_NAVIGATION_MENU`)
- 검증 대상: `/examples/developer-portal`의 `시작하기` `NavigationMenu` 드롭다운. 제품 코드는 고치지 않았습니다.

## 증상

- 커밋 `7560c24`의 CI e2e 잡에서 `열린 플로팅 표면 기하 qhd-2560x1440`, `uhd-3840x2160`의 `/examples/developer-portal 시작하기 NavigationMenu 드롭다운 의 트리거와 표면 항목에 호버해도 선 색이 바뀌지 않는다` 2건이 실패했습니다.
- `openFloatingTarget` -> `openOverlay`의 `expect(locator('[data-slot="navigation-menu-content"]'))` 단언이 15초 동안 요소를 찾지 못했습니다. macOS 와 단독 실행에서는 통과했습니다.

## 재현

1. Linux 컨테이너에서 `bunx playwright test e2e/geometry/floating-overlays.e2e.ts --grep "NavigationMenu 드롭다운 의 트리거와 표면 항목에 호버" --repeat-each=10 --workers=2`를 실행하면 50건 중 7건(다른 회차 10건)이 실패하고, 실패는 `2560` · `3840`에서만 나옵니다.
2. 테스트의 `trigger.hover()` 뒤에 `400ms` 지연을 넣으면 뷰포트 5종이 모두 같은 지점에서 실패합니다.
3. 실패 trace 에서 호버가 `460 ~ 541ms`, 포커스가 `696ms`, `Enter`가 `781 ~ 875ms`로, 호버가 끝난 뒤 `240ms` 이상 지나 `Enter`가 들어갔습니다.

## 원인

- 테스트 쪽 시간 경합입니다. 테스트는 닫힌 트리거에 호버해 선 색을 읽은 뒤 `openFloatingTarget`으로 포커스와 `Enter`를 보내 메뉴를 엽니다.
- `@radix-ui/react-navigation-menu` 1.4.1(`dist/index.mjs`)에서 트리거 `pointermove`는 `onTriggerEnter` -> `handleDelayedOpen`으로 `delayDuration` 기본값 `200ms` 뒤 메뉴를 엽니다. 트리거 `click`(키보드 `Enter` 포함)은 `onItemSelect`에서 `setValue((prevValue) => prevValue === itemValue ? '' : itemValue)`로 열림을 뒤집습니다.
- 그래서 호버 뒤 `Enter`가 `200ms` 안에 들어가면 메뉴를 열고, `200ms`를 넘기면 이미 호버로 열린 메뉴를 닫습니다. 큰 뷰포트의 렌더링 비용과 워커 2개의 부하로 간격이 `200ms`를 넘을 때 실패합니다. Radix 의 의도된 동작이라 제품 결함이 아닙니다.
- 포인터를 치운 뒤 닫힘을 기다리는 방식은 기각했습니다. 트리거 `pointerleave`가 `startCloseTimer`(`150ms`)를 걸고 `onItemSelect`는 그 타이머를 지우지 않아, `Enter`로 연 메뉴를 타이머가 다시 닫았습니다(Linux 에서 10회 중 2회 실패).

## 해결

- 대상 정의에 트리거 호버로 표면이 열리는지를 나타내는 `isOpenedByTriggerHover`를 더했습니다. 호버로 여는 `Tooltip` 6개 · `HoverCard` 2개와 `NavigationMenu` 드롭다운이 `true`, 나머지 10개가 `false`입니다.
- 호버 테두리 테스트는 대상이 `isOpenedByTriggerHover`이고 여는 방법이 호버가 아니면(지금은 `NavigationMenu` 하나), 트리거 호버 뒤 호버로 열린 표면이 보이기를 기다리고 `Escape`를 눌러 닫힌 것을 확인한 다음 키보드로 엽니다. 호버로 여는 대상은 다시 호버해도 열림이 뒤집히지 않으므로 이 정리가 필요 없습니다.
- `Escape`는 Radix 의 `onEscapeKeyDown`이 `wasEscapeCloseRef`를 세워 포인터 이동에 의한 재열림을 막고, 포인터를 움직이지 않으므로 닫힘 타이머도 남기지 않습니다. 그 뒤 `Enter`는 항상 닫힌 메뉴를 엽니다.
- 단언은 바꾸지 않았습니다. 닫힌 트리거의 호버 선 색, 연 뒤 표면과 항목 호버 선 색을 그대로 봅니다.
- 같은 로직의 변형으로 Linux 컨테이너에서 지연 없음 · `120ms` · `400ms` 각각 30건이 통과했고, 모든 대상의 호버 테스트 190건(2회 반복)과 전체 2003건이 통과했습니다.

## 후속 수정 (2026-12-05 통합 단계) — `prepare`가 다시 돌며 호버로 연 `Tooltip`을 닫던 경합

### 증상

- 위 수정을 넣은 작업 트리를 CI 조건(Linux 컨테이너, `CI=true`, 워커 2개)으로 돌린 두 번째 전체 실행에서 `열린 플로팅 표면 기하 uhd-3840x2160 › /examples/tech-blog Editor 굵게 Tooltip 의 트리거와 표면 항목에 호버해도 선 색이 바뀌지 않는다` 1건이 실패했습니다. `openOverlay`의 `expect(locator('[data-slot="tooltip-content"]')).toHaveAttribute('data-state', 'delayed-open')`이 15초 동안 `instant-open`을 받았습니다. 첫 번째 전체 실행과 macOS 실행에서는 통과했습니다.

### 재현

- macOS 에서 테스트의 첫 `trigger.hover()` 뒤에 `400ms` 지연을 넣으면, 호버로 여는 대상 9개 중 `Editor 굵게 Tooltip`만 뷰포트 5종 모두 같은 단언에서 `instant-open`으로 실패합니다(나머지 8개 대상 35건은 통과).

### 원인

- 테스트는 시작할 때 `target.prepare`(`Editor 굵게 Tooltip`은 `실시간 Markdown Editor` 탭 클릭)를 실행하고 트리거에 호버한 뒤, `openFloatingTarget`으로 표면을 엽니다. `openFloatingTarget`이 `prepare`를 한 번 더 실행해 탭을 다시 클릭하므로 포인터가 트리거를 벗어납니다.
- 첫 호버에서 그 클릭까지가 `TooltipProvider`의 `delayDuration`(`200ms`, `app-providers.client.tsx`)을 넘기면 `Tooltip`이 이미 열렸다가 포인터가 벗어나며 닫힙니다. `@radix-ui/react-tooltip` 1.4.1(`dist/index.mjs`)의 `TooltipProvider`는 닫힐 때(`onClose`) `skipDelayDuration`(기본 `300ms`) 타이머를 걸고, 그 안에 다시 호버하면 `handleOpen`으로 지연 없이 열어 `data-state`를 `instant-open`으로 둡니다. 그래서 바로 이어지는 호버가 `delayed-open`이 아니게 됩니다. `prepare`가 없는 다른 호버 대상은 포인터가 트리거에 머물러 이 경합이 없습니다.
- 위 해결의 '호버로 여는 대상은 정리가 필요 없다'는 판단은 다시 실행되는 `prepare`의 포인터 이동을 보지 않았습니다.

### 해결

- `openEditorTab`(`floating-targets.ts`)이 탭이 이미 활성(`data-state='active'`)이면 클릭하지 않고 활성 상태만 단언합니다. 처음 부를 때(페이지 기본 탭은 `reader`)는 그대로 클릭해 포커스가 탭에 놓이므로 `locateFocusAfterEscape`(`FOCUS_EDITOR_TAB`) 계약도 같습니다. 두 번째 `prepare`는 포인터를 움직이지 않아 호버로 열린 `Tooltip`이 그대로 열린 채 `delayed-open`을 유지합니다.
- 단언은 바꾸지 않았습니다. 확인: macOS 에서 같은 `400ms` 지연 변형으로 호버 대상 9개 x 뷰포트 5종 45건이 통과했고, 지연 없는 전체 스위트와 Linux 컨테이너 전체 실행이 통과했습니다.

## 적용 시점

- 트리거 호버로도 열리는 표면을 키보드 · 클릭처럼 열림을 뒤집는 방법으로 여는 테스트는, 먼저 호버로 열린 상태를 끝까지 기다려 정리한 뒤 엽니다. 시간 간격이 지연값보다 짧기를 기대하지 않습니다.
- 새 플로팅 대상을 `FLOATING_TARGET`에 등록할 때 `isOpenedByTriggerHover`를 실제 동작대로 정합니다.
- 대상의 `prepare`는 이미 준비된 상태에서 다시 불려도 포인터 · 포커스를 움직이지 않게(이미 열린 탭은 누르지 않게) 작성합니다. `openFloatingTarget`은 `prepare`를 다시 실행하므로, 테스트가 먼저 준비하고 호버한 뒤 열 때 그 사이의 포인터 이동이 호버 표면의 열림 상태를 바꿉니다.
