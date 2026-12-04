# 파운데이션 — 디자인 토큰 명세 (Design Tokens)

모든 토큰의 단일 진실 소스는 `tokens/*.json`이며 `scripts/build-tokens.ts`가 웹 CSS(`packages/css/tokens.css`), Tailwind v4 브리지(`packages/shadcn/theme.css`), React Native(`packages/native/tokens.ts`), AI 사전(`docs/tokens.json`)을 자동 생성합니다.

## 1. 3단 깊이 계층 (Depth Hierarchy)

| 계층            | 토큰              | Neutral Dark (기본) | Neutral Light      | Warm Dark | Warm Light |
| --------------- | ----------------- | ------------------- | ------------------ | --------- | ---------- |
| 1단 (레일/코드) | `--sp-sidebar`    | `oklch(0 0 0)`      | `oklch(0.915 0 0)` | `#0c0b09` | `#ede9df`  |
| 2단 (바탕/틈)   | `--sp-background` | `oklch(0.162 0 0)`  | `oklch(0.955 0 0)` | `#151310` | `#f4f2ec`  |
| 3단 (콘텐츠 면) | `--sp-card`       | `oklch(0.2 0 0)`    | `oklch(1 0 0)`     | `#1c1916` | `#fbfaf7`  |

## 2. 강조 및 의미 색상

- **시그널 (`--sp-signal`)**: `image-crop-scanner`에서 계승한 버밀리온 오렌지(`#e4572e` / 다크 `#f06a43`). 슬라이더 썸, 레티클 코너, 선택 영역, 핵심 CTA에만 제한적으로 사용합니다.
- **상태색**: `--sp-destructive`, `--sp-warning`, `--sp-success`, `--sp-info`. 배경 전체를 채우기보다 14~16% 투명도 틴트나 4px 좌측 경계선으로 사용합니다.

## 3. 반경 · 선 두께 · 브레이크포인트 · 치수

- **반경**: 구조(`--sp-radius-structure`) `0px`, 컨트롤(`--sp-radius-control`) `2px`, 썸(`--sp-radius-thumb`) `1px`. `[data-radius='sharp']`에서 전부 `0px`로 통일됩니다.
- **단일 선 두께**: 구분선, 헤어라인 격자(`--sp-space-gutter`), 리사이저(`w-px`), 슬라이더 트랙(`h-px`), 포커스 보더, 탭 활성 인디케이터는 모두 **`1px` 단일 두께**와 `--sp-border`를 공유합니다.
- **전 해상도 브레이크포인트 (`380px ~ 3840px`)**: `xs` `380px`(`23.75rem`), `sm` `640px`(`40rem`), `md` `768px`(`48rem`), `lg` `1024px`(`64rem`), `xl` `1280px`(`80rem`), `2xl` `1536px`(`96rem`), `3xl` `1920px`(`120rem`), `4xl` `2560px`(`160rem`, QHD), `5xl` `3840px`(`240rem`, 4K UHD).
- **치수 및 바 정렬 리듬**: 사이드바·헤더 좌측 스파인 `256px`(`16rem`, `--spacing-rail`), 상단 바 셀 폭 `232px`(`14.5rem`, `--spacing-bar-cell`), 주 헤더 `40px`/`44px`(`h-header-mobile` / `md:h-header`), 2단 보조 헤더 및 좌측 사이드바 헤더 공통 높이 `40px`(`2.5rem`, `h-sub-bar` / `--sp-dim-sub-bar-height`), 접힘 레일 `48px`, 메뉴·패널·탭 바 `36px`, 컨트롤 기본 `32px`.
- **Z-Index**: `rail: 10`, `raised: 20`, `sticky-header: 30`, `scroll-indicator: 40`, `overlay: 50`.
- **마이크로 모션**: 표준 감속 `cubic-bezier(0.2, 0, 0, 1)`(`--sp-motion-ease-standard`), 퇴장 `cubic-bezier(0.4, 0, 1, 1)`(`--sp-motion-ease-exit`), micro `0.12s`, fade `0.15s`, indicator `0.16s`, panel `0.18s`, bar `0.2s`. `theme.css`에 `animate-sp-fade-in/out`, `animate-sp-overlay-in/out`, `animate-sp-sheet-in/out-*`, `animate-sp-accordion-down/up`, `animate-sp-collapsible-down/up` 키프레임을 자동 생성합니다.
