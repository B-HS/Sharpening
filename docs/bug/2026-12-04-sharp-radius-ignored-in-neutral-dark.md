# data-radius='sharp' — 기본 팔레트(neutral-dark)에서 컨트롤 반경이 0px 로 바뀌지 않던 문제

## 대상 파일

- 원인: `scripts/build-tokens.ts`(`buildCssTokens`가 반경 기본값을 `neutral-dark` 규칙 안에 출력). 생성물 `packages/css/tokens.css`, `packages/shadcn/theme.css`가 `tokens.css`를 가져옵니다.
- 회귀 방지: `apps/showcase/e2e/geometry/sharp-radius.e2e.ts`(sharp 모드 35건), `apps/showcase/e2e/visual/sharp-radius.e2e.ts`(`expectRadiusTokensResolved` 단언 포함 35건)

## 증상

- 앱의 영속 키로 `{ palette: 'neutral', theme: 'dark', radius: 'sharp' }`를 주입해 `html[data-radius='sharp']`가 적용돼도 `getComputedStyle(html).getPropertyValue('--sp-radius-control')`가 `2px`로 남았습니다(기대 `0px`). 뷰포트 5종 x 라우트 7개 모두에서 배지 · 입력 · 버튼 · 체크박스 · 스위치 · 알림 · 아바타 등 컨트롤이 `2px`, 썸이 `1px` 모서리로 그려졌습니다.
- 기본 프리셋이 `neutral-dark`라 완전 직각 모드가 기본 팔레트에서만 동작하지 않았고, `neutral-light` · `warm-*`에서는 정상이었습니다(ThemeBar 반경 전환이 기본 팔레트에서 아무 변화도 일으키지 않음).

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/sharp-radius.e2e.ts --grep "sharp 모드"`를 실행합니다.
2. 35건이 모두 실패합니다(`--sp-radius-control` `2px`, 기대 `0px`). `micro 모드` 35건은 통과합니다.

## 원인

- `build-tokens.ts`가 타이포 · 반경 · 간격 같은 정적 변수를 색 변수와 같은 규칙 `:root, [data-palette='neutral'][data-theme='dark'] { ... }`에 함께 출력합니다.
- 이 선택자는 `html[data-palette='neutral'][data-theme='dark']`에서 명시도 `(0,2,0)`이고, 뒤에 놓인 `[data-radius='sharp']`는 `(0,1,0)`이라 순서와 무관하게 집니다. 그래서 `neutral-dark`에서만 `--sp-radius-*`가 `micro` 값(`0 / 2 / 1px`)으로 고정됩니다.
- `neutral-light`는 `[data-theme='light']`(`(0,1,0)`)에 반경이 없고 `:root`(`(0,1,0)`)가 `[data-radius='sharp']`보다 앞이라 정상입니다.
- 반경 토큰을 쓰는 규칙(`rounded-[var(--sp-radius-control)]`)은 모두 정상이었고 하드코딩 반경 결함이 아닙니다. 토큰 값이 잘못 결정된 것입니다.

## 해결

- 정적 변수를 별도 규칙 `:root { ... }`로 분리해 색 규칙보다 앞에 출력합니다. 그러면 `[data-radius='sharp']`(`(0,1,0)`, 뒤에 위치)가 `:root`(`(0,1,0)`, 앞에 위치)를 이깁니다. 색 규칙은 그대로이고 `neutral-light` · `warm-*`는 이미 정상이므로 바뀌지 않습니다.
- 수정은 `scripts/build-tokens.ts`의 `buildCssTokens`에서 `:root,` 규칙의 `staticVars`를 앞쪽 `:root {` 규칙으로 옮기고 `bun run tokens:build`로 다시 생성하는 것입니다. 발견한 단계에서는 소유 범위 밖 파일이라 격리된 복사본에서만 검증했고, 통합 단계에서 `scripts/build-tokens.ts`에 적용해 `packages/css/tokens.css`를 다시 생성했습니다. `scripts/build-tokens.test.ts`에 반경 기본값이 `:root` 단독 규칙에만 있고 `[data-radius='sharp']` 규칙이 그 뒤에 오는지 검사하는 회귀 테스트를 추가했으며, 적용 뒤 저장소 빌드에서 전체 E2E가 통과했습니다.
- 검증된 효과: 수정한 복사본 빌드에서 sharp 35건과 micro 35건이 통과하고 기존 기준 이미지 248장이 그대로 일치했습니다. 생성물 중 바뀌는 파일은 `packages/css/tokens.css`뿐입니다(`theme.css` · `native` · `docs/tokens.json`은 그대로).

## 적용 시점

- 반경 · 팔레트 · 테마처럼 서로 덮어쓰는 토큰 규칙을 추가할 때는 선택자 명시도가 같거나 낮은 쪽이 뒤에 오는 순서에 기대지 않습니다. 팔레트 규칙에는 색 변수만 두고 모드와 무관한 값은 `:root` 하나에 둡니다.
- 모드 토큰은 `expectRadiusTokensResolved`처럼 `html`의 계산된 변수로 단언합니다. 속성(`data-radius`)만 확인하면 이 결함을 놓칩니다.
