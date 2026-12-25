# Phase 6 · 8 · 9 테스트 부채 (2026-12-04)

ROADMAP Phase 6(패키징 · 릴리스), Phase 8(Playwright E2E), Phase 9(네이티브 프리미티브) 구현과 리뷰 수정 단계에서 지금 검증하지 못했거나 의도적으로 생략한 항목을 한곳에 모았습니다. 각 항목은 재현 조건, 생략 이유, 남은 위험, 실행이 필요해지는 시점 순서로 적습니다. 실행하지 못한 검사를 통과한 것으로 취급하지 않습니다.

Phase 8 E2E 스위트 자체의 부채와 실행 방법은 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`가 소유합니다. 이 문서는 같은 항목을 Phase 전체 관점에서 다시 모으고, 그 문서에 없는 항목(패키징 · 릴리스 · 네이티브)을 더합니다. 결정과 근거는 `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`와 그 뒤 라운드의 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`에 있습니다. 같은 날 후속 라운드(남은 결함 정리 · E2E 범위 확장 · 패키지 묶음과 외부 소비자 검증)에서 해소된 항목은 5절에, 그 라운드에서 새로 생긴 부채는 6절에 있고, 본문의 각 항목에는 해소 여부를 표시했습니다.

## 0. 2026-12-04 기준선

아래는 2026-12-04 라운드 종료 시점의 값입니다. 최신 건수(단위 테스트, E2E, tarball 수)는 `docs/PROCESS.md`의 최근 완료 작업과 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 머리말에 있습니다.

- 단위 테스트: `bun test` 173건 통과(`packages/native` 77건, `scripts` 96건, 13개 파일). 후속 라운드에서 `scripts/pack-packages.test.ts` 8건, `scripts/consumer-smoke.test.ts` 19건과 `scripts/build-tokens.test.ts`의 `sharp` 회귀 테스트가 더해졌습니다.
- E2E: `apps/showcase`에서 `bunx playwright test --list` 기준 1560건(27개 파일; 스냅샷 295, 기하 985, 하이드레이션 2, 인터랙션 278), `bun run test:e2e:ci`는 `@visual` 제외 1265건. 마지막 전체 실행은 새 프로덕션 빌드에서 1560건이 연속 2회 통과했습니다. 기준 이미지는 295장 35,171,716바이트(약 33.54MiB)입니다.
- `bun run verify`: 컴포넌트 81종, TS/TSX 207개, CSS 8개, 문서 84개, 위반 0건.
- 패키지 묶음과 소비자 검증: `bun run pack:packages` 통과(`dist/packages/`에 `.tgz` 3개: css 12,180바이트 7개 파일, shadcn 204,810바이트 365개, native 14,331바이트 49개), `bun run test:consumer` 통과(웜 캐시 약 11~13초).
- 실행 환경은 macOS(darwin), Chromium 하나, Bun 1.4.5, `react-native` 0.88.1, `shadcn` CLI 4.24.0 하나뿐입니다.

## 1. 패키징 (Phase 6-1 ~ 6-3)

### 1-1. `@sharpening/css`

1. **Bun 번들러 소비자의 `.`와 `./bundle` 출력 동일성**
    - 재현 조건: `Bun.build`로 두 경로를 번들해 공백을 제거하고 비교(원본 경로 주석 줄만 달라야 함).
    - 생략 이유: 스크래치에서 수동으로 1회만 확인했고 자동 테스트에 넣지 않았습니다.
    - 남은 위험: Bun 버전이 바뀌면 차이가 생길 수 있습니다.
    - 필요 시점: CI에 소비자 시뮬레이션 단계를 넣을 때.
2. **CDN(`unpkg` · `jsDelivr`) 형태의 실제 접속과 브라우저 `<link>` 렌더링**
    - 재현 조건: 패키지를 공개 배포한 뒤 CDN URL을 `<link>`로 불러오기.
    - 생략 이유: 첫 게시 전입니다(2026-12-06 공개 배포 결정, `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`).
    - 남은 위험: 번들 서브패스가 CDN 경로 규칙과 어긋날 수 있습니다.
    - 필요 시점: 공개 배포 결정 후.
3. **`packages/css/README.md` 부재**
    - 재현 조건: 외부 소비자가 패키지만 받아 설치 방법을 찾는 경우.
    - 생략 이유: 요구는 필요할 때였고 설치 안내는 `docs/adapters`에 있습니다.
    - 남은 위험: 패키지 단독으로는 안내가 없습니다.
    - 필요 시점: 공개 배포 결정 시.
4. **Nuxt와 Svelte 실제 앱에서 `.`와 `./bundle` import 빌드 검증**
    - 재현 조건: Nuxt/SvelteKit 앱에서 두 경로를 import해 빌드.
    - 생략 이유: 문서 반영만 했습니다. SvelteKit `<link>` 예시는 정적 자산 복사를 전제로 하며 실행해 보지 않았습니다.
    - 남은 위험: 어댑터 문서의 import 표가 실제와 다를 수 있습니다.
    - 필요 시점: Nuxt 또는 Svelte 소비자가 생길 때.

### 1-2. `@sharpening/shadcn`

1. **tarball 소비자의 실제 `next build`**(해소: bun 기준, 5절 참고)
    - 남은 부분: `bun run test:consumer`는 bun 설치와 `next build --webpack`만 자동으로 검증합니다. pnpm · npm 설치와 기본 Turbopack 빌드는 6-1절에 있습니다.
2. **패키지 방식 설치 후 Tailwind 클래스 스캔과 CSS 해석**(해소: bun 기준, 5절 참고)
    - 남은 부분: `theme.css`의 `@source` 스캔과 `@sharpening/css/tokens.css` 패키지 지정자 해석은 `test:consumer`가 bun 설치에서 증명합니다. pnpm에서 실제 경로가 `.pnpm/<shadcn>/node_modules/@sharpening/` 아래이고 `css`가 형제 심볼릭 링크인 구조는 리뷰 단계에서 한 번 손으로 확인했을 뿐 자동화되지 않았습니다(6-1절).
3. **pnpm의 `unmet peer @sharpening/css` 경고**
    - 재현 조건: pnpm이 `file:` tarball을 설치할 때(`pnpm add`).
    - 생략 이유: 경고뿐이고 설치와 Node import는 성공합니다. 레지스트리가 없어 semver 범위와 비교할 수 없는 데서 오는 경고입니다.
    - 남은 위험: 소비자가 경고를 오류로 오해할 수 있습니다.
    - 필요 시점: 공개 배포 정책을 정할 때(레지스트리 설치에서는 사라질 것으로 예상, 미검증).
4. **`npm publish`가 `workspace:*`를 바꾸지 않는 문제와 pnpm strict 배치**
    - `workspace:` 쪽은 해소됐습니다(2026-12-06). 게시는 `bun pm pack`으로 범위를 바꾼 tarball 을 `npm publish <tarball>`로 올리고, `scripts/publish-packages.ts`가 tarball 에 `workspace:` 범위가 남아 있으면 게시를 막습니다. 아래 pnpm strict 배치만 남아 있습니다.
    - 재현 조건: pnpm strict 레이아웃에서 `@sharpening/css` 형제 경로 해석.
    - 생략 이유: pnpm은 tarball 설치 스모크만 했습니다.
    - 남은 위험: pnpm strict 배치에서 형제 패키지 경로를 해석하지 못할 수 있습니다.
    - 필요 시점: 릴리스 트랙이 publish를 설정할 때.
5. **이미 테마가 있는 소비자에서 `shadcn add` 재실행(CSS 병합 멱등성)**
    - 재현 조건: 테마 아이템이 설치된 프로젝트에서 같은 아이템을 다시 추가하고 사용자 정의 변수 유지 여부 확인.
    - 생략 이유: 범위 밖이었습니다.
    - 남은 위험: 테마 갱신 시 사용자 변수가 덮어써질 수 있습니다.
    - 필요 시점: 테마 아이템을 새 버전으로 갱신할 때.
