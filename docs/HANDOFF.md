# Sharpening 세션 핸드오프 (HANDOFF)

이 문서는 다른 AI 하네스(Claude Code, Codex, Cursor, Antigravity 등)나 새 세션이 현재까지의 모든 설계 결정과 검증 상태를 손실 없이 이어받기 위한 단일 기준 문서입니다.

## 1. 프로젝트 목표 및 현재 도달 상태

- **목표**: `R-BMS`, `image-crop-scanner`, `bblog`, `scrollbar-toc`의 웹 화면·시각 언어·에디토리얼·스크롤 컴포넌트를 단일 디자인 토큰과 `1px` 헤어라인 아키텍처로 통합한 AI-Driven 디자인 시스템(`sharpening/`) 구축.
- **현재 상태**: **검증 단계(Phase 1 ~ Phase 5)와 Phase 6 · 8 · 9 완료**(2026-12-04). 같은 날 후속 라운드로 남은 결함 정리 · E2E 범위 확장(모달 · 플로팅 · `sharp` · 키보드 포커스) · 패키지 `.tgz` 묶음과 외부 소비자 검증까지 끝났습니다(결정과 근거는 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`). 현재 목적은 Sharpening 자체의 완성이며 Phase 7(원본 3개 프로덕트 역이식)은 범위 밖으로 보류했습니다(`docs/feedback/2026-12-04-sharpening-is-the-goal-not-source-product-update.md`). 2026-12-05 에는 사이트 구조 개편(`/components` 컴포넌트 문서와 생성기 `bun run components:build`, `/examples` 페이지 예시, 예전 경로 영구 리다이렉트), `scrollbar-toc` 원본 소스의 워크스페이스 패키지 이전(`@sharpening/scrollbar-toc`, `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`), RTL 논리 방향 변환과 `ScrollbarToc` 넘침 포개기(`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md`)까지 끝났습니다. 기록에서 정제한 함정 목록 `docs/ai/PITFALLS.md`와 AI 코딩 도구용 skills 4개(`.claude/skills`, 결정은 `docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md`)는 작성했습니다. 2026-12-06 에는 이름을 GitHub 저장소 이름에 맞춰 Sharpening(`@sharpening/*`)으로 바꾸고 npm 공개 게시를 준비했습니다(결정은 `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`). 준비한 것은 패키지 메타데이터(`private` 해제, MIT, `author` `Hyunseok Byun`, `publishConfig`) · `LICENSE` · 영어 `README`(루트와 패키지 4개), 레지스트리 JSON 의 npm CDN 주소(jsDelivr 기본, unpkg 대안), 버전 태그 기반 자동 게시(`.github/workflows/release.yml`, `scripts/publish-packages.ts`, 절차 `docs/memory/npm-publishing.md`)입니다. 네 패키지는 아직 npm 에 게시되지 않았습니다. 첫 게시는 사용자가 npm 조직과 토큰 · 저장소 시크릿을 준비하고 첫 버전 태그를 푸시할 때 이루어지며, `Release` 워크플로는 게시 없는 수동 실행(실행 `47618910049`)으로 태그 검사 · CI · 묶음 · 예행 게시까지 통과했고, 태그 푸시로 실제 게시한 적은 아직 없습니다. npm 은 2027년 1월에 토큰 직접 게시를 없앨 예정이라 그 전에 게시 방식을 옮겨야 합니다(`docs/memory/npm-publishing.md` 3절). 진행 중인 작업과 다음 작업의 상태는 `docs/PROCESS.md`의 체크리스트가 기준입니다. 저장소는 Git 저장소이며 원격은 `B-HS/Sharpening`, 검증은 `.github/workflows/ci.yml`이 실행합니다. 옛 로드맵은 이력 문서 `docs/history/2026-12-04-roadmap-phase-6-8-9.md`로 옮겼습니다.
    - **토큰 SSOT**: `tokens/{palette,semantic,typography,layout}.json` -> `scripts/build-tokens.ts` -> `packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, `docs/tokens.json`.
    - **컴포넌트 패키지**: `@sharpening/shadcn` **81종** (`packages/shadcn/components/*.tsx`, 내부 모듈 `packages/shadcn/internal/*`, 레지스트리 `packages/shadcn/registry.json`), `ScrollbarToc`는 워크스페이스 패키지 `@sharpening/scrollbar-toc`(`packages/scrollbar-toc`)를 감쌈.
    - **실전 시안 앱 (`apps/showcase`, Next.js 16.4.6 App Router)**: 홈(`/`), 컴포넌트 문서(`/components`, `/components/[slug]` 81종), 6종 시안(`/examples/paas-console`, `/examples/ai-workbench`, `/examples/workspace-settings`, `/examples/media-studio`, `/examples/developer-portal`, `/examples/tech-blog`)에서 81종 전체 100% 실동작 배치 완료. 예전 `/<시안>` 경로는 영구 리다이렉트입니다.
    - **패키징 (Phase 6)**: 네 패키지(`@sharpening/css`, `@sharpening/shadcn`, `@sharpening/native`, `@sharpening/scrollbar-toc`)가 `bun run build:packages`로 빌드되고 `bun pm pack --cwd packages/<이름>`으로 tarball이 만들어집니다. 모두 `private`이 없고 MIT 이며 `publishConfig.access`는 `public`입니다(공개 배포와 라이선스는 결정됐고, 게시는 아래 릴리스 · CI 항목의 태그 기반 게시가 합니다). `@sharpening/shadcn`은 `@sharpening/css`와 `@sharpening/scrollbar-toc`를 필수 `peerDependencies`로 요구합니다. 레지스트리 JSON 92개(컴포넌트 81 + 지원 모듈 9 + 테마 1 + 인덱스 1)는 `packages/shadcn/dist/r/`에 생성됩니다. `bun run pack:packages`는 네 패키지의 `.tgz`를 저장소 루트 `dist/packages/`에 만들고(`sharpening-css-0.1.0.tgz`, `sharpening-shadcn-0.1.0.tgz`, `sharpening-native-0.1.0.tgz`, `sharpening-scrollbar-toc-0.1.0.tgz`), `bun run test:consumer`는 `fixtures/consumer-next` 템플릿을 임시 디렉터리에 복사해 이 `.tgz` 4개를 `bun add`로 설치한 뒤 타입체크 · `next build --webpack` · 빌드 산출물 검사 · `next start` · Playwright를 실행합니다.
    - **릴리스 · CI**: `bun run release`(`scripts/release.ts`, 기본 dry-run, lockstep SemVer), 변경 이력 `CHANGELOG.md`, `.github/workflows/ci.yml`(GitHub Actions 에서 실행되며 Linux 전제는 `docs/acknowledge/2026-12-05-linux-ci-korean-font.md`). `push` 트리거는 브랜치만 받고 `workflow_call`을 갖습니다. 게시는 `v<버전>` 태그를 푸시하면 `.github/workflows/release.yml`(`Release`)이 `check` -> 같은 커밋의 전체 CI(`ci.yml` 호출) -> `pack`(의존성 설치와 tarball 묶음) -> `publish`(의존성 설치 없이 tarball 게시) 순으로 실행해 태그 버전으로 네 패키지를 npm 에 올리는 방식입니다. 토큰은 저장소 시크릿 `NPM_TOKEN`이고, 이미 게시된 버전은 건너뛰며, 태그와 `package.json` 버전이 다르면 게시하지 않습니다. 수동 실행(`workflow_dispatch`)은 게시 없이 `npm publish --dry-run`까지만 합니다. 게시 로직은 `scripts/publish-packages.ts`(`bun run publish:packages`)에 있고 절차와 사용자가 할 일은 `docs/memory/npm-publishing.md`에 있습니다.
    - **E2E (Phase 8)**: `apps/showcase`에 Playwright 스펙(스냅샷 · 기하 · 하이드레이션 · 인터랙션)과 `test:e2e:ci`(`@visual` 제외)가 있습니다. 기준 이미지는 `apps/showcase/e2e/__screenshots__/darwin/`에 있고 darwin 전용입니다. 구성과 건수는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`와 `docs/PROCESS.md`에 있습니다.
    - **네이티브 (Phase 9)**: `@sharpening/native`에 `SpButton`, `SpCard`, `SpInput`, `SpBadge`, `SpSectionRow`, `SpTabs`, `SpEmpty`와 `SpThemeProvider`. 기기 · Expo에서는 실행해 보지 않았습니다.
    - **skills · 함정 목록**: `sharpening-design`(화면 · 위젯 만들기와 화면의 모양 · 배치 고치기), `sharpening-review`(규칙 대조 점검과 어긋나 보인다는 제보의 원인 확인), `sharpening-extend`(패키지 컴포넌트 추가 · 수정과 토큰 변경), `sharpening-verify`(완료 전 검증과 검사 실패 진단) 4개가 `.claude/skills/<이름>/SKILL.md`에 있습니다. 패키지 컴포넌트(`packages/*` 소스)를 고치는 요청은 `sharpening-extend`에서 시작하고 모양을 정하는 단계에서 `sharpening-design`을 함께 씁니다(쓰는 때의 요약은 `docs/ai/HARNESS-CONTRACT.md` 3.1). Claude Code 와 OpenCode 가 이 경로를 읽고, Gemini CLI 가 읽는 `.agents/skills`는 `.claude/skills`로 가는 심볼릭 링크입니다. skills 는 `docs/`의 경로를 직접 가리키고 규칙 본문을 복사하지 않으며 절차와 읽을 문서의 위치만 담습니다. `CLAUDE.md`는 `@AGENTS.md`로, `GEMINI.md`는 `@./AGENTS.md` 한 줄로 `AGENTS.md`를 불러옵니다(도구별 연결은 `docs/ai/HARNESS-CONTRACT.md` 3절). 규칙 문서에 아직 없는 교훈은 `docs/ai/PITFALLS.md` 하나에 모으고, 규칙 문서로 올린 교훈은 그 문서에서 지웁니다. skills 검사 테스트는 `scripts/skills.test.ts`입니다.
    - **단위 테스트**: `bun test`는 `packages/native/tests`, `packages/scrollbar-toc/tests`, `packages/shadcn/tests`, `scripts/*.test.ts`를 실행합니다. `bun run verify`는 위반 0건이어야 합니다. 현재 건수는 `docs/PROCESS.md`에 있고 버그 기록은 `docs/bug/`에 있습니다.
    - **미결 사항**: 사용자 결정은 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절과 `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md` 6절(해소된 항목은 표시됨), `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md` 미결 절(배포 이름 · 라이선스 · 레지스트리 소비자 처리는 결정됨, 실제 첫 게시는 사용자 작업으로 남음), 검증 부채는 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`(해소는 5절, 새 부채는 6절), `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md`, `docs/quality-assurance/2026-12-05-rtl-logical-direction-test-debt.md`, `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절에 있습니다. 함정 목록(`docs/ai/PITFALLS.md`)이 권하는 방식과 다른 현행 코드 4건은 고치지 않고 `docs/quality-assurance/2026-12-05-pitfalls-code-gaps.md`에 남겼습니다(컴포넌트와 데모의 동작을 바꾸는 일이라 사용자 결정 대기, 4건 모두 화면에서 재현하지 않은 정적 판독). `/components` 개요 카드 격자가 `3840x2160`에서 늘어나던 문제는 고쳤고, 그 화면에서 마지막 카테고리 아래 경계에 닫는 선을 둘지는 정하지 않았습니다(`docs/bug/2026-12-05-components-overview-cards-stretch-on-uhd.md`의 남은 한계 절). 옛 로드맵의 후속 과제는 이 문서들의 미결 절에 흡수되어 있습니다. skills 의 미결은 `docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md` 미결 절에 있습니다: OpenCode 는 환경 변수 `OPENCODE_DISABLE_PROJECT_CONFIG=1`이면 프로젝트의 skills 를 읽지 않습니다(사용자 전역 설정이라 저장소에서 다루지 않음). Gemini CLI 는 설치돼 있지 않아 공식 문서와 소스(v0.72.0) 기준으로만 연결했고 실제 인식은 확인하지 못했습니다. 다른 프로젝트에서 skills 를 쓰는 방법(문서 묶음, 배포 경로)은 정하지 않았고 패키지 게시 뒤에 사용자와 정합니다. npm 게시의 미결은 바로 아래 "npm 게시 미결" 항목에 있습니다.
    - **npm 게시 미결**: 사용자 작업은 4가지입니다. (1) npm 에서 무료 조직 `sharpening` 만들기(스코프 `@sharpening`), (2) granular access token 발급(`Read and write (publish and stage)`, `Bypass 2FA`), (3) 저장소 시크릿 `NPM_TOKEN` 등록, (4) 첫 버전 태그 푸시. 순서와 명령은 `docs/memory/npm-publishing.md` 3 · 4절에 있습니다. 사용자가 정해야 하는 것은 첫 릴리스 버전(추천 `0.2.0`, 같은 문서 5절), 토큰 대상 범위(`All Packages` 또는 `@sharpening` 스코프, 스코프만 고른 토큰으로 첫 게시가 되는지는 확인하지 못함), 2027년 1월 토큰 직접 게시 제거 예고에 대비한 전환(trusted publishing 또는 staged publishing)입니다. 첫 게시 뒤에는 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 6-6절 3 · 4번(CDN 응답과 CDN 주소로 `shadcn add`, `scrollbar-toc` 아이템 설치)과 `docs/memory/npm-publishing.md` 11절의 확인하지 못한 것(원격 `Release` 실행 전부, provenance 등)을 확인합니다.

## 2. 확정된 핵심 불변식 (절대 훼손 금지)

1. **시각 불변식**:
    - 구조 반경 `0px`, 컨트롤 반경 `2px`(Sharp 모드 `0px`), 썸 `1px` (`rounded-md` 이상·장식용 `rounded-full` 금지).
    - 굵기 `400 / 500 / 600` (`font-bold` 이상 금지), 표면 그림자 `none`(포털 오버레이·플로팅 버튼만 허용).
    - 모든 선·리사이저(`w-px`)·슬라이더 트랙(`h-px`)·포커스 보더(`focus-visible:border-ring`, 외부 `ring-1` 중첩 금지)·탭 활성 막대는 단일 `1px` 두께로 통일. 색은 선 · 리사이저 · 트랙 `--sp-border`, 포커스 `--sp-ring`, 탭 활성 막대 `--sp-foreground`(두께 예외는 시작 쪽 상태색 강조선 `4px`, `docs/ai/RULES.md` 4절).
    - 호버 시 테두리 흑화(`hover:border-foreground`) 금지, 미세 배경 전환만 허용.
    - 외곽 카드·패널 `p-0` + 내부 영역별 패딩으로 구분선 좌우 `100%` 밀착, 이중 보더(`2px` 겹침) 금지.
2. **헤더 · 사이드바 · 스크롤 불변식**:
    - 최상단 `ThemeBar`는 `sticky top-0`, 모바일 `40px`(`h-header-mobile`), 데스크톱 `44px`(`md:h-header`), **`border-b`만 소유**(`border-y`/`border-t` 금지), 내부 가로 스크롤 래퍼에 `overflow-y-hidden` 필수.
    - **2단 헤더 + 좌측 `Sidebar` 구조에서는 좌측 `Sidebar` 헤더와 우측 2단 헤더 모두 `h-sub-bar`(`40px`)** 로 통일해 수직(`256px`)·수평(`header + sub-bar`) `1px` 직교 십자 유지.
    - Next.js `<html>`에 `data-scroll-behavior='smooth'` 필수.
    - 데스크톱 분할 워크벤치(`/examples/ai-workbench`, `/examples/media-studio`)는 `lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden`으로 이중 스크롤 차단.
    - `VirtualScroll`은 가로/세로/`alwaysVisible`, 모바일 네이티브 터치 패스스루, 마우스 휠 가로 변환 및 RAF 관성 물리 스와이프를 프레임당 React 리렌더 `0`회로 처리.
3. **코드 · SSR/CSR · FSD 불변식**:
    - Arrow function 전용(`function` 금지), `FC<Props>`, `useCallback`/`useMemo`/중첩 삼항 금지, 코드·CSS·JSX 내부 주석(`//`, `/*`, `{/*`) 및 이모지·아스키아트 전면 금지(공개 API 영어 JSDoc만 예외).
    - `apps/showcase/src/app/**/{layout,page}.tsx` 및 `widgets/**`는 Server Component 유지, 클라이언트 리프는 `features/*/*.client.tsx` **1파일 1컴포넌트(SFC)**, 배럴 파일(`index.ts`) 금지.

## 3. 저장소 구조 및 검증 명령어

- **핵심 경로**:
    - `tokens/` · `scripts/build-tokens.ts` — 디자인 토큰 원본 및 생성기
    - `packages/css/` — 프레임워크 무관 순수 CSS (`@layer base / components`)와 단일 번들 `dist/sharpening.css`
    - `packages/shadcn/` — 81종 Next.js/React/Tailwind v4 컴포넌트, `registry.json`, 내부 모듈 단위 테스트 `tests/`, 빌드 산출물 `dist/`(레지스트리 `dist/r/`, 라이브러리 ESM)
    - `packages/scrollbar-toc/` — 프레임워크 무관 스크롤바 목차 라이브러리 `@sharpening/scrollbar-toc`(원본 `scrollbar-toc` 소스 이전, MIT). 순수 계산 `src/core/`, DOM 계층 `src/dom/create-scrollbar-toc.ts`, 테스트 `tests/`, 빌드 스크립트 `scripts/build-dist.ts`(`prepare` · `prepack`)
    - `packages/native/` — React Native / Expo 토큰 모듈, 프리미티브 7종(`components/`), 스타일 빌더(`styles/`), 테마(`theme/`), 불변식 · 패키징 테스트(`tests/`), 빌드 스크립트(`scripts/build-dist.ts`)
    - `scripts/` — 빌드 · 검증 · 릴리스 · 패키지 묶음 스크립트: `build-tokens.ts`, `build-css.ts`, `build-registry.ts`, `build-component-docs.ts`(컴포넌트 문서 생성, `bun run components:build`), `verify-system.ts`, `release.ts`, `pack-packages.ts`(의존 순서대로 `.tgz` 4개 생성), `consumer-smoke.ts`(외부 소비자 설치 · 빌드 검증), `publish-packages.ts`(태그 버전 점검과 npm 게시, 기본 dry-run)와 각 단위 테스트, 공용 모듈 `scripts/lib/`(`collect-files`, `compile-package-dist`, `module-specifiers`, `json-guards`, `is-record`, `to-posix-path`, `use-client-directive`, `changelog-parser`, `component-api-extractor`)
    - `fixtures/consumer-next/` — 소비자 검증 템플릿(Next.js 앱, 루트 `workspaces` 밖, `next` · `react` · `react-dom`과 도구만 선언하고 peer는 `bun add`의 자동 설치에 맡김, 자체 Playwright 스펙 `e2e/consumer.e2e.ts`)
    - `dist/packages/` — `bun run pack:packages`가 만드는 `.tgz` 4개(Git 무시 대상, 실행마다 이전 파일을 지움)
    - `.github/workflows/ci.yml` — `verify` 잡(소비자 검증 단계 포함) + `e2e` 잡(브랜치 푸시, PR, `workflow_call`)
    - `.github/workflows/release.yml` — 태그 기반 게시(`check` -> `ci` -> `pack` -> `publish`, 수동 실행은 `publish-dry-run`). 게시 스크립트 `scripts/publish-packages.ts`와 절차 문서 `docs/memory/npm-publishing.md`
    - `README.md`(루트와 `packages/*`) — 영어가 기본입니다. `docs/` 문서는 한국어입니다
    - `CHANGELOG.md` — Keep a Changelog 형식 변경 이력(`[Unreleased]`가 비면 릴리스가 거부됨)
    - `apps/showcase/` — 6종 시안 및 81종 컴포넌트 문서 앱, `e2e/`(Playwright: `visual`, `geometry`, `hydration`, `interaction`, `support`, `__screenshots__`; 열린 표면 대상 목록은 `support/modal-targets.ts` · `support/floating-targets.ts`)
    - `.claude/skills/` — Sharpening skills 4개(`.agents/skills`는 이곳으로 가는 링크), `GEMINI.md` — Gemini CLI 진입점
    - `docs/` — AI-Driven 규칙, 어댑터, 카탈로그, 출처, 피드백, 옛 로드맵 이력(`docs/history`), 결정 기록(`docs/acknowledge`), 버그 기록(`docs/bug`), 검증 항목과 테스트 부채(`docs/quality-assurance`)
- **필수 검증 명령어** (저장소 루트 기준):
    1. `bun run tokens:build`
    2. `bun run format:check`
    3. `bun run typecheck`
    4. `bun run lint`
    5. `bun run verify` (`위반 0건` 확인)
    6. `bun test`
    7. `bun run build:packages` (`css` · `shadcn` · `native` · `scrollbar-toc` 빌드, `prepack`이 같은 빌드를 호출)
    8. `bun run build` (`next build`, Turbopack 기본. webpack 빌드는 `bun run --filter @sharpening/showcase build:webpack`)
    9. `bun run test:e2e:ci` (Playwright `@visual` 제외, 서버가 없으면 빌드 후 포트 `3288`에서 직접 띄움)
    10. `bun run test:e2e` (스냅샷 포함 전체, darwin + Chromium 전용. 의도한 시각 변경 뒤에는 서버를 내리고 `bun run test:e2e:update`로 기준 이미지를 갱신한 뒤 다시 실행)
    11. `bun run pack:packages` (`prepack` 빌드 포함으로 `dist/packages/`에 `.tgz` 4개 생성, 경로 · 크기 · 파일 수 출력)
    12. `bun run components:build -- --check` (컴포넌트 문서 원천의 계약 위반 확인. 생성물이 최신인지는 이 명령이 아니라 6번 `bun test`의 `scripts/build-component-docs.test.ts`가 확인)
    13. `bun run test:consumer` (`.tgz`를 임시 Next.js 앱에 설치해 타입체크 · 빌드 · 산출물 검사 · 서버 · 브라우저를 검증. 처음 실행하는 환경에서는 `apps/showcase`에서 `bunx playwright install chromium`이 먼저 필요하고 웜 캐시에서 약 11~13초)
    14. `bun run publish:packages --git-tag=v<버전>` (게시 관련 변경 때만. `pack:packages`가 만든 tarball 을 점검하고 `npm publish --dry-run`까지 실행하며 레지스트리에 올리지 않습니다. 인증 없이 되고 npm CLI 와 네트워크가 필요합니다. `--check`는 태그와 `package.json` 버전만 봅니다. 실제 게시는 `Release` 워크플로의 `publish` 잡만 합니다)
- **릴리스**: `bun run release <patch|minor|major|x.y.z> [--pack] [--apply]`. 기본은 dry-run입니다. `--pack` 점검 전에는 `bun run build:packages`를 먼저 실행합니다. 절차는 `CHANGELOG.md`의 `[Unreleased]`에 기록 -> dry-run 확인 -> `--apply` -> 전 게이트입니다.
- **주의**: 루트 `bun run typecheck`는 `apps/showcase`의 `next typegen`을 포함합니다. E2E는 재사용 서버가 소스 변경을 반영하지 않으므로 `src`나 `packages/shadcn`을 고쳤다면 서버를 내리고 다시 빌드하며, 끝나면 포트 `3288`을 비웁니다(포트 `3000`의 `next dev`는 출처를 알 수 없으므로 건드리지 않습니다). `bun run pack:packages`가 실패하면 기존 `.tgz`도 지워지므로 다시 실행합니다. 이 저장소 안에서 `shadcn add`를 실행하지 않습니다(`docs/ai/EXTENDING-SHADCN.md`). 토큰 생성 파일 4개(`packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, `docs/tokens.json`)는 손으로 고치지 않고 `tokens/*.json`을 고친 뒤 `bun run tokens:build`를 실행합니다. 컴포넌트 문서 생성물(`*.generated.ts`, `*.generated.client.tsx`)도 손으로 고치지 않고 `bun run components:build`로 만듭니다. 완료 전 검증 게이트의 정본은 `docs/ai/HARNESS-CONTRACT.md` 1절 4번입니다.

## 4. 다음 세션 즉시 재개 프롬프트

아래 프롬프트를 새 세션이나 다른 하네스에 그대로 붙여 넣어 다음 작업을 바로 시작할 수 있습니다.

```text
sharpening/ 저장소의 AGENTS.md, docs/llms.txt, docs/HANDOFF.md, docs/PROCESS.md를 먼저 읽고 현재 완료 상태(Phase 1~6·8·9, 81종 컴포넌트·6종 시안, 패키징·릴리스·`.tgz` 소비자 검증·E2E·네이티브 프리미티브 7종·`@sharpening/scrollbar-toc` 패키지)와 모든 디자인·SSR/CSR·코드 불변식을 파악해 줘.
docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md 11절, docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md 6절, docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md 미결 절의 미결 사항과 docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md 5·6절, docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md, docs/quality-assurance/2026-12-05-rtl-logical-direction-test-debt.md, docs/quality-assurance/2026-12-05-pitfalls-code-gaps.md, docs/quality-assurance/phase-8-playwright-visual-geometry.md 8절의 테스트 부채를 확인해 줘.
목적은 sharpening 자체의 완성이야. docs/history/2026-12-04-roadmap-phase-6-8-9.md의 Phase 7(원본 3개 프로덕트 역이식)은 범위 밖이니 제안하거나 진행하지 말고, bblog · image-crop-scanner · R-BMS 저장소는 읽기 전용 참고 자료로만 다뤄 줘. 내가 지정하는 sharpening 후속 과제를 docs/PROCESS.md에 등록해 진행해 줘.
끝나면 bun run verify · typecheck · lint · test · format:check · build:packages · build와 bun run test:e2e:ci를 모두 통과시키고, 패키지나 소비자 경로를 바꿨다면 bun run pack:packages · test:consumer도 통과시켜 줘.
```
