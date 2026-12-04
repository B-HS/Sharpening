# Dialog · Sheet · Drawer 닫기 버튼 — 오른쪽 위가 아니라 표면 아래 바깥에 놓이던 문제

## 대상 파일

- `packages/shadcn/components/dialog.tsx`, `sheet.tsx`, `drawer.tsx` (닫기 버튼 클래스)
- `packages/shadcn/components/sheet.tsx` (`SheetContent`의 `hasCloseButton` prop 추가)
- `packages/shadcn/components/sidebar.tsx` (모바일 `Sheet` 헤더의 닫기 셀)
- 회귀 방지: `apps/showcase/e2e/geometry/modal-overlays.e2e.ts`, `apps/showcase/e2e/interaction/modal-overlays.e2e.ts`, `apps/showcase/e2e/support/overlay.ts`

## 증상

- `Dialog`, `Sheet`, `Drawer`를 열면 닫기(`X`) 버튼이 오른쪽 위 모서리가 아니라 표면의 **왼쪽 아래 바깥**에 걸쳐 나타났습니다. 표면 아래에는 버튼 높이만큼(`24px`) 빈 띠가 생겼습니다.
    - `/workspace-settings` 초대 `Dialog`(`1440x900`): 버튼 위치 `x 485, y 585`(표면은 `x 496 ~ 944`, `y 302 ~ 598`).
    - `/workspace-settings` 감사 로그 `Drawer`와 `/paas-console` 인시던트 `Sheet`: 버튼이 뷰포트 아래쪽 끝에 걸려 `12px`이 잘렸습니다.
    - `/paas-console` 모바일 `Sidebar` `Sheet`(`380x812`): 버튼 위치 `x -12, y 800`. 화면 왼쪽 아래 밖으로 나가 거의 보이지 않았습니다.
- 표면의 `scrollHeight - clientHeight`가 `12`였습니다(내용이 표면 밖으로 나감).

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/modal-overlays.e2e.ts e2e/interaction/modal-overlays.e2e.ts`를 실행합니다.
2. `닫기 버튼이 표면 오른쪽 위 모서리 안쪽에 놓인다` 16건, `뷰포트 안에 있고 내용이 표면 밖으로 나가지 않는다` 16건, `닫기 버튼은 굵은 포인터에서 히트 영역이 44px 이상이고 표면 안에 있다` 6건이 실패합니다.

## 원인

- 닫기 버튼 클래스가 `relative absolute top-3 right-3 ...`였습니다. 두 유틸리티 모두 `position`을 정하고, 빌드된 CSS 에서 `.absolute`가 `.relative`보다 먼저 나오므로 **`relative`가 이겼습니다**. 버튼은 흐름 안의 마지막 flex 항목이 되고 `top: 12px`, `right: 12px`만큼 밀려 아래 왼쪽으로 삐져나왔습니다.
- 이 문자열은 `cn()`(`tailwind-merge`)을 거치지 않는 템플릿 리터럴이라 충돌이 정리되지 않았습니다. 터치 영역 `::after`의 기준 박스를 만들려고 `relative`를 덧붙인 것이 원인인데, `absolute`만으로 이미 기준 박스가 됩니다.
- 오버레이를 여는 E2E 가 없어 드러나지 않았습니다.

## 해결

- 세 컴포넌트의 닫기 버튼에서 `relative`를 지웠습니다. 버튼은 `position: absolute`로 표면 오른쪽 위에서 `12px` 안쪽에 놓입니다.
- 모바일 `Sidebar` `Sheet`는 헤더가 `40px` 바(`h-sub-bar`)라 `24px` 버튼을 `12px` 안쪽에 두면 세로 중심이 `4px` 어긋나고, 가운데에 맞추면 굵은 포인터의 `44px` 터치 영역이 화면 위로 `2px` 나갑니다. 바 안의 버튼은 바 높이를 채우는 셀로 둔다는 규칙(`AGENTS.md`)에 맞춰 `SheetContent`에 `hasCloseButton`(기본 `true`, `DialogContent`와 같은 이름)을 추가하고, `Sidebar`는 `hasCloseButton={false}`로 기본 버튼을 끄고 헤더 오른쪽 끝에 `SheetClose` + `Button size='bar-icon'` 셀(`40x39px`, `border-l`)을 둡니다.

## 적용 시점

- 템플릿 리터럴 클래스에 `position` 유틸리티(`relative`, `absolute`, `fixed`, `sticky`)를 둘 이상 적지 않습니다. `COARSE_POINTER_TOUCH_TARGET`의 기준 박스는 `absolute`만으로 충분합니다.
- `Sheet`를 고정 높이 바 헤더와 함께 쓰면 `hasCloseButton={false}`로 끄고 헤더에 바 높이 닫기 셀을 둡니다.
- 오버레이를 새로 추가하면 `e2e/support/modal-targets.ts`(모달) 또는 다음 단계의 플로팅 대상 목록에 등록해 닫기 버튼 위치와 내용 넘침을 검증합니다.