6. **`shadcn` CLI 4.24.0 외의 버전**
    - 재현 조건: CLI 주 버전이 바뀌어 `transformImport` 정규식이 달라지는 경우.
    - 생략 이유: 테스트는 빌드 산출물이 `@/registry/<style>/...` 규칙을 따르는지만 봅니다.
    - 남은 위험: 다른 버전에서 import 변환이 달라질 수 있습니다.
    - 필요 시점: `shadcn` 주 버전이 바뀔 때.
    - 2026-12-06: 네임스페이스 설치(6-6절 2번)는 CLI `4.24.1`로 실행했고 import가 소비자 alias로 바뀌는 것을 확인했습니다(`@/registry/sharpening/lib/sharpening/*` -> `@/lib/sharpening/*`, `@/registry/sharpening/ui/*` -> `@/components/ui/*`).

### 1-3. `@sharpening/native` 패키징

1. **Metro/Expo 실제 번들**
    - 재현 조건: Expo 앱에 tarball을 설치하고 7종 프리미티브와 `@sharpening/native/tokens`를 렌더링.
    - 생략 이유: Expo/Metro가 설치돼 있지 않습니다. exports 해석은 공식 문서, Bun의 조건 해석, 순수 Node import로만 확인했습니다.
    - 남은 위험: Metro가 `./components/*` 패턴 서브패스와 조건을 기대대로 해석하는지 모릅니다. `./tokens`는 이제 모든 조건에서 `dist/tokens.js` 하나라 조건 불일치로 모듈이 갈라질 위험은 줄었습니다.
    - 필요 시점: Expo 소비자 시뮬레이션 단계.
2. **`moduleResolution` `node16`/`nodenext` 소비자의 타입 해석**
    - 재현 조건: 소비자 tsconfig에서 `module: nodenext`로 서브패스 import.
    - 생략 이유: `bundler`에서만 검증했습니다.
    - 남은 위험: `dist/*.d.ts`의 상대 import 보정(`.js`)이 `nodenext`에서 모두 해석되는지 `native`에서는 확인하지 못했습니다(`shadcn`은 두 모드 모두 통과).
    - 필요 시점: Node ESM 소비자가 생길 때.
3. **쇼케이스가 `@sharpening/native/tokens`를 import하는 빌드**
    - 재현 조건: 쇼케이스 소스가 이 서브패스를 import하기 시작함.
    - 생략 이유: 현재 어디에서도 import하지 않습니다.
    - 남은 위험: `./tokens`가 `dist`만 가리키므로 `native` 빌드 없이는 쇼케이스가 이 경로를 해석하지 못합니다(`tsconfig` `paths` 항목이나 선행 빌드 필요).
    - 필요 시점: 쇼케이스가 `tokens`를 쓰기 시작할 때.
4. **`private: true`에서 `publish`가 거부되는지**(해당 없음: 2026-12-06 에 네 패키지 모두 `private`를 지웠습니다)
    - 재현 조건: `bun publish --dry-run`.
    - 생략 이유: `bun pm pack`은 `--dry-run`과 스크래치 `--destination`만 실행했고 `publish`는 실행하지 않았습니다.
    - 남은 위험: 낮음.
    - 필요 시점: 공개 배포 결정 시.
5. **`native` tarball 테스트의 `node` 의존**
    - 재현 조건: `PATH`에 `node`가 없는 CI 환경에서 `package-build.test.ts` 실행.
    - 생략 이유: GitHub Actions `ubuntu-latest`에는 `node`가 있습니다.
    - 남은 위험: `node`가 없는 환경에서 테스트가 실패합니다.
    - 필요 시점: CI 러너를 바꾸거나 컨테이너화할 때(`setup-node` 추가).

## 2. 릴리스와 CI (Phase 6-4)

1. **`--apply` 실제 쓰기**
    - 재현 조건: 임시 복사본 저장소에서 `bun run release patch --apply`.
    - 생략 이유: 작업 트리의 `package.json`과 `CHANGELOG.md`를 보존해야 했습니다. 쓰기 경로는 `planRelease` 단위 테스트와 스크래치 모조 트리로만 확인했습니다.
    - 남은 위험: 파일 입출력 가장자리(`loadWorkspacePackages`, `runPackChecks`, `runRelease`)의 오류 메시지 경로.
    - 필요 시점: 첫 실제 릴리스 직전에 통합 검증 1회.
2. **`readOptionalFile`이 `ENOENT` 외 오류(`EACCES`, `EISDIR`)를 다시 던지는 동작**
    - 재현 조건: 읽을 수 없는 권한의 `package.json`을 가진 워크스페이스 디렉터리.
    - 생략 이유: `loadWorkspacePackages`가 모듈 내부 함수이고 파일시스템 모킹이 필요합니다.
    - 남은 위험: 오류 처리 회귀 미검출.
    - 필요 시점: 이 함수를 export하거나 `ROOT_DIR`을 주입 가능하게 바꿀 때.
3. **`--pack`(`bun pm pack --dry-run --ignore-scripts`) 경로**
    - 재현 조건: `bun run build:packages` 후 `bun run release patch --pack`, 그리고 `dist` 없이 실행한 경우(`dist/sharpening.css`가 `css` 파일 목록에서 빠질 수 있음).
    - 생략 이유: 이번 수정이 이 경로를 바꾸지 않았고, 절차에서 먼저 `build:packages`를 돌리는 것으로 갈음했습니다. 지적 R3은 반증되었습니다.
    - 남은 위험: `dist`가 없을 때의 목록 불완전.
    - 필요 시점: 릴리스 절차를 처음 수행할 때.
4. **`ci.yml`을 GitHub Actions에서 실행**(해소: 2026-12-05 `ubuntu-latest`(`ubuntu-26.04`)에서 실행했습니다. 커밋 `7560c24`에서 verify 잡은 약 2분에 통과했고, e2e 잡은 2003건 중 11건이 Linux 전제 차이로 실패해 한국어 글꼴 단계와 E2E 입력 · 경합 수정을 더했습니다. 수정 뒤 `73e391d` · `f29a659` · `8e15af4`의 CI 가 verify · e2e 모두 통과했습니다(`docs/PROCESS.md`). 상세는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7.1절)
    - 재현 조건: Git 저장소와 원격을 만들고 첫 push.
    - 생략 이유: Git 저장소가 아니고 원격이 없습니다. YAML 구문만 확인했습니다.
    - 남은 위험: tokens 차이 확인 단계(생성 4개 파일이 커밋돼 있어야 통과), `bun` 1.4.5 설치, Playwright 의존성 설치(`--with-deps`), `--frozen-lockfile`, 그리고 후속 라운드에서 `verify` 잡에 추가한 소비자 검증 단계(Chromium 설치 + `bun run test:consumer`, 콜드 설치 시간과 Linux에서 심볼릭 링크 방식 Playwright 러너)가 실제로 통과하는지 모릅니다.
    - 필요 시점: 저장소를 Git으로 만든 직후.
5. **루트 전역 게이트**
    - 재현 조건: `bun run typecheck`, `bun run lint`, 인자 없는 `bun test`, `bun run format:check`를 모든 작업이 끝난 상태에서 실행(해소: 각 후속 단계가 통합 직후 실행했고 `bun test` 173건 · `verify` 위반 0건 · `format:check`를 확인했습니다. 최종 전 게이트 실행은 통합 단계의 `docs/PROCESS.md` 기록을 봅니다).
    - 생략 이유: 병렬 작업 중에는 다른 에이전트의 작업 중 파일 때문에 흔들려 합격 판정에 쓰지 않았습니다. 통합 마지막 단계에서 실행한 결과는 `docs/PROCESS.md`의 해당 작업 10번 항목에 기록합니다.
    - 남은 위험: 트랙 간 상호작용으로 인한 실패.
    - 필요 시점: 통합 마지막 단계(`bun install`로 `bun.lock` 갱신 후).

## 3. 네이티브 프리미티브 (Phase 9)

