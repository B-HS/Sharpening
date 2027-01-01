# 멀티 하네스 일관성 실행 계약 (HARNESS-CONTRACT)

Claude Code, Codex, Gemini, Cursor, OpenCode, Pi 등 어떤 AI 코딩 하네스가 이 저장소를 참조하더라도 동일한 판단과 결과물을 내도록 강제하는 표준 실행 절차입니다.

## 1. 하네스 공통 진입 순서 (Read -> Decide -> Build -> Verify)

1. **Read (필수 최소 컨텍스트 로드)** — 이 순서가 모든 하네스의 진입 순서 정본입니다. `CLAUDE.md`, `AGENTS.md`, `docs/llms.txt`는 이 순서를 따릅니다.
    - 루트 진입점 `AGENTS.md` -> 작업 상태 `docs/PROCESS.md` -> 핸드오프 `docs/HANDOFF.md`(현재 상태 · 미결 · 검증 부채) -> 인덱스 `docs/llms.txt`(상황별 라우팅) -> 이 문서 -> 규칙 `docs/ai/RULES.md` -> 의사결정 트리 `docs/ai/DECISION-MATRIX.md` 순으로 읽습니다. 설계 근거가 필요하면 `docs/foundations/PROVENANCE.md`를 봅니다.
    - 타깃 환경에 맞는 어댑터 1개만 추가 로드합니다(`docs/adapters/nextjs-shadcn.md` | `nuxt.md` | `svelte.md` | `react-native-expo.md` | `ios-swiftui.md`). iPhone(SwiftUI) 화면이면 `docs/ios/RULES.md`와 `docs/ios/SCREENS.md`를 더 읽고, `docs/ai/RULES.md`와 다른 곳은 iOS 규칙을 따릅니다.
    - 사용할 컴포넌트의 정확한 props·클래스는 `docs/components/`의 해당 카테고리 문서와 `docs/tokens.json`에서 확인합니다.
2. **Decide (추측 금지 · 근거 매핑)**
    - 페이지 유형을 8종 블루프린트(`docs/patterns/SHOWCASE-BLUEPRINTS.md`) 중 하나에 매핑합니다.
    - Next.js 환경이면 먼저 **Server Component 영역(`app/`, `widgets/`)과 최소 `'use client'` 리프 영역(`features/*/*.client.tsx`, 1파일 1컴포넌트)** 을 분리하고, 감싸는 상태 컨테이너에는 `children`/슬롯 인터리빙을 설계합니다.
