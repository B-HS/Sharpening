# 파운데이션 — 디자인 토큰 명세 (Design Tokens)

모든 토큰의 단일 진실 소스는 `tokens/*.json`이며 `scripts/build-tokens.ts`가 웹 CSS(`packages/css/tokens.css`), Tailwind v4 브리지(`packages/shadcn/theme.css`), React Native(`packages/native/tokens.ts`), Swift(`ios/Sources/SharpeningUI/Tokens/SpTokens.generated.swift`), AI 사전(`docs/tokens.json`)을 자동 생성합니다.

## 1. 3단 깊이 계층 (Depth Hierarchy)

| 계층            | 토큰              | Neutral Dark (기본) | Neutral Light      | Warm Dark | Warm Light |
| --------------- | ----------------- | ------------------- | ------------------ | --------- | ---------- |
| 1단 (레일/코드) | `--sp-sidebar`    | `oklch(0 0 0)`      | `oklch(0.915 0 0)` | `#0c0b09` | `#ede9df`  |
| 2단 (바탕/틈)   | `--sp-background` | `oklch(0.162 0 0)`  | `oklch(0.955 0 0)` | `#151310` | `#f4f2ec`  |
| 3단 (콘텐츠 면) | `--sp-card`       | `oklch(0.2 0 0)`    | `oklch(1 0 0)`     | `#1c1916` | `#fbfaf7`  |

## 2. 강조 및 의미 색상

- **시그널 (`--sp-signal`)**: `image-crop-scanner`에서 계승한 버밀리온 오렌지(`#e4572e` / 다크 `#f06a43`). 핵심 CTA(`Button` · `Badge`의 `signal` 변형), 슬라이더(썸 · 채움), 레티클 코너, 선택 영역과 작은 상태 표식(`Marker` 기본 톤, `DataTable` 정렬 화살표, `Combobox` 선택 체크, `Bubble` `system` 강조선, `ResizableSplit` 포커스, `ScrollbarToc` 호버 테두리, `Chart` `signal` 톤)에 제한적으로 사용합니다. 면적이 큰 배경 채움에는 쓰지 않습니다.
- **상태색**: `--sp-destructive`, `--sp-warning`, `--sp-success`, `--sp-info`. 배경 전체를 채우기보다 14~16% 투명도 틴트나 시작 쪽(LTR 왼쪽 · RTL 오른쪽) `4px` 경계선(`border-s-4`, 순수 CSS `border-inline-start-width`)으로 사용합니다. `info` 변형의 강조선 · 아이콘(`Alert`, `Toaster`, `.sp-alert`, `.sp-toast`)은 `--sp-ring`을 쓰고, `--sp-info`는 현재 컴포넌트가 쓰지 않는 예약 토큰입니다.

## 3. 반경 · 선 두께 · 브레이크포인트 · 치수

