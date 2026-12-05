# 멀티 하네스 일관성 실행 계약 (HARNESS-CONTRACT)

Claude Code, Codex, Gemini, Cursor, OpenCode, Pi 등 어떤 AI 코딩 하네스가 이 저장소를 참조하더라도 동일한 판단과 결과물을 내도록 강제하는 표준 실행 절차입니다.

## 1. 하네스 공통 진입 순서 (Read -> Decide -> Build -> Verify)

1. **Read (필수 최소 컨텍스트 로드)** — 이 순서가 모든 하네스의 진입 순서 정본입니다. `CLAUDE.md`, `AGENTS.md`, `docs/llms.txt`는 이 순서를 따릅니다.
    - 루트 진입점 `AGENTS.md` -> 작업 상태 `docs/PROCESS.md` -> 핸드오프 `docs/HANDOFF.md`(현재 상태 · 미결 · 검증 부채) -> 인덱스 `docs/llms.txt`(상황별 라우팅) -> 이 문서 -> 규칙 `docs/ai/RULES.md` -> 의사결정 트리 `docs/ai/DECISION-MATRIX.md` 순으로 읽습니다. 설계 근거가 필요하면 `docs/foundations/PROVENANCE.md`를 봅니다.
    - 타깃 환경에 맞는 어댑터 1개만 추가 로드합니다(`docs/adapters/nextjs-shadcn.md` | `nuxt.md` | `svelte.md` | `react-native-expo.md`).
    - 사용할 컴포넌트의 정확한 props·클래스는 `docs/components/`의 해당 카테고리 문서와 `docs/tokens.json`에서 확인합니다.
2. **Decide (추측 금지 · 근거 매핑)**
    - 페이지 유형을 6종 블루프린트(`docs/patterns/SHOWCASE-BLUEPRINTS.md`) 중 하나에 매핑합니다.
    - Next.js 환경이면 먼저 **Server Component 영역(`app/`, `widgets/`)과 최소 `'use client'` 리프 영역(`features/*/*.client.tsx`, 1파일 1컴포넌트)** 을 분리하고, 감싸는 상태 컨테이너에는 `children`/슬롯 인터리빙을 설계합니다.
