# Sharpening Design System — AI Agent Guide

이 저장소는 `R-BMS`, `image-crop-scanner`, `bblog`, `scrollbar-toc`의 웹 화면·시각 언어·에디토리얼·스크롤 인터랙션을 통합해 초저반경(구조 0px / 컨트롤 2px), 무그림자 표면, 3단 OKLCH 깊이, 고밀도 헤어라인 격자를 단일 진실 소스로 제공하는 **Sharpening** 디자인 시스템입니다.

## 문서 진입 순서

진입 순서의 정본은 `docs/ai/HARNESS-CONTRACT.md` 1절(Read)입니다: 이 문서 -> `docs/PROCESS.md` -> `docs/HANDOFF.md` -> `docs/llms.txt`(필요한 범위만 라우팅) -> `docs/ai/HARNESS-CONTRACT.md` -> `docs/ai/RULES.md` -> `docs/ai/DECISION-MATRIX.md`. 2파일·2스텝 이상 작업은 `docs/PROCESS.md`를 먼저 확인하고 갱신합니다. 미결 사항은 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절, `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md` 6절, `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md` 미결 절, 검증 부채는 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`, `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md`, `docs/quality-assurance/2026-12-05-rtl-logical-direction-test-debt.md`, `docs/quality-assurance/2026-12-25-date-input-and-media-states-test-debt.md`, `docs/quality-assurance/2026-12-05-pitfalls-code-gaps.md`, `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절에서 확인합니다.

아래는 작업 단계별로 펼쳐 보는 문서입니다.

