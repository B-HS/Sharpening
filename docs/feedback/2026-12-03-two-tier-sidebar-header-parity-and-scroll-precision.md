# 피드백 기록 — 2단 헤더-사이드바 헤더 높이 일치, 1px 상단 스크롤 제거 및 scroll-behavior 정리

- **일자**: 2026-12-03
- **카테고리**: 레이아웃 기하 · 스크롤 안정성 · Next.js 호환성

## 지적 사항 및 원인

1. **2단 헤더 구조에서 좌측 사이드바 헤더와 우측 2단 헤더 높이 불일치**:
    - `Sidebar` 상단 헤더는 `h-12`(`48px`), `ConsoleShell` 우측 2단 보조 헤더는 `h-10`(`40px`)으로 `8px` 단차가 발생해 수평 `1px` 구분선이 직교하지 않았음.
2. **최상단 헤더 `1px` 선행 스크롤 및 이중 스크롤**:
    - `ThemeBar`가 뷰포트 최상단(`y = 0`)에 `border-y`(`border-top: 1px` 포함)를 두고 내부 가로 스크롤 래퍼에 `overflow-x-auto`만 선언해 CSS 명세상 `overflow-y: auto`로 승격되면서 서브픽셀 환경에서 헤더가 먼저 `1px` 세로 스크롤됨.
    - 데스크톱 분할 워크벤치(`/ai-workbench`, `/media-studio`)가 내부 스크롤(`MessageScroller`, `ScrollArea`)과 별도로 외곽 높이가 제한되지 않아 전체 화면 이중 스크롤을 유발함.
3. **Next.js 16 `scroll-behavior: smooth` 경고**:
    - `packages/css/reset.css`의 `html { scroll-behavior: smooth; }`에 대응하는 `data-scroll-behavior='smooth'`가 `<html>`에 누락되어 Next.js 라우트 전환 경고가 출력됨.

## 영구 교정 규칙

- `tokens/layout.json`에 `--sp-dim-sub-bar-height: 2.5rem`(`40px`, Tailwind `h-sub-bar`)을 정의하고 `Sidebar` 헤더·푸터와 모든 2단 보조 헤더(`ConsoleShell`, `AgentSessionPanel`, `DeveloperPortal`, `Menubar`, `TechBlog`)를 `h-sub-bar`로 통일한다.
- 최상단 주 헤더(`ThemeBar`)는 `border-b`만 소유하고(`border-y`/`border-t` 금지), 모든 `overflow-x-auto` 가로 스크롤 래퍼에는 `overflow-y-hidden`을 필수로 병기한다.
- 데스크톱 분할 워크벤치는 `lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden`으로 구속한다.
- Next.js `layout.tsx`의 `<html>`에 `data-scroll-behavior='smooth'`를 필수로 선언하고 `scripts/verify-system.ts`에서 자동 검증한다.
