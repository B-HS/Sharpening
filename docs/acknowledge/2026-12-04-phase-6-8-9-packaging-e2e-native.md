# 2026-12-04 — Phase 6 · 8 · 9 패키징 · E2E · 네이티브 프리미티브 결정 기록

## 대상 파일

- 패키징: `packages/{css,shadcn,native}/package.json`, `scripts/build-css.ts`, `scripts/build-registry.ts`, `packages/native/scripts/build-dist.ts`, `scripts/lib/*`
- 릴리스 · CI: `scripts/release.ts`, `CHANGELOG.md`, `.github/workflows/ci.yml`
- E2E: `apps/showcase/playwright.config.ts`, `apps/showcase/e2e/**`
- 네이티브: `packages/native/{components,styles,theme,tests}/**`

## 리포트

ROADMAP Phase 6(패키지 빌드 · 배포 파이프라인), Phase 8(Playwright 시각 회귀 · 기하 · 인터랙션 E2E), Phase 9(React Native 프리미티브)를 파일 소유권으로 나눈 병렬 트랙으로 구현했고, 독립 리뷰 40건(확정 · 개연 · 반증 포함)을 반증 검증한 뒤 지적을 수정했습니다. 이 문서는 구현과 수정 단계에서 내린 결정과 근거를 주제별로 모으고, 사용자 결정이 필요한 미결 항목은 마지막 절에 분리합니다. 검증하지 못한 항목은 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`에 있습니다.

## 1. 진행 방식과 범위

1. 병렬 작업은 파일 소유권 분리로 진행했습니다. 루트 `package.json` · `tsconfig.json` · `bun.lock` · `.gitignore` · `.prettierignore` · `scripts/verify-system.ts` · `scripts/build-tokens.ts` · `docs/PROCESS.md`는 메인 세션만 통합했습니다. 생성 파일(`packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, `docs/tokens.json`)은 손으로 고치지 않습니다.
2. 이 저장소는 아직 Git 저장소가 아닙니다. 따라서 `git init`, 커밋, 푸시와 `bun publish`는 실행하지 않았습니다.
3. `scripts/verify-system.ts`의 검사 대상에 `packages/native`와 `apps/showcase/e2e`를 추가했습니다.
4. Phase 7(원본 3개 프로덕트 역이식)은 진행하지 않습니다. 2026-12-04에 사용자가 현재 목적은 Sharpening 자체이지 원본 프로덕트 갱신이 아니라고 확정했습니다. 처음에는 `bblog`(`vercel`), `image-crop-scanner`(`prod`), `R-BMS`(`dev`) 배포 브랜치를 수정하는 위험만을 이유로 "확인 대기"로 분류했는데, 이는 저장소의 목적을 잘못 읽은 분류였습니다(`docs/feedback/2026-12-04-sharpening-is-the-goal-not-source-product-update.md`).
5. 형제 저장소(`../bblog` 등)와 `vendor/`는 읽기 전용으로 다뤘습니다.

## 2. 패키징 결정 (Phase 6-1 ~ 6-3)

### 2-1. `@sharpening/css`

1. **결정적 연결 번들**: Bun CSS 번들러와 압축은 쓰지 않고 4개 원본(`tokens`, `reset`, `layout`, `components`)을 `@import` 선언 순서대로 이어 붙입니다(`scripts/build-css.ts`, 산출물 `packages/css/dist/sharpening.css`). 근거는 `Bun.build` 출력이 파일별 원본 경로 주석을 삽입해 `verify-system`의 주석 금지 규칙과 충돌하고, 최소화 시 `oklch()` 변환 위험이 있기 때문입니다. 연결 결과는 원본과의 동일성(전체 내용, `@layer` 선언 순서, `oklch()` 목록, 커스텀 프로퍼티 선언 순서)을 테스트로 증명합니다.
2. **`@import` 파서 제한**: 따옴표 문자열 + 세미콜론 한 줄 형식의 상대 `.css` 경로만 허용하고, 미디어쿼리 · `layer()` 절 · 중첩 `@import` · 비상대 경로는 예외로 거부합니다. 번들 의미가 바뀌는 경우를 조용히 통과시키지 않기 위함입니다.
3. **exports 이중 구조**: `.`와 기존 서브패스는 소스 css를 그대로 가리킵니다(워크스페이스와 쇼케이스가 dist 빌드 없이 소비해야 함). 번들러 없는 소비는 신규 서브패스 `./bundle`, `./bundle.css`, `./dist/sharpening.css`(모두 `dist/sharpening.css`)를 씁니다. `./package.json`도 노출합니다.
4. **files 화이트리스트**: `dist/sharpening.css`와 소스 css 5개(`sharpening`, `tokens`, `reset`, `layout`, `components`)만 포함합니다. `.`와 개별 레이어 서브패스가 해석되려면 소스 css가 tarball에 있어야 하기 때문입니다.
5. **prepack**: `scripts.prepack = bun run build`로 pack 시점에 항상 최신 dist를 만듭니다.

### 2-2. `@sharpening/shadcn`

