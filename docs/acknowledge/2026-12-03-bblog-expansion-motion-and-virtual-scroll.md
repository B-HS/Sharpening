# 아키텍처 기록 — bblog · scrollbar-toc 15종 통합, 2D 물리 VirtualScroll 및 전사 마이크로 모션

- **일자**: 2026-12-03
- **범위**: `vendor/scrollbar-toc`(2026-12-05 삭제, 현재 `packages/scrollbar-toc`), `tokens/layout.json`, `packages/css`, `packages/shadcn` (66종 -> 81종), `apps/showcase` (`06 /tech-blog` 추가)

## 핵심 설계 결정

1. **패키징된 `scrollbar-toc@1.0.3` 오프라인 안전 통합**:
    - 로컬 `vendor/scrollbar-toc`와 `file:../../vendor/scrollbar-toc` 워크스페이스 의존성(`peerDependencies: "^1.0.3"`)으로 연결해 네트워크 없는 CI/샌드박스에서도 100% 재현 가능하게 구성했다.
    - `ScrollbarToc` 컴포넌트는 `ResizeObserver` + `MutationObserver` + RAF 디바운스를 결합해 실시간 마크다운 편집 중에도 우측 목차 인디케이터 좌표를 정확히 재계산한다.
2. **2D 관성 물리 `VirtualScroll` 무리렌더 아키텍처**:
    - 순수 물리·기하 계산(`internal/virtual-scroll-physics.ts`)과 DOM 조작(`components/virtual-scroll.tsx`)을 분리해 단위 테스트 가능성을 확보했다.
    - 스크롤·스와이프·관성 코스팅(`stepInertiaFrame`) 중 React `setState`를 전혀 호출하지 않고 `ref`의 `transform: translate3d(...)`만 갱신한다.
    - 터치 입력은 브라우저 네이티브 스크롤에 위임하고, 마우스 입력은 `4px` 데드존 드래그 스와이프와 경계 통과형 휠 가로 변환을 제공하며 `alwaysVisible` prop으로 가로/세로 상시 표시를 제어한다.
3. **동기 SSR `Markdown` 및 구문 하이라이팅 `CodeBlock`**:
    - `bblog`의 클라이언트 `useEffect` 기반 비동기 `unified` 파이프라인을 순수 TypeScript 동기 GFM 파서(`internal/markdown-parser.ts`)와 의미 토큰 구문 토크나이저(`internal/code-highlight.tsx`)로 고도화해 SSR 첫 바이트 렌더링과 실시간 에디터 미리보기 지연을 0으로 줄였다.
4. **전사 마이크로 모션 체계 (`120ms ~ 180ms`)**:
    - `tokens/layout.json` -> `scripts/build-tokens.ts`에서 `animate-sp-*` 유틸리티와 `@keyframes`를 자동 생성하고 모든 오버레이·시트·드로어·아코디언·콜랩서블·컨트롤에 적용했다.
