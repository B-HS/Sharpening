# 2026-12-03 — Tailwind v4 캐스케이드 계층, `@source` 스캔 및 컴포넌트 표준화 교정

## 대상 파일

- `scripts/build-tokens.ts`, `packages/shadcn/theme.css`
- `packages/css/reset.css`, `packages/css/layout.css`, `packages/css/components.css`, `packages/css/package.json`
- `apps/showcase/package.json`, `apps/showcase/tsconfig.json`, `apps/showcase/src/app/globals.css`

## 리포트

`R-BMS`와 `image-crop-scanner` 표준화 과정에서 발생했던 Tailwind v4 컴파일 파손, 외부 컴포넌트 유틸리티 532개 스캔 누락, 비계층 CSS의 `@layer utilities` 덮어쓰기, `.sp-reticle` 코너 축소, 스텁 컴포넌트 동작 결함을 전수 교정했다.

## 상세

1. **Tailwind v4 모노레포 스캔 및 모듈 해석 정상화**: `packages/shadcn/theme.css`에서 중복 `@import 'tailwindcss'`를 제거해 소비 앱 엔트리(`globals.css`)가 먼저 `tailwindcss`를 해석하도록 하고, `theme.css`에 `@source './components'`와 `@source './internal'`을 자동 생성해 외부 패키지 유틸리티 누락을 해소했다.
2. **CSS Cascade Layer 분리**: `packages/css/reset.css`를 `@layer base`, `layout.css`와 `components.css`를 `@layer components`로 감싸 Tailwind 유틸리티(`border-primary`, `border-transparent`, `outline-none` 등)가 리셋 규칙에 덮어써지지 않도록 보장했다.
3. **원본 시각·동작 정합성 복원**: `.sp-reticle`을 `image-crop-scanner` 원본과 동일한 4모서리 시그널 마크로 복원하고, `InputOtp`(고정 슬롯·붙여넣기), `DataTable`(숫자·문자열 정렬 및 `aria-sort`), `Combobox`/`Command`(WAI-ARIA 및 방향키 탐색), `ResizableSplit`(`setPointerCapture` 및 반응형 CSS 변수)을 실동작 수준으로 완성했다.
4. **모노레포 `@shared/ui/*` 매핑 근거**: 66종 프리미티브의 단일 진실 소스(`packages/shadcn/components/*`)를 복제 없이 유지하기 위해 `apps/showcase/tsconfig.json`에서 `@shared/ui/*`와 `@shared/lib/cn`만 패키지로 연결하고, 불필요했던 8개의 `node_modules` 수동 경로 매핑은 워크스페이스 의존성 연결로 제거했다.
