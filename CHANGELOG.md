# 변경 이력

이 문서의 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/)를 따르고, 버전은 [유의적 버전(SemVer)](https://semver.org/lang/ko/)을 따릅니다.
루트와 `packages/*`, `apps/*`의 `version`은 항상 같은 값으로 함께 올립니다(lockstep). 릴리스 절차는 `scripts/release.ts`를 참고하세요.

## [Unreleased]

### 추가

- Phase 6-1 `@sharpning/css` 단일 번들: `scripts/build-css.ts`가 `sharpning.css`의 `@import`를 선언 순서대로 인라인해 `packages/css/dist/sharpning.css`를 만들고, `exports`에 번들 서브패스 `./bundle`, `./bundle.css`, `./dist/sharpning.css`와 `./package.json`을 추가, `files` 화이트리스트와 `prepack` 적용
- Phase 6-2 `@sharpning/shadcn` 레지스트리와 라이브러리 빌드: `scripts/build-registry.ts`가 `packages/shadcn/dist/r/`에 컴포넌트 81 + 지원 모듈 9 + 테마 1 + 인덱스 JSON 92개를 생성(`--base-url`, `--out-dir` 지원), `tsc` 파일 단위 ESM + `.d.ts` 빌드와 상대 import `.js` 보정, `prepack` 추가
- Phase 6-3 `@sharpning/native` 패키징: `tsc` ESM + `.d.ts` 빌드(`packages/native/scripts/build-dist.ts`, 빌드 전 `dist` 정리)와 서브패스 exports(`./tokens`, `./components/*`, `./theme/*`, `./styles/*`), `peerDependencies`(`react ^19`, `react-native >=0.79`), tarball 검증 테스트
- Phase 6-4 SemVer 릴리스 스크립트(`scripts/release.ts`)와 단위 테스트, 이 변경 이력 문서(`CHANGELOG.md`), GitHub Actions CI 워크플로(`.github/workflows/ci.yml`)
- 공용 스크립트 모듈 `scripts/lib/collect-files.ts`, `module-specifiers.ts`(TypeScript AST 기반 import 보정), `json-guards.ts`
- 루트 스크립트 `build:packages`, `release`, `test:e2e`, `test:e2e:ci`, `test:e2e:update`, `pack:packages`, `test:consumer`
- Phase 8 Playwright E2E(`apps/showcase/e2e`) 1560건: 뷰포트 5종 x 프리셋 4종 x 라우트 7개 전체 페이지 스냅샷 140건과 열린 모달 · 접힌 Sidebar 영역 스냅샷 44건, 열린 플로팅 표면 · 쌓인 토스트 영역 스냅샷 76건, `data-radius='sharp'` 전체 페이지 스냅샷 35건(`@visual`), DOM 기하 985건(`sharp` · `micro` 컨트롤 반경 70건, `MessageScroller` 목록 끝 7건, 키보드 포커스 표시 131건, `Command` 항목 행 높이 5건 포함), 하이드레이션 2건, 인터랙션 278건(`VirtualScroll` 관성 · 터치 패스스루, `Editor` 되돌리기, `ScrollbarToc` 클릭 · 현재 위치 표시 · 문서 끝 헤딩 활성, `ImageLightbox`, `ArticleFilter`, 터치 뷰포트 넘침 · 아이콘 버튼 터치 영역 · 이웃 터치 영역 겹침 · 접힌 토스트 숨은 닫기 버튼, 모달 `Escape` · 포커스 복귀 · 레이아웃 안정성, 플로팅 표면 `Escape` · 바깥 클릭 · 포인터를 둔 채 바깥 누름 · 포커스 위치)
- 모달 계열 E2E(`Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Command` 팔레트, `ImageLightbox`, 접힌 · 모바일 `Sidebar`): 지원 모듈 `e2e/support/overlay.ts`(열기 · `Escape` 닫기 · 애니메이션 종료 대기 · 영역 캡처 · 뷰포트 안 배치 · 표면 스타일 · 레이아웃 밀림 측정)와 대상 목록 `e2e/support/modal-targets.ts`, 스펙 `geometry/modal-overlays` · `geometry/sidebar-collapsed` · `interaction/modal-overlays` · `interaction/modal-layout-stability` · `visual/modal-overlays`
- 플로팅 계열 E2E(`DropdownMenu`, `ContextMenu`, `Menubar` 메뉴, `NavigationMenu` 드롭다운, 태그 필터 `Popover`, `HoverCard`, `Tooltip`, `Select`, `Combobox`, `DatePicker`, sonner 토스트): 대상 목록 `e2e/support/floating-targets.ts`(18개)와 `e2e/support/toast.ts`, `overlay.ts`의 바깥 클릭 닫기 · 테두리 색 측정 · 호버 표면 포커스 유지 · 여러 요소 합집합 캡처, `navigation.ts`의 `gotoStableWithPausedClock`, 스펙 `geometry/floating-overlays` · `geometry/toast-stack` · `interaction/floating-overlays` · `visual/floating-overlays`
- E2E가 의존하는 앱 계약: `html[data-hydrated='true']`, `data-slot` `theme-bar` · `theme-bar-scroll` · `theme-bar-brand` · `sub-bar` · `sidebar-header` · `scrollbar-toc-rail`, 모달 표면 · 배경 · 푸터의 `data-slot`과 트리거 · 닫기 버튼의 접근성 이름(전체 목록은 `docs/ai/RULES.md` 9절)
- Phase 9 `@sharpning/native` 프리미티브 7종(`SpButton`, `SpCard`, `SpInput`, `SpBadge`, `SpSectionRow`, `SpTabs`, `SpEmpty`)과 `SpThemeProvider`/`useSpTheme`, 순수 스타일 빌더(`styles/create-sp-*-styles.ts`), 스타일 불변식 · 소스 정적 검사 테스트 63건
- `ArticleFilter`의 `tagFilterLabel?: string` prop(기본값 `'태그 필터'`): 태그 필터 트리거의 접근성 이름과 선택 전 표시 문구
- `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`, `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`, `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`, `docs/bug/2026-12-04-*` 버그 기록 35건과 `docs/ROADMAP.md` 후속 과제 절
- ROADMAP Phase 6, 8, 9 병렬 진행 계획을 `docs/PROCESS.md`에 등록
- `ScrollbarToc` 현재 위치(활성) 표시: 화면 상단에서 `scrollOffset`만큼 내려온 기준선을 지난 마지막 헤딩의 인디케이터 버튼에 `data-active='true'`와 `aria-current='location'`을 둡니다(클릭 이동 목표와 같은 식이라 클릭한 항목이 활성이 됨, 첫 헤딩 이전에는 없음). 창 `scroll`을 `requestAnimationFrame`으로 묶어 DOM 속성만 고치므로 스크롤 중 React 리렌더는 0회이고, 인디케이터를 다시 그려도 같은 프레임에 활성을 다시 계산합니다. 시각 표현은 색 전환만 씁니다(접힌 막대 `--sp-foreground`, 펼친 라벨 글자 `--sp-foreground`, 기존 `150ms` 감속 전환, `prefers-reduced-motion`에서 즉시)
- `@sharpning/shadcn` 지원 모듈 `internal/touch-target.ts`(`COARSE_POINTER_TOUCH_TARGET`, `COARSE_POINTER_ICON_XS_ROW_GAP`)와 레지스트리 아이템 `internal-touch-target`
- `@sharpning/shadcn` 지원 모듈 `internal/use-opener-focus.ts`(`useOpenerFocus`)와 레지스트리 아이템 `internal-use-opener-focus`: 열릴 때 포커스가 있던 요소를 기억했다가 닫힐 때 돌려줍니다
- `SheetContent`의 `hasCloseButton?: boolean` prop(기본값 `true`): 고정 높이 바 헤더를 쓰는 시트가 기본 닫기 버튼을 끄고 헤더에 바 높이 닫기 셀을 둘 수 있게 함
- 키보드 포커스 표시 E2E `geometry/focus-indicator.e2e.ts` 131건과 지원 모듈 `e2e/support/focus.ts`(`readFocusIndicators`): 7개 라우트와 키보드로 여는 오버레이에서 `Tab`(메뉴 · 목록은 `ArrowDown`)으로 포커스를 순회하며 포커스가 더한 선이 정확히 한 줄인지, 네 변 테두리 요소에 바깥 아웃라인 · 링이 겹치지 않는지, 표시가 없는 요소가 없는지 계산 스타일로 단언. 행 높이 공용 단언 `expectFixedHeightRows`(`e2e/support/geometry.ts`)

- 패키지 묶음 `scripts/pack-packages.ts`(`bun run pack:packages`): `@sharpning/css` · `@sharpning/shadcn` · `@sharpning/native`를 `prepack`(빌드 포함)과 함께 병렬로 묶어 저장소 루트 `dist/packages/`에 `.tgz` 3개를 만들고 경로 · 크기 · 파일 수(`Bun.Archive.files()`)를 출력합니다(실행마다 이전 `.tgz` 삭제). 단위 테스트 8건
- 외부 소비자 검증 `scripts/consumer-smoke.ts`(`bun run test:consumer`)와 템플릿 `fixtures/consumer-next`: `.tgz` 3개를 OS 임시 디렉터리의 빈 Next.js 앱에 `bun add`로 설치해 타입체크(`next typegen` + `tsc`) → `next build --webpack` → 빌드 산출물 검사(`node_modules` 안 `@source` 스캔을 증명하는 패키지 전용 클래스 3개, `--sp-*` 토큰 정의, `data-radius='sharp'` 규칙, 서버 렌더링 `data-slot` 마크업, `@sharpning/native/tokens` 값) → `next start` HTTP 확인 → Playwright(`Button` · `.sp-btn` 높이 `32px` · 반경 `2px`, `--sp-primary` 색, `sharp` 전환 시 반경 `0px`, `Dialog` 하이드레이션, 콘솔 오류 `0`건)를 검증합니다. 저장소의 Playwright를 심볼릭 링크로 재사용해 새 의존성이 없고, 템플릿은 peer 의존성을 미리 선언하지 않아 `peerDependencies` 누락이 빌드 실패로 드러납니다. 단위 테스트 19건, `.github/workflows/ci.yml`의 `verify` 잡에 Chromium 설치와 이 검증 단계 추가
- `docs/adapters/nextjs-shadcn.md`에 패키지 방식 검증 절(`pack:packages` · `test:consumer`)

### 변경

- `@sharpning/shadcn`의 `@sharpning/css`를 `dependencies`에서 `peerDependencies`(`workspace:^`, pack 후 `^0.1.0`)로 옮기고 개발용 `workspace:*`를 추가: bun · pnpm · npm이 tarball을 설치할 수 있게 함
- `@sharpning/native`의 `./tokens`를 모든 조건에서 `dist/tokens.js`(`types`는 `dist/tokens.d.ts`)로 연결하고 `files`를 `["dist"]`로 제한: Node가 `node_modules` 아래 TypeScript 소스를 로드하지 못하는 문제 해소
- `build-registry --out-dir`이 지정한 디렉터리를 비우지 않고 JSON만 만들거나 덮어쓰도록 변경(인자 없이 실행하면 `packages/shadcn/dist`만 비움)
- 릴리스 기본 날짜를 UTC가 아니라 실행 환경의 로컬 달력 날짜로 변경(`formatCalendarDate`, `--date=YYYY-MM-DD`로 덮어쓰기 가능)
- `ScrollbarToc`: `scrollOffset`은 양수(헤딩 위 여백, 기본 `88`)로 정의하고 라이브러리에는 음수로 전달, 클릭 시점의 헤딩 위치로 이동, 문서 크기 변화에 인디케이터 위치 재계산, `data-bscroll-toc`를 그룹이 아니라 버튼에 부여하고 `data-heading-level` 추가
- `TabsTrigger`에 `whitespace-nowrap`을 추가하고 탭 폭 합이 바보다 크면 `TabsList` 안에서 가로 스크롤
- `Editor` 되돌리기 후 커서를 되돌리기 전후 내용의 변경 구간으로 복원
- `/tech-blog`: 본문 행에 `lg` 이상에서 보이는 32px 우측 레일(`ScrollbarToc` 인디케이터 영역), 시리즈 레일 카드가 남는 폭을 채우도록 변경(카드 최소 폭 `256px`)
- `/ai-workbench` 보조 헤더: 제목 `truncate`, TRACE 마커는 `640px` 미만에서 숨김
- `@sharpning/native` 눌림 배경(`outline` · `ghost` · `destructive` 버튼은 `border`, 비활성 탭은 `card`), 입력 · 막대 탭의 터치 영역(음의 마진 + 패딩), 고정 높이 라벨 `numberOfLines={1}`, 탭 접근성 이름에 카운트 포함, `SP_DISABLED_OPACITY`를 `styles/sp-disabled-opacity.ts`로 이동
- `scripts/verify-system.ts` 검사 대상에 `packages/native`와 `apps/showcase/e2e` 추가, 루트 `typecheck`에 `packages/native`와 쇼케이스 E2E 타입체크 연결
- `.gitignore`에 `!vendor/scrollbar-toc/dist` 예외 추가
- `packages/shadcn/theme.css`의 토큰 import를 상대 경로에서 패키지 지정자 `@sharpning/css/tokens.css`로 변경(`scripts/build-tokens.ts`)
- `NavigationMenuTrigger` · `NavigationMenuLink`에 `whitespace-nowrap` 추가, `/developer-portal` 보조 바의 커버리지 카운트 셀은 `640px` 미만에서 숨김
- 스크립트 공용 타입 가드 `scripts/lib/is-record.ts` 추가, 스크립트의 직접 실행 판정을 `import.meta.main`으로 통일
- `DialogContent` · `AlertDialogContent`의 가운데 정렬을 `top-1/2 left-1/2 -translate-*`에서 자동 여백(`fixed inset-0 m-auto h-fit`)으로 변경하고, `AlertDialogContent`에 `max-h-[calc(100dvh-2rem)]` 추가. `className`으로 `top-*` · `left-*` · `translate-*`를 덮어쓰던 사용처는 위치 유틸리티를 다시 확인해야 합니다
- `Dialog` · `AlertDialog` · `Sheet` · `Drawer`: `Trigger` 없이 `open` 상태로 연 경우에도 닫히면 연 요소로 포커스를 돌려줌. 소비자가 `onCloseAutoFocus`에서 `preventDefault`하면 관여하지 않음
- `Sidebar` 모바일 시트: 기본 닫기 버튼 대신 헤더 오른쪽 끝의 바 높이 닫기 셀(`SheetClose` + `Button size='bar-icon'`)
- `ImageLightbox`: 이미지가 2장 이상이면 이미지 영역 좌우 패딩이 `px-14`(`56px`). `380px`에서 이미지 폭이 `314px`에서 `234px`로 줄어듭니다
- `/paas-console` 접힌 Sidebar 푸터의 단축키 키캡을 `^B`로 줄임(전체 문구는 `title`), `/ai-workbench` 팔레트는 검색어가 있으면 `Escape`가 검색어만 지움
- 메뉴 · 목록 행(`DropdownMenuItem` · `DropdownMenuCheckboxItem` · `DropdownMenuRadioItem`, `ContextMenuItem`, `MenubarItem`, `SelectItem`, `Combobox` 옵션, `ArticleFilter` 태그 옵션)의 높이를 `py-1.5` 대신 `h-7`(`28px`)로 고정하고 `leading-none`을 통일. 기존 `24` · `26` · `32px` 행이 `28px`이 됩니다
- `TooltipContent`의 `collisionPadding` 기본값 `8`: 화면 끝에서 밀려 들어온 툴팁이 끝에서 `8px` 떨어집니다(prop으로 덮어쓰기 가능)
- `SelectContent`(`position='popper'`)의 트리거 최소 폭을 안쪽 뷰포트에서 테두리를 가진 표면으로 옮김
- `ScrollbarToc` 활성 판정과 클릭 이동 목표를 최대 스크롤(`scrollHeight - innerHeight`)로 제한: 문서 끝까지 스크롤하면 마지막 헤딩이 활성이 되고, 최대 스크롤로 닿지 못하는 항목을 클릭하면 문서 끝에 머무는 동안 그 항목이 활성으로 남습니다(끝을 벗어나면 기억을 지움)
- `MessageScroller` 스크롤 영역의 아래 패딩을 `pb-13`(`52px` = 버튼 오프셋 `12` + 버튼 `28` + 간격 `12`)으로 늘림. 목록 높이가 내용에 맞춰 늘어나는 배치(`/ai-workbench` `380` · `768px`)에서는 목록이 `40px` 길어집니다
- `Toaster`: 접힌 더미의 뒤쪽 토스트 내용에 `pointer-events: none`(`[&[data-expanded=false][data-front=false]>*]:pointer-events-none`)
- `/ai-workbench` 첨부 칩 묶음: 굵은 포인터에서 줄 간격 `gap-y-4`(줄 중심 거리 `44px`)
- `NavigationMenu` 드롭다운 안 링크: `h-8` 가운데 정렬에서 다른 메뉴와 같은 `h-7`(`28px`) `justify-start` 메뉴 행으로. 바에 놓인 트리거 · 최상위 링크 셀은 그대로
- `Command` 항목: `py-1.5`에서 `h-7 items-center leading-none` 고정 높이로(`Kbd`가 있는 행 `32px`에서 `28px`), 검색창 행에 `focus-within:border-ring`
- 포커스 표시 방식 통일: `Button`의 `focus-visible:border-ring`을 바 밖 크기에만 두고 바 크기(`bar` · `bar-sm` · `bar-icon`)는 안쪽 링 한 줄만 사용(사용처의 한쪽 테두리 색을 바꾸지 않음), `Toggle`도 같은 방식, `ButtonGroup` 안 `Button`은 안쪽 링, `TabsContent`는 `outline-none` 대신 패널 안쪽 `1px` 아웃라인(`focus-visible:-outline-offset-1`), `SliderThumb`은 `ring-1` 대신 `focus-visible:border-ring`, 오류 상태 `Input` · `Textarea` · `Button`은 포커스 동안 `ring` 테두리(`aria-invalid:focus-visible:border-ring`)
- `@sharpning/css`: 변형이 있는 `.sp-btn`(`outline` · `destructive` 등)도 포커스 때 `--sp-ring` 테두리, 바 크기 `.sp-btn` · `.sp-segmented-item` · `.sp-tab`은 안쪽 `1px` 링(활성 탭은 아래 선 유지), `.sp-btn-group` 안 포커스 버튼 `z-index: 1`, `.sp-range` 썸 `1px` 링, `aria-invalid` 입력은 포커스 때 `--sp-ring` 테두리

### 제거

- `ScrollbarToc`의 `buttonTopOffset` prop: `scrollbar-toc@1.0.3`이 `ButtonOptions` 타입에만 선언하고 `dist/index.js` · `dist/index.cjs` 어디에서도 읽지 않아 효과가 없었습니다. 넘기던 코드는 prop을 지우면 됩니다(동작 변화 없음)

### 수정

- `data-radius='sharp'`가 기본 팔레트(`neutral-dark`)에서 컨트롤 반경을 `0px`로 바꾸지 못하던 문제(`build-tokens.ts`가 반경 기본값을 명시도 `(0,2,0)`의 `neutral-dark` 규칙 안에 출력해 `[data-radius='sharp']`가 짐). `scripts/build-tokens.ts`가 반경 등 정적 변수를 `:root` 단독 규칙으로 분리해 색 규칙 앞에 출력하도록 고치고(생성물은 `packages/css/tokens.css`만 바뀜) `scripts/build-tokens.test.ts`에 회귀 테스트를, E2E에 `sharp` 반경 단언 70건 · 스냅샷 35건을 추가(`docs/bug/2026-12-04-sharp-radius-ignored-in-neutral-dark.md`)
- 굵은 포인터에서 28px 이하 아이콘 버튼의 터치 영역이 44px 에 못 미치던 문제(`Button` `icon-xs` `38px` · `icon-sm` `42px`, `Carousel` · `Calendar` `38px`, `Dialog` · `Sheet` · `Drawer` 닫기 `40px`, `Attachment` 제거 `36px`, `MessageScroller` · `Toaster` 닫기는 확장 없음)와 나란히 놓인 `24px` 버튼(`CommentThread` 수정 · 삭제, `Carousel` 이전 · 다음)의 히트 영역이 이웃 버튼의 보이는 영역까지 덮던 문제. 확장을 버튼 중앙의 `--sp-dim-touch-min`(`44px`) 정사각형 `::after`로 바꾸고 `24px` 버튼 묶음은 굵은 포인터에서 `gap-5`로 벌림(`packages/css`의 `.sp-btn` 아이콘 크기 포함)
- `packages/shadcn/components.json`의 `tailwind.css`가 저장소 루트 기준 경로라 shadcn CLI가 파일을 열지 못하던 문제(`theme.css`로 수정). `tsconfig` `paths`는 alias import가 타입체크를 통과한 채 파일 단위 `tsc` 빌드 산출물이 깨질 수 있어 넣지 않았고, 신규 업스트림 컴포넌트 편입 절차를 `docs/ai/EXTENDING-SHADCN.md`에 정리
- `docs/adapters/react-native-expo.md`가 존재하지 않는 `scripts/fix-dist-imports.ts`를 가리키고 빌드가 `dist/`를 비우지 않는다고 적은 오류(`packages/native/scripts/build-dist.ts`가 매번 비우고 다시 만듦)
- 소비자 검증 템플릿이 `@sharpning/shadcn`의 npm peer 7개를 미리 선언해 `peerDependencies` 누락이 가려지던 문제(`docs/bug/2026-12-04-consumer-fixture-masks-missing-peers.md`)
- `MediaImage`가 하이드레이션 전에 로드되거나 실패한 이미지를 영구 스켈레톤으로 표시하던 문제
- `ImageLightbox` 이전/다음 버튼이 누르는 순간 17px 튀어 위쪽 절반 클릭이 무시되던 문제
- `ScrollbarToc` 인디케이터를 클릭할 수 없고 클릭해도 헤딩이 sticky 헤더 위로 사라지던 문제, 본문 위쪽 레이아웃 변경 뒤 클릭 위치가 낡던 문제, `/tech-blog`에서 본문 우측 컨트롤 위에 겹치던 문제
- `/developer-portal` 380px 문서 가로 오버플로 110px(그리드 칸 `min-w-0` 누락)과 fitted 탭 라벨 줄바꿈
- `/tech-blog` 시리즈 레일의 380px `alwaysVisible` 스위치 가림과 고해상도 보더색 빈 블록
- 굵은 포인터(터치) 기기에서 `bar-icon` 버튼과 flush 페이지네이션 링크의 터치 영역 확장으로 모든 라우트가 가로 8px 넘치던 문제
- `/ai-workbench` 380px 보조 헤더 제목 두 줄 접힘과 Ctrl+K 버튼 잘림
- `ArticleFilter` 태그 필터 콤보박스의 접근성 이름 누락
- `@sharpning/native` 막대 탭과 입력의 터치 영역 무효(`hitSlop`이 막대 밖이거나 Android `TextInput`에서 미지원), 눌림 배경이 표면과 같던 문제, `primary` 채움 배지의 `0` 라벨 대비 부족, `false`/`''` 자식이 빈 카드 영역을 만들던 문제
- `Dialog` · `Sheet` · `Drawer`의 닫기 버튼이 오른쪽 위가 아니라 표면 왼쪽 아래 바깥에 놓이고 표면 아래에 `24px` 빈 띠가 생기던 문제(`relative`와 `absolute`를 함께 적어 `relative`가 적용됨)
- `Dialog` · `AlertDialog` · `ImageLightbox`가 반 픽셀 위치에 놓여 `1px` 테두리와 글자가 번지던 문제
- `Trigger` 없이 여는 모달(`CommentThread` · `LogFeed` 삭제 확인, `ImageLightbox`, `Sidebar` 모바일 시트)을 닫으면 포커스가 `body`로 가던 문제
- `ImageLightbox` 헤더 카운터가 `380px`에서 두 줄로 접히던 문제, 이전/다음 버튼이 이미지 좌우 가장자리를 덮던 문제(`380px` `28px`, `768px` `12px`)
- `/ai-workbench` 팔레트가 검색어가 있어도 `Escape` 한 번에 닫히던 문제, `/paas-console` 접힌 Sidebar 푸터의 `Ctrl+B` 글자가 키캡 밖으로 나가던 문제
- 화면 끝 트리거의 `Tooltip`이 반올림으로 뷰포트 밖에 `0.140625px` 나가던 문제, 같은 메뉴 안에서 행 높이가 `24` · `28` · `32px`로 갈리고 라디오 · 체크 · `Select` 항목에 `leading-none`이 빠져 있던 문제, `Select` 목록이 트리거보다 `2px` 넓던 문제, 쌓인 토스트의 뒤쪽 글자가 앞 토스트 위로 비치던 문제(`unstyled`에서 sonner의 숨김 규칙이 빠짐)
- `ScrollbarToc` 현재 위치 표시가 최대 스크롤로 목표에 닿지 못하는 문서 끝 헤딩에서 동작하지 않던 문제(`/tech-blog` `1440` 1개, `2560` 3개, `3840` 5개 모두. `3840x2160`에서는 활성 항목이 한 번도 나타나지 않음)
- 쌓인 토스트의 뒤쪽 토스트 닫기 버튼이 `opacity: 0`으로 숨은 채 탭을 받아, 굵은 포인터에서 앞 토스트 위 띠를 탭하면 읽지 않은 토스트가 닫히던 문제
- `MessageScroller` 최신 메시지 이동 버튼과 굵은 포인터 터치 영역이 목록 끝 내용(`/ai-workbench` 마지막 `Questionnaire` 선택지)을 가려 탭이 스크롤로 가던 문제
- `/ai-workbench` `380px`에서 두 줄로 접힌 첨부 칩의 제거 버튼 터치 영역이 `14x11px` 겹쳐 다른 첨부가 제거되던 문제
- 포커스 표시가 두 줄이거나 없던 문제: 테두리가 있는 원시 `button`(`Calendar` · `Carousel` 이동, `MessageScroller` 최신 메시지, `LogFeed` 첨부 썸네일)과 `SliderThumb`이 테두리와 전역 아웃라인 · 링을 함께 그림, ThemeBar 라우트 링크 · `NavigationMenuLink` · `LinkGroup` 링크가 안쪽 링과 전역 아웃라인을 함께 그림, 바 `Button`이 한쪽 테두리를 `ring` 색으로 바꾸며 안쪽 링을 더함, 선택된 `Checkbox` · `RadioGroupItem` · `Switch`와 켜진 `Toggle`(상태 테두리 색이 포커스 색을 이김), `TabsContent`, `Command` 검색창, `.sp-btn` 바 크기 · `outline` · `destructive` 변형, `.sp-segmented-item` · `.sp-tab` · `.sp-range`에 포커스 표시가 없음
- `NavigationMenu` 드롭다운 링크가 가운데 정렬 · `32px`로 다른 메뉴 행과 달랐고, `Command` 항목이 `Kbd`가 있으면 `32px`이던 문제
- E2E 테스트의 거짓 통과 경로: 터치 패스스루 단언이 JS 드래그에서도 통과하던 문제, `ScrollbarToc` 클릭 테스트가 `3840x2160`에서 오프셋을 검증하지 못하고 헤딩 0개에서도 통과하던 문제, `HoverCard` 바깥 클릭 테스트가 포인터 이탈만으로도 통과하던 문제

## [0.1.0] - 2026-12-03

### 추가

- 디자인 토큰 SSOT 파이프라인(`tokens:build`)과 `@sharpning/css`, `@sharpning/shadcn`, `@sharpning/native`, `apps/showcase` 워크스페이스
- `@sharpning/shadcn` 컴포넌트 81종과 6종 실전 시안 쇼케이스(`/workspace-settings`, `/paas-console`, `/ai-workbench`, `/media-studio`, `/developer-portal`, `/tech-blog`)
- `bblog`, `scrollbar-toc` 컴포넌트 15종 이식, 2D 관성 물리 `VirtualScroll`, 전사 마이크로 모션, `data-scroll-behavior="smooth"`
- 정적 검증 게이트(`scripts/verify-system.ts`)와 `bun:test` 단위 테스트(토큰 빌드, 마크다운 파서, 물리 엔진)
- AI 디자인 가이드(`AGENTS.md`, `docs/ai/*`, `docs/llms.txt`)와 `docs/feedback/` 지적 기록

### 변경

- Next.js App Router 기준 SSR/CSR 경계 재설계: 거대 클라이언트 모놀리스와 다중 export를 해체하고 `*.client.tsx` 최소 리프로 분리, `CodeBlock`·`Pagination` 서버 컴포넌트화
- 전 구간 `1px` 선 일원화, 포커스 아웃라인 `1px`, 절제된 호버, 컨트롤 기본 높이 `h-8`, 바(Bar) 일체형 크롬과 단일 경계 소유(이중 보더 금지)
- `380px`~`3840px` 반응형 밀도 개편, 모바일 컴팩트 헤더(`40px`)와 최상단 단일 `sticky`, 2단 헤더와 사이드바 헤더 높이 일치
- `TabsList`를 `variant='bar' | 'fitted'`로 나누어 배치 장소별 마지막 탭 말단 보더 분기

### 수정

- `theme.css`의 `@source './components'` 추가와 중복 `@import 'tailwindcss'` 제거, `@layer base/components` 분리, `.sp-reticle` 4코너 복원
- `InputOtp`, `DataTable`, `Calendar`, `Command`, `Combobox`, `ResizableSplit`, `Sidebar`, `Breadcrumb`, `Drawer`의 버그와 WAI-ARIA 결함
- `Label`, `Attachment` 클라이언트 경계와 `Typography` 시맨틱 태그 매핑