1. **라이브러리 빌드는 `tsc`**: `tsc -p tsconfig.build.json`이 소스 파일마다 ESM `.js`와 `.d.ts`를 하나씩 내보내므로 파일별 `'use client'` 지시어가 첫 줄에 남습니다. 후처리가 지시어 유실 시 빌드를 실패시킵니다. `tsdown`은 추가하지 않았습니다.
2. **상대 import `.js` 보정**: 확장자 없는 상대 import는 번들러에서는 동작하지만 Node ESM과 `moduleResolution: nodenext`에서는 해석되지 않습니다. 후처리가 `dist`의 `.js`와 `.d.ts`(`import("./x")` 타입 노드 포함)에 `.js`를 붙이고, 대응 출력 파일이 없으면 빌드를 실패시킵니다. 구현은 정규식이 아니라 TypeScript AST이며 shadcn과 native가 `scripts/lib/module-specifiers.ts`를 공유합니다(`export * from`과 `import()` 타입까지 처리).
3. **레지스트리 import 재작성**: shadcn 지침에 따라 `@/registry/sharpening/...` 경로로 쓰고, CLI(4.24.0)가 소비자의 별칭(`@/components/ui/*`, `@/lib/sharpening/*`)으로 변환합니다. 컴포넌트는 `@ui/<file>`, `lib/cn`과 내부 모듈은 `@lib/sharpening/`로 설치해 소비자의 `lib/utils.ts`와 충돌하지 않게 했습니다.
4. **지원 모듈 아이템**: `registry.json`은 81종 원본으로 유지하고(`verify-system`이 `items[].name`을 검사) `lib-cn`과 `internal-<name>` 8개는 import를 따라가 `dist/r`에만 생성합니다. 산출물은 컴포넌트 81 + 지원 모듈 9 + 테마 1 + 인덱스 `registry.json` = 92개 파일입니다(처음 구현 때는 지원 모듈 7개 · 90개였고 `internal-touch-target`, `internal-use-opener-focus`가 더해졌습니다).
5. **registryDependencies 형식**: 기본은 `@sharpening/<name>` 네임스페이스이며 소비자가 `components.json`의 `registries`에 등록해야 합니다. CLI 네임스페이스 템플릿은 URL만 받으므로 로컬 파일 설치용으로 `--base-url <디렉터리 또는 URL>`이 의존성을 절대 경로로 씁니다.
6. **npm 의존성 범위**: 컴포넌트가 import하는 패키지는 `peerDependencies` 범위로 기록해(예: `lucide-react@^1.0.0`) 소비자가 다른 주 버전을 받지 않게 합니다. `react`와 `react-dom`은 제외하고, `peerDependencies`에 없는 import가 있으면 빌드가 실패합니다.
7. **테마 아이템**: 레지스트리 `css` 필드는 at-rule 안의 선언을 직접 담을 수 없어(CLI가 `--color-x`를 선택자로 읽음) `@theme inline` 선언은 `cssVars.theme`에, `tokens.css` 선택자 · `@custom-variant dark` · `@layer base` · `@keyframes`는 `css`에 넣습니다. `@import`와 `@source`는 버립니다. `registry:theme`이라 CLI가 `overwriteCssVars=true`로 처리하며, 중복된 `@custom-variant dark`는 Tailwind 4.3.5가 나중 규칙을 쓰므로 Sharpening 쪽이 이깁니다.
8. **package.json exports**: `./theme`, `./theme.css`, `./registry`는 유지하고 `./components/*`, `./lib/*`는 `dist`만 가리킵니다(쇼케이스는 tsconfig paths로 소스를 소비하고 이 서브패스를 import하지 않습니다). `internal`은 비공개입니다. `files`는 `dist`, `components`, `internal`, `lib`, `theme.css`, `registry.json`이며 Tailwind `@source` 스캔을 위해 소스도 함께 배포합니다.
9. **`@sharpening/css`는 peerDependency (지적 pkg-1)**: 처음에는 `dependencies`의 `workspace:*`였으나 `bun pm pack`이 정확한 버전으로 고정해 bun과 pnpm이 레지스트리에서 찾다가 404로 실패했습니다. 저장소에서는 `peerDependencies`에 `workspace:^`, `devDependencies`에 `workspace:*`로 두며, pack 후 peer 범위는 `^0.1.0`이 됩니다. `release.ts`는 `version` 필드만 바꾸므로 lockstep 릴리스를 자동으로 따라갑니다. bun · pnpm · npm 세 도구가 스크래치 프로젝트에서 css · shadcn · native tarball을 함께 설치하고, 순수 Node가 `@sharpening/shadcn/lib/cn`을 import하는 것까지 확인했습니다.
10. **prepack 추가 (지적 pkg-4)**: shadcn과 native에도 `prepack: bun run build`를 두어 오래된 dist가 tarball에 들어가지 않게 했습니다.
11. **`--out-dir`은 디렉터리를 비우지 않음 (지적 pkg-7)**: 사용자가 지정한 디렉터리에는 다른 내용이 있을 수 있으므로 `buildRegistry`는 `--out-dir`일 때 `mkdir` 후 JSON만 쓰고, 인자 없이 실행할 때만 `packages/shadcn/dist`를 비웁니다. `--out-dir`에 남은 이전 아이템 JSON은 수동으로 정리합니다(문서화).

### 2-3. `@sharpening/native`

1. **tsc 빌드 + 서브패스 exports**: `tsconfig.build.json`(tests와 scripts 제외)으로 `dist`에 ESM과 `.d.ts`를 내보냅니다. 배럴(index) 진입점은 두지 않고 `./tokens`, `./components/*`, `./theme/*`, `./styles/*`, `./package.json` 서브패스만 노출합니다(저장소 규칙이 배럴 지양, 서브패스 직접 import가 트리 셰이킹에 유리).
2. **`./tokens`는 모든 조건에서 `dist`만 가리킴 (지적 pkg-2)**: 처음에는 `react-native` 조건만 `dist`, 그 외는 소스 `tokens.ts`였으나 `node_modules` 아래의 TypeScript 소스는 Node가 로드하지 못합니다(`ERR_UNSUPPORTED_NODE_MODULES_TYPE_STRIPPING`). 이제 `{ types: ./dist/tokens.d.ts, default: ./dist/tokens.js }`이고 `files`는 `["dist"]`뿐입니다. 저장소 어디에서도 `@sharpening/native/tokens`를 import하지 않으므로 쇼케이스에 영향이 없고, Metro와 Node가 같은 `dist/tokens.js`로 해석됩니다.
3. **`dist` 정리와 Bun 스크립트**: `packages/native/scripts/build-dist.ts`가 `fs.rm`으로 `dist`를 비운 뒤 `tsc`를 실행하고 `.js` 보정을 합니다(셸 `rm` 대신 Bun/Node 스크립트). `compileNativeDist(outDir)`를 export해 테스트가 임시 디렉터리에 빌드합니다.
4. **sideEffects: false**: `dist` 모듈에는 로드 시 외부에 영향을 주는 부수 효과가 없습니다(최상위 호출은 `createContext`와 순수 상수 계산뿐, CSS 파일 없음).
5. **peerDependencies**: `react ^19.0.0`, `react-native >=0.79.0`. RN 0.79(Metro 0.82)부터 package exports가 기본 활성화됩니다. 실제 검증은 `react-native` `0.88.1` 한 버전뿐입니다.
6. **tarball 검증 테스트**: `package-build.test.ts`가 빌드 결과를 임시 디렉터리로 복사해 `bun pm pack --ignore-scripts`를 실행하고, tarball이 `package.json`과 `dist`만 담는지 확인한 뒤 소비자 `node_modules`에 풀어 순수 Node로 `@sharpening/native/tokens`를 import해 소스 토큰과 비교합니다. 이 테스트는 `PATH`에 `node`가 있어야 합니다.