1. **실기기 · 시뮬레이터 렌더링과 터치 영역 동작**
    - 재현 조건: iOS/Android(Fabric와 Paper 둘 다)의 Expo 또는 RN 앱에서 `SpTabs` 막대형(음의 `marginVertical: -4` + `paddingVertical: 4`), `SpInput` `Pressable` 래퍼(`-6`/`6`), `fitted` 탭의 `hitSlop`을 눌러 보기. 막대형 탭 `ScrollView` 안에서 트리거가 36 - `hairlineWidth` 높이까지 늘어나는지, 활성 막대의 절대 위치가 맞는지도 함께 확인.
    - 생략 이유: Expo/Metro, 기기, 시뮬레이터가 없습니다. 정당성은 RN 0.88.1 소스(`YogaLayoutableShadowNode` `getContentBounds`, `RCTViewComponentView` `betterHitTest`, `TouchTargetHelper`) 읽기에만 있습니다.
    - 남은 위험: 레거시 아키텍처나 이후 RN 버전에서 다르게 동작할 수 있습니다.
    - 필요 시점: Expo/RN 예제 앱이나 기기 테스트 환경이 생길 때.
2. **컴포넌트 렌더 트리 테스트**
    - 재현 조건: `SpCard`의 `hasContent`(`false`, `null`, `''`, `[false, null, '']`가 빈 것으로 취급되는지), `SpInput` 누르면 포커스, `Pressable` `style` 콜백, `accessibilityState` 병합, `TextInput` `onFocus`/`onBlur` 테두리 전환.
    - 생략 이유: `bun:test`에 RN 렌더러나 테스트 환경이 없습니다(`react-test-renderer`와 `react-dom`이 `packages/native`에 설치돼 있지 않음). 스타일 빌더와 소스 정적 검사로 대신했고 `hasContent` 식은 `bun -e`로만 확인했습니다.
    - 남은 위험: 컴포넌트가 빌더 결과를 잘못 배선하는 회귀.
    - 필요 시점: `@testing-library/react-native` 등 렌더러 의존성 추가가 승인될 때.
3. **Expo Web(`react-native-web`) 출력**
    - 재현 조건: Expo Web 타깃에서 `hairlineWidth`가 1px로 해석되는지, `fontVariant`가 `font-variant-numeric`으로 변환되는지, 음의 마진 터치 영역과 `numberOfLines`가 동작하는지.
    - 생략 이유: Expo 앱을 실행하지 않았습니다.
    - 남은 위험: Expo Web 지원을 주장할 수 없습니다. 문서에도 "실행하지 않았다"고 적혀 있습니다.
    - 필요 시점: Expo Web 지원을 표명하기 전.
4. **`SpSectionRow` 비가압 모드의 `Pressable` 전용 prop**
    - 재현 조건: `onPress` 없이 `onLongPress`, `android_ripple` 전달.
    - 생략 이유: `PressableProps`를 `View`에 전개하므로 무시되며 위험이 낮습니다.
    - 남은 위험: 낮음.
    - 필요 시점: 비가압 행에 길게 누르기를 지원할 때.
5. **눌린 `destructive` 버튼 글자 대비**
    - 재현 조건: 라이트 테마에서 `border` 채움(불투명 회색) 위의 `destructive` 글자 대비 측정(약 3).
    - 생략 이유: 일시적 상태라 테스트하지 않았습니다.
    - 남은 위험: 눌림 상태 대비가 요구사항이 되면 부족합니다.
    - 필요 시점: 눌림 상태 대비를 요구사항으로 올릴 때.
6. **눌림 배경 선택의 시각 검증**
    - 재현 조건: `border` 토큰을 눌림 채움으로 쓴 `outline`/`ghost`/`destructive` 버튼과 비활성 탭의 `card` 눌림을 실제 화면에서 보기.
    - 생략 이유: 토큰 값 비교(4개 테마에서 `background` · `card` · 푸터 `muted`와 다름)만 테스트했습니다.
    - 남은 위험: 라이트 테마에서 웹의 은은한 호버보다 강한 눌림으로 보일 수 있습니다.
    - 필요 시점: 실기기 검증 때.

## 4. E2E (Phase 8)

### 4-1. 환경과 범위

1. **Linux 기준 이미지 없음**
    - 재현 조건: Linux에서 `bun run test:e2e` 실행 시 `@visual` 295건이 기준 이미지 누락으로 실패.
    - 생략 이유: 기준 이미지는 `darwin` 전용입니다. CI는 `--grep-invert @visual`로 제외합니다.
    - 남은 위험: CI에서 시각 회귀를 검출하지 못합니다.
    - 필요 시점: CI에 시각 게이트를 넣기로 결정할 때(고정 컨테이너 이미지와 폰트 번들 결정이 선행).
2. **시스템 폰트 의존**
    - 재현 조건: `Pretendard`와 `JetBrains Mono`가 설치된 macOS 또는 다른 macOS 버전에서 `@visual` 실행. 생성 장비에는 두 폰트가 없어 `.SF NS`, `Apple SD Gothic Neo`, `Menlo`로 렌더링됨(CDP로 확인).
    - 생략 이유: 장비가 한 대입니다.
    - 남은 위험: 장비에 따라 `@visual` 295건 전체가 실패할 수 있습니다.
    - 필요 시점: 두 번째 장비에서 스냅샷을 돌릴 때.
3. **`data-radius='sharp'` 프리셋 미캡처**(부분 해소: `neutral-dark` 35장, 5절 참고)
    - 남은 부분: `sharp` x `neutral-light` · `warm-dark` · `warm-light` 105건과 열린 표면의 `sharp` 모습은 6-4절에 있습니다.
4. **Chromium만 검증**
    - 재현 조건: Firefox · WebKit 프로젝트를 추가해 전체 스위트 실행(브라우저가 내려받아져 있지 않음).
    - 생략 이유: 지원 범위가 정해지지 않았습니다.
    - 남은 위험: 엔진별 렌더링 · 기하 차이, `MediaImage` `src` 재대입 동작, 터치 `pointercancel` 순서(WebKit 포함) 미검출.
    - 필요 시점: 브라우저 지원 범위 확정 시.
5. **초기 렌더 상태만 캡처**(해소: 쇼케이스에 배치된 모달 · 플로팅 · 토스트 · 접힌 `Sidebar`는 캡처, 5절 참고)
    - 남은 부분: 쇼케이스에 배치되지 않은 변형은 열 수 없어 6-5절에 있습니다. 비활성 탭 패널 내부 캡처는 하지 않았습니다.
6. **전체 페이지 캡처 중 `resize` 이벤트**
    - 재현 조건: 높이 기반 미디어 쿼리나 `resize`에 반응하는 요소를 추가한 뒤 `@visual` 실행. Chromium이 전체 페이지 캡처 중 레이아웃 뷰포트를 문서 크기로 잠시 넓히며 `resize`를 1회 발생시킴(140건 중 64건에서 관측).
    - 생략 이유: 현재 화면에는 영향이 없음을 반복 실행으로 확인했습니다.
    - 남은 위험: 그런 요소를 추가하면 캡처가 흔들립니다.
    - 필요 시점: 높이 기반 미디어 쿼리 또는 `resize` 반응 요소를 추가할 때.
7. **소요 시간과 타임아웃 여유**
    - 재현 조건: 코어가 적은 장비나 CI 러너에서 `expect` 15초, 테스트 60초 안에 3840x2160 캡처가 끝나는지.
    - 생략 이유: Apple M5 Max 18코어, 워커 9개 기준(전체 약 21~25초)만 측정했습니다.
    - 남은 위험: 느린 러너에서 타임아웃.
    - 필요 시점: 스냅샷을 CI에서 돌릴 때.
    - 2026-12-05 CI 측정: 스냅샷을 뺀 2003건이 `ubuntu-latest`(4 vCPU, 워커 2개)에서 `17.9분`, e2e 잡 전체 약 `18.5분`(`timeout-minutes` `30`)이었습니다. 스냅샷을 더하면 이 여유로는 부족할 수 있습니다.

### 4-2. `VirtualScroll`

