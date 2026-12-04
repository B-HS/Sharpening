# /developer-portal 모바일(380px) 문서 가로 오버플로 110px

## 대상 파일

- `apps/showcase/src/widgets/developer-portal/developer-portal.tsx` (상단 소개 섹션의 첫 번째 그리드 칸)
- 회귀 방지: `apps/showcase/e2e/geometry/document-scroll.e2e.ts` (`문서 수준 가로 오버플로`)

## 증상

- `380x812` 뷰포트의 `/developer-portal`에서 `document.documentElement.scrollWidth`가 `490`, `clientWidth`가 `380`으로 문서가 가로로 110px 넘쳤습니다.
- 페이지 전체가 좌우로 스크롤되고, 전체 페이지 스냅샷이 490px 폭으로 찍혔습니다.
- 나머지 6개 라우트와 `768px` 이상 뷰포트에서는 발생하지 않았습니다.

## 재현

1. `apps/showcase`에서 `bunx playwright test e2e/geometry/document-scroll.e2e.ts --grep "mobile-380x812"`를 실행합니다.
2. 수정 전 빌드에서는 `/developer-portal 문서가 뷰포트 너비를 0px 도 넘지 않는다`가 `Expected: 0, Received: 110`으로 실패합니다.

## 원인

- 소개 섹션은 `xl` 미만에서 열을 지정하지 않은 `grid` 입니다. 암시적 열의 최소 폭은 그리드 항목의 `min-width: auto`(콘텐츠 최소 폭)를 따릅니다.
- 첫 번째 칸 안의 `TabsList variant='fitted'`는 두 탭 라벨(`Next.js + shadcn/ui`, `Non-shadcn (Nuxt · Svelte · HTML)`)의 콘텐츠 최소 폭 합이 약 456px 입니다. `TabsList` 자체는 `overflow-x-auto`지만 그 조상인 그리드 항목에는 `min-w-0`이 없어, 항목이 뷰포트 안쪽 폭(348px)까지 줄지 못하고 열 전체를 약 490px 로 밀어냈습니다.

## 해결

- 첫 번째 그리드 칸에 `min-w-0`을 추가해 칸이 컨테이너 폭까지 줄어들 수 있게 했습니다. 수정 후 `380px`에서 문서 `scrollWidth`는 `380`, `TabsList`의 `scrollWidth`와 `clientWidth`는 모두 `346`입니다.
- 디자인 불변식(무패딩 외곽, 1px 선, 반경)과 `scripts/verify-system.ts` 규칙에는 영향이 없습니다.

## 남은 관찰

- 칸이 줄어들면서 `fitted` 탭은 `flex-1`로 균등 분할되고 두 번째 탭 라벨이 `36px` 높이 안에서 두 줄로 줄바꿈됐습니다. 이후 `TabsTrigger`에 `whitespace-nowrap`을 주어 라벨을 한 줄로 유지하고 탭 바 안에서 가로 스크롤되게 고쳤습니다(`docs/bug/2026-12-04-fitted-tabs-label-wraps-on-mobile.md`). 문서 가로 오버플로는 그대로 `0`입니다.

## 적용 시점

- `grid` 또는 `flex` 항목 안에 가로 스크롤 컨테이너(`TabsList`, `CodeBlock`, 표)를 둘 때는 그 항목에 `min-w-0`을 함께 부여합니다.