### 2-4. 공통 스크립트 정리 (지적 CONV-05, 06, 08)

1. `scripts/lib/collect-files.ts`(재귀 파일 수집), `scripts/lib/module-specifiers.ts`(AST 기반 specifier 수집 · 재작성 · `.js` 보정), `scripts/lib/json-guards.ts`(`isStringArray`, `isStringRecord`), 기존 `scripts/lib/is-record.ts`를 공용으로 씁니다. `build-registry.ts`는 더 이상 `collectModuleSpecifiers` 등을 export하지 않습니다.
2. `build-registry.ts`와 `build-css.ts`는 `ROOT_DIR`을 `path.resolve(import.meta.dir, '..')`로 구하고 직접 실행 판정은 `import.meta.main`으로 통일했습니다.
3. `build-registry.ts`의 디렉터리 이름 분기는 단일 표 `SOURCE_DIRECTORY_TARGETS`(`as const satisfies`)로 모았습니다.
4. native의 빌드 스크립트는 루트 `scripts/lib`를 상대 경로로 import하지만 `files: ["dist"]`가 빌드 스크립트를 tarball에서 뺍니다.

## 3. 릴리스와 CI 결정 (Phase 6-4)

1. **Changesets 대신 의존성 없는 SemVer 릴리스 스크립트**: 이 저장소가 아직 Git 저장소가 아니라 Changesets의 변경 감지가 동작하지 않고, `workspace:*` 프로토콜과 최소 의존성 원칙에 맞습니다. Git 저장소가 되고 공개 배포가 확정되면 재검토합니다.
2. **lockstep 버전 정책**: 루트와 `packages/*`, `apps/*`의 `version`을 같은 값으로 올립니다. 값이 어긋나 있으면 `patch|minor|major`를 거부하고 정확한 버전만 허용하며 가장 높은 값을 기준으로 삼습니다. `workspace:*` 의존성 문자열은 건드리지 않습니다. 키워드 증가는 안정 버전에서만 허용하고, 빌드 메타데이터(`+build`)는 지원하지 않습니다.
3. **기본은 dry-run**: `--apply`일 때만 `package.json`과 `CHANGELOG.md`를 씁니다. 인자는 시작 즉시 검증합니다(버전 하나만, 알 수 없는 옵션 · 존재하지 않는 날짜 거부).
4. **CHANGELOG 형식**: Keep a Changelog 한국어 형식이며 릴리스 시 `[Unreleased]` 본문 전체를 `## [버전] - 날짜`로 옮기고 비웁니다. `[Unreleased]`가 비어 있으면 릴리스를 거부해 기록을 강제합니다(그래서 지적 R4가 의미를 가집니다). 비교 링크는 Git 원격이 없어 넣지 않았습니다.
5. **기본 릴리스 날짜는 로컬 시간대 (지적 R2)**: UTC 날짜 대신 `formatCalendarDate(instant, timeZone?)`가 실행 환경의 로컬 달력 날짜를 씁니다(`Intl.DateTimeFormat('en-CA')`의 `YYYY-MM-DD` 출력에 의존). KST 사용자의 00:00~09:00에도 당일이 기록되며 `--date=YYYY-MM-DD`로 덮어쓸 수 있습니다. 시간대를 인자로 주입할 수 있어 테스트가 `process.env.TZ`를 바꾸지 않고 `Asia/Seoul`과 `UTC`를 직접 비교합니다.
6. **publish 미구현**: `--publish`는 명시적 오류로 거부하고 모든 패키지의 `private: true`를 유지합니다.
7. **`--pack`은 `--ignore-scripts`로 실행**: `bun pm pack --dry-run --ignore-scripts`는 `prepack`이 `dist`를 다시 쓰는 부수효과를 막습니다. 대신 점검 전에 `bun run build:packages`로 `dist`를 만들어 둬야 목록이 정확합니다(절차에 포함). 지적 R3(`--pack`이 `dist` 없이 통과)은 검증에서 반증되어 수정하지 않았습니다.
8. **파일 읽기 오류 처리 (지적 CONV-01)**: `.catch(() => undefined)` 대신 `readOptionalFile`이 `ENOENT`만 `undefined`로 돌려주고 `EACCES`, `EISDIR` 등은 다시 던집니다.
9. **ReleaseOptions와 ReleasePlan**: 수기 타입 대신 `ReturnType`으로 유도합니다. 저장소가 `noUncheckedIndexedAccess`를 켜지 않아 `[0]?.slice`는 추론 타입을 `string`으로 좁히므로 `dateFlags.at(0)?.slice(...)`를 씁니다.
10. **CI(`.github/workflows/ci.yml`)**: `verify` 잡과 `e2e` 잡으로 나눕니다. `verify`는 `setup-bun`(1.4.5 고정) → `bun install --frozen-lockfile` → `tokens:build` 후 생성 4개 파일 차이 없음 확인 → `format:check` → `typecheck` → `lint` → `verify` → `test` → `build:packages` → `build` 순서입니다. `e2e`는 Playwright Chromium 설치 → `test:e2e:ci`입니다. 시각 스냅샷은 darwin 기준 이미지라 `--grep-invert @visual`로 제외합니다. 권한은 `contents: read`이고 시크릿은 없으며, 같은 ref의 이전 실행은 `concurrency`로 취소합니다. 액션은 `actions/checkout@v7`, `oven-sh/setup-bun@v2`, `actions/upload-artifact@v7`입니다.
11. **`.gitignore` 예외**: 루트 `dist` 규칙이 `vendor/scrollbar-toc/dist`(2026-12-05 삭제, 현재 `packages/scrollbar-toc`)까지 무시해 깨끗한 CI 체크아웃에서 벤더 빌드 산출물이 빠지므로 `!vendor/scrollbar-toc/dist` 예외를 추가했습니다(지적 R1).
12. **`theme.css`의 토큰 import (지적 pkg-3)**: `@import '../css/tokens.css'`는 디렉터리 배치에 의존해 npm이 `@sharpening/css`를 중첩 설치하면 깨질 수 있습니다. 패키지 지정자 `@sharpening/css/tokens.css`로 바꾸기로 했고, 생성 파일이므로 `scripts/build-tokens.ts`에서 처리합니다(반영 완료: `scripts/build-tokens.ts`가 `@import '@sharpening/css/tokens.css'`를 생성하며, 변경 뒤 프로덕션 빌드와 E2E 전체 통과로 쇼케이스에서의 해석을 확인했습니다).

