> 이력 문서입니다. 2026-12-05에 `docs/ROADMAP.md`에서 이 경로로 옮겼고 내용은 당시 그대로 보존합니다. 현재 미결 사항은 `docs/acknowledge`의 미결 절과 `docs/quality-assurance` 문서에 있습니다.

# Sharpning 차기 페이즈 로드맵 (ROADMAP)

Phase 1 ~ Phase 5를 통해 디자인 토큰 SSOT, `@sharpning/css`, `@sharpning/shadcn` 81종 컴포넌트, `@sharpning/native` 토큰, 6종 실전 시안(`apps/showcase`), 정적 검증 게이트 및 단위 테스트까지 **디자인 시스템 검증 단계**를 완료했습니다. Phase 6, 8, 9는 2026-12-04에 구현과 독립 리뷰 수정까지 마쳤고, 같은 날 남은 결함 정리 · E2E 범위 확장(모달 · 플로팅 · sharp · 키보드 포커스) · 패키지 묶음과 외부 소비자 검증까지 더했습니다(결정과 근거는 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`). 현재 목적은 Sharpning 자체의 완성이며 Phase 7(원본 프로덕트 역이식)은 범위 밖으로 보류합니다. 다음 작업은 아래 후속 과제 중에서 사용자가 지정합니다.

| Phase | 주제                                       | 상태                                           |
| ----- | ------------------------------------------ | ---------------------------------------------- |
| 6     | 패키지 빌드 · 배포 파이프라인              | 완료 (공개 배포 · 라이선스는 사용자 결정 대기) |
| 7     | 원본 3개 프로덕트 역이식                   | 보류 (현재 범위 밖)                            |
| 8     | Playwright 시각 회귀 · 기하 · 인터랙션 E2E | 완료                                           |
| 9     | React Native / Expo 프리미티브             | 완료 (기기 · Expo 검증 대기)                   |

## Phase 6 — 패키지 빌드 · 배포 파이프라인 구축 (완료)

- **목표**: 모노레포 내부 워크스페이스 패키지를 외부 프로젝트가 직접 설치·소비할 수 있는 배포 아티팩트로 패키징합니다.
- **실제 산출물**:
    1. `@sharpning/css`: `scripts/build-css.ts`가 `sharpning.css`의 `@import` 4개(`tokens`, `reset`, `layout`, `components`)를 선언 순서대로 인라인하는 결정적 연결로 `packages/css/dist/sharpning.css`(`@import` · 주석 없음)를 만듭니다. `exports`에 번들 서브패스 `./bundle`, `./bundle.css`, `./dist/sharpning.css`를 추가했고 기존 서브패스는 소스 css를 그대로 가리킵니다. `files` 화이트리스트와 `prepack`이 있으며 tarball에서 서브패스 14개가 해석됨을 확인했습니다.
    2. `@sharpning/shadcn`: `scripts/build-registry.ts`가 `registry.json`을 읽어 `packages/shadcn/dist/r/`에 컴포넌트 81 + 지원 모듈 9(`lib-cn`, `internal-*` 8) + 테마 1 + 인덱스 `registry.json` = 92개 JSON을 만듭니다(지원 모듈 9개는 `lib-cn`과 `internal-*` 8개이며 `internal-touch-target`, `internal-use-opener-focus` 포함. 의존성은 TypeScript AST로 계산, import는 `@/registry/sharpning/...`로 재작성). 라이브러리 빌드는 `tsc -p tsconfig.build.json`(파일 단위 ESM + `.d.ts`, `'use client'` 보존)에 상대 import `.js` 보정을 더합니다. `@sharpning/css`는 `peerDependencies`입니다. 스크래치 소비자에서 `shadcn add`(로컬 파일 · URL)로 전 아이템을 설치하고 소비자 `tsc`가 통과했습니다.
    3. `@sharpning/native`: `tsc`로 `dist`에 ESM + `.d.ts`를 내보내고 서브패스 exports(`./tokens`, `./components/*`, `./theme/*`, `./styles/*`)를 둡니다. `./tokens`는 모든 조건에서 `dist/tokens.js`이며 `files`는 `["dist"]`입니다. `build-dist.ts`가 `dist`를 비운 뒤 빌드합니다. tarball에 `package.json`과 `dist`만 들어가고 순수 Node가 `@sharpning/native/tokens`를 import하는 테스트가 있습니다.
    4. 릴리스와 CI: `scripts/release.ts`(의존성 없는 SemVer lockstep 스크립트, 기본 dry-run, publish 미구현)와 단위 테스트 26건, `CHANGELOG.md`, `.github/workflows/ci.yml`(`verify` 잡 + `e2e` 잡). 공용 스크립트 모듈은 `scripts/lib/`(`collect-files`, `module-specifiers`, `json-guards`, `is-record`)에 있습니다.
    5. 패키지 묶음과 외부 소비자 검증: `scripts/pack-packages.ts`(`bun run pack:packages`)가 세 패키지를 `prepack`(빌드 포함)과 함께 묶어 저장소 루트 `dist/packages/`에 `.tgz` 3개를 만들고(2026-12-04 기준 `sharpning-css-0.1.0.tgz` 12,180바이트 · 파일 7개, `sharpning-shadcn-0.1.0.tgz` 204,810바이트 · 365개, `sharpning-native-0.1.0.tgz` 14,331바이트 · 49개), `scripts/consumer-smoke.ts`(`bun run test:consumer`)가 `fixtures/consumer-next` 템플릿을 OS 임시 디렉터리에 복사해 `.tgz` 3개를 `bun add`로 설치한 뒤 타입체크 → `next build --webpack` → 빌드 산출물 검사(`node_modules` 안 `@source` 스캔, 토큰 정의, `data-radius='sharp'` 규칙, 서버 렌더링 마크업, `@sharpning/native/tokens` 값) → `next start` HTTP 확인 → Playwright(높이 · 반경 · 색 · `sharp` 전환 · `Dialog` 하이드레이션 · 콘솔 오류 0건) 순으로 검증합니다(웜 캐시 기준 약 11~13초). 템플릿은 `next`, `react`, `react-dom`과 도구만 선언하고 나머지 peer는 `bun add`의 자동 설치에 맡겨, 패키지 `peerDependencies`의 누락이 `next build`의 `Module not found`로 드러납니다. 일부러 깨뜨린 템플릿 4종(테마 import 제거, `@sharpning/css/components` import 제거, 하이드레이션 불일치, 타입 오류)이 각각 예상한 단계에서 실패하는 것으로 판별력을 확인했습니다. 단위 테스트는 `scripts/pack-packages.test.ts` 8건과 `scripts/consumer-smoke.test.ts` 19건입니다.
    6. 같은 날의 결함 수정이 패키지에 반영된 부분: `internal/touch-target.ts`(`COARSE_POINTER_TOUCH_TARGET`)와 `internal/use-opener-focus.ts` 지원 모듈 추가, `data-radius='sharp'`가 기본 팔레트에서 무시되던 토큰 명시도 결함 수정(`scripts/build-tokens.ts`가 반경 등 정적 변수를 `:root` 단독 규칙으로 분리하고 `scripts/build-tokens.test.ts`에 회귀 테스트 추가, 생성물은 `packages/css/tokens.css`만 바뀜), `packages/shadcn/components.json`의 `tailwind.css` 경로 수정.- **명령** (`/Users/hyunseokbyun/development/sharpning` 기준):
    - `bun run build:packages`: 세 패키지(`css`, `shadcn`, `native`)를 모두 빌드합니다. 패키지별로는 `bun run --filter @sharpning/native build`처럼 실행합니다.
    - `bun run pack:packages`: 세 패키지를 빌드 포함으로 묶어 `dist/packages/*.tgz` 3개를 만들고 경로 · 크기 · 파일 수를 출력합니다(실행마다 이전 `.tgz`를 지웁니다).
    - `bun run test:consumer`: 위 묶음을 만든 뒤 `fixtures/consumer-next`를 임시 디렉터리에서 설치 · 빌드 · 브라우저 검증합니다. 처음 실행하는 환경에서는 `apps/showcase`에서 `bunx playwright install chromium`이 먼저 필요하고, 다른 템플릿은 `bun run scripts/consumer-smoke.ts --template=<디렉터리>`로 검증합니다.
    - `bun pm pack --cwd packages/<이름> --destination <절대 경로>`: tarball을 만듭니다(`prepack`이 자동 빌드, `--cwd`가 없으면 루트 패키지가 묶입니다).
    - `bun run release <patch|minor|major|x.y.z> [--pack] [--apply] [--date=YYYY-MM-DD]`: 기본은 dry-run입니다. 절차는 `CHANGELOG.md`의 `[Unreleased]`에 기록 → `bun run tokens:build && bun run build:packages` → `bun run release minor --pack`으로 확인 → `--apply` → 전 게이트 순서입니다.
- **결정 근거와 미결 사항**: `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`.

## Phase 7 — 원본 3개 프로덕트 역이식(Back-Porting) 마이그레이션 (보류: 현재 범위 밖)

- **목표**: 디자인 시스템의 원천이 된 3개 실전 앱을 Sharpning 단일 패키지 기반으로 통합합니다.
- **선행 조건**:
    1. 사용자의 명시적 지시. 2026-12-04에 사용자가 현재 목적은 Sharpning 자체이지 원본 프로덕트 갱신이 아니라고 확정했습니다(`docs/feedback/2026-12-04-sharpning-is-the-goal-not-source-product-update.md`). 이 Phase는 다음 단계 후보로 제안하지 않으며, 원본 저장소(`bblog`, `image-crop-scanner`, `R-BMS`)는 읽기 전용 참고 자료로만 다룹니다. 지시가 있더라도 3개 앱의 배포 브랜치(`bblog`는 `vercel`, `image-crop-scanner`는 `prod`, `R-BMS`는 `dev`)를 직접 수정하지 않습니다.
    2. 배포 방식 결정. 세 앱이 `@sharpning/*`를 어떻게 소비할지(레지스트리 방식 `shadcn add`, 패키지 tarball 설치, 워크스페이스 링크) 정해야 하고, 공개 배포 여부와 라이선스 결정(아래 후속 과제)이 이를 좌우합니다.
    3. 소비자 환경 검증 부채 해소: tarball 소비자의 실제 `next build`와 Tailwind 클래스 스캔은 `bun run test:consumer`로 bun 기준 해소됐습니다(`docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 5절). 남은 것은 pnpm · npm 자동 검증과 네이티브 앱의 Metro/Expo 번들입니다(같은 문서 1-3절, 3절, 6-1절).
- **대상 및 우선순위**:
    1. `bblog`: `Editor`, `Markdown`, `VirtualScroll`, `ScrollbarToc`, `GoToTop`, `Paginator`, `PostCard`, `ArticleFilter`, `CommentThread`, `LogFeed`, `ImageLightbox`를 `@sharpning/shadcn`으로 교체하고 `data-scroll-behavior='smooth'` 반영.
    2. `image-crop-scanner`: Warm + Signal 프리셋(`data-palette='warm'`, `.sp-reticle`, `Slider`, `Menubar`, `Tabs variant='fitted'`)을 `@sharpning/shadcn` + `@sharpning/css`로 교체.
    3. `R-BMS`: Neutral Dark/Light 3단 깊이, 2단 헤더==사이드바 헤더(`h-sub-bar`), `DataTable`, `Trace`, `MessageScroller`, `Questionnaire`를 `@sharpning/shadcn`으로 통합.

## Phase 8 — Playwright 전 해상도 시각 회귀 및 기하 E2E 검증 (완료)

- **목표**: 정적 검증을 넘어 실제 브라우저 렌더링 픽셀과 스크롤 물리 동작을 자동 회귀 테스트합니다.
- **실제 산출물** (`apps/showcase`, `bunx playwright test --list` 기준 전체 1560건, 27개 파일):
    1. 스냅샷(`@visual`) 295건, 기준 이미지 295장(darwin 전용, 35,171,716바이트 약 33.54MiB): 전체 페이지 `micro` 140건(뷰포트 5종 `380x812`, `768x1024`, `1440x900`, `2560x1440`, `3840x2160` x 프리셋 4종 `neutral/warm` x `dark/light` x 라우트 7개), `data-radius='sharp'` 전체 페이지 35건(라우트 7 x 뷰포트 5 x `neutral-dark`), 열린 모달 · 접힌 `Sidebar` 영역 44건, 열린 플로팅 표면 · 쌓인 토스트 영역 76건. `threshold 0` · `maxDiffPixels 0`.
    2. DOM 기하 985건(허용 오차 0): `floating-overlays` 370, `modal-overlays` 192, `focus-indicator` 131, `theme-bar` 75, `sharp-radius` 70, `document-scroll` 41, `bar-label-line` 30, `control-row-height` 20, `sidebar-collapsed` 16, `toast-stack` 15, `series-strip` 10, `sidebar-sub-bar` 8, `message-scroller` 7. 키보드 포커스 표시 단언은 `Tab`(메뉴 · 목록은 `ArrowDown`)으로 순회하며 포커스가 더한 선이 정확히 한 줄인지 계산 스타일로 봅니다.
    3. 하이드레이션 2건과 인터랙션 278건: `floating-overlays` 72, `modal-overlays` 52, `modal-layout-stability` 46, `scrollbar-toc` 43(클릭 이동 · 현재 위치 표시 · 문서 끝 헤딩), `touch-viewport` 30(굵은 포인터 터치 영역 · 이웃 겹침 · 접힌 토스트 숨은 닫기 버튼), `virtual-scroll` 15, `image-lightbox` 10, `article-filter` 5, `editor` 5.
    4. 이 과정에서 발견해 근본 원인에서 고친 결함은 `docs/bug/2026-12-04-*`(35건) 문서에 있습니다.
- **명령** (`/Users/hyunseokbyun/development/sharpning/apps/showcase` 또는 루트의 같은 이름 스크립트):
    - `bun run test:e2e`: 전체 1560건. 서버가 없으면 `bun run build && bun run start --port 3288`을 직접 실행합니다.
    - `bun run test:e2e:ci`: `@visual` 제외 1265건(CI용).
    - `bun run test:e2e:update`: 기준 이미지 갱신(의도한 시각 변경일 때만, 서버를 내리고 실행).
    - 상세 절차와 실패 시 확인 순서는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`.

## Phase 9 — React Native / Expo 프리미티브 컴포넌트 확장 (완료)

- **목표**: 현재 토큰 모듈(`SHARPNING_NATIVE_TOKENS`)만 제공하는 `@sharpning/native`에 핵심 네이티브 프리미티브를 추가합니다.
- **실제 산출물** (`packages/native`):
    1. `SpButton`, `SpCard`, `SpInput`, `SpBadge`, `SpSectionRow`, `SpTabs`, `SpEmpty` 7종과 `SpThemeProvider`/`useSpTheme`(`themeKey` 4종 x `radiusMode` `micro`/`sharp`). `react-native` 코어 컴포넌트만 쓰고 네이티브 모듈은 쓰지 않습니다.
    2. 스타일은 `react-native` 런타임을 import하지 않는 순수 빌더(`styles/create-sp-*-styles.ts`)이며 선 두께는 테마에 주입된 `hairlineWidth`로만 정합니다.
    3. 일관성 테스트 63건(스타일 불변식과 소스 정적 검사, `packages/native` 전체 77건): 4개 테마 x 반경 모드 2종 x 모든 변형 · 크기 · 상태에서 선 두께, `tabular-nums`, 굵기 `400/500/600`, 반경 `0/2`, 그림자 없음, 토큰 색만 사용, 눌림 배경, `0` 라벨 대비를 검사합니다.
    4. 터치 영역 44pt는 시각 높이를 유지하는 음의 마진 + 패딩 또는 `hitSlop`으로 확보합니다. `SpTabs`와 `SpInput`의 방식은 RN 0.88.1 소스로만 확인했습니다.
- **명령**: `bun test packages/native`, `bunx tsc -p packages/native/tsconfig.json --noEmit`, 패키징은 Phase 6의 `bun run --filter @sharpning/native build`.
- **문서**: `docs/adapters/react-native-expo.md`(import 경로, props, 테마 전환, 웹과 다른 결정, 터치 영역, 패키징).

## 후속 과제

2026-12-04 라운드에서 해소된 항목(`ScrollbarToc` 활성 표시와 `buttonTopOffset` 정리, `data-radius='sharp'` 시각 회귀와 열린 오버레이 · 접힌 `Sidebar` 캡처, `packages/shadcn/components.json` 정리, 패키지 방식 설치 후 실제 빌드 검증)는 목록에서 뺐고 근거는 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`에 있습니다. 사용자 결정이 필요한 것은 그 문서 마지막 절과 `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md` 6절에, 검증 부채는 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`에 근거와 함께 있습니다.

1. **공개 배포 여부와 라이선스**: 세 패키지 모두 `private: true`이고 `publish`는 미구현입니다. 공개하려면 `LICENSE`, `README`, `repository`/`publishConfig`, 버전 정책이 필요하고 `bun publish`로 `workspace:` 범위를 치환해야 합니다. 레지스트리 호스팅 URL(현재 `https://sharpning.local`)과 `CHANGELOG.md`의 `0.1.0` 날짜(2026-12-03) 확정도 함께 정합니다.
2. **Git 저장소화와 CI 첫 실행**: `ci.yml`(소비자 검증 단계 포함)은 아직 실제 실행기에서 돌려 보지 못했습니다. 기준 이미지 295장 약 33.54MiB를 일반 커밋으로 둘지 Git LFS로 둘지, Changesets 재검토 여부도 이때 정합니다. 콜드 설치 시간, Linux에서 Playwright 설치와 심볼릭 링크 방식 러너가 통과하는지도 첫 실행에서 확인합니다.
3. **Linux 기준 이미지와 폰트 번들**: CI의 시각 회귀 게이트를 쓰려면 고정 Linux 컨테이너 기준 이미지와 `Pretendard` · `JetBrains Mono` 앱 번들이 필요합니다. 현재 `@visual` 295건은 darwin 전용이고 CI에서 제외됩니다.
4. **`@sharpning/native`의 `react-native` peer 정책**: `react-native >=0.79.0`이 필수 peer라 `@sharpning/native/tokens`만 읽는 웹 소비자에도 bun이 `react-native`와 의존 트리를 자동 설치합니다(설치 · 빌드는 성공). 웹 소비자를 지원 대상으로 본다면 `packages/native/package.json`에 `peerDependenciesMeta { "react-native": { "optional": true } }`를 두는 안이 있으나 React Native 사용자의 peer 계약이 바뀌므로 결정이 필요합니다.
5. **포커스 표시 정책 확인**: 오류(`aria-invalid`) 필드는 포커스 동안 `ring` 테두리를 보입니다(`shadcn`과 `.sp-*` 공통, 되돌리면 오류 상태의 포커스 표시가 없어짐). `Button`의 `focus-visible:border-ring`은 바 밖 크기(`FRAMED_FOCUS`)에만 있어 `buttonVariants`에 새 크기를 추가할 때 이 상수를 포함해야 합니다.
6. **실기기 · Expo 검증**: 네이티브 프리미티브의 터치 영역, 막대 탭, 입력 포커스를 iOS/Android 기기 또는 시뮬레이터에서 확인하고, Metro/Expo 소비자 번들과 Expo Web(`react-native-web`) 지원 여부를 검증합니다. 렌더러(`@testing-library/react-native` 등) 의존성 추가 승인이 필요합니다.
7. **브라우저 지원 범위**: Chromium 외 Firefox · WebKit, 실제 모바일 브라우저 터치(`pointercancel` 순서, 플링), Safari의 클릭 포커스를 어디까지 검증할지 정합니다.
8. **소비자 검증 확대**: pnpm · npm 설치 자동 검증(리뷰 단계에서 한 번 손으로 통과를 확인했을 뿐), 기본 Turbopack 빌드(하니스는 `--webpack`), 패키지 하나를 설치하지 않은 음성 대조, 공개 배포 뒤 레지스트리 설치는 자동 검증하지 않습니다. peer가 범위의 최신으로 풀리므로 이 repo 변경 없이 `test:consumer`가 실패할 수 있습니다.
9. **`sharp` 검증 범위 확대**: `sharp`는 `neutral-dark` 스냅샷만 있고(35건) 다른 팔레트 · 테마 조합 105건, 열린 모달 · 플로팅 표면 · 토스트의 `sharp` 모습, 호버 · 포커스에서의 반경은 측정하지 않습니다. `sharp`를 `neutral-dark` 밖의 배포 대상으로 정할 때 필요합니다.
10. **포커스 · 터치 E2E의 사각지대**: 프레임워크 무관 CSS(`.sp-*`)의 포커스 표시는 자동 테스트가 없고(검증 페이지가 없음), 오류 · 켜짐 같은 상태 조합과 포커스 표시의 실제 가시성(WCAG 2.4.11)은 계산 스타일만 봅니다. 쇼케이스에 배치되지 않은 모달 · 플로팅 변형은 화면에 쓸 때 `MODAL_TARGET` · `FLOATING_TARGET`에 등록해야 검증됩니다.
11. **Nuxt · Svelte 어댑터 실제 앱 빌드 검증**: 문서 반영만 했습니다.
