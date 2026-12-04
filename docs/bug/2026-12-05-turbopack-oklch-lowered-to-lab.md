# 빌드 — Turbopack 빌드에서 `/examples/media-studio` 스냅샷이 webpack 빌드와 몇 픽셀 다르던 원인

## 대상 파일

- 빌드 설정: `apps/showcase/package.json`(`browserslist`), `next.config.ts`
- 토큰 출력: `packages/css/tokens.css`(`oklch()` 색), Turbopack 의 CSS 처리(Lightning CSS)
- 드러난 화면: `apps/showcase/src/features/media-studio/scanner-studio.client.tsx`의 `sp-reticle` 프레임(`filter` + `transform`)

## 증상

- 같은 소스에서 `next build`(Turbopack)와 `next build --webpack`의 전체 페이지 캡처를 비교하면 8개 경로 x 폭 5종 x 프리셋 4종 160장 가운데 `/examples/media-studio` 20장만 다릅니다. 장당 `3 ~ 8`픽셀, 채널 차이 `1 ~ 2/255`이고 위치는 모두 스캔 프레임(`sp-reticle`)의 시그널색 모서리 줄입니다(예: `380` `(316,123)`이 `rgb(255,83,14)` 대 `rgb(255,81,14)`).

## 재현

1. `bun run build`(Turbopack)로 빌드하고 `next start`로 띄워 `/examples/media-studio`를 캡처합니다.
2. `apps/showcase`에서 `bun run build:webpack`으로 다시 빌드해 같은 조건으로 캡처합니다.
3. 두 이미지의 차이가 스캔 프레임 모서리에만 있습니다. 측정 스크립트: `/private/tmp/claude-501/s/266993026106/scratchpad/e2e-rework/all-capture.mjs`.

## 원인

- 두 빌드의 CSS 출력이 다릅니다. webpack 경로(`@tailwindcss/postcss`)는 토큰을 `oklch()` 그대로 내보내고(`oklch(` 168곳, `lab(` 0곳), Turbopack 은 Lightning CSS 가 Next.js 기본 대상 브라우저(`chrome 111`, `edge 111`, `firefox 111`, `safari 16.4`)에 맞춰 `oklch()`를 16진 대체값 + `@supports (color: lab(...))` 안의 `lab()`으로 낮춥니다(`oklch(` 0곳, `lab(` 173곳). `firefox 111`이 `oklch()`를 지원하지 않기 때문입니다.
- 계산 스타일에서도 모든 색이 `oklch(…)` 대 `lab(…)`로 읽힙니다. 같은 색을 다른 색 공간 값으로 적으면 sRGB 로 바꾼 소수 값이 미세하게 달라지고, 대부분의 픽셀은 같은 8비트 값으로 반올림되지만 `filter`가 걸린 합성 레이어(스캔 프레임)의 안티에일리어싱 경계에서만 `1 ~ 2/255` 차이가 드러납니다.
- 확인: `BROWSERSLIST="chrome 111, edge 111, firefox 113, safari 16.4"`로 Turbopack 빌드를 하면 `oklch()`가 그대로 남고(168곳), 160장 모두 webpack 빌드와 픽셀이 같습니다.

## 해결

- `apps/showcase/package.json`에 `browserslist`를 명시했습니다: `["chrome 111", "edge 111", "firefox 113", "safari 16.4"]`.
- 먼저 Next.js 문서(`apps/showcase/node_modules/next/dist/docs/03-architecture/supported-browsers.md`)의 기본값 `["chrome 111", "edge 111", "firefox 111", "safari 16.4"]`을 그대로 적고 빌드했습니다. 출력 CSS 는 `oklch(` `0`곳, `lab(` `173`곳으로 명시 전과 같았습니다. `firefox 111`이 `oklch()`를 지원하지 않아 Lightning CSS 가 계속 낮춥니다.
- `firefox 113`으로 올리면 출력이 `oklch(` `168`곳, `lab(` `0`곳이 되어 토큰 값이 그대로 남습니다. 근거: `packages/css/tokens.css`의 색 토큰 `168`곳이 모두 대체 값 없는 `oklch()`이고(16진 · `rgb()` · `hsl()` `0`곳), 생성 파일인 이 토큰을 그대로 쓰는 모든 화면은 원래부터 `oklch()`를 해석하는 브라우저를 요구합니다. 대상 목록을 그 요구에 맞춘 것이고, `firefox 111 ~ 112`에서 대체 색으로 보이던 경로가 없어집니다.
- 회귀 테스트: `apps/showcase/e2e/geometry/token-color-space.e2e.ts`가 `/`의 스타일시트 전체에서 `oklch(`가 1곳 이상이고 `lab(`(`oklab(` 제외)이 `0`곳이며, `body` 배경의 계산 색이 `oklch(`로 시작함을 확인합니다. 명시 전 빌드에서는 `lab(` 173곳으로 실패합니다.
- 바뀐 기준 이미지: 아래 '기준 이미지' 항목.

## 기준 이미지

- 전체 스위트 실행 결과와 갱신 범위는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 5절의 2026-12-05 공통 다듬기 항목에 적었습니다.

## 적용 시점

- 빌드 도구를 바꾸거나 대상 브라우저를 바꿀 때는 CSS 출력의 색 함수(`oklch(` · `lab(` 개수)를 비교하고 전체 페이지 스냅샷을 다시 확인합니다.