## 4. 네이티브 프리미티브 결정 (Phase 9)

1. **테마 전환**: `SpThemeProvider`의 props는 `themeKey`(`neutralDark` · `neutralLight` · `warmDark` · `warmLight`)와 `radiusMode`(`micro` · `sharp`)이며 기본값은 웹 기본 프리셋과 같은 `neutralDark` + `micro`입니다. 프로바이더 밖에서도 기본 테마로 동작합니다.
2. **스타일 계산 분리**: 컴포넌트는 `styles/create-sp-*-styles.ts`의 순수 빌더만 쓰고 스타일 값을 직접 적지 않습니다. 빌더는 `react-native`를 타입으로만 import하고 `hairlineWidth`는 테마에 주입(런타임 `StyleSheet.hairlineWidth`)받습니다. Bun이 `react-native` 런타임(Flow)을 import하지 못하므로 `mock.module` 없이 테스트할 수 있게 이 구조를 택했습니다.
3. **모든 텍스트에 `tabular-nums`**, 값이 `0`(숫자 `0` 또는 `'0'`)이면 `muted-foreground`. `SpBadge` 라벨, `SpSectionRow` 값, `SpTabs` 카운트에 적용합니다.
4. **웹의 반투명 혼합색은 네이티브 토큰에 없음**: 상태 변형 버튼 · 배지는 `transparent` 배경 + 상태색 테두리 · 글자, 카드 푸터와 탭 스트립 배경은 `muted` 토큰으로 대체합니다. 허용하는 비토큰 색은 `'transparent'` 하나뿐입니다.
5. **탭 활성 표시**: 높이 `hairlineWidth`의 `foreground` 색 절대 위치 막대이며 `border`로 그리지 않아 레이아웃이 밀리지 않습니다. `bar` 변형은 가로 `ScrollView`를 쓰고 마지막 탭의 우측선을 유지하며, `fitted`는 `flex: 1`과 마지막 우측선 0입니다(RULES 5절).
6. **카드 구분선 단일 소유**: 헤더 하단선은 본문이 있을 때만, 푸터 상단선은 헤더나 본문이 있을 때만 둡니다. `false`, `null`, `''` 자식은 내용이 없는 것으로 칩니다(지적 native-card-falsy-children).
7. **모션 없음**: 눌림 · 포커스 · 탭 전환은 즉시 바뀝니다. `spring`, `LayoutAnimation`은 쓰지 않으며 소스 테스트가 강제합니다.
8. **범위 제외**: 웹 `Button`의 `link` 변형과 `bar` 계열 크기, `Empty`의 `hasReticle` 장식은 옮기지 않았습니다. 웹 `Card`의 하위 컴포넌트는 `SpCard` slot props로 통합했습니다(1파일 1컴포넌트).
9. **본문 순서 예외**: `SpInput`은 `useState` → `useSpTheme()` → 로직 순서입니다. 스타일 계산이 theme 값에 의존하기 때문입니다.
10. **터치 영역은 음의 마진 + 같은 크기의 패딩으로 확장 (지적 native-tabs-hitslop-noop, native-input-hitslop-android)**: 컨트롤에 실제 44 레이아웃 높이를 주지 않고 레이아웃 발자국을 유지합니다. 막대형 탭의 `ScrollView`는 `marginVertical: -4`와 콘텐츠 `paddingVertical: 4`, 입력은 `Pressable` 래퍼(`paddingVertical: 6`, `marginVertical: -6`, `accessible={false}`, `focusable={false}`)이며 누르면 `TextInputInstance` ref로 포커스합니다. Android `TextInput`은 `hitSlop`을 지원하지 않아 `TextInput`의 `hitSlop`은 제거했습니다. `fitted` 탭은 `hitSlop`을 유지합니다. 근거는 RN 0.88.1 소스 읽기이며 기기 검증은 하지 못했습니다.
11. **눌림 배경 (지적 native-pressed-same-as-surface)**: 비활성 탭은 `card`(스트립 `muted`와 4개 테마에서 모두 다름, 웹 활성 탭 채움과 같음), `outline` · `ghost` · `destructive` 버튼은 `border` 토큰입니다. 버튼은 `background`, `card`, 카드 푸터 `muted` 위에 놓일 수 있는데 `border`가 4개 테마에서 셋과 모두 다른 유일한 토큰이기 때문입니다. 라이트 테마에서는 불투명 회색이라 웹의 은은한 호버보다 강한 눌림입니다. `SpSectionRow` 눌림은 카드 배경과 다른 `muted`를 유지합니다.
12. **배지 0 규칙의 예외 (지적 native-badge-zero-on-primary)**: `0`을 `muted-foreground`로 낮추는 규칙에서 `default`(primary 채움) 변형만 제외합니다. `muted-foreground` 대비가 primary 위에서 2.23~3.12로 낮기 때문입니다. 메인 세션의 지시("모든 채움 변형")보다 좁힌 결정이며 `secondary`는 `muted-foreground` 대비가 4.54~5.95라 규칙을 유지합니다. 테스트가 어떤 채움 배지에서도 `0` 라벨 대비 4.5 이상을 요구합니다. `RULES.md`에는 아직 같은 예외 문구가 없습니다.
13. **고정 높이 라벨**: 버튼 · 배지 · 탭 라벨에 `numberOfLines={1}`과 `flexShrink: 1`을 둡니다(웹은 `whitespace-nowrap`).
14. **탭 접근성 이름**: 명시적 `accessibilityLabel`을 제거해 라벨과 카운트 `Text`가 합쳐진 이름을 읽게 합니다.
15. **`SP_DISABLED_OPACITY`는 `packages/native/styles/sp-disabled-opacity.ts`**: `tokens.ts`가 생성 파일이라 스타일 모듈에 둡니다(지적 CONV-07).
16. **스타일 불변식 테스트 보강 (지적 native-tests-miss-control-radius)**: micro 모드에서 버튼 · 입력 · 배지의 `borderRadius`가 `theme.radius.control`(2)인지, 비활성 투명도가 `SP_DISABLED_OPACITY`(0.4)인지, 활성 탭 배경이 `card`인지 4개 테마에서 검사합니다. 값을 일부러 깨뜨린 19가지 변이를 스크래치 사본에서 모두 잡았습니다.