1. **썸 드래그, 트랙 클릭의 부드러운 이동, 창 모드(세로) 트랙**
    - 재현 조건: 썸을 끌거나 트랙을 클릭해 위치 비율 확인.
    - 생략 이유: 로드맵 범위 밖입니다.
    - 남은 위험: 썸 조작 회귀 미검출.
    - 필요 시점: 썸 조작 코드를 바꿀 때.
2. **가로 트랙패드 휠(`deltaX` 우세)**
    - 재현 조건: `deltaX`가 큰 휠 이벤트.
    - 생략 이유: `shouldTranslateWheelToHorizontal`의 `deltaX` 분기는 `bun` 단위 테스트로만 확인했습니다.
    - 남은 위험: 브라우저 통합에서의 회귀 미검출.
    - 필요 시점: 휠 변환 조건을 바꿀 때.
3. **관성 단언은 가짜 시계의 16ms 프레임으로만**
    - 재현 조건: 120Hz 디스플레이, 저성능 장비의 `dt` 변동(64ms 클램프 포함).
    - 생략 이유: 가짜 시계는 결정적이지만 실제 프레임 변동을 재현하지 않습니다.
    - 남은 위험: `stepInertiaFrame` 단위 테스트에만 의존합니다.
    - 필요 시점: 관성 루프를 바꿀 때.
4. **터치 패스스루: 실제 모바일 브라우저와 `preventDefault`**
    - 재현 조건: iOS Safari와 Android Chrome에서 스와이프(플링과 스크롤 체이닝 포함). 터치 처리에 `touchmove` 리스너를 추가하는 경우.
    - 생략 이유: CDP 터치 입력과 Chromium으로만 검증했습니다(2026-12-05부터 `Input.dispatchTouchEvent` 단계 입력과 놓기 전 `200ms` 정지. 이전의 `Input.synthesizeScrollGesture`는 Linux 헤드리스에서 패닝을 시작하지 않음). `touchmove`가 기본 동작을 막았는지는 직접 관찰하지 않으며(캡처 단계 관찰자는 이후 핸들러를 못 봄), 네이티브 스크롤을 막되 드래그 상태는 건드리지 않는 회귀는 스크롤 거리 단언만 잡습니다.
    - 남은 위험: 실제 기기와 WebKit의 `pointercancel` 순서 차이, 스크롤 차단 회귀 일부 미검출.
    - 필요 시점: 모바일 브라우저 지원 범위 확정 시, `touchmove` 리스너를 추가할 때.

### 4-3. `ScrollbarToc`

1. **활성(현재 위치) 항목 표시**(해소, 5절 참고)
    - 남은 부분: 클릭 기억의 중단 경로와 `contentKey` 변경 경로는 6-3절에 있습니다.
2. **문서 높이가 그대로인 채 본문만 밀릴 때 인디케이터 화면 위치**(활성 판정은 매 프레임 현재 위치를 읽어 영향 없음, 인디케이터 위치 갱신만 남음)
    - 재현 조건: 문서 높이를 바꾸지 않고 본문 위쪽 요소를 이동시킨 뒤 인디케이터 위치 확인.
    - 생략 이유: 클릭 이동은 클릭 시점 재계산으로 정확하지만, 위치 갱신은 `ResizeObserver`가 보는 문서 크기 변화에만 반응합니다.
    - 남은 위험: 다음 재계산 전까지 낡은 화면 위치가 남습니다.
    - 필요 시점: 위치 변화 감지를 넣기로 할 때.
3. **문서 실제 끝 근처에서 브라우저가 캡하는 이동**(해소: 컴포넌트가 목표를 최대 스크롤로 제한하고 빈 블록을 덧붙이지 않은 실제 문서에서 `1440` · `2560` · `3840` 끝까지 스크롤 · 클릭을 단언, 5절 참고)
4. **인디케이터가 주 헤더(44px) 높이 안에 놓일 만큼 문서 맨 위에 헤딩이 있는 화면**
    - 재현 조건: 그런 화면(저장소에 없음)에서 레일 방식이 겹침을 막는지.
    - 생략 이유: 해당 화면이 없습니다.
    - 남은 위험: 새 화면에서 인디케이터가 sticky 헤더와 겹칠 수 있습니다.
    - 필요 시점: 그런 화면을 추가할 때.

### 4-4. `Editor` 와 기타 컴포넌트

1. **다시 실행 후 선택 범위**
    - 재현 조건: 단어 선택 → `Ctrl/Cmd+B` → `Z` → `Shift+Z`. 히스토리는 커서 하나만 기록해 굵게 다시 실행 후 선택이 닫는 마커 앞 커서로 접힘.
    - 생략 이유: 현재 동작을 그대로 단언하고 있습니다.
    - 남은 위험: 선택 범위 복원이 요구사항이 되면 테스트가 현재의 부족한 동작을 고정하고 있습니다.
    - 필요 시점: 히스토리에 선택 범위를 기록하기로 할 때.
2. **IME 조합 중 단축키와 Undo**
    - 재현 조건: 한국어 조합 중 단축키 입력.
    - 생략 이유: Playwright에서 한국어 조합 재현이 불안정합니다.
    - 남은 위험: `isComposing` 처리 회귀 미검출.
    - 필요 시점: IME 처리 코드를 바꿀 때.
3. **`fitted` 탭 바 넘침 시 스크롤과 잘린 탭 선택**
    - 재현 조건: 탭 폭 합이 바보다 큰 `fitted` `TabsList`에서 가로 스크롤하거나 잘린 탭을 선택.
    - 생략 이유: 한 줄 유지와 세로 스크롤 없음만 단언했습니다.
    - 남은 위험: 넘친 탭 바는 스크롤바 없이 잘린 라벨로만 더 있음을 알려 발견하기 어렵습니다.
    - 필요 시점: 탭 바 넘침 표시를 넣기로 할 때.
4. **프레임워크 무관 CSS의 `.sp-tab` 줄바꿈**(해소: `packages/css/components.css`의 `.sp-tab`에 `white-space: nowrap`이 있습니다)
    - 재현 조건: `packages/css`의 `.sp-tab`에 `white-space: nowrap`이 있는지, 좁은 폭에서 줄바꿈되는지.
    - 생략 이유: 소유 경로 밖이었습니다.
    - 남은 위험: 웹 `TabsTrigger`와 동작이 어긋납니다.
    - 필요 시점: `.sp-tab`을 다음에 수정할 때.
5. **터치 영역 확장 가로 넘침의 라우트 밖 배치**
    - 재현 조건: 다른 28px 이하 아이콘 버튼이 화면 가장자리에 붙는 배치.
    - 생략 이유: 현재 16개 라우트(`ROUTES`) 배치만 지킵니다(`touch-viewport.e2e.ts`가 라우트 단위로 잡음).
    - 남은 위험: 같은 8px 넘침 재발.
    - 필요 시점: 화면 가장자리에 아이콘 버튼을 새로 배치할 때.

### 4-5. `MediaImage`

1. **`subSrc` 전환**
    - 재현 조건: 서버 렌더링 화면에서 `subSrc`가 있는 `MediaImage`의 하이드레이션 전 실패.
    - 생략 이유: 서버 렌더링되는 `subSrc` 사용처가 없어 E2E로 확인하지 못했습니다. 실패 표시와 같은 `handleError` 분기라 간접 확인만 했습니다.
    - 남은 위험: `subSrc` 경로 회귀 미검출.
    - 필요 시점: `subSrc`를 서버 렌더링 화면에 쓸 때.
2. **`onError` 호출 단언**
    - 재현 조건: `onError`를 넘기는 서버 렌더링 사용처.
    - 생략 이유: 쇼케이스에 `onError` 사용처가 없어 직접 단언하지 못했습니다(실패 UI 전환과 같은 함수 안에서 호출됨).
    - 남은 위험: `onError` 전달 회귀 미검출.
    - 필요 시점: 쇼케이스나 소비자가 `onError`를 쓸 때.
