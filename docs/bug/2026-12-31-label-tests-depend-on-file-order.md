# 문구 시험이 파일 순서에 따라 실패하는 문제

- 증상: CI 의 `bun run test`가 같은 커밋에서도 통과하거나 실패했습니다. 실패할 때는 `labels-filter-display` 등 팝오버를 여는 시험 여러 파일이 한꺼번에 실패했습니다.
- 원인: `bun test`는 모든 파일을 한 프로세스에서 돌리고 파일 순서는 디스크의 목록 순서를 따릅니다. `sidebar-nav-item.test.tsx`만 DOM 을 쓰는 컴포넌트를 파일 맨 위에서 불러, 이 파일이 먼저 돌면 `@radix-ui/react-use-layout-effect`가 `document` 없이 초기화돼 그 뒤로 팝오버가 열리지 않았습니다.
- 해결: `sidebar-nav-item.test.tsx`도 다른 시험처럼 `useDomEnvironment()`를 쓰고 컴포넌트를 시험 안에서 불러옵니다.
- 확인: 고치기 전에는 `bun test ./packages/shadcn/tests/sidebar-nav-item.test.tsx ./packages/shadcn/tests/labels-filter-display.test.tsx`가 항상 실패했습니다. 고친 뒤에는 이 순서와 무작위 순서 12가지가 모두 통과합니다.
- 재발 방지: 시험에서 Radix 를 쓰는 컴포넌트는 파일 맨 위에서 불러오지 않습니다.
