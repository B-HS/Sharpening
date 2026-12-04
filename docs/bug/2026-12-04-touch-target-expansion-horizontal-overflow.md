# 터치 영역 확장 — 굵은 포인터 기기에서 모든 라우트가 가로로 8px 넘치는 문제

## 대상 파일

- `packages/shadcn/components/button.tsx` (`bar-icon` 크기)
- `packages/shadcn/components/pagination.tsx` (`PaginationLink`의 `flush` 변형)
- 회귀 방지: `apps/showcase/e2e/interaction/touch-viewport.e2e.ts`

## 증상

- `hasTouch` + `isMobile`(`pointer: coarse`)로 `380x812`를 열면 7개 라우트 모두 `window.innerWidth`가 `388`, `768x1024`에서는 `776`이었습니다. 레이아웃 뷰포트가 기기 폭보다 `8px` 넓어져 휴대폰에서 페이지 전체가 좌우로 `8px` 흔들리고(가로 팬), 고정 요소(`VirtualScroll` 창 모드 트랙 등)가 화면 오른쪽 밖에 놓였습니다.
- 마우스 환경(`pointer: fine`)에서는 재현되지 않아 기존 기하 단언(가로 오버플로 0)으로는 드러나지 않았습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/interaction/touch-viewport.e2e.ts`를 실행합니다.
2. 14건 모두 `Expected: 380, Received: 388` 또는 `Expected: 768, Received: 776`으로 실패합니다.

## 원인

- `Button`의 아이콘 크기에 붙는 `pointer-coarse:after:absolute pointer-coarse:after:-inset-2`는 굵은 포인터에서 `::after`를 사방 `8px` 넓혀 터치 영역을 키웁니다. 이 확장이 `bar-icon`(ThemeBar 오른쪽 끝 프리셋 버튼)과 `flush` 페이지네이션의 마지막 링크(`/tech-blog` 아티클 목록 하단 오른쪽 끝)에도 적용돼, 화면 오른쪽 끝에 붙은 버튼의 `::after`가 문서 밖으로 `8px` 나가 스크롤 가능 영역을 넓혔습니다.
- 두 요소는 이미 바 높이를 채우는 셀(`bar-icon` `40x40/44px`, `flush` 링크 최소 `36x36px`)이라 확장이 필요하지 않습니다. `docs/ai/RULES.md`의 터치 확장 규칙도 "28px 이하 아이콘 버튼"에만 적용하도록 정하고 있습니다.

## 해결

- `bar-icon` 크기에서 터치 확장 클래스를 빼고 `relative`만 유지했습니다(기존 쌓임 순서와 렌더링 유지).
- `PaginationLink`는 `flush` 변형일 때 `group-data-[variant=flush]/pagination:after:hidden`으로 확장 `::after`를 끕니다. 기본 변형의 `icon-sm` 링크(28px)는 규칙대로 확장을 유지합니다.
- 마우스 환경 렌더링은 바뀌지 않아 기준 이미지 변화가 없습니다.

## 남은 한계

- 다른 28px 이하 아이콘 버튼이 화면 가장자리에 붙으면 같은 넘침이 생길 수 있습니다. 회귀 단언은 7개 라우트의 현재 배치만 지킵니다.

## 적용 시점

- 터치 영역 확장은 28px 이하 아이콘 버튼에만 쓰고, 바 셀처럼 이미 충분히 큰 버튼에는 쓰지 않습니다. 화면 가장자리에 놓이는 작은 아이콘 버튼은 굵은 포인터 에뮬레이션(`hasTouch`, `isMobile`)으로 문서 폭을 확인합니다.