3. **`src` 재대입은 Chromium에서만**
    - 재현 조건: Firefox · WebKit에서 하이드레이션 전에 실패한 이미지가 실패 표시로 넘어가는지.
    - 생략 이유: 브라우저가 없습니다.
    - 남은 위험: 다른 엔진에서 스켈레톤에 머물 수 있습니다.
    - 필요 시점: 브라우저 지원 범위를 정할 때.
4. **고유 크기 없는 SVG의 정상 로드**
    - 재현 조건: `complete`이고 `naturalWidth`가 `0`인 정상 SVG가 실패로 처리되지 않는지(깨진 이미지와 구분 불가라 성공 경로만 보정하고, 실패 경로는 `src` 재대입으로 브라우저가 판정하게 했음).
    - 생략 이유: 이를 직접 재현하는 사용처가 쇼케이스에 없습니다.
    - 남은 위험: 정상 SVG가 한 번 더 요청될 수 있습니다.
    - 필요 시점: 고유 크기 없는 SVG를 `MediaImage`로 서버 렌더링할 때.

### 4-6. 스펙 의존

1. **flight 페이로드 형식**
    - 재현 조건: Next.js가 flight 페이로드의 `T<16진 바이트 길이>,<문자열>` 행 형식을 바꾼 버전으로 올림.
    - 생략 이유: `MediaImage` 실패 테스트가 이 행을 치환하며, 형식이 바뀌면 치환 건수 단언에서 실패하도록 설계했습니다.
    - 남은 위험: Next.js 업그레이드 때 이 테스트만 깨질 수 있습니다.
    - 필요 시점: Next.js 주 버전 · 부 버전 업그레이드 때.
2. **`image-lightbox` 열림 애니메이션**
    - 재현 조건: 열림 애니메이션이 첫 프레임에 남은 상태에서 클릭.
    - 생략 이유: `openLightbox`가 `getAnimations().finished`를 기다려 안정화했습니다(`--repeat-each=5` 50건 통과).
    - 남은 위험: 모션 토큰을 바꾸면 대기 방식을 다시 봐야 합니다.
    - 필요 시점: 모션 토큰이나 `ImageLightbox` 열림 방식을 바꿀 때.

## 5. 해소된 부채

부채로 적혔으나 이후 수정 단계에서 해소된 항목입니다. 1~8번은 첫 수정 단계, 9번부터는 같은 날 후속 라운드(`docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`)에서 해소했습니다. 중복 작업을 막기 위해 남깁니다.

1. `packages/native`의 `dist` 정리 단계 부재(트랙 보고의 `unresolved`): `packages/native/scripts/build-dist.ts`가 `dist`를 비우고 오래된 파일이 사라지는 것을 확인했습니다(지적 pkg-4).
2. `.prettierignore`에 `dist`가 없어 `prettier --write`가 `packages/native/dist`를 덮어쓴 문제: 통합 단계에서 `.prettierignore`를 연결했습니다(`PROCESS.md` 8번).
3. `computeChangedRange`의 `bun` 단위 테스트 부재: 통합 단계에서 `scripts/editor-history.test.ts`를 추가했습니다(`PROCESS.md` 8번). 이 테스트는 2026-12-05 폴더 정리에서 `packages/shadcn/tests/editor-history.test.ts`로 옮겼습니다.
4. `MediaImage` 하이드레이션 전 `error` 경로 미검증 · 미수정: `src` 재대입으로 고쳤고 회귀 테스트가 있습니다(지적 E2E-02). 남은 부분은 위 4-5절입니다.
5. `ScrollbarToc` 클릭 정확도가 3840x2160에서 검증되지 않던 문제: 문서 끝에 빈 공간을 덧붙여 해소했습니다(지적 E2E-05, 위 4-3절 3번).
6. 터치 패스스루가 JS 드래그로 처리돼도 통과하던 문제: 이벤트 기록 단언으로 해소했습니다(지적 E2E-04, 위 4-2절 4번이 남은 부분).
7. `ArticleFilter` 태그 필터의 접근성 이름 누락, fitted 탭 라벨 줄바꿈, `ai-workbench` 380px 보조 헤더, 시리즈 레일 빈 블록, 인디케이터 겹침: 각각 수정하고 회귀 스펙을 추가했습니다(`docs/bug/2026-12-04-*`).
8. `native` 탭 막대 터치 영역, `SpInput` Android 터치 영역, 눌림 배경, 배지 `0` 대비, `SpCard` 거짓 자식, 고정 높이 라벨, 탭 카운트 접근성 이름: 코드와 스타일 불변식 테스트로 수정했습니다. 단 기기 검증은 위 3절 1번에 남아 있습니다.
9. 패키지 방식 설치 후 실제 `next build`(1-2절 1번)와 Tailwind 클래스 스캔 · CSS 해석(1-2절 2번): `bun run test:consumer`가 `.tgz` 3개를 빈 Next.js 앱에 `bun add`로 설치해 타입체크, `next build --webpack`, `node_modules` 안 `@source` 스캔, 토큰 정의, `data-radius='sharp'` 규칙, 서버 렌더링 마크업, 브라우저 계산 스타일 · `Dialog` 하이드레이션 · 콘솔 오류 0건을 검증합니다. bun 기준만 해소됐고 나머지는 6-1절입니다.
10. `ScrollbarToc` 활성 표시(4-3절 1번)와 문서 끝 근처 이동(4-3절 3번): 래퍼에 구현했고, 문서 끝을 최대 스크롤로 제한해 `/tech-blog` `1440` · `2560` · `3840`에서도 마지막 헤딩이 활성이 됩니다. 빈 블록을 덧붙이지 않은 실제 문서 스펙과 리렌더 `0`회 단언이 있습니다.
11. `data-radius='sharp'` 시각 회귀(4-1절 3번): `neutral-dark` 전체 페이지 35장과 반경 기하 70건. 이 과정에서 기본 팔레트의 반경 토큰 명시도 결함을 찾아 `scripts/build-tokens.ts`에서 고쳤습니다. 나머지 조합은 6-4절입니다.
12. 열린 오버레이 · 접힌 `Sidebar` 캡처(4-1절 5번): 모달 영역 44장, 플로팅 · 토스트 영역 76장과 기하 · 인터랙션 스펙. 모달 안 컨트롤 행 높이와 오버레이 안 작은 아이콘 버튼의 터치 영역도 같은 단계에서 측정합니다.
13. `packages/shadcn/components.json`의 경로 문제: `tailwind.css`를 고치고 `paths`는 넣지 않기로 결정했습니다(새 문서 9절). 이 패키지 안에서 `add` · `info`가 실패하는 것은 의도된 상태이며 문서화했습니다.
14. 굵은 포인터 터치 영역이 `44px`에 못 미치던 문제와 접힌 토스트 · `MessageScroller` · 첨부 칩의 겹침: 수정과 회귀 스펙(`touch-viewport.e2e.ts` 30건, `message-scroller.e2e.ts` 7건). 기본 변형 `Pagination` 겹침은 측정할 수 없어 6-3절에 남았습니다(이후 해소, 6-3절 3번).
15. 포커스 표시가 두 줄이거나 없던 문제와 `NavigationMenu` · `Command` 행 높이: 수정과 키보드 순회 스펙(`focus-indicator.e2e.ts` 131건). 사각지대는 6-2절입니다.

## 6. 후속 라운드의 새 테스트 부채

2026-12-04 후속 라운드(남은 결함 정리, 모달 · 플로팅 · `sharp` E2E 확장, 포커스 일관성, 패키지 묶음과 소비자 검증)에서 지금 검증하지 못했거나 생략한 항목입니다. E2E 스펙 안쪽의 세부 부채(대상별 행)는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절이 소유하고, 여기서는 항목을 라운드 관점으로 다시 모으되 그 문서에 없는 패키징 항목을 더합니다. 항목은 재현 조건, 생략 이유, 남은 위험, 필요 시점 순서입니다.

### 6-1. 패키지 묶음과 소비자 검증

