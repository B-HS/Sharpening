# 사이트 헤더 — 페이지 예시 메뉴의 현재 항목에서 키보드 포커스가 보이지 않던 문제

## 대상 파일

- `apps/showcase/src/features/site-nav/site-nav.client.tsx` (예시 메뉴 항목과 `전체 보기`)
- 회귀 테스트: `apps/showcase/e2e/geometry/focus-indicator.e2e.ts`(플로팅 대상 `헤더 페이지 예시 DropdownMenu`), `apps/showcase/e2e/interaction/site-nav.e2e.ts`(현재 항목의 `aria-current` 와 체크 표시)

## 증상

- `/examples/<id>`에서 헤더의 `페이지 예시` 메뉴를 키보드로 열면 첫 항목(현재 예시)에 포커스가 가지만, 포커스 전후의 모습이 같아 포커스 위치가 보이지 않았습니다. 뷰포트 5종 모두 `focus-indicator.e2e.ts`가 `withoutIndicator: ['a dropdown-menu-item 01PaaS 콘솔']`로 실패했습니다.

## 재현

1. 수정 전 빌드에서 `/examples/paas-console`을 엽니다.
2. `페이지 예시` 트리거에 포커스를 두고 `Enter`로 메뉴를 엽니다.
3. 포커스를 받은 `01 PaaS 콘솔` 항목의 배경이 포커스 전과 같은 `bg-muted`입니다.

## 원인

- 현재 항목을 `aria-[current=page]:bg-muted`로 칠했는데, `DropdownMenuItem`의 포커스(강조) 표시도 `focus:bg-muted`입니다. 현재 항목에서는 두 상태의 배경이 같아 포커스가 더하는 표시가 없습니다.

## 해결

- 현재 항목의 배경 강조를 지우고, 항목 오른쪽 끝에 체크 아이콘(`Check`, `ml-auto`, `aria-hidden`)을 둬 현재 위치를 표시합니다. 접근성 트리에는 `aria-current='page'`가 그대로 남습니다. 포커스 배경(`bg-muted`)은 모든 항목에서 상태와 겹치지 않습니다.
- 색만으로 상태를 전하지 않는다는 규칙(`docs/ai/RULES.md` 3절)에 맞게 현재 위치를 모양(체크)으로 표시합니다.

## 적용 시점

- 메뉴 · 목록 항목의 선택 · 현재 상태 표시는 포커스 강조와 같은 속성(배경)을 쓰지 않습니다. 체크 표시처럼 포커스와 독립된 모양을 씁니다.