## 5. E2E 결정 (Phase 8)

### 5-1. 인프라

1. **뷰포트는 Playwright 프로젝트가 아니라 스펙 안의 루프**: 단언마다 적용 뷰포트가 달라(Sidebar 정합은 768px 이상 4종, 분할 워크벤치는 1024px 이상 3종) 프로젝트 방식은 해당 없는 조합을 `test.skip`으로 걸러야 하지만 루프 방식은 skip이 0건입니다. 프로젝트는 `chromium` 하나입니다.
2. **프리셋은 `storageState`의 `localStorage`로 탐색 전에 주입**: `addInitScript`는 매 탐색마다 값을 덮어써 "테마 전환 후 새로고침 영속" 검증을 깨뜨립니다.
3. **하이드레이션 완료 신호 `html[data-hydrated='true']`**: `AppProviders`의 `useEffect`가 남깁니다. 실측상 `load` 이벤트 15~25ms 뒤에 찍히므로 `page.goto`만으로는 하이드레이션 전 캡처가 가능합니다. `__NEXT_HYDRATED`는 테스트 모드 빌드에서만 설정돼 쓸 수 없습니다.
4. **스냅샷 허용 오차는 `threshold 0` + `maxDiffPixels 0`**: Playwright 기본 `0.2`는 회색 기준 약 52/255 미만의 차이를 같은 픽셀로 보아 3단 OKLCH 깊이와 보더 톤 회귀를 통째로 놓칩니다. 기준 이미지 픽셀 하나를 1/255만 바꾼 음성 대조가 실패해 허용 오차가 실제로 0임을 확인했습니다. `retries 0`으로 흔들림을 재시도로 가리지 않습니다.
5. **캡처 범위는 전체 페이지**: 전체 페이지 140개는 약 26.4MiB, 뷰포트 캡처는 약 18.5MiB입니다(이후 열린 오버레이 영역 120장과 `sharp` 35장이 더해져 현재 기준 이미지는 295장 약 33.54MiB, 새 문서 7 · 8절). 380px의 `/developer-portal`은 문서 높이가 7223px라 뷰포트 캡처가 약 11%만 검증하므로 전체 페이지를 택했습니다. 스냅샷 경로는 `e2e/__screenshots__/{platform}/{projectName}/<라우트>/<뷰포트>--<프리셋>.png`입니다.
6. **기대 px는 토큰에서 유도하지 않고 `e2e/support/constants.ts`의 독립 상수**: 토큰에서 유도하면 토큰을 잘못 바꿔도 테스트가 따라가 통과합니다(헤더 40/44, 보조 바 40, 레일 256, 컨트롤 32/36).
7. **앱에 추가한 계약**: `html[data-hydrated]`, `data-slot`의 `theme-bar`, `theme-bar-scroll`, `theme-bar-brand`, `sub-bar`, `sidebar-header`, `scrollbar-toc-rail`. 지우면 E2E가 깨집니다.
8. **서버**: 고정 포트 `3288`, 서버가 없으면 `bun run build && bun run start --port 3288`을 직접 실행하고 로컬에서는 기존 서버를 재사용합니다(소스를 고쳤다면 서버를 내리고 다시 빌드). CI 환경 변수가 있으면 항상 새로 빌드합니다.
9. **파일명은 `*.e2e.ts`**: 루트 `bun test`가 `*.test.*`, `*.spec.*`만 수집하므로 Playwright 스펙과 섞이지 않습니다. `@visual` 태그가 없으면 `test:e2e:ci`에 포함됩니다.
10. **뷰포트 · 라우트 상수 (지적 CONV-09)**: `support/viewport.ts`의 `applyViewport`가 22곳의 `test.use({ viewport })`를 대체하고, `VIEWPORT` 키 객체(`MOBILE`, `TABLET`, `DESKTOP`, `QHD`, `UHD`)와 `VIEWPORTS = Object.values(VIEWPORT)`, 공용 `BELOW_LG_VIEWPORTS`, `ROUTE_PATH`에서 유도한 `ROUTES`를 둡니다. 헬퍼 이름은 React 훅 lint 규칙을 피하려 `use*`가 아닙니다. 라우트를 추가할 때는 `ROUTE_PATH`에만 등록합니다.

### 5-2. 인터랙션