3. **Build (단일 진실 소스 및 실동작 준수)**
    - 색·반경·굵기·치수·그림자는 반드시 `tokens/*.json`에서 생성된 토큰(`--sp-*` 또는 Tailwind 매핑 클래스, RN은 `SHARPNING_NATIVE_TOKENS`)만 사용합니다.
    - 토큰 값은 `tokens/*.json`만 고치고 `bun run tokens:build`로 생성합니다. 생성 파일 4개(`packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, `docs/tokens.json`)는 손으로 고치지 않습니다(CI 가 `tokens:build` 결과와 커밋이 다르면 실패합니다). 명세는 `docs/foundations/design-tokens.md`입니다.
    - 컴포넌트 문서 생성물 3개(`apps/showcase/src/entities/component-doc/component-doc.generated.ts`, `apps/showcase/src/widgets/component-doc/component-server-demo-loaders.generated.ts`, `apps/showcase/src/features/component-doc/component-client-demo.generated.client.tsx`)도 손으로 고치지 않고 `bun run components:build`로 만듭니다.
    - 아무 동작도 하지 않는 가짜(Placebo) 필터·버튼·단축키 라벨을 만들지 않고 실제 상태·검증·키보드 핸들러를 연결합니다.
    - 신규 shadcn 컴포넌트가 필요하면 `docs/ai/EXTENDING-SHADCN.md`의 10단계 절차를 그대로 따릅니다.
4. **Verify (기계 검증 게이트 통과)** — 아래 목록이 완료 전 검증 게이트의 정본입니다. `CLAUDE.md`, `AGENTS.md`, `docs/ai/CHECKLIST.md`, `docs/ai/EXTENDING-SHADCN.md`는 이 목록을 가리킵니다. CI(`.github/workflows/ci.yml`)와 같은 명령입니다.
    - 항상: `bun run format:check`, `bun run typecheck`, `bun run lint`, `bun run verify`(위반 0건), `bun test`, `bun run build`.
    - 토큰 값을 바꿨다면: 먼저 `bun run tokens:build`를 실행하고 생성 파일 4개를 함께 커밋합니다.
    - 기존 컴포넌트 소스(`packages/shadcn/components/*`), `docs/components/*.md`(`CATALOG.md` 포함), `CHANGELOG.md`, 내용 파일(`apps/showcase/src/entities/component-doc/content/*`), 데모 파일(`apps/showcase/src/features/component-demo/*`)을 바꿨다면: `bun run components:build`(새 컴포넌트 편입 중이면 `--strict`)로 생성물 3개를 갱신해 함께 커밋합니다. 갱신하지 않으면 `bun test`(`scripts/build-component-docs.test.ts`)가 실패합니다. 최신 여부만 볼 때는 `bun run components:build -- --check`입니다.
    - `packages/*` 소스나 빌드 스크립트를 바꿨다면: `bun run build:packages`, `bun run test:consumer`.
    - 화면·레이아웃·상호작용을 바꿨다면: `bun run test:e2e:ci`(`@visual` 제외, Linux 에서도 실행 가능). darwin 에서는 `bun run test:e2e`(시각 스냅샷 포함)도 실행합니다. 기준 이미지는 `apps/showcase/e2e/__screenshots__/darwin/`에만 있어 다른 플랫폼에서는 `@visual`을 통과할 수 없습니다. 의도한 시각 변경의 기준 이미지 갱신 절차는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`를 따릅니다.
    - `docs/ai/CHECKLIST.md`의 항목을 자가 점검합니다.

## 2. 하네스 간 드리프트 방지 — 대표 금지 패턴과 정답

| 흔한 AI 드리프트 (금지)                                                        | Sharpning 정답                                                                                                                   | 위반 근거                                |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 카드에 `rounded-xl shadow-sm p-6` 부여                                         | `rounded-none shadow-none border border-border bg-card p-0` + 내부 영역별 패딩                                                   | `docs/ai/RULES.md` §1·§4                 |
| 외곽 카드·패널에 `p-4`를 줘서 내부 구분선 좌우가 떨어짐                        | 외곽 컨테이너 `p-0` + 하위 영역별 `p-3`/`p-4`로 구분선(`border-t`, `Separator`) 좌우 `100%` 밀착                                 | `docs/ai/RULES.md` §4                    |
| 헤더·툴바·페이지네이션 바 안에 여백 낀 `size='sm'` 버튼 나열                   | 바 컨테이너 `items-stretch pe-0` + `size='bar'`/`variant='flush'` (`h-full rounded-none border-0` 위 한쪽 `border-s`/`border-e`) | `docs/ai/RULES.md` §5                    |
| `TabsList`에 `px-3 gap-1`을 줘 첫 탭 왼쪽이 떠 보임                            | `TabsList`는 `px-0 gap-0 h-9 items-stretch`, `TabsTrigger`는 `h-full border-r` 셀 구조                                           | `docs/ai/RULES.md` §5                    |
| 같은 행에 `Textarea`(`56px`)나 `size-9` OTP와 `h-7` 버튼 혼용                  | 동일 행 컨트롤 높이 `32px`(`h-8`/`size-8`) 일치, 다줄 `Textarea`는 단독 행 분리                                                  | `docs/ai/RULES.md` §5                    |
| 한글 텍스트 옆 SVG 아이콘 수직 쏠림 또는 `Toast` 아이콘 수직 적층              | `inline-flex items-center leading-none [&_svg]:block`, `Toast`는 `flex-row items-center`                                         | `docs/ai/RULES.md` §5                    |
| `ResizableSplit`에 `w-1`(`4px`) 두꺼운 막대 사용                               | 모든 구분선·리사이저·탭 막대는 단일 `1px` 두께(`w-px` / `h-px`, 구분선 · 리사이저 색은 `border-border`)로 통일                   | `docs/ai/RULES.md` §4                    |
| `Input`·`Select` 등에 `border` + `focus-visible:ring-1` 중첩(2px)              | 테두리 컨트롤은 `focus-visible:border-ring` 단독 `1px`, 무보더 바 셀만 `ring-1 ring-inset`                                       | `docs/ai/RULES.md` §4                    |
| 호버 시 `hover:border-foreground`로 테두리가 검게 변함                         | 보더 색 고정, 배경만 `hover:bg-muted/60` 등 미세 명도 전환                                                                       | `docs/ai/RULES.md` §4                    |
| 바 내부 버튼 묶음 사이 `gap-2` 여백 또는 장소 무시 일괄 보더 처리              | 바 클러스터 `gap-0` 통합, 오픈형 바(`variant='bar'`)는 말단 줄 끝 쪽 선 유지·내장형(`variant='fitted'`)은 제거                   | `docs/ai/RULES.md` §5                    |
| `size='bar'` 버튼·`Item`·카드 격자 중첩으로 `2px` 이중 보더 발생               | `size='bar*'` 기본 `border-0` 위 단방향 보더만 선언, `Item` `last:border-b-0`, 격자 `border-t border-s` + 셀 `border-e border-b` | `docs/ai/RULES.md` §4                    |
| 모바일에서 여러 `sticky` 바가 쌓여 본문 화면이 좁아짐                          | 최상단 헤더 `sticky top-0` + 모바일 `40px`(`h-header-mobile`) 단일 고정, 서브·필터 바는 모바일 `static`                          | `docs/ai/RULES.md` §5                    |
| 헤더에 Dark/Light/Palette/Radius 6개 버튼을 전부 펼쳐 노출                     | 보편 아이콘(`Sun`/`Moon`) 클릭 순환 + 부가 설정 `DropdownMenu` 최소 노출                                                         | `docs/ai/RULES.md` §5                    |
| 상하 2개 헤더를 쌓고 셀 폭이 달라 수직선이 삐뚤어짐                            | 단일 헤더 우선, 2단 바 불가피 시 `md:w-rail`(`256px`)·`xl:w-bar-cell` 열 폭 공유로 `1자` 직선 정렬                               | `docs/ai/RULES.md` §5                    |
| 2단 헤더에서 좌측 `Sidebar` 헤더(`h-12`)와 우측 보조 바(`h-10`) 높이 불일치    | 좌측 `Sidebar` 헤더와 우측 2단 헤더 모두 `h-sub-bar`(`40px`)로 통일해 수평·수직 `1px` 직교 십자 유지                             | `docs/ai/RULES.md` §5                    |
| 최상단 `ThemeBar`에 `border-y` + `overflow-x-auto`만 써 `1px` 상단 스크롤 발생 | 최상단 주 헤더는 `border-b`만 사용하고 가로 스크롤 래퍼에 `overflow-y-hidden`을 반드시 병기                                      | `docs/ai/RULES.md` §5                    |
| `html`에 `scroll-behavior: smooth`만 넣고 `data-scroll-behavior` 누락          | Next.js 16 `<html data-scroll-behavior='smooth'>` 선언으로 라우트 전환 경고 원천 차단                                            | `docs/adapters/nextjs-shadcn.md` §1      |
| 오버레이·시트·아코디언이 애니메이션 없이 뚝 끊겨 열리고 닫힘                   | `120ms~180ms` `animate-sp-*` 마이크로 모션 + `prefers-reduced-motion: reduce` 대응 필수                                          | `docs/ai/RULES.md` §5                    |
| QHD/UHD에서 좌상단 `max-w-xl`만 쓰고 나머지 3/4 공백 방치                      | `380px~3840px` 전 구간 반응형 다단 헤어라인 격자(`lg:grid-cols-2 2xl:grid-cols-3` 등) + `flex-1` 채움                            | `docs/ai/RULES.md` §6                    |
| 태블릿·PC에서도 `Questionnaire` 선택지 버튼을 세로로 길게 적층                 | 모바일 상하 스택(`grid-cols-1`) -> 태블릿·PC 좌우 병렬 배치(`md:grid-cols-2` / `sm:flex-row`)                                    | `docs/ai/RULES.md` §6                    |
| 제목에 `font-bold` 남발                                                        | 굵기 상한 `font-semibold`(600), 시맨틱 `h1`/`h2` 태그 유지                                                                       | `docs/ai/RULES.md` §2                    |
| 위젯 대신 `features/*-client.tsx` 한 파일에 페이지 전체 몰아넣기               | `widgets/*`에서 정적 구조를 서버 렌더링하고 상호작용 리프만 `features/*/*.client.tsx` 1파일 1컴포넌트로 분리                     | `docs/adapters/nextjs-shadcn.md` §3      |
| `'use client'`에서 `export const X = RadixY.Root` 직접 재export                | 명시적 arrow `FC`로 감싸고 `data-slot` 부여                                                                                      | `docs/adapters/nextjs-shadcn.md` §3.5    |
| Tailwind v4에서 비계층 reset CSS 임포트 또는 `@source` 누락                    | `@import 'tailwindcss'` 선행 후 `@sharpning/shadcn/theme`(`@source` 포함) + `@layer base/components` 사용                        | `docs/adapters/nextjs-shadcn.md` §1      |
| 목록을 마진 있는 카드 스택(`space-y-4`)으로 나열                               | 풀폭 `Item`/`Table` 행(`border-b border-border`) 또는 `grid gap-px bg-border`                                                    | `docs/ai/DECISION-MATRIX.md` §3          |
| 컴포넌트 내부에 `#e4572e` 등 hex 직접 기입                                     | `bg-signal`, `text-signal`, `border-border`, `var(--sp-signal)` 사용                                                             | `docs/ai/RULES.md` §3                    |
| 로딩을 중앙 스피너 1개로 대체                                                  | 실제 레이아웃과 같은 높이·열의 `Skeleton` 사용 (`State Triad`)                                                                   | `docs/patterns/layouts-and-states.md` §3 |
| `function Foo()`, `useMemo`, `useCallback`, 코드 내 주석 사용                  | Arrow `FC<FooProps>`, React Compiler 위임, 주석 0건(배경은 `docs/`)                                                              | `docs/ai/RULES.md` §8                    |