- **반경**: 구조(`--sp-radius-structure`) `0px`, 컨트롤(`--sp-radius-control`) `2px`, 썸(`--sp-radius-thumb`) `1px`. `[data-radius='sharp']`에서 전부 `0px`로 통일됩니다.
- **단일 선 두께**: 구분선, 헤어라인 격자(`--sp-space-gutter`), 리사이저(`w-px`), 슬라이더 트랙(`h-px`), 포커스 보더, 탭 활성 인디케이터는 모두 **`1px` 단일 두께**를 공유합니다. 색은 구분선 · 격자 · 리사이저 · 슬라이더 트랙이 `--sp-border`, 포커스 보더가 `--sp-ring`, 탭 활성 막대가 `--sp-foreground`입니다(리사이저는 호버 때 `--sp-ring`, 키보드 포커스 때 `--sp-signal`). 두께 예외는 시작 쪽 상태색 강조선 `4px`입니다(`docs/ai/RULES.md` 4절).
- **전 해상도 브레이크포인트 (`380px ~ 3840px`)**: `xs` `380px`(`23.75rem`), `sm` `640px`(`40rem`), `md` `768px`(`48rem`), `lg` `1024px`(`64rem`), `xl` `1280px`(`80rem`), `2xl` `1536px`(`96rem`), `3xl` `1920px`(`120rem`), `4xl` `2560px`(`160rem`, QHD), `5xl` `3840px`(`240rem`, 4K UHD).
- **치수 및 바 정렬 리듬**: 사이드바·헤더 좌측 스파인 `256px`(`16rem`, `--spacing-rail`), 상단 바 셀 폭 `232px`(`14.5rem`, `--spacing-bar-cell`), 주 헤더 `40px`/`44px`(`h-header-mobile` / `md:h-header`), 2단 보조 헤더 및 좌측 사이드바 헤더 공통 높이 `40px`(`2.5rem`, `h-sub-bar` / `--sp-dim-sub-bar-height`), 접힘 레일 `48px`, 메뉴·패널·탭 바 `36px`, 컨트롤 기본 `32px`.
- **Z-Index**: `rail: 10`, `raised: 20`, `sticky-header: 30`, `scroll-indicator: 40`, `overlay: 50`.
- **마이크로 모션**: 표준 감속 `cubic-bezier(0.2, 0, 0, 1)`(`--sp-motion-ease-standard`), 퇴장 `cubic-bezier(0.4, 0, 1, 1)`(`--sp-motion-ease-exit`), micro `0.12s`, fade `0.15s`, indicator `0.16s`, panel `0.18s`, bar `0.2s`. `theme.css`에 `animate-sp-fade-in/out`, `animate-sp-overlay-in/out`, `animate-sp-sheet-in/out-*`, `animate-sp-accordion-down/up`, `animate-sp-collapsible-down/up` 키프레임을 자동 생성합니다.

## 4. 타이포그래피

원본은 `tokens/typography.json`입니다.

- **글꼴**: 본문 `--sp-font-sans`(`Pretendard Variable`부터 시스템 한글 글꼴까지의 목록), 고정폭 `--sp-font-mono`(`JetBrains Mono`부터), 세리프 `--sp-font-serif`. 앱은 글꼴 파일을 번들하지 않습니다.
- **크기**(`text-*`, 괄호는 줄 높이 배수): `3xs` `9px`(`1.33`), `2xs` `11px`(`1.36`), `xs` `12px`(`1.42`), `sm` `14px`(`1.43`), `base` `16px`(`1.5`), `lg` `18px`(`1.33`), `xl` `20px`(`1.4`), `2xl` `24px`(`1.33`). UI 위계는 `11` · `12` · `14px` 세 크기와 명도로 만들고, `9px`는 단축키 · 메타 표식에만 씁니다(`docs/ai/RULES.md` 2절). `lg` 이상은 지표 숫자(`Typography` `metric` · `submetric`)와 문서 제목에 씁니다.
- **굵기**: `400`(`regular`), `500`(`medium`), `600`(`semibold`) 세 단계뿐입니다. `700` 이상은 `scripts/verify-system.ts`가 거부합니다.
- **자간**: `tight` `-0.015em`, `normal` `0em`, `micro` `0.025em`, `eyebrow` `0.16em`.
- **숫자**: 숫자 표시에는 `tabular-nums`를 주고 값이 `0`이면 `text-muted-foreground`로 낮춥니다.

## 5. 그림자

원본은 `tokens/layout.json`의 `shadow`입니다.

- `2xs` · `xs` · `sm` · `base`는 `none`입니다. 카드 · 패널 · 버튼 · 입력 · 토스트 표면은 그림자를 갖지 않습니다.
- `md` `0px 2px 8px 0px oklch(0 0 0 / 0.1)`, `lg` `0px 4px 16px 0px oklch(0 0 0 / 0.12)`, `xl` `0px 8px 24px 0px oklch(0 0 0 / 0.14)`, `2xl` `0px 16px 40px 0px oklch(0 0 0 / 0.18)`. 이 단계는 떠 있는 표면과 플로팅 스크롤 버튼에만 씁니다. 허용 대상과 단계의 정본 목록은 `docs/ai/RULES.md` 4절입니다.
