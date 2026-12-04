# Tabs — 좁은 폭의 fitted 탭 라벨이 36px 높이 안에서 두 줄로 접히는 문제

## 대상 파일

- `packages/shadcn/components/tabs.tsx` (`TabsTrigger`)
- 회귀 방지: `apps/showcase/e2e/geometry/bar-label-line.e2e.ts`의 `탭 라벨이 모두 한 줄이고 탭 바에 세로 스크롤이 생기지 않는다`

## 증상

- `/developer-portal` `380x812`에서 `TabsList variant='fitted'`의 두 번째 탭 `Non-shadcn (Nuxt · Svelte · HTML)`이 높이 `36px` 탭 바 안에서 두 줄로 접혔습니다.
- `docs/bug/2026-12-04-developer-portal-mobile-horizontal-overflow.md`가 `Tabs` 차원의 결정으로 남겨 둔 관찰입니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/geometry/bar-label-line.e2e.ts --grep "developer-portal"`을 실행합니다.
2. `mobile-380x812` 1건이 탭 라벨 줄 수 `2`로 실패합니다.

## 원인

- `fitted`는 탭에 `flex-1`을 주어 폭을 균등 분할합니다. `flex-1`은 줄어들기를 허용하고 `TabsTrigger`에는 `whitespace-nowrap`이 없어, 균등 분할 폭(`173px`)이 라벨보다 좁으면 줄바꿈으로 흡수했습니다. `bar`는 `shrink-0`이라 같은 문제가 없었습니다.

## 해결

- `TabsTrigger` 기본 클래스에 `whitespace-nowrap`을 추가했습니다. 탭은 라벨 폭보다 줄어들지 않고, 탭 폭 합이 탭 바보다 크면 `TabsList`가 이미 가진 `overflow-x-auto overflow-y-hidden`으로 바 안에서 가로 스크롤됩니다(`docs/ai/RULES.md` 5절의 가로 스크롤 컨테이너 규칙).
- `380px`의 `/developer-portal`에서는 탭 폭이 `142px`, `230px`이 되고 탭 바는 `372px` 중 `346px`을 보여 줍니다. 탭 폭 합이 탭 바보다 작은 화면에서는 기존처럼 `flex-1`로 전폭을 채웁니다.
- `px-0`, variant 별 말단 보더 분기, `1px` 활성 막대는 그대로입니다(`bun run verify` 통과).
- `/developer-portal` `380` 기준 이미지 4개가 바뀌었습니다.

## 남은 한계

- 가로로 넘친 `fitted` 탭 바는 스크롤바를 표시하지 않으므로, 넘친 탭은 잘린 라벨로만 더 있음을 알립니다.
- 프레임워크 무관 CSS(`packages/css`의 `.sp-tab`)에 같은 줄바꿈이 있는지는 확인하지 않았습니다.

## 적용 시점

- 고정 높이 바에 놓이는 컨트롤 라벨은 `whitespace-nowrap`으로 한 줄을 지키고, 넘침은 바 내부 가로 스크롤로 처리합니다.
