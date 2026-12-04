# Command 팔레트 — 검색어가 있어도 Escape 한 번에 닫히던 문제

## 대상 파일

- `apps/showcase/src/features/ai-workbench/workbench-toolbar.client.tsx` (`PopoverContent`의 `onEscapeKeyDown`)
- 관련 컴포넌트: `packages/shadcn/components/command.tsx` (변경 없음)
- 회귀 방지: `apps/showcase/e2e/interaction/modal-overlays.e2e.ts`

## 증상

- `/ai-workbench`의 `Ctrl+K` 팔레트에 검색어를 입력하고 `Escape`를 누르면 검색어만 지워지지 않고 팔레트가 바로 닫혔습니다. `Command`는 "검색어가 있으면 `Escape`가 검색어를 지우고, 비어 있으면 `onEscape`로 닫는다"로 구현돼 있습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/interaction/modal-overlays.e2e.ts --grep "검색어가 있으면"`을 실행합니다.
2. 2건이 `data-state='open'` 단언에서 실패합니다(팔레트가 이미 사라짐).

## 원인

- `Command`의 `Escape` 처리는 입력창의 React `onKeyDown`(버블 단계)입니다. 팔레트를 담은 Radix `Popover`는 `document`에 **캡처 단계** `keydown` 리스너를 걸어 먼저 실행되고, 그 시점에는 `defaultPrevented`가 아니므로 무조건 닫습니다. 컴포넌트 안에서는 이 순서를 바꿀 수 없습니다.

## 해결

- 호스트(`PopoverContent`)의 `onEscapeKeyDown`에서 이벤트 대상이 값이 있는 `input`이면 `preventDefault`합니다. Radix 가 닫지 않고, 이어서 `Command`가 검색어를 지웁니다. 검색어가 비어 있거나 포커스가 다른 곳에 있으면 Radix 가 그대로 닫고 포커스를 트리거로 돌려줍니다.

## 처음 작성한 테스트가 통과하던 이유

- `Escape` 직후 `toHaveValue('')`와 `toBeVisible()`만 단언한 첫 버전은 수정 전 빌드에서도 통과했습니다. 닫힘 애니메이션이 끝나기 전까지 팔레트가 DOM 에 남아 있고, 같은 키 입력으로 검색어도 지워지기 때문입니다. 레이아웃 프레임을 기다린 뒤 `data-state='open'`을 단언하도록 고쳐, 닫히는 중인 표면을 열린 것으로 보지 않게 했습니다.

## 적용 시점

- `Command`를 Radix `Popover` · `Dialog` 안에 둘 때는 호스트의 `onEscapeKeyDown`에서 검색어가 있는 동안 닫힘을 막습니다.
- 오버레이가 "닫히지 않았다"를 단언할 때는 `toBeVisible()`만 쓰지 않고 `data-state='open'`을 함께 단언합니다.