1. **시간 의존 단언은 Playwright 가짜 시계**: `page.clock.install()` → `gotoStable` → `pauseAt` → `runFor`. 정수로 반올림되는 `scrollLeft`는 감속 말미에 속도만 줄고 위치가 멈춘 구간이 있어 실시간 폴링은 정지를 조기 판정하기 때문입니다. 관성 정지 상한 1401ms는 최대 해제 속도 3.2px/ms, 마찰 0.94/16.667ms, 정지 임계 0.02px/ms에서 유도한 값입니다(83프레임 + 1프레임). 전역 설정이 `reducedMotion: 'reduce'`이므로 관성 스펙은 `no-preference`로 덮어씁니다.
2. **모바일 터치는 CDP `Input.synthesizeScrollGesture`(`touch`, `preventFling`)**: Playwright의 `touchscreen`은 `tap`만 제공합니다. Chromium 전용입니다.
3. **터치 패스스루 검증 방식 (지적 E2E-04)**: 제스처 전에 뷰포트에 기록기를 붙여 `data-dragging` 변경과 `pointerdown` · `pointercancel` · `pointerup`을 남기고, 가로 · 세로 스와이프 뒤 기록이 정확히 `['pointerdown:touch', 'pointercancel:touch']`인지 봅니다. `gotpointercapture`는 네이티브 경로에서도 터치 포인터에 암묵 캡처가 일어나 기록에서 뺐습니다. 관성 헬퍼의 `scrollLeft <= maxScrollLeft`는 항상 참이라 `scrollLeft < maxScrollLeft`(끝이 아니라 마찰로 멈춤)로 바꾸고, 터치 테스트의 같은 단언은 제거했습니다.
4. **ScrollbarToc 클릭 정확도 (지적 E2E-05)**: 클릭 테스트는 문서 끝에 뷰포트 한 장 높이의 빈 공간을 덧붙여 어떤 목표도 최대 스크롤에서 잘리지 않게 하고(3840x2160에서는 최대 스크롤이 156이라 목표 5개가 모두 잘렸음), 클릭 전에 헤딩 2개 이상, 인디케이터 개수 일치, 목표가 `0`보다 크고 최대 스크롤 이하이며 서로 다름을 검사하고, 매 클릭을 `scrollY` 0에서 시작합니다. 문서 실제 끝 근처에서 브라우저가 캡하는 이동은 단언하지 않습니다.
5. **변이로 테스트의 검출력을 증명**: 스크래치 하네스에서 `page.route`로 빌드의 JS 번들을 고쳐 쓰는 방식이며 저장소 코드는 바꾸지 않았습니다. 터치 가드를 끄면 옛 테스트는 통과하고 새 테스트는 실패하며, `ScrollbarToc` 오프셋 부호를 뒤집으면 옛 3840 클릭 테스트는 통과하고 새 클릭 테스트 9건은 모두 실패합니다.
6. **ScrollbarToc 구현 방향**: 스타일 파일(`packages/css`)과 `vendor`는 건드리지 않고 래퍼가 라이브러리 하위 API(`parseHeading`, `calculateHeadingPositions`, `renderButtons`)로 인디케이터를 조립해 `data-bscroll-toc`를 그룹에서 버튼으로 옮기고 `data-heading-level`을 붙입니다. `scrollOffset`은 양수(헤딩 위 여백, 기본 88)이며 라이브러리에는 음수로 넘깁니다. 소비자가 옛 관례대로 음수를 넘기면 반대로 동작합니다.
7. **ScrollbarToc 클릭 시점 재계산 (지적 E2E-01)**: 각 인디케이터 그룹의 캡처 단계 click 리스너가 클릭 시점의 헤딩 `offsetTop` 합을 다시 읽어 `- scrollOffset` 위치로 이동하고 전파를 멈춥니다(라이브러리의 낡은 값 핸들러는 실행되지 않음). `document.documentElement`와 `document.body`의 크기 변화도 기존 `ResizeObserver`가 관찰해 인디케이터 위치를 다시 그립니다.
8. **ScrollbarToc 인디케이터 겹침 해소 (지적 E2E-08)**: 인디케이터는 뷰포트에 고정이라 리더 영역에만 거터를 두면 아카이브 · 댓글 영역에서 계속 겹칩니다. 그래서 `/tech-blog`는 본문 행의 세 번째 열로 lg(1024px) 이상에서만 보이는 32px 레일(`aria-hidden`, `border-l border-border bg-sidebar`)을 두며 본문 열 전체 높이에 적용합니다(지시는 리더 영역 우측 거터였음). `bblog`는 `max-w-5xl mx-auto` 가운데 열이라 양옆이 비어 겹치지 않지만 이 배치는 풀블리드 격자인 `/tech-blog`에 옮길 수 없고 RULES 6절(전 해상도 공백 제어)과 맞지 않습니다.
9. **MediaImage 하이드레이션 전 실패 (지적 E2E-02)**: 마운트 effect가 이미지가 `complete`인데 `naturalWidth`가 `0`이고 React가 이 주소의 load/error를 받은 적이 없으면 `image.src`에 같은 주소를 다시 넣어 브라우저가 요청을 다시 수행하게 하고, 리스너가 붙은 상태로 `handleError`(`subSrc` 전환, 실패 UI, `onError`)를 타게 합니다. 제안된 `decode()` 대신 `next/image` 16.4.6이 같은 문제에 쓰는 방식을 택했으며(고유 크기 없는 SVG에 대한 `decode()` 동작이 엔진마다 같은지에 기대지 않음, `onError`에 실제 이벤트 전달) 대가로 실패한 이미지를 한 번 더 요청합니다. 하이드레이션 전에 로드가 끝난 이미지는 표시만 맞추고 `onLoad`는 호출하지 않습니다(기존 동작). 처음 수정(`complete && naturalWidth > 0`만 보정)은 깨진 이미지와 고유 크기 없는 정상 SVG를 구분하지 못하기 때문에 성공 경로만 다뤘습니다.
10. **ImageLightbox 버튼 (지적 E2E-03)**: `top-1/2 -translate-y-1/2`를 `inset-y-0 my-auto`로 바꿨습니다. `translate` 변수를 `Button`의 `active:translate-y-px`와 공유하지 않으므로 누르는 동안 17px 튀지 않고 1px 누름 피드백이 유지됩니다. 절대 위치로 `Button`을 가운데 놓을 때는 `-translate-y-1/2`를 쓰지 않습니다. 열림 애니메이션이 첫 프레임에 남으므로 `openLightbox`가 `getAnimations().finished`를 기다립니다.
11. **시리즈 레일 (지적 E2E-06)**: 카드별 `border-r` 대신 내부 래퍼(`w-max min-w-full gap-px bg-border`)와 카드 `grow`를 택했습니다. 넓은 화면에서 카드가 남는 폭을 채워 빈 영역 자체가 없어지고(2560에서 283.125px, 3840에서 443.125px), 좁은 화면의 카드 위치는 그대로(256px 최소, 폭 합 2055px)입니다. 스크롤 뷰포트는 투명 배경이라 하단 12px 스크롤바 띠 색이 보더색에서 바탕색으로 바뀝니다.
12. **ai-workbench 380px (지적 E2E-07)**: 제목 묶음에 `min-w-0`, `h1`에 `truncate`, `Marker`(TRACE-8841)는 640px 미만에서 숨기고 그 이상에서는 `shrink-0 whitespace-nowrap`, `ButtonGroup`에 `shrink-0`을 줍니다. 마커를 남기면 380px에서 제목에 남는 폭이 약 212px인데 제목이 204px라 제목이 잘립니다(`/tech-blog` 보조 헤더가 모바일에서 보조 항목을 숨기는 선례).
13. **fitted 탭 줄바꿈 (KNOWN-TABWRAP)**: `TabsTrigger` 기본 클래스에 `whitespace-nowrap`을 추가했습니다. 탭이 라벨 폭보다 줄지 않고 폭 합이 바보다 크면 `TabsList`가 이미 가진 `overflow-x-auto overflow-y-hidden`으로 바 안에서 가로 스크롤됩니다(RULES 5절). `truncate`는 `TabsTrigger`가 자식을 감싸야 해 소비자 마크업에 영향을 주므로 택하지 않았습니다.
14. **ArticleFilter 접근성 이름 (KNOWN-A11Y)**: `tagFilterLabel?: string`(기본값 `'태그 필터'`)을 추가해 태그 필터 트리거의 `aria-label`과 선택 전 표시 문구에 같이 씁니다. 표시 문구가 `'태그 (N)'`으로 바뀌어도 접근성 이름은 고정입니다.
15. **기준 이미지 갱신 범위**: `/tech-blog` 20개, `/ai-workbench` 380px 4개, `/developer-portal` 380px 4개 등 28개만 갱신하고 나머지 112개는 바이트 단위로 같습니다. 갱신 전후를 직접 열어 변화 범위를 확인했습니다. 첫 인터랙션 단계에서도 `/tech-blog` 16개를 의도한 변경으로 갱신했습니다.
16. **범위를 넘어 고친 결함**: 스냅샷 · 인터랙션 구축 중 드러난 실제 결함은 근본 원인에서 고치고 회귀 단언을 추가했습니다(`docs/bug/2026-12-04-*`). 고치지 않으면 깨진 화면이 기준 이미지로 굳기 때문입니다.
    - `/developer-portal` 380px 가로 오버플로 110px: 그리드 칸에 `min-w-0` 누락.
    - `MediaImage`가 하이드레이션 전에 로드된 이미지를 영구 스켈레톤으로 표시.
    - Editor 되돌리기 후 커서가 편집 위치가 아니라 문서 끝으로 이동: 커서 복원을 `computeChangedRange`(되돌리기 전후 내용의 변경 구간)로 바꿨습니다. Redo는 기존대로 기록된 커서를 씁니다.
    - 380px에서 시리즈 레일 `alwaysVisible` 스위치가 카드 뒤에 가림: `h-9` 고정 높이와 `flex-wrap`의 조합이 원인.
    - 굵은 포인터(터치) 기기에서 7개 라우트 모두 가로 8px 넘침: `bar-icon` 버튼과 flush 페이지네이션 링크의 터치 영역 `::after` 확장이 원인. 28px 이하 아이콘 버튼만 확장 대상이므로 `bar-icon`에서 확장을 빼고 `PaginationLink` flush에 `after:hidden`을 줬습니다. 확장 방식 자체는 이후 `-inset-2`에서 버튼 중앙 `44px` 정사각형 `::after`로 교체됐습니다(새 문서 2절).
    - ScrollbarToc를 클릭할 수 없고 sticky 헤더 아래로 사라짐: 라이브러리가 `data-bscroll-toc`를 버튼이 아니라 그룹 `div`에 붙임과 `scrollOffset` 부호 오류.