1. **CI에서의 첫 실행과 콜드 설치**(해소: 2026-12-05 커밋 `7560c24`의 verify 잡이 `ubuntu-latest`에서 콜드 설치, Chromium 설치(`--with-deps`), 심볼릭 링크로 연결한 Playwright 러너의 `bun run test:consumer`까지 통과했습니다. 잡 전체 약 2분)
    - 재현 조건: Git 저장소와 원격을 만든 뒤 `ci.yml`의 `verify` 잡(Chromium 설치, `bun run test:consumer`)을 `ubuntu-latest`에서 실행.
    - 생략 이유: Git 저장소가 아니고 Actions를 돌릴 수 없습니다. 모든 로컬 실행은 웜 bun 캐시(설치 `0.3~1.2초`)였습니다.
    - 남은 위험: 콜드 설치 시간, `bunx playwright install --with-deps chromium`과 심볼릭 링크로 연결한 Playwright 러너가 Linux에서 동작하는지 모릅니다.
    - 필요 시점: 저장소를 Git으로 만든 직후 첫 CI 실행.
2. **pnpm · npm 설치와 `@sharpening/css` 형제 심볼릭 링크 해석의 자동 검증**
    - 재현 조건: `fixtures/consumer-next`를 pnpm · npm으로 설치하는 하니스 옵션을 만들어 실행.
    - 생략 이유: 하니스는 bun 전용입니다. 리뷰 단계에서 문서 절차대로 만든 소비자가 `pnpm 12.6.0`, `npm 11.20.0`에서 peer 자동 설치와 빌드를 통과하는 것을 손으로 한 번 확인했지만 재현 가능한 자동 검증이 아닙니다.
    - 남은 위험: 패키지 매니저별 해석 실패(특히 pnpm의 `theme.css` 토큰 import)가 회귀해도 자동으로는 잡히지 않습니다.
    - 필요 시점: 공개 배포 전, 또는 pnpm · npm 지원을 약속할 때.
3. **기본 Turbopack 빌드**
    - 재현 조건: 하니스의 `next build --webpack`에서 `--webpack`을 뺀 채 전체 단계 실행.
    - 생략 이유: 쇼케이스와 하니스가 `--webpack`을 씁니다. 리뷰에서 `--webpack`을 빼도 전체 단계가 통과함을 손으로 확인했을 뿐입니다.
    - 남은 위험: Turbopack 전용 회귀가 현재 하니스로는 잡히지 않습니다.
    - 필요 시점: 문서가 Turbopack 빌드를 권장하기 시작할 때.
4. **패키지 하나를 설치하지 않은 음성 대조**
    - 재현 조건: tarball 3개 중 하나를 설치하지 않고 실행.
    - 생략 이유: 하니스는 항상 3개를 설치하고 bun은 누락 peer를 자동 설치합니다. 이 검사만을 위한 하니스 옵션은 테스트 전용 코드가 되어 넣지 않았습니다. 클래스 목록이 달라지는 경우는 `inspectBuiltCss` 단위 테스트가 덮습니다.
    - 남은 위험: 낮음(`@sharpening/css` tarball만 설치하지 않은 변형이 설치 단계에서 실패함은 리뷰에서 확인, 나머지 조합은 미확인).
    - 필요 시점: 패키지 분리 방식을 바꿀 때.
5. **peer가 범위 안 최신으로 풀림**
    - 재현 조건: `lucide-react`, `radix-ui`, `sonner` 등 peer의 새 호환 버전이 나온 뒤 CI의 소비자 단계 실행.
    - 생략 이유: 실제 소비자와 같은 결과를 보려는 의도된 설계입니다(템플릿이 peer를 선언하지 않음).
    - 남은 위험: 이 저장소 변경 없이 소비자 단계만 실패할 수 있습니다.
    - 필요 시점: CI에서 소비자 단계만 실패할 때 먼저 이 가능성을 봅니다.
6. **`react-native`가 필수 peer라 웹 소비자에도 자동 설치됨**
    - 재현 조건: `@sharpening/native/tokens`만 쓰는 웹 소비자에 tarball 설치.
    - 생략 이유: peer 계약이 바뀌는 정책 결정이라 사용자 확인 대기입니다(새 acknowledge 문서 11절 1번).
    - 남은 위험: 설치와 빌드는 성공하나 불필요한 의존 트리가 설치됩니다.
    - 필요 시점: 웹 토큰 소비를 지원 대상으로 정할 때.
7. **Metro/Expo 번들**: 1-3절 1번과 같습니다. 소비자 검증은 웹 경로(RSC에서 토큰 읽기)만 덮습니다.
8. **저장소 밖 잔여물**
    - 재현 조건: 리뷰와 부정 대조 실행에서 만든 임시 폴더(`/var/folders/.../sharpening-consumer-*`, 스크래치 `verify-consumer` 약 `8.5GB`)가 권한 거부로 지워지지 않았습니다.
    - 남은 위험: 디스크 사용뿐이며 저장소에는 영향이 없습니다.
    - 필요 시점: 사용자가 직접 삭제합니다.

### 6-2. 포커스 표시

1. **프레임워크 무관 CSS(`.sp-*`)의 포커스 표시**: 쇼케이스가 `.sp-*` 컨트롤을 렌더링하지 않아 자동 테스트가 없고, 저장소 밖 스크래치 페이지에서 `.sp-btn`(기본 · `outline` · `destructive` · 바 · 바 아이콘), `.sp-input`(정상 · 오류), `.sp-segmented-item`, `.sp-tab`, `.sp-range` 썸을 계산 스타일과 썸 픽셀 차이로 한 번 확인했습니다. 남은 위험은 `.sp-*` 회귀 미검출이고, `.sp-*` 검증 페이지를 추가할 때 필요합니다.
2. **상태가 있는 조합**: 라우트 순회는 처음 상태에서만 포커스하므로 오류(`aria-invalid`) `Input` · `Textarea` · `Button`, 켜진 `Toggle`(바 밖 크기), 기본 변형 `ButtonGroup`, 포커스 가능한 `.sp-btn-group`은 순회 경로에 닿지 않습니다(오류 입력은 `invite-dialog-invalid` 기준 이미지에만 담김). 상태 색이 포커스 색을 이기는 회귀를 놓칠 수 있고, 그 상태를 순회 경로에 둘 때(예: 오류를 띄운 뒤 순회) 필요합니다.
3. **실제 가시성**: 계산 스타일만 보므로 조상의 `overflow`에 잘리거나 대비가 낮아 보이지 않는 표시는 판정하지 못합니다. 포커스 표시 대비 기준(WCAG 2.4.11)을 채택할 때 필요합니다.
4. **호버로만 열리는 표면**: `Tooltip` · `HoverCard`는 포커스 순회에서 제외했습니다. 터치에서 열리지 않는 Radix 동작과 함께 대체 경로를 정할 때(새 acknowledge 문서 11절 5번) 필요합니다.

### 6-3. 터치 영역, `ScrollbarToc`, 토스트