3. **Build (단일 진실 소스 및 실동작 준수)**
    - 색·반경·굵기·치수·그림자는 반드시 `tokens/*.json`에서 생성된 토큰(`--sp-*` 또는 Tailwind 매핑 클래스, RN은 `SHARPENING_NATIVE_TOKENS`)만 사용합니다.
    - 토큰 값은 `tokens/*.json`만 고치고 `bun run tokens:build`로 생성합니다. 생성 파일 5개(`packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, `ios/Sources/SharpeningUI/Tokens/SpTokens.generated.swift`, `docs/tokens.json`)는 손으로 고치지 않습니다(CI 가 `tokens:build` 결과와 커밋이 다르면 실패합니다). 명세는 `docs/foundations/design-tokens.md`입니다.
    - 컴포넌트 문서 생성물 3개(`apps/showcase/src/entities/component-doc/component-doc.generated.ts`, `apps/showcase/src/widgets/component-doc/component-server-demo-loaders.generated.ts`, `apps/showcase/src/features/component-doc/component-client-demo.generated.client.tsx`)도 손으로 고치지 않고 `bun run components:build`로 만듭니다.
    - 아무 동작도 하지 않는 가짜(Placebo) 필터·버튼·단축키 라벨을 만들지 않고 실제 상태·검증·키보드 핸들러를 연결합니다.
    - 신규 shadcn 컴포넌트가 필요하면 `docs/ai/EXTENDING-SHADCN.md`의 10단계 절차를 그대로 따릅니다.
4. **Verify (기계 검증 게이트 통과)** — 아래 목록이 완료 전 검증 게이트의 정본입니다. `CLAUDE.md`, `AGENTS.md`, `docs/ai/CHECKLIST.md`, `docs/ai/EXTENDING-SHADCN.md`는 이 목록을 가리킵니다. CI(`.github/workflows/ci.yml`)와 같은 명령입니다. CI 의 E2E 만 브랜치 푸시와 풀 리퀘스트에서 변경이 영향을 주는 테스트를 골라 실행합니다(아래 E2E 스펙 항목).
    - 항상: `bun run format:check`, `bun run typecheck`, `bun run lint`, `bun run verify`(위반 0건), `bun test`, `bun run build`.
    - 토큰 값을 바꿨다면: 먼저 `bun run tokens:build`를 실행하고 생성 파일 5개를 함께 커밋합니다.
    - `ios`나 `tokens/ios.json`을 바꿨다면: `bun run ios:test`, 모양이 바뀌면 `bun run ios:gallery`로 화면을 확인합니다(macOS 와 Xcode 필요, `docs/adapters/ios-swiftui.md` 5절).
    - 기존 컴포넌트 소스(`packages/shadcn/components/*`), `docs/components/*.md`(`CATALOG.md` 포함), `CHANGELOG.md`, 내용 파일(`apps/showcase/src/entities/component-doc/content/*`), 데모 파일(`apps/showcase/src/features/component-demo/*`)을 바꿨다면: `bun run components:build`(새 컴포넌트 편입 중이면 `--strict`)로 생성물 3개를 갱신해 함께 커밋합니다. 갱신하지 않으면 `bun test`(`scripts/build-component-docs.test.ts`)가 실패하므로 생성물이 최신인지는 이 테스트로 확인합니다. `bun run components:build -- --check`는 문서 원천의 계약 위반만 보고 생성물은 비교하지 않습니다.
    - `packages/*` 소스나 빌드 스크립트를 바꿨다면: `bun run build:packages`, `bun run test:consumer`.
    - 쇼케이스의 라우트 · 내부 링크 · `next.config.ts`, `scripts/build-pages-site.ts`, `scripts/build-skills-bundle.ts`, `release.yml`의 Pages 잡을 바꿨다면: `bun run pages:build`(정적 내보내기와 링크 검사, 규칙은 `docs/memory/pages-site.md`). 이 명령은 `apps/showcase/.next`를 내보내기 빌드로 덮어쓰므로 그 뒤 `bun run build`를 다시 실행하고 E2E 서버(포트 3288)가 떠 있는 동안에는 실행하지 않습니다. 브랜치 CI 의 게이트는 아니며 `Release` 워크플로의 `pages-site` 잡이 같은 명령을 실행하고, 태그 푸시의 npm 게시(`publish`)는 이 잡이 성공해야 실행됩니다.
    - 화면·레이아웃·상호작용을 바꿨다면: `bun run test:e2e:ci`(`@visual` 제외, Linux 에서도 실행 가능). darwin 에서는 그 대신 `bun run test:e2e`를 실행합니다(시각 스냅샷 포함, `test:e2e:ci`의 테스트를 모두 포함). 기준 이미지는 `apps/showcase/e2e/__screenshots__/darwin/`에만 있어 다른 플랫폼에서는 `@visual`을 통과할 수 없습니다. 의도한 시각 변경의 기준 이미지 갱신 절차는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`를 따릅니다.
    - E2E 스펙이나 `apps/showcase/e2e/support` 모듈을 바꿨다면: darwin 전체 실행(`bun run test:e2e`)이 통과한 뒤 `bun run test:e2e:routes`로 경로 지도(`apps/showcase/e2e/route-map.json`)를 다시 만들어 함께 커밋합니다. CI 는 이 지도와 import 그래프로 영향 받는 E2E 만 실행하고, 버전 태그의 `Release`와 수동 실행은 전체를 실행합니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7.2절). 지도가 낡은 스펙은 통째로 실행되므로 갱신을 빠뜨려도 검사가 줄지는 않습니다.
    - `docs/ai/CHECKLIST.md`의 항목을 자가 점검합니다.

## 2. 하네스 간 드리프트 방지 — 대표 금지 패턴과 정답

| 흔한 AI 드리프트 (금지)                                                        | Sharpening 정답                                                                                                                  | 위반 근거                                |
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
| QHD/UHD에서 좌상단 `max-w-xl`만 쓰고 나머지 3/4 공백 방치                      | `380px~3840px` 다단 헤어라인 격자(`lg:grid-cols-2 2xl:grid-cols-3` 등), 구역 격자만 `flex-1` 채움 · 카드 목록 격자는 늘리지 않음 | `docs/ai/RULES.md` §6                    |
| 태블릿·PC에서도 `Questionnaire` 선택지 버튼을 세로로 길게 적층                 | 모바일 상하 스택(`grid-cols-1`) -> 태블릿·PC 좌우 병렬 배치(`md:grid-cols-2` / `sm:flex-row`)                                    | `docs/ai/RULES.md` §6                    |
| 제목에 `font-bold` 남발                                                        | 굵기 상한 `font-semibold`(600), 시맨틱 `h1`/`h2` 태그 유지                                                                       | `docs/ai/RULES.md` §2                    |
| 위젯 대신 `features/*-client.tsx` 한 파일에 페이지 전체 몰아넣기               | `widgets/*`에서 정적 구조를 서버 렌더링하고 상호작용 리프만 `features/*/*.client.tsx` 1파일 1컴포넌트로 분리                     | `docs/adapters/nextjs-shadcn.md` §3      |
| `'use client'`에서 `export const X = RadixY.Root` 직접 재export                | 명시적 arrow `FC`로 감싸고 `data-slot` 부여                                                                                      | `docs/adapters/nextjs-shadcn.md` §3.5    |
| Tailwind v4에서 비계층 reset CSS 임포트 또는 `@source` 누락                    | `@import 'tailwindcss'` 선행 후 `@sharpening/core/theme`(`@source` 포함) + `@layer base/components` 사용                         | `docs/adapters/nextjs-shadcn.md` §1      |
| 목록을 마진 있는 카드 스택(`space-y-4`)으로 나열                               | 풀폭 `Item`/`Table` 행(`border-b border-border`) 또는 `grid gap-px bg-border`                                                    | `docs/ai/DECISION-MATRIX.md` §3          |
| 컴포넌트 내부에 `#e4572e` 등 hex 직접 기입                                     | `bg-signal`, `text-signal`, `border-border`, `var(--sp-signal)` 사용                                                             | `docs/ai/RULES.md` §3                    |
| 로딩을 중앙 스피너 1개로 대체                                                  | 실제 레이아웃과 같은 높이·열의 `Skeleton` 사용 (`State Triad`)                                                                   | `docs/patterns/layouts-and-states.md` §3 |
| 패키지 컴포넌트에 `aria-label='닫기'`나 화면 글자를 직접 기입                  | `SharpeningLabels`에 이름을 더하고 `useLabels` / `resolveLabels`로 읽음(`labels` · `LocaleProvider`로 바꿀 수 있게)              | `docs/ai/RULES.md` §8                    |
| `function Foo()`, `useMemo`, `useCallback`, 코드 내 주석 사용                  | Arrow `FC<FooProps>`, React Compiler 위임, 주석 0건(배경은 `docs/`)                                                              | `docs/ai/RULES.md` §8                    |

## 3. 도구별 연결과 skills

이 절이 도구별 연결과 skills 운영의 정본입니다. 결정 기록은 `docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md`입니다.

### 3.1 skills 구성

이 저장소에서 쓰는 skills 는 4개입니다. 실제 파일은 `.claude/skills/<이름>/SKILL.md`에 있습니다. 다른 프로젝트에 배포하는 사용자용 skills 는 3.4 에서 따로 다룹니다.

| skill               | 쓰는 때                                                                                            |
| ------------------- | -------------------------------------------------------------------------------------------------- |
| `sharpening-design` | 화면 · 위젯을 만들거나 이미 있는 화면의 모양 · 배치를 고칠 때                                      |
| `sharpening-review` | 코드를 규칙과 대조해 점검할 때, 고쳐 달라는 말 없이 화면이 어긋나 보인다는 제보의 원인을 확인할 때 |
| `sharpening-extend` | 패키지에 컴포넌트를 더하거나 패키지 컴포넌트 · 토큰 · 컴포넌트 문서를 바꿀 때                      |
| `sharpening-verify` | 작업을 끝내기 전에 검증할 때, 검사 실패를 진단하거나 기준 이미지를 갱신할 때                       |

- 도구는 각 `SKILL.md`의 `description`으로 skill 을 고릅니다. 위 표는 그 문장의 요약이고, `description`의 쓰는 때를 고치면 표도 함께 고칩니다.
- 패키지 컴포넌트(`packages/*` 소스)를 고치는 요청은 `sharpening-extend`에서 시작하고, 모양을 정하는 단계에서 `sharpening-design`을 함께 씁니다.
- 규칙의 정본은 `docs/`입니다. skills 는 절차와 읽을 문서의 위치만 담습니다.
- skills 는 `docs/`의 경로를 직접 가리킵니다. 규칙 본문을 skill 폴더에 복사하지 않습니다.
- 규칙을 바꿀 때는 `docs/`의 정본을 고칩니다.

### 3.2 도구별 연결

세 도구가 같은 `AGENTS.md`와 같은 skills 파일을 읽도록 연결했습니다. 도구마다 따로 둔 사본은 없습니다. Gemini CLI 는 실제 인식을 확인하지 못했습니다(아래 Gemini CLI 항목).

| 도구        | 진입 파일   | `AGENTS.md` 연결                    | skills 경로                                                |
| ----------- | ----------- | ----------------------------------- | ---------------------------------------------------------- |
| Claude Code | `CLAUDE.md` | `CLAUDE.md`의 `@AGENTS.md` import   | `.claude/skills`                                           |
| OpenCode    | `AGENTS.md` | 직접 읽기                           | `.claude/skills`                                           |
| Gemini CLI  | `GEMINI.md` | `GEMINI.md`의 `@./AGENTS.md` import | `.agents/skills`(`.claude/skills`로 가는 상대 심볼릭 링크) |

- **Claude Code**
    - `CLAUDE.md`가 있으면 `AGENTS.md`를 자동으로 읽지 않습니다. 그래서 `CLAUDE.md`에 `@AGENTS.md` 줄을 둡니다.
    - import 는 코드 스팬과 코드 블록 안에서는 무시됩니다. 그래서 이 줄을 백틱이나 코드 블록으로 감싸지 않습니다.
    - 프로젝트 skills 는 `.claude/skills/<이름>/SKILL.md`에서 읽습니다.
    - 이 항목은 공식 문서 기준입니다. 조사 시점의 로컬 버전은 2.1.337 입니다.
- **OpenCode**
    - `AGENTS.md`가 기본 규칙 파일입니다. 한 디렉터리에 `AGENTS.md`와 `CLAUDE.md`가 함께 있으면 `AGENTS.md`를 읽습니다.
    - 프로젝트 skills 는 `.opencode/skills`와 호환 경로 `.claude/skills` · `.agents/skills`에서 읽습니다. 그래서 OpenCode 전용 연결 파일을 두지 않습니다.
    - skill 의 ID 는 디렉터리 이름입니다. `name`은 표시 이름으로만 씁니다.
    - 같은 ID 가 여러 경로에 있으면 나중에 읽는 경로가 앞 경로를 덮습니다. `.claude/skills` 다음에 `.agents/skills`를 읽습니다. 이 저장소에서는 두 경로가 같은 파일입니다.
    - 환경 변수 `OPENCODE_DISABLE_PROJECT_CONFIG=1`이 있으면 프로젝트의 skills 를 읽지 않습니다. 이 변수는 사용자 환경 설정이라 저장소에서 다루지 않습니다.
    - 환경 변수 `OPENCODE_DISABLE_CLAUDE_CODE=1`이나 `OPENCODE_DISABLE_CLAUDE_CODE_SKILLS=1`이 있으면 `.claude/skills`를 읽지 않습니다.
    - skills 경로와 환경 변수의 동작은 로컬 v2.4.3 에서 확인했습니다. `AGENTS.md`를 읽는 방식과 같은 ID 를 덮는 순서는 공식 문서 기준입니다. 덮는 순서는 로컬에서 같은 ID 로 확인하지 않았습니다.
- **Gemini CLI**
    - 기본 컨텍스트 파일은 `GEMINI.md`입니다. `AGENTS.md`는 기본으로 읽지 않습니다. 그래서 `GEMINI.md`에 `@./AGENTS.md` 줄을 둡니다.
    - 작업 공간 skills 는 `.gemini/skills`와 `.agents/skills`에서 읽습니다. `.claude/skills`는 읽지 않습니다. 그래서 `.agents/skills`를 `.claude/skills`로 가는 상대 심볼릭 링크로 둡니다.
    - skill 은 skills 디렉터리에서 한 단계 아래의 `<이름>/SKILL.md`까지만 찾습니다. frontmatter 에서는 `name`과 `description`만 읽습니다.
    - 폴더 신뢰 기능을 켜면 신뢰한 폴더에서만 작업 공간 skills 를 읽습니다. 이 기능은 기본으로 꺼져 있습니다.
    - Gemini CLI 는 설치돼 있지 않습니다. 이 항목은 공식 문서와 소스(v0.72.0) 기준입니다. 실제 인식은 확인하지 못했습니다. 심볼릭 링크로 둔 skills 디렉터리를 따라가는지도 확인하지 못했습니다.

### 3.3 skill 을 고치거나 더할 때

아래 6개 항목은 `scripts/skills.test.ts`가 `.claude/skills` 바로 아래의 모든 디렉터리에 대해 검사합니다.

- `SKILL.md`의 첫 줄은 `---`입니다. frontmatter 에는 `name`과 `description` 두 필드만 씁니다. 세 도구가 공통으로 읽는 필드입니다.
- `name`은 디렉터리 이름과 같습니다. 형식은 `^[a-z0-9]+(-[a-z0-9]+)*$`이고 64자 이하입니다.
- `description`은 한 줄로 씁니다. 길이는 1자 이상 1024자 이하입니다. `: `(콜론 뒤 공백)와 꺾쇠(`<`, `>`)를 넣지 않습니다. YAML 특수문자로 시작하지 않습니다. frontmatter 를 YAML 로 읽은 `name`과 `description`은 줄에 적은 글자와 같아야 합니다. 공백 뒤 `#`으로 뒤가 주석이 되는 값과 끝의 `:`로 파싱이 깨지는 값이 여기서 걸립니다.
- 본문은 500줄 미만입니다.
- 본문에 특정 도구 전용 문법을 쓰지 않습니다. 테스트는 네 가지를 검사합니다. `$ARGUMENTS`, `${CLAUDE_`로 시작하는 치환, `$` 뒤에 숫자가 오는 위치 인자, 백틱 바로 앞에 `!`를 붙인 명령 주입입니다.
- 본문의 백틱 안에 저장소 루트 기준으로 적은 경로는 하나 이상 있어야 하고 모두 실제로 있어야 합니다. 테스트는 `REPOSITORY_PATH_PREFIXES`의 접두사(`docs/`, `apps/`, `packages/` 등)로 시작하는 토큰만 경로로 봅니다. 그래서 경로는 하위 디렉터리 기준이 아니라 저장소 루트 기준 전체 경로로 적습니다. 와일드카드(`*`)나 꺾쇠 자리표시가 든 경로는 그 앞 디렉터리까지 있어야 합니다.

같은 테스트가 아래 연결도 검사합니다.

- 3.1 의 skill 4개가 모두 있습니다.
- `.agents/skills`는 `.claude/skills`와 같은 실제 경로로 가는 상대 심볼릭 링크입니다.
- `CLAUDE.md`에 `@AGENTS.md` 줄이 있습니다. `GEMINI.md`에 `@./AGENTS.md` 줄이 있습니다.

테스트는 `bun test scripts/skills.test.ts`로 실행합니다. 검증 게이트의 `bun test`에도 포함됩니다.

아래 항목은 테스트가 검사하지 않습니다.

- 본문은 한국어로 씁니다.
- 이름 인자(`$이름`)와 `@경로` import 같은 그 밖의 도구 전용 문법도 본문에 쓰지 않습니다.
- 저장소 루트 기준이 아닌 경로, 절 번호, 함수 이름은 테스트가 보지 않습니다. 가리키는 대상이 실제로 있는지 직접 확인합니다.
- `SKILL.md`는 검증 게이트의 `bun run format:check` 대상입니다.
- skill 디렉터리는 `.claude/skills` 바로 아래에 둡니다. Gemini CLI 가 그보다 깊은 `SKILL.md`를 찾지 않기 때문입니다.
- skill 목록이나 쓰는 때가 바뀌면 3.1 의 표, `scripts/skills.test.ts`의 `EXPECTED_SKILL_NAMES`, `AGENTS.md` 문서 진입 순서 9번, `docs/llms.txt`의 skills 라우팅 줄, `docs/HANDOFF.md` 1절의 skills 항목을 함께 고칩니다.

### 3.4 사용자용 skills (다른 프로젝트에 배포)

3.1 의 skills 4개는 이 저장소에서 작업하는 에이전트용입니다. 이와 별개로 다른 프로젝트에서 Sharpening 을 쓰는 사용자용 skills 3개가 `distribution/skills/`에 있고, GitHub Pages 에 `.zip` 묶음과 설치 스크립트로 배포하고 설치 안내는 쇼케이스 `/skills` 페이지가 맡습니다. 묶음의 정본은 `docs/memory/skills-distribution.md`, 사이트 조립과 배포의 정본은 `docs/memory/pages-site.md`입니다. 결정 기록은 `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`의 두 번째 후속 사용자 결정입니다.

| skill                  | 쓰는 때                                                                   |
| ---------------------- | ------------------------------------------------------------------------- |
| `sharpening-setup`     | 다른 프로젝트에 패키지를 설치하고 설정할 때                               |
| `sharpening-ui`        | 사용자 프로젝트에서 규칙대로 화면 · 위젯을 만들거나 모양 · 배치를 고칠 때 |
| `sharpening-ui-review` | 사용자 프로젝트의 화면 코드를 규칙에 대조해 점검할 때                     |

- 이름은 3.1 의 저장소 skills 4개와 겹치지 않습니다. `.claude/skills`에 두지 않으므로 `scripts/skills.test.ts`와 `EXPECTED_SKILL_NAMES`의 대상이 아니고, 이 저장소의 에이전트가 읽는 skills 목록에도 나오지 않습니다.
- 사용자용 skill 은 `distribution/skills/<이름>/SKILL.md`와 `distribution/skills/skills.json`이 원본입니다. 묶음 생성기(`bun run skills:bundle`, `scripts/build-skills-bundle.ts`)가 아래를 검사하고 어긋나면 아무것도 만들지 않고 실패합니다: 3.3 의 frontmatter · 본문 길이 · 도구 전용 문법 기준, `skills.json`의 형식과 `references`의 실제 존재, 본문이 가리키는 `references/...` 경로가 그 skill 의 `references` 목록에 있는지, skill 폴더에 `SKILL.md` 외의 파일이 없는지, `skills.json`에 없는 폴더가 없는지.
- 사용자용 skill 본문은 사용자의 프로젝트에서 읽힙니다. 이 저장소 전용 절차(E2E, 기준 이미지, `components:build`, `tokens:build`, `verify-system`, 생성 파일)와 운영 문서(`docs/PROCESS.md`, `docs/HANDOFF.md`, `docs/bug`, `docs/feedback`, `docs/acknowledge`, `docs/quality-assurance`, `docs/memory`)를 읽으라고 쓰지 않습니다. 문서는 `references/<저장소 경로>`로 가리키고, 그 문서를 `skills.json`의 `references`에 넣습니다.
- 사용자용 skill 을 고치거나 더하면 `docs/memory/skills-distribution.md` 1절 표와 3절, `README.md`의 skills 절, 이 소절의 표를 함께 고치고(쇼케이스 `/skills`의 skill 목록은 `skills.json`에서 읽습니다) 설치 스크립트의 옵션 · 위치를 바꿨으면 `/skills` 페이지의 손으로 적은 문구도 고칩니다. 검증은 `bun run skills:bundle`과 `bun test scripts/build-skills-bundle.test.ts`입니다.