## 6. 사용자 결정이 필요한 미결 항목

이 절의 6, 7, 13번은 2026-12-04 후속 라운드로 해소(7번은 부분 해소)됐습니다. 그 라운드에서 새로 생긴 미결 항목은 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절에 있습니다. 1, 2번은 2026-12-06 사용자 결정으로 해소됐습니다(`docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`). 아래 머리말의 현재 상태 서술(`private: true`, publish 미구현)과 1, 2번의 해소 전 본문은 2026-12-06 이전 기록입니다.

아래는 코드 변경 없이 사용자가 정해야 하는 항목입니다. 정해질 때까지 현재 상태(`private: true`, publish 미구현)를 유지합니다.

1. **공개 배포 여부와 라이선스(해소됨)**: 2026-12-06 사용자 결정으로 네 패키지를 npm 공개 레지스트리에 `@sharpening` 스코프로 올리고 라이선스는 MIT 로 정했습니다(`docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md` 사용자 결정 3 · 4번). 패키지 `private`을 없애고 `LICENSE` · 영어 `README` · `author` · `repository` · `publishConfig`를 갖췄으며, 게시는 버전 태그를 푸시하면 GitHub Actions 가 합니다(후속 사용자 결정 1번, `docs/memory/npm-publishing.md`). `workspace:` 치환은 `bun pm pack`이 만든 tarball 을 `npm publish <tarball>`로 올려 해결했습니다(로컬 `npm publish --dry-run`으로 확인). 실제 첫 게시(npm 조직 생성, 토큰과 시크릿 등록, 첫 태그 푸시)는 사용자 작업으로 남아 있습니다. 아래는 해소 전 기록입니다. 세 패키지 모두 `private: true`입니다. 공개한다면 `LICENSE`, `README`, `repository`/`publishConfig`, 버전 정책이 필요하고, `@sharpening/native`는 `dist` 단일 제공 구조를 유지할지도 함께 정합니다. `bun pm pack`은 `workspace:*`를 정확한 버전으로 바꾸지만 `npm publish`는 바꾸지 않으므로 공개 시 `bun publish`를 쓰거나 필드를 먼저 바꿔야 합니다.
2. **레지스트리 호스팅 URL(해소됨)**: 2026-12-06 사용자 결정으로 레지스트리 JSON 을 npm 패키지에 함께 넣고 npm CDN 주소로 쓰며 따로 호스팅하지 않습니다(`docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md` 사용자 결정 5번, 기본 CDN 은 후속 사용자 결정 4번의 jsDelivr 와 대안 unpkg). `registry.json`의 `homepage`는 GitHub 저장소 주소이고, 소비 방법은 `docs/adapters/nextjs-shadcn.md` 1-1절에 있습니다. CDN 주소의 실제 응답은 첫 게시 뒤에 확인합니다(`docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 6-6절). 아래는 해소 전 기록입니다. `homepage`가 `https://sharpening.local`입니다. 원격 `shadcn add` 소비 경로가 정해지지 않았습니다.
3. **`CHANGELOG.md`의 `0.1.0` 날짜(2026-12-03)**: 기준선 작업 완료일이지 실제 배포일이 아닙니다. 확정이 필요합니다.
4. **Git 저장소화와 원격(해소됨)**: 초기 커밋 `715ba60`, 원격 `https://github.com/B-HS/Sharpening`, 첫 CI `7560c24`로 저장소와 CI 실행이 확인됐고 기준 이미지는 LFS 없이 일반 추적합니다. 아래는 해소 전 기록입니다. `ci.yml`은 YAML 구문만 확인했고 실제 실행기에서 돌려 보지 못했습니다. 첫 push에서 tokens 차이 확인 단계, 소비자 검증 단계(Chromium 설치 + `bun run test:consumer`, 새 문서 10절 7번), `bun` 1.4.5 설치, Playwright 의존성 설치(`--with-deps`)가 통과하는지 확인해야 합니다. Git으로 만들 때 기준 이미지 약 26.4MiB(현재 295장 약 33.54MiB)를 일반 커밋으로 둘지 Git LFS로 둘지도 정합니다. Git 저장소가 되고 공개 배포가 확정되면 Changesets를 재검토합니다.
5. **CI의 시각 회귀 게이트(일부 결정)**: 글꼴 번들 여부는 번들하지 않고 CI 에 `fonts-noto-cjk` 를 설치하기로 결정됐습니다(`docs/acknowledge/2026-12-05-linux-ci-korean-font.md`). Linux 기준 이미지 게이트는 미결로 남아 있습니다. 아래는 결정 전 기록입니다. 현재 CI는 `@visual`(현재 295건)을 제외합니다. 게이트로 쓰려면 Linux 기준 이미지(고정 컨테이너)가 필요하고, `Pretendard`와 `JetBrains Mono`를 앱에 번들해 폰트 의존을 없앨지 정해야 합니다(기준 이미지는 darwin 전용이며 `.SF NS` / `Apple SD Gothic Neo` / `Menlo`로 렌더링됨).
6. **ScrollbarToc 현재 위치(활성) 항목 표시(해소됨)**: 2026-12-04에 래퍼에 구현했습니다(`data-active='true'` + `aria-current='location'`, 색 전환만, 스크롤 중 리렌더 `0`회). `buttonTopOffset` prop은 라이브러리가 읽지 않아 래퍼 props · 명세 · `CHANGELOG.md`에서 제거했습니다. 판정식, 문서 끝 처리, 남은 부채는 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 3절과 11절 6번에 있습니다.
7. **`data-radius='sharp'` 프리셋의 시각 회귀 포함 여부(부분 해소)**: `neutral-dark`에 한해 전체 페이지 35장과 반경 기하 70건을 추가했습니다(새 문서 7절). 다른 팔레트 · 테마 조합 105건과 열린 표면의 `sharp` 모습은 여전히 캡처하지 않으며 배포 대상에 포함하는 시점에 정합니다(새 문서 11절 8번). 이 과정에서 발견한 기본 팔레트의 반경 토큰 명시도 결함은 `scripts/build-tokens.ts`에서 수정했습니다(새 문서 6절).
8. **브라우저 지원 범위**: 현재 Chromium만 검증합니다. Firefox · WebKit(`MediaImage` `src` 재대입, 터치 `pointercancel` 순서 포함)과 실제 모바일 브라우저를 어디까지 지원할지 정해야 합니다.
9. **Expo 소비자 시뮬레이션 방식**: 실기기 · 시뮬레이터 · Expo Web 검증과 RN 렌더러(`@testing-library/react-native` 등) 의존성 추가 승인이 필요합니다.
10. **배지 `0` 규칙 예외의 상위 규칙 반영(해소됨)**: 2026-12-05 사용자 결정으로 네이티브 `SpBadge` `default` 변형의 `0` 표시 예외를 상위 규칙으로 확정했고, 예외는 `docs/ai/RULES.md` 2절에 적혀 있습니다(`docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md` 사용자 결정 3번). 아래는 해소 전 기록입니다. `docs/ai/RULES.md`의 "값 `0`은 `muted-foreground`" 규칙에 네이티브 `default` 배지 예외를 적을지 정합니다(현재는 `docs/adapters/react-native-expo.md` 7절에만 있음).
11. **Phase 7(해소)**: 사용자가 현재 범위 밖으로 확정했습니다. 미결 사항이 아니며 다음 단계 후보로 제안하지 않습니다.
12. **미배정 결함 두 건(해결)**: `/developer-portal` 380px 보조 바(`h-sub-bar` 40px)의 `NavigationMenuLink` 라벨 `컴포넌트 인덱스`와 `AI 확장 FAQ`가 두 줄로 접히던 문제는 통합 단계에서 `NavigationMenuTrigger` · `NavigationMenuLink`에 `whitespace-nowrap`을 추가하고 보조 바의 커버리지 카운트 셀을 `640px` 미만에서 숨겨 해결했습니다(`docs/bug/2026-12-04-developer-portal-sub-bar-nav-label-wraps-on-mobile.md`, 기준 이미지 4개 갱신). 프레임워크 무관 CSS의 `.sp-tab`에는 이미 `white-space: nowrap`이 있어 변경이 필요 없었습니다.
13. **`packages/shadcn/components.json`(해소됨)**: `tailwind.css`를 `theme.css`(이 파일 기준 상대 경로)로 고쳤습니다. `tsconfig` `paths`는 alias import가 타입체크를 통과한 채 파일 단위 `tsc` 빌드 산출물이 깨져 묶일 수 있어 넣지 않기로 했고, 신규 업스트림 컴포넌트는 `view` 또는 저장소 밖 스크래치 사본의 `add`로 받아 상대 import로 바꿔 편입합니다(새 문서 9절, `docs/ai/EXTENDING-SHADCN.md`).

## 7. 수정하지 않은 지적

- `R3`(`--pack`이 `dist` 없이 통과): 검증에서 반증되었습니다.
- `CONV-11`(빈 배열에 `push`하는 `for` 루프와 `let` 모듈 상태): 반증되었습니다.