1. **`ScrollbarToc` 클릭 기억의 중단 경로**(해소: 2026-12-05 `scrollbar-toc` 패키지 통합 커밋 `3714a13`에서 사용자 입력으로 기억을 지우도록 구현했습니다. 현재 부채는 `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md`에 있습니다. 아래는 해소 전 기록): 클릭한 항목의 부드러운 스크롤이 문서 끝에 닿기 전에 사용자가 다른 곳으로 가면 기억이 남아 나중에 문서 끝에서 마지막 헤딩 대신 그 항목이 활성일 수 있습니다. 스펙은 `reducedMotion: 'reduce'`에서만 돌려 이 경로를 재현하지 않았습니다. 사용자 입력으로 기억을 지우기로 할 때 필요합니다.
2. **`ScrollbarToc` `contentKey` 변경 경로**: 다시 그린 뒤 유지는 `ResizeObserver`와 창 `resize` 경로로만 단언했고 이펙트 재실행 경로는 따로 단언하지 않았습니다. `contentKey`를 바꾸는 화면을 추가할 때 필요합니다.
3. **기본 변형 `Pagination` 이웃 히트 영역**(해소: 2026-12-05 기본 변형 묶음에 굵은 포인터 간격 `pointer-coarse:gap-4`를 두고 `interaction/component-defect-regressions.e2e.ts`의 굵은 포인터 터치 영역 2건이 `/components/pagination` · `/components/paginator` 무대에서 고정합니다, `docs/bug/2026-12-05-pagination-touch-targets.md`. 아래는 해소 전 기록): 쇼케이스에 기본 변형(`28px` 링크, `gap-1`)이 없어 측정하지 못했습니다(중심 거리 `32px`이라 `44px` 확장이 겹침). 굵은 포인터에서 가장자리를 누르면 이웃 페이지로 갈 수 있습니다. 기본 변형을 화면에 쓸 때 필요합니다.
4. **히트 런 `1px` 과대 측정**: 반 픽셀 경계에서 `elementFromPoint`가 양쪽을 포함해 이웃 영역이 `1px` 겹치는 회귀를 놓칠 수 있습니다(`::after` 사용 크기 단언이 크기 부족은 잡음). 히트 측정 정밀도가 문제 될 때 필요합니다.
5. **내보내기 툴팁**: `/media-studio` 내보내기 툴팁은 트리거가 문서를 불러오기 전 `disabled`라 열 수 없어 플로팅 대상에 없습니다. 같은 `TooltipContent`(`collisionPadding` `8`) 배치 prop 회귀를 놓칠 수 있고, 문서를 불러온 상태를 E2E로 만들 때 필요합니다.
6. **Calendar 이동 버튼 터치 테스트의 판별력**: 열린 `Sheet` 안 `Calendar` 달 이동 버튼 테스트 2건은 범위 확장이라 수정 전 실패를 보지 않았습니다(같은 헬퍼의 판별력은 앞 단계에서 확인).

### 6-4. `sharp`

1. **다른 팔레트 · 테마 조합**: `sharp` x `neutral-light` · `warm-dark` · `warm-light` 105건은 스냅샷이 없고 기하 단언도 `neutral-dark`에서만 돌립니다(반경은 팔레트와 독립이라 두 배로 늘리지 않음). `sharp`를 `neutral-dark` 밖의 배포 대상으로 정할 때 필요합니다.
2. **열린 표면과 상호작용 상태**: 열린 모달 · 플로팅 표면 · 토스트의 `sharp` 모습과 호버 · 포커스에서 반경이 바뀌는 스타일은 측정하지 않습니다(기하 단언은 정적 페이지만 봄). 표면 반경 토큰을 바꾸거나 `sharp`를 확대할 때 필요하며 `floating-targets`와 `modal-targets`의 `radius` 필드를 재사용합니다.
3. **새 컨트롤 등록**: 슬롯 표(`RADIUS_TOKEN_BY_SLOT`)에 없는 새 컨트롤은 `micro`에서 슬롯이 있으면 실패하도록 해 두었으므로 컨트롤을 만들 때 표에 등록해야 합니다.

### 6-5. 쇼케이스에 배치되지 않은 변형과 환경

1. **모달 변형**: `Sheet`의 `top` · `bottom`, `SheetFooter` · `DrawerFooter`, `Dialog` 안 `Command`, 이미지 1장짜리 `ImageLightbox`, 같은 행에 `Input`과 `Button`을 둔 모달 폼은 열 수 없어 검증하지 못했습니다. 영역보다 넓은 라이트박스 이미지는 `380` · `768`에서만 확인됩니다. 그 변형을 화면에 쓸 때 `MODAL_TARGET`에 등록하면 됩니다.
2. **플로팅 변형**: `DropdownMenuCheckboxItem`, `Select` `item-aligned` 위치와 긴 목록 스크롤, `Combobox` 빈 결과, 태그 추가 행, 토스트 `action` · `cancel`과 `error` · `warning` 유형, 위 · 왼쪽으로 뒤집혀 열리는 표면. 화면에 쓸 때 `FLOATING_TARGET`에 등록합니다. 메뉴 키보드 탐색(화살표 · `Home` · `End` · 문자 탐색)과 토스트 레이아웃 경계 `600px`(`380` · `768`만 실행), RTL 배치도 검증하지 않았습니다.
3. **삭제 확정 뒤 포커스와 Safari 클릭 포커스**: 삭제하면 연 버튼의 행이 사라져 포커스가 `body`로 가고(`Escape` 경로만 단언), Safari는 클릭으로 버튼에 포커스를 주지 않아 `Trigger` 없는 모달의 포커스 복귀가 안 될 수 있습니다. 목록 컴포넌트의 삭제 후 포커스 정책을 정할 때, 브라우저 지원 범위를 정할 때 필요합니다.
4. **모달 레이아웃 안정성 46건의 Linux 전제**(해소: 2026-12-05 Linux CI 와 Linux 진단 컨테이너에서 46건이 통과해 네이티브 스크롤바 폭이 `0`보다 큼을 확인했습니다): 네이티브 스크롤바 폭이 `0`보다 큰 환경을 전제하고 macOS 헤드리스에서만 실행했습니다. Linux CI에서 폭이 `0`이면 그 단언에서 실패합니다.
5. **글자 폭 의존**: 툴팁처럼 글자 폭으로 크기가 정해지는 표면은 폰트에 따라 폭이 달라지고, 폭이 정수가 되는 폰트에서는 반올림 넘침이 재현되지 않습니다. Linux CI에서 기하 단언을 돌릴 때 필요합니다. 2026-12-05 Linux CI 에서 이 의존이 실제로 드러났습니다. Playwright 의존성의 한글 대체 글꼴 `WenQuanYi Zen Hei`로는 `380` 헤더가 `300px` 래퍼를 `6px` 넘어 8건이 실패했고, CI 에 `Noto Sans CJK KR`을 대체 글꼴로 고정하는 단계를 더했습니다. 그 글꼴의 여유는 약 `3px`(macOS `7px`)이라 헤더 문구가 늘면 Linux 에서 먼저 넘칩니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7.1절 · 8절).
6. **수정 전 실패 재현 기록**: 앞선 실행이 고친 모달 결함 6건의 "수정 전 빌드에서 실패" 기록은 Git이 없어 수정 전 소스로 되돌릴 수 없어 재현하지 못했고 현재 빌드에서 회귀 스펙이 통과함만 확인했습니다.
7. **`image-lightbox.e2e.ts`의 소수 1자리 허용 오차**: `toBeCloseTo(소수 1자리)`는 이전 단계부터 있던 허용 오차입니다(자동 여백의 `1/64px` 차이 때문으로 보임). 건드리지 않았고 정확한 단언으로 바꿀 수 있는지 확인이 필요합니다.

### 6-6. `components.json`