1. 실행 계약 · 핸드오프 · 근거 확인: `docs/HANDOFF.md`, `docs/ai/HARNESS-CONTRACT.md`, `docs/foundations/PROVENANCE.md`
2. 규칙 확인: `docs/ai/RULES.md` (반경/굵기/그림자/색/모션/스크롤/2단 헤더·사이드바 정합/SSR·CSR 제약)
3. 레이아웃·컴포넌트·경계 선택: `docs/ai/DECISION-MATRIX.md`, `docs/patterns/SHOWCASE-BLUEPRINTS.md`
4. 토큰·명세 조회: `docs/tokens.json`, `docs/components/CATALOG.md` (81종) 및 카테고리별 명세
5. 타깃 프레임워크 적용: `docs/adapters/nextjs-shadcn.md`, `nuxt.md`, `svelte.md`, `react-native-expo.md`, `ios-swiftui.md`. iPhone 화면은 `docs/ios/RULES.md`(규칙의 정본)와 `docs/ios/SCREENS.md`를 함께 읽습니다
6. 신규 shadcn 컴포넌트 추가: `docs/ai/EXTENDING-SHADCN.md`. 패키지 빌드·묶음·릴리스는 `bun run build:packages`, `bun run pack:packages`(`dist/packages/*.tgz`), `bun run release`, `CHANGELOG.md`. npm 게시는 `v<버전>` 태그를 푸시하면 GitHub Actions `Release`가 하며 절차는 `docs/memory/npm-publishing.md`입니다. 쇼케이스는 skills 묶음과 한 GitHub Pages 사이트(`https://b-hs.github.io/Sharpening/`)로 `bun run pages:build`가 조립하며, 라우트 · 내부 링크 · `next.config.ts`를 바꾸면 이 명령과 링크 규칙(`docs/memory/pages-site.md`)을 따릅니다. 이 저장소 안에서는 `shadcn add`를 실행하지 않습니다
7. 완료 전 검증: `docs/ai/CHECKLIST.md`와 `docs/ai/HARNESS-CONTRACT.md` 1절 4번(Verify)의 검증 게이트. 항상 `bun run format:check` · `bun run typecheck` · `bun run lint` · `bun run verify` · `bun test` · `bun run build`이고, 토큰 값 변경은 `bun run tokens:build`, 컴포넌트 소스 · 컴포넌트 문서 원천 변경은 `bun run components:build`, 패키지 변경은 `bun run build:packages`와 `bun run test:consumer`(`.tgz`를 외부 Next.js 앱에 설치해 검증), 화면이나 인터랙션 변경은 `bun run test:e2e:ci`(darwin 에서는 시각 스냅샷 포함 `bun run test:e2e`, 의도한 시각 변경 뒤 기준 이미지는 `bun run test:e2e:update`, 절차는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`)를 더합니다
8. 함정 목록: `docs/ai/PITFALLS.md`(기록에서 정제한, 규칙 문서에 아직 없는 교훈. 규칙 문서와 다르면 규칙 문서가 정본)
9. skills(`.claude/skills`, 절차와 읽을 문서의 위치만 담음, 쓰는 때의 요약은 `docs/ai/HARNESS-CONTRACT.md` 3.1): 화면 · 위젯 만들기와 화면의 모양 · 배치 고치기 `sharpening-design`, 규칙 대조 점검과 어긋나 보인다는 제보의 원인 확인 `sharpening-review`, 패키지 컴포넌트 추가 · 수정과 토큰 변경 `sharpening-extend`, 완료 전 검증과 검사 실패 진단 `sharpening-verify`. 다른 프로젝트에 배포하는 사용자용 skills 3개(`distribution/skills`의 `sharpening-setup` · `sharpening-ui` · `sharpening-ui-review`)는 별개이며 GitHub Pages 배포 묶음과 설치 절차는 `docs/memory/skills-distribution.md`입니다

## 디자인 핵심 불변식

- 기본 프리셋은 `Neutral + Dark + 구조 0px / 컨트롤 2px`이며, `Warm` 팔레트, `Light` 테마, `0px` 완전 직각 모드는 `data-palette`, `data-theme`, `data-radius` 속성으로 런타임 전환합니다.
- `rounded-md` 이상(`rounded-lg`, `rounded-xl`, 장식용 `rounded-full`)은 금지합니다.
- 폰트 굵기는 `400`, `500`, `600`만 사용합니다(`font-bold` 이상 금지).
- 카드·패널·토스트·버튼 표면에는 그림자를 두지 않습니다(`shadow-none`). `shadow-md` 이상은 떠 있는 표면(포털 오버레이와 `Menubar` · `Select` · `NavigationMenu` 콘텐츠)과 플로팅 스크롤 버튼(`GoToTop`, `MessageScroller` 이동 버튼)에만 허용합니다(정본 목록은 `docs/ai/RULES.md` 4절).
- 모든 구분선(`Separator`, `border-*`), 리사이저(`ResizableSplit` `w-px`), 슬라이더 트랙(`h-px`), 탭 활성 인디케이터, 입력창·버튼 포커스 표시(테두리 컨트롤은 `focus-visible:border-ring`, 바·그룹 셀은 안쪽 `ring-1`, 어느 쪽이든 포커스가 더하는 선은 한 줄이며 외부 `ring-1` 중첩 금지, 규칙은 `docs/ai/RULES.md` 4절)은 **`1px` 단일 두께**로 통일합니다. 색은 구분선 · 격자 · 리사이저 · 슬라이더 트랙이 `--sp-border`, 탭 활성 막대가 `--sp-foreground`, 포커스 표시가 `--sp-ring`입니다. 두께 예외는 시작 쪽 상태색 강조선 `4px`(`Alert` · `Toaster` · `Markdown` 인용과 콜아웃)뿐입니다(`Bubble` `system`의 `2px` 강조선은 정책 미결, RULES 4절).
- 외곽 카드·패널(`Card`, `article`, 인스펙터, `PopoverContent`)에는 바깥 패딩을 두지 않고(`p-0`) 내부 영역별로 패딩을 부여해 모든 가로 구분선이 좌우 양끝에 `100%` 밀착되도록 합니다.
- 상단 주 헤더는 최상단 `sticky top-0`으로 고정하며 뷰포트 최상단 `1px` 슬리버 및 세로 스크롤 트랩을 막기 위해 `border-b`만 소유하고(`border-y`/`border-t` 금지) 내부 가로 스크롤 래퍼에는 반드시 `overflow-y-hidden`을 병기합니다. 모바일(`< 768px`)에서는 높이를 `40px`(`h-header-mobile`, 데스크톱 `md:h-header` `44px`)로 낮추고 주 헤더 1개만 `sticky`로 유지합니다.
- **2단 헤더와 좌측 사이드바 헤더 높이 일치**: 2단 헤더 구조에서 좌측에 `Sidebar`가 배치될 때는 **좌측 `Sidebar` 상단 헤더 높이(`h-sub-bar` = `40px`)와 우측 페이지 2단 보조 헤더 높이(`h-sub-bar` = `40px`)를 반드시 동일하게 맞춰** 수직(`x = 256px`)과 수평(`y = header + sub-bar`) `1px` 선이 단차 없는 직교 십자(`+`)로 관통하게 합니다.
- **빠르고 간결한 마이크로 모션 및 2D 물리 스크롤**: 포털 오버레이·시트·드로어·아코디언·콜랩서블·컨트롤에는 `120ms~180ms`, `cubic-bezier(0.2, 0, 0, 1)`(종료 `cubic-bezier(0.4, 0, 1, 1)`)의 빠르고 탄성 없는 애니메이션을 기본 적용하며 `prefers-reduced-motion: reduce`에서 즉시 정지합니다. Next.js `<html>`에는 `data-scroll-behavior='smooth'`를 명시하고, `VirtualScroll`은 가로/세로 방향, `alwaysVisible` 상시 표시 옵션, 모바일 네이티브 터치 패스스루, 마우스 휠 가로 변환 및 RAF 관성 물리 스와이프를 지원합니다.
- 헤더·툴바·카드 푸터·페이지네이션·탭 바 내부의 버튼·토글·탭은 간격 없이(`gap-0`) 하나의 스트립으로 통합하고 바 높이와 동일한 `h-full`(`size='bar'` / `variant='flush'`)로 배치합니다. 활성 셀은 상하 `1px` `border-border` 경계 안에 가두며, 마지막 탭·버튼탭의 줄 끝 쪽 선은 **배치 맥락**에 따라 분기합니다(줄 끝 쪽에 빈 트랙이 남는 오픈형 헤더·바 `TabsList variant='bar'`에서는 유지, 컨테이너 벽과 맞닿는 내장형 `TabsList variant='fitted'`·`ToggleGroup`·줄 끝 액션에서는 제거). 새 코드는 논리 방향 `border-e` · `last:border-e-0`으로 쓰며, `TabsTrigger`만 `border-r` · `last:border-r-0` + `rtl:` 변형을 유지합니다(`docs/ai/RULES.md` 5절).
- 화면의 어떤 좌표에서도 두 요소의 선이 겹쳐 `2px` **이중 보더(Double Border)** 가 생기지 않도록 단일 경계 소유 원칙을 지킵니다(`size='bar*'` 기본 `border-0` 위 단방향 보더만 부여, `Item`/`AccordionItem` `last:border-b-0`, 매트릭스 격자 `border-t border-s` + 셀 `border-e border-b`).
- Dark/Light 전환, 새로고침, 알림 등 보편적으로 통용되는 동작은 **아이콘을 우선 사용**하고, 모든 상태 옵션을 나열하는 대신 **클릭 시 상태 순환(Click-to-Cycle) 단일 아이콘** 또는 **`DropdownMenu` 최소 노출**로 사용자 혼란을 줄입니다.
- 호버(Hover) 시 테두리가 검은색(`foreground`)으로 진해지는 변화를 금지하고(`hover:border-foreground` 금지), 인지 가능한 최소한의 배경색 미세 전환(`hover:bg-muted/60` 등)만 사용합니다.
- 선택지·액션 버튼 묶음(`Questionnaire`, `RadioGroup` 카드, 모달 푸터 등)은 모바일(`< 768px`)에서는 상하 스택으로, 태블릿·PC(`>= 640px/768px`)에서는 좌우 병렬로 배치하며, 전체 화면 레이아웃은 `380px`(모바일)부터 태블릿·FHD·QHD(`2560px`)·UHD(`3840px`)까지 빈 사분면 공백이 생기지 않도록 다단 헤어라인 격자(`lg:grid-cols-2 2xl:grid-cols-3` 등)로 확장합니다.
- 같은 행에 나란히 놓이는 이종 컨트롤(`Input`/`InputGroup`/`InputOtp`/`Select`/`Combobox`/`DatePicker` + `Button`)은 반드시 동일한 높이 토큰(기본 `32px` `h-8`, 바 내부 `36px` `h-9`)을 사용하며 다줄 `Textarea` 옆에 단줄 고정 높이 `Button`을 나열하지 않습니다.
- 텍스트와 SVG/아이콘을 함께 배치할 때는 `inline-flex items-center leading-none`과 `[&_svg]:block [&_svg]:shrink-0`을 적용해 수직 중앙을 맞추며, `Toast`/`Tooltip`의 아이콘과 본문도 수평(`flex-row items-center`)으로 정렬합니다.
- 컴포넌트 코드에 `#hex` 색상을 하드코딩하지 않고 의미 토큰만 사용합니다.
- 모든 숫자 표시에는 `tabular-nums`를 적용하고 값이 `0`일 때는 `text-muted-foreground`로 명도를 낮춥니다.
- 데이터 화면은 로딩(`Skeleton`), 오류(`Alert` + 재시도), 빈 상태(`Empty`), 결과의 4단계를 빠짐없이 구현합니다.

## Next.js SSR/CSR 및 코드 컨벤션 (`llm-rules` 기준)

- 런타임은 Bun, TypeScript strict mode를 사용합니다.
- 함수는 arrow function만 사용하며(`function` 금지), React 컴포넌트는 `FC<Props>` 패턴과 본문 순서(`useRef -> useState -> 로직 -> useEffect`)를 따릅니다.
- `useCallback`, `useMemo`, 중첩 삼항 연산자를 금지하고 메모이제이션은 React Compiler에 위임합니다.
- Next.js 앱(`apps/showcase/src/`)은 변형 FSD(`app -> widgets -> features -> entities -> shared`), 배럴 파일(`index.ts`) 금지, 레이어 alias import를 따릅니다.
- `app/`과 `widgets/`는 **Server Component**로 유지하고, 실제 클라이언트 훅·이벤트·브라우저 API가 필요한 최소 리프만 `features/*/*.client.tsx` **1파일 1컴포넌트(SFC)**로 분리합니다(거대 클라이언트 모놀리스 금지). 예외로 `features/component-demo`는 서버 데모(`<slug>-demo.tsx`)와 클라이언트 데모(`<slug>-demo.client.tsx`)를 함께 둡니다(`docs/ai/EXTENDING-SHADCN.md` 10단계).
- `@shared/ui/*`(`packages/shadcn/components/*`)에서 Radix 프리미티브는 점 표기 원시 재export 없이 명시적 `FC` + `data-slot`으로 감쌉니다.
- 코드·CSS·JSX 내부 주석(`//`, `/*`, `{/*`)과 이모지·아스키아트를 금지합니다. 공개 API 영어 JSDoc만 예외로 허용하며 설계 배경은 `docs/`에 기록합니다.
- 테스트는 `bun:test`로 작성하며 `describe`/`test` 설명은 한국어로 적습니다.
