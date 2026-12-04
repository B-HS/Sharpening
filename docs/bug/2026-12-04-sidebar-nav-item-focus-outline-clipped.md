# SidebarNavItem — 키보드 포커스 아웃라인의 좌우가 스크롤 목록에 잘리던 문제

## 대상 파일

- `packages/shadcn/components/sidebar.tsx` (`SidebarNavItem`)
- 영향 사용처: `apps/showcase/src/features/paas-console/console-shell.client.tsx`(클래스 보정 없음), `apps/showcase/src/features/component-doc/component-doc-nav.client.tsx`(사용처에서 `focus-visible:-outline-offset-1`을 덧붙여 우회), `apps/showcase/src/features/component-demo/sidebar-demo.client.tsx`(같은 우회)

## 증상

- `SidebarNavItem`에 `Tab`으로 포커스를 주면 위 · 아래 선만 보이고 좌 · 우 선이 보이지 않습니다. 위 · 아래 선도 항목 바깥 `2px` 위치에 그려져 이웃 항목 위에 걸칩니다.
- `/examples/paas-console` 1440px, 두 번째 항목(`배포 목록`)에 포커스: 계산 스타일 `outline: 1px solid`, `outline-offset: 2px`, 부모 `nav`는 `overflow-x: auto` · `overflow-y: auto`, 항목과 `nav`의 좌우 경계가 같습니다(`0` ~ `255`).

## 재현

1. `next start`로 띄운 쇼케이스에서 `/examples/paas-console`을 1440x900으로 엽니다.
2. 사이드바 항목에 키보드로 포커스를 옮깁니다(`Shift+Tab` 뒤 `Tab`, `:focus-visible` 확인).
3. 항목 주변을 캡처하면 좌우 선 없이 위 · 아래 가로선만 보입니다.

## 원인

- `SidebarNavItem`은 테두리도 링도 없는 요소라 `packages/css/reset.css`의 전역 `:focus-visible`(`outline: 1px`, `outline-offset: 2px`)을 그대로 씁니다.
- 항목은 `Sidebar`의 `nav`(`overflow-y-auto`, 따라서 `overflow-x`도 `auto`) 폭 전체를 채우므로 바깥 `2px`에 그린 아웃라인의 좌우가 `nav`에 잘립니다. `docs/ai/RULES.md` 4절은 바깥이 잘리는 요소에 `focus-visible:-outline-offset-1`로 안쪽에 그리라고 정하지만, 컴포넌트가 이를 기본으로 갖지 않아 사용처마다 따로 붙여야 했습니다.

## 해결

- `SidebarNavItem` 기본 클래스에 `focus-visible:-outline-offset-1`을 넣었습니다. 아웃라인 한 줄이 항목 안쪽 `1px`에 네 변 모두 그려지고, 이웃 항목이나 `nav` 경계와 겹치지 않습니다.
- 사이드바 데모(`sidebar-demo.client.tsx`)에서 같은 우회 클래스를 지우고, 문서 내용(`content/sidebar.ts`)의 사용 지침에서 "사용처가 `focus-visible:-outline-offset-1`을 더한다"는 항목을 접근성 설명으로 바꿨습니다.
- `component-doc-nav.client.tsx`의 같은 클래스는 이제 중복이지만 결과는 같습니다(이 작업의 소유 범위 밖이라 그대로 둠).

## 적용 시점

- 스크롤 컨테이너(`overflow-*-auto`) 폭을 꽉 채우는 테두리 없는 포커스 대상(목록 항목, 내비게이션 행)을 패키지 컴포넌트로 만들 때는 `focus-visible:-outline-offset-1`을 컴포넌트 기본 클래스에 둡니다. 사용처 우회에 맡기지 않습니다.