1. **다른 패키지 매니저**: 스크래치에서 `bun.lock`만 두고 `bun`으로 `add`를 확인했습니다. `pnpm` · `npm`으로 쓰기 시작할 때 의존성 설치 동작을 확인해야 합니다.
2. **`@sharpening` 네임스페이스 레지스트리 사용(`registries` 필드)**(해소: 로컬 정적 서버 기준, 2026-12-06. CDN 주소로 받는 설치는 3번에 남음)
    - 실행 환경: macOS, Bun `1.4.5`, shadcn CLI `4.24.1`, Next.js `16.4.6` 최소 프로젝트(`components.json`의 `style`은 `new-york`, alias는 `@/components/ui` · `@/lib`).
    - 재현 절차: `bun run pack:packages`가 만든 `dist/packages/sharpening-shadcn-0.1.0.tgz`를 풀어 jsDelivr 경로 모양 `/npm/@sharpening/shadcn@0.1.0/`과 unpkg 경로 모양 `/@sharpening/shadcn@0.1.0/` 아래에 두고 `127.0.0.1`의 정적 서버로 제공합니다. 소비 프로젝트 `registries`에 `"@sharpening": "http://127.0.0.1:<포트>/npm/@sharpening/shadcn@0.1.0/dist/r/{name}.json"`을 등록하고 `bunx --bun shadcn@latest`로 실행합니다.
    - 확인한 것(jsDelivr 경로 모양, 실제 설치):
        - `add @sharpening/theme @sharpening/button --yes`: `button.json`, `internal-touch-target.json`, `lib-cn.json`, `theme.json`을 `200`으로 받아 파일 3개(`src/components/ui/button.tsx`, `src/lib/sharpening/cn.ts`, `src/lib/sharpening/internal/touch-target.ts`)를 쓰고 `globals.css`에 테마를 병합했습니다. import는 `@/lib/sharpening/*`로 바뀌었습니다.
        - `add @sharpening/markdown @sharpening/dialog --yes`: 컴포넌트 사이 의존(`markdown` -> `code-block` · `kbd` · `media-image` · `separator` · `skeleton` · `table`)과 내부 모듈 의존을 이어서 받아 파일 12개를 쓰고 이미 있는 2개는 건너뛰었습니다.
        - 두 번의 설치로 npm 의존성 6개(`class-variance-authority`, `clsx`, `lucide-react`, `radix-ui`, `sonner`, `tailwind-merge`)가 `peerDependencies`의 범위로 `package.json`에 들어갔습니다.
        - 설치한 `Button`, `CodeBlock`, `Markdown`, `Dialog`를 쓰는 페이지로 `next typegen && tsc --noEmit`과 `next build --webpack`이 통과했습니다. 빌드된 CSS에 `--sp-background` 정의, `.rounded-\[var\(--sp-radius-control\)\]`, `[data-radius=sharp]` 규칙, `sp-fade-in` 키프레임이 있고 서버 렌더링 HTML에 `data-slot` `button` · `code-block` · `markdown`이 있습니다.
        - `list @sharpening`은 `registry.json?limit=<n>&offset=<n>`을 요청해 아이템 91개를 찾았고, `view @sharpening/button`은 아이템 JSON을 출력했습니다. `registry add "@sharpening=<주소>"`는 `components.json`에 `registries` 항목을 썼습니다.
        - `registries`에 `@sharpening`이 없으면 `add`가 `Unknown registry "@sharpening"` 오류와 종료 코드 `1`로 끝납니다.
        - 프로젝트에서 고친 `button.tsx`가 있을 때 `add @sharpening/button --yes`는 덮어쓸지 묻고 고친 내용을 그대로 두었고, `--overwrite`를 주면 레지스트리 소스로 되돌렸습니다.
    - 확인한 것(unpkg 경로 모양): `add @sharpening/theme @sharpening/tabs --yes --dry-run`이 `tabs.json`, `lib-cn.json`, `theme.json`을 `200`으로 받아 파일 2개, 의존성 3개, CSS 변수 104개를 계획했습니다. 실제 설치는 jsDelivr 경로 모양에서만 했습니다.
    - 위 실행에서 로컬 서버가 받은 요청은 모두 `200`이었습니다.
3. **npm CDN 주소로 받는 레지스트리 설치**
    - 재현 조건: 패키지를 게시한 뒤 `curl -I`로 `https://cdn.jsdelivr.net/npm/@sharpening/shadcn@0.1.0/dist/r/registry.json`과 `https://unpkg.com/@sharpening/shadcn@0.1.0/dist/r/button.json`이 `200`과 `application/json`으로 응답하는지 보고, 새 Next.js 프로젝트의 `registries`에 두 주소를 차례로 등록해 `add @sharpening/theme @sharpening/button`과 `list @sharpening`을 실행.
    - 생략 이유: 패키지가 아직 npm에 없어 두 주소가 응답하지 않습니다. 2번은 같은 경로 모양을 로컬 서버로 흉내 낸 것입니다. 대신 CLI가 두 CDN의 응답을 읽는지만 이미 게시된 다른 공개 패키지의 `package.json`으로 확인했습니다. 두 CDN 모두 응답을 JSON으로 읽어 레지스트리 아이템 스키마 검증(`type` 불일치)까지 갔고, jsDelivr에 없는 파일은 `The item at <주소> was not found` 오류였습니다. 인덱스 요청에 붙는 `?limit=<n>&offset=<n>` 쿼리도 두 CDN에서 `200`과 `application/json`이었습니다.
    - 남은 위험: 게시 직후 CDN 반영 시점, 스코프 패키지의 실제 아이템을 받을 때의 차이는 확인되지 않았습니다. 정확한 버전 주소만 확인 대상이며 범위 · 태그 주소는 쓰지 않습니다.
    - 필요 시점: 첫 게시 직후.
    - 결과(2026-12-19, `@sharpening/core@0.3.0`. 컴포넌트 패키지의 이름이 `@sharpening/shadcn`에서 바뀌어 주소의 패키지 이름도 `@sharpening/core`입니다): `curl -I`로 jsDelivr 의 `dist/r/registry.json` · `button.json` · `scrollbar-toc.json`과 unpkg 의 `dist/r/button.json`이 `200` · `application/json`으로 응답했습니다. 레지스트리에 보이기 전에 요청한 jsDelivr 주소는 `404`가 10분 캐시됐습니다(`docs/memory/npm-publishing.md` 1절). shadcn CLI 로 이 주소에서 받는 설치(`add`, `list`)는 아직 실행하지 않아 이 항목은 남아 있습니다.
4. **게시 전 `scrollbar-toc` 아이템 설치 실패**
    - 재현 조건: 2번의 프로젝트에서 `add @sharpening/scrollbar-toc --yes`.
    - 결과(2026-12-06): `scrollbar-toc.json`은 `200`으로 받지만 의존성 설치 `bun add -- '@sharpening/scrollbar-toc@^0.1.0'`이 `GET https://registry.npmjs.org/@sharpening%2fscrollbar-toc - 404`로 실패해 CLI가 종료 코드 `1`로 끝나고, 컴포넌트 파일과 `package.json`은 바뀌지 않습니다. `bun add <tarball>`로 `@sharpening/scrollbar-toc`를 먼저 설치한 뒤 다시 실행해도 같은 명령에서 같은 오류로 실패합니다.
    - 남은 위험: 게시 전에는 레지스트리 방식으로 `ScrollbarToc`를 설치할 수 없습니다. 게시 뒤 npm에서 `^0.1.0`이 받아지는지는 확인되지 않았습니다(`docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md` 3절 1번과 같은 부채).
    - 필요 시점: 첫 게시 직후 3번과 함께.
    - 결과(2026-12-19): `@sharpening/scrollbar-toc@0.3.0`이 npm 에 있고 `bun add`로 설치됩니다. CDN 의 `scrollbar-toc.json`은 의존성을 `@sharpening/scrollbar-toc@^0.3.0`으로 선언합니다. CLI 로 이 아이템을 받는 설치는 아직 실행하지 않았습니다.
5. **네임스페이스 설치의 자동 검증 없음**
    - 재현 조건: 2번의 절차를 스크립트로 반복 실행.
    - 생략 이유: 2번은 손으로 한 번 실행한 결과입니다. `bun run test:consumer`는 패키지 방식만 검증하고, 레지스트리 방식은 실행할 때마다 shadcn CLI를 네트워크로 받아야 합니다. `scripts/build-registry.test.ts`는 아이템의 네임스페이스 의존이 모두 생성된 아이템을 가리키는지, 산출물 디렉터리 `dist/r`이 `files`에 실리는지, 인덱스 `homepage`가 저장소 주소인지만 고정합니다.
    - 남은 위험: shadcn CLI가 네임스페이스 해석이나 import 변환을 바꾸면 자동으로는 잡히지 않습니다(1-2절 6번과 같은 위험).
    - 필요 시점: 레지스트리 방식을 CI에서 지키기로 할 때, 또는 `shadcn` 주 버전이 바뀔 때.
6. **`shadcn registry validate`는 빌드 산출물에 쓸 수 없음**: 이 명령은 `registry.json`이 가리키는 소스 파일이 그 파일 기준 상대 경로에 있는지 확인합니다. 빌드된 인덱스 `dist/r/registry.json`의 `files[].path`는 `sharpening/components/<name>.tsx` 같은 논리 경로라 90개 파일 모두 `not found`로 실패합니다(그 밖의 스키마 오류는 없었습니다). 빌드 산출물 검증 수단으로 쓰지 않습니다.
