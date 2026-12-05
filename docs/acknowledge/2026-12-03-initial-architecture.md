# 2026-12-03 — Sharpening 초기 아키텍처 및 기본 프리셋 결정

## 대상 파일

- `tokens/palette.json`, `tokens/semantic.json`, `tokens/typography.json`, `tokens/layout.json`
- `scripts/build-tokens.ts`

## 리포트

`image-crop-scanner`와 `R-BMS` 두 프로젝트의 디자인 언어를 하나로 통합하되, shadcn/ui 환경과 비-shadcn UI 환경, React Native(Expo)까지 단일 진실 소스(SSOT)에서 파생되도록 설계했다.

## 상세

1. **기본 프리셋 (Option A)**: `Neutral + Dark + 구조 0px / 컨트롤 2px`를 `:root` 기본값으로 채택했다. `R-BMS`의 OKLCH 3단 깊이(`sidebar: 0`, `background: 0.162`, `card: 0.200`)와 `image-crop-scanner`의 2px 마이크로 반경 및 시그널 오렌지(`#e4572e`)를 조화시키기 위함이다.
2. **1급 프리셋 확장**: `data-palette='warm'`(웜 페이퍼 `#f4f2ec` / 잉크 `#1b1916` 및 웜 다크 대응), `data-theme='light'`, `data-radius='sharp'`(0px 완전 직각)을 모두 런타임 전환 가능한 1급 프리셋으로 둔다.
3. **굵기·그림자 불변식**: 타이포그래피 굵기는 `400 / 500 / 600`으로 상한을 두고, 그림자는 `2xs ~ base`까지 `none`으로 고정해 오버레이(`md` 이상)와 표면 위계를 명확히 분리한다.
4. **네이티브 토큰 병행 생성**: `packages/native/tokens.ts`는 브라우저/Node 전역을 참조하지 않는 순수 `as const` 모듈로 생성해 Expo·React Native 및 SSR 환경 모두에서 안전하게 import 할 수 있게 했다.
