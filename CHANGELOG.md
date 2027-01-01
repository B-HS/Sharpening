# 변경 이력

이 문서의 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/)를 따르고, 버전은 [유의적 버전(SemVer)](https://semver.org/lang/ko/)을 따릅니다.
루트와 `packages/*`, `apps/*`의 `version`은 항상 같은 값으로 함께 올립니다(lockstep). 릴리스 절차는 `scripts/release.ts`를 참고하세요.

## [Unreleased]

## [1.3.0] - 2027-01-02

### 추가

- `@sharpening/core` 컴포넌트 `time-series-chart`, `sparkline`, `heatmap`, `flame-graph`, `trace-waterfall`: 관측 화면에 쓰는 시계열 차트, 작은 추이, 열지도, 불꽃 그래프, 접고 펴는 추적 표입니다. 새 npm 의존성은 없습니다. 컴포넌트는 81종에서 86종이 되었습니다(`docs/acknowledge/2027-01-02-observability-components.md`)
- 페이지 예시 01 PaaS 콘솔에 관측 탭을 더했습니다
- iOS 디자인 시스템: iPhone 화면의 규칙(`docs/ios/RULES.md`), 화면 종류(`docs/ios/SCREENS.md`), iOS 치수 토큰(`tokens/ios.json`), SwiftUI 패키지 `SharpeningUI`(`ios`). 뼈대(내비게이션 바, 떠 있는 단추, 시트)는 iOS 의 모양을, 내용(목록, 입력칸, 단추)은 Sharpening 의 모양을 씁니다. 로컬 Swift 패키지로 쓰고 npm 패키지 네 개는 바뀌지 않았습니다(`docs/adapters/ios-swiftui.md`, `docs/acknowledge/2027-01-01-ios-design-system.md`)

## [1.2.1] - 2026-12-31

### 변경

- `SidebarNavItem`: 아이콘이 있는 항목의 좌우 여백이 `12px`에서 `16px`로 바뀌었습니다. 아이콘이 헤더의 접기 버튼과 같은 세로줄에 놓입니다. 아이콘이 없는 항목은 그대로입니다
- `SidebarNavItem`의 라벨과 `trailing`, `Sidebar`의 `brand`는 접어도 지우지 않고 가립니다. 접힌 항목에 글자가 없다고 보던 시험만 확인합니다. 접근성 이름은 그대로입니다
- `Sidebar`의 `footer` 내용은 접으면 `47px` 폭 안에 놓입니다

### 수정

- `Sidebar`를 접을 때 아이콘이 오른쪽으로 튀었다가 밀려 들어오던 문제: 접고 펴는 동안 아이콘은 제자리에 있고 글자만 줄어드는 폭에 잘립니다(`docs/bug/2026-12-31-sidebar-icons-jump-on-collapse.md`)

## [1.2.0] - 2026-12-30

### 추가

- 페이지 예시 08 메모 작업 공간(`/examples/memo-workspace`): 폴더 트리, 블록 편집과 `/` 넣기 메뉴, 화면 키보드 위 도구 막대, 목록 밀기, 두 줄 찾기 창, 편집 이력 비교. 폴더 · 목록 · 본문 · 옆 칸의 네 칸이 폭에 따라 접히고 본문은 `480px` 이상을 지킵니다. 패키지의 컴포넌트와 토큰은 바뀌지 않았습니다(`docs/patterns/layouts-and-states.md` 6절)

### 변경

- `Textarea`, `Command`, `Combobox`, `DatePicker`(`hasDateInput`)의 안쪽 스크롤에 브라우저 스크롤바 대신 `VirtualScroll`의 막대를 씁니다. 막대는 내용 위에 겹쳐 크기와 배치가 그대로이고 쓰는 쪽은 고칠 것이 없습니다. 막대의 빈 자리는 누르기를 막지 않습니다(`docs/acknowledge/2026-12-30-inner-virtual-scroll.md`)
- `Textarea`는 `<textarea>` 바로 앞에 막대를 형제로 그립니다. 부모의 첫째 자식을 고르는 선택자로 `<textarea>`를 찾던 곳만 확인합니다. CSS 앵커 위치를 지원하지 않는 브라우저(Chrome 125 · Safari 26 · Firefox 147 미만)에서는 브라우저 스크롤바가 그대로 보입니다
- `Command`와 `Combobox`에서 스크롤되는 요소가 `role='listbox'`에서 그 바깥의 `data-slot='virtual-scroll-viewport'`로 바뀌었습니다
- 레지스트리로 받을 때 네 컴포넌트가 `virtual-scroll`과 내부 모듈을 함께 받습니다. 프로젝트에 이미 있는 `virtual-scroll`도 다시 받아야 합니다

### 수정

- `VirtualScroll`: 막대가 보이는 동안 화면이 다시 그려지면 숨기는 타이머가 지워져 다음 스크롤까지 막대가 남던 문제
- `VirtualScroll`의 `targetRef`가 크기는 그대로이고 글만 바뀌는 요소(`textarea`)일 때 막대가 이전 길이로 남던 문제

## [1.1.0] - 2026-12-25

### 추가

- `DatePicker`의 날짜 직접 입력(`hasDateInput`): 달력 위 입력 줄에 숫자 8자리나 `2026-12-25` · `2026. 12. 25.` · `2026년 12월 25일` 같은 날짜를 적거나 붙여 넣습니다. 월과 일이 두 자리면 적는 동안, 한 자리면 `Enter` · 입력 줄 벗어나기 · 닫기에서 `onChange`를 부르고, 없는 날짜와 고를 수 없는 날짜는 입력 줄 아래에 오류로 알립니다. 켠 곳은 열 때 고른 날에 포커스를 둡니다. 함께 더한 속성은 `dateFormat`(`YYYY-MM-DD` 기본, `YYYY.MM.DD`), `onClear`, `name`(폼으로 `YYYY-MM-DD` 전송), `defaultMonth`, `aria-invalid`, `aria-describedby`, `ref`, `labels`입니다. 켠 팝오버는 화면에 남은 높이를 넘지 않고 안에서 스크롤합니다. 모두 선택이고 넘기지 않으면 지금과 같습니다(`docs/acknowledge/2026-12-25-date-input-and-media-states.md`)
- `Calendar`와 `DatePicker`의 `hasTodayMark`(오늘 표시, `aria-current='date'`)와 `isDateDisabled`(고를 수 없는 날, `aria-disabled='true'`라 방향키가 지나감)
- 날짜 도구 `@sharpening/core/lib/date`: 로컬 날짜를 글자로 바꾸는 `formatDate`와 적은 글자를 로컬 날짜로 읽는 `parseDate`, 타입 `DateFormat` · `ParsedDate`
- `ImageLightbox` 이미지 항목의 `status`(`'loading' | 'error'`)와 `previewUrl`: 원본 주소를 받기 전에 창을 먼저 열어 원본이 준비될 때까지 `Spinner`와 작은 그림(없으면 `Skeleton`)을 보이고, 받지 못하면 실패 문구를 보이고 화면 낭독기에 알립니다. 이미지는 `id`로 기억하므로 주소를 받은 뒤에도 같은 `id`를 씁니다. `LogFeed`의 첨부 이미지는 두 값을 받지 않습니다. 문구 `loading` · `failureMessage`를 더했고 창 이름 `title`에 `{name}` 자리를 쓸 수 있습니다
- `MediaImage`의 `labels`와 문구 `failureMessage`: 넘기면 불러오기에 실패했을 때 `alt` 대신 이 문구를 보이고 접근성 이름은 `<alt>, <문구>`가 됩니다. 넘기지 않으면 지금처럼 `alt`, 없으면 `fallbackLabel`입니다
- `SidebarNavItem`의 `trailing`: 라벨 뒤 줄 끝에 개수 같은 값을 둡니다. 접으면 그리지 않고 숫자나 문자열은 접힌 항목의 이름에 함께 넣습니다
- 규칙: 방향키로 지나가는 칸은 `disabled` 대신 `aria-disabled`로 막기, 누르는 동안 누르는 요소의 자리 고정(`docs/ai/RULES.md` 7절)
- E2E 14건: 날짜 직접 입력(`date-picker-input`)과 크게 보기의 불러오는 중 · 실패(`image-lightbox-states`). `DatePicker` 데모에 직접 입력 예시를 더했습니다

### 변경

- `SharpeningLabels`의 `datePicker` · `imageLightbox` · `mediaImage` 묶음에 문구 이름이 늘었습니다. 모든 묶음을 빠짐없이 적은 `SharpeningLabels` 타입의 객체는 새 이름을 더해야 타입 검사를 통과합니다. 일부만 적는 `SharpeningLabelOverrides`는 고칠 것이 없습니다
- 레지스트리로 복사해 쓰는 프로젝트가 문구가 있는 컴포넌트를 하나라도 다시 받으면, 프로젝트에 이미 있는 `date-picker` · `image-lightbox` · `media-image`도 함께 다시 받아야 타입 검사를 통과합니다. 함께 쓰는 `sharpening/labels.ts`가 새것으로 바뀌기 때문입니다(`docs/adapters/nextjs-shadcn.md`)
- 레지스트리로 받을 때 `date-picker`는 `input` · `field` · `label`을, `image-lightbox`는 `spinner`를 함께 받습니다. 프로젝트에 같은 이름의 파일이 있으면 `--overwrite`가 그 파일도 덮어쓰므로, 먼저 커밋해 두고 받은 뒤 필요한 파일을 되돌립니다
- `@sharpening/core`의 peer 의존성에 `react-dom`(`^19.0.0`)을 더했습니다. `DatePicker`가 `flushSync`를 씁니다. React 웹 앱에는 이미 설치돼 있어 고칠 것이 없습니다
- `DatePicker`의 `value`에 유효하지 않은 날짜를 넘기면 `NaN-NaN-NaN` 대신 선택 전 문구를 보입니다. 서기 1000년 이전의 연도는 네 자리로 채웁니다

### 수정

- `CodeBlock`에서 따옴표 밖에 적은 주소(`https://example.com/v1`)의 `//` 뒤가 주석 색으로 보이던 문제. 주소는 공백 · 따옴표 · 꺾쇠 앞까지 본문 색을 유지합니다

## [1.0.0] - 2026-12-25

첫 정식 버전입니다. `0.3.x`에서 호환이 깨지는 변경은 없어 버전만 올리면 됩니다. 의존성 범위가 `^0.3.0`이면 `1.0.0`을 받지 못하므로 `package.json`의 버전을 직접 바꿉니다.

### 추가

- 페이지 예시 07 운영 관리 콘솔(`/examples/admin-console`): 개요, 회원 목록과 빠른 보기, 회원 상세, 메시지 나누어 보기, 문서 목록, 문서 편집 상세. 나란한 목록의 행 높이와 개수, 사이드바 푸터와 하단 바의 높이가 맞는 화면 틀과, 상세를 보여 주는 세 가지 방법(`Sheet` 빠른 보기, 상세 페이지, 나누어 보기)을 보입니다
- 규칙: 나란한 목록의 행 높이(한 줄 `36px`, 두 줄 `56px`, 속성 `32px`)와 개수 일치, 사이드바 푸터와 페이지 하단 바의 높이 일치와 고정 높이 셸, 상세를 보여 주는 방법의 선택, 편집 상세의 저장 바(`docs/ai/RULES.md` 5절 · 7절, `docs/patterns/layouts-and-states.md` 5절). E2E `admin-console-rows` 91건과 `admin-console-shell` 59건이 검사합니다
- 컴포넌트 문구 속성 `labels`와 `LocaleProvider`(`@sharpening/core/lib/locale`): 컴포넌트가 스스로 그리는 글자와 접근성 이름, 토스트 문구를 언어별로 바꿀 수 있습니다. 아무것도 넘기지 않으면 지금과 같은 문구가 나오므로 쓰는 쪽은 고칠 것이 없습니다. `LocaleProvider`를 화면 위쪽에 한 번 두면 그 아래 Client Component 의 문구와 달력의 언어(`locale`, 기본 `ko`)가 바뀌고, 한 곳만 바꿀 때는 `labels`를 넘깁니다. 문구 이름은 `@sharpening/core/lib/labels`의 `SharpeningLabels` 타입에 묶음 29개로 있고, 이름이나 개수가 들어가는 문구는 `{name}` 같은 자리표시로 적습니다(`docs/adapters/nextjs-shadcn.md` 5절)
- 문구 속성 `labels`를 받는 Client Component: `ArticleFilter`, `Attachment`, `Calendar`, `Carousel`, `Combobox`, `Command`, `CommentThread`, `DialogContent`, `DrawerContent`, `Editor`, `ImageLightbox`, `LogFeed`, `MessageScroller`, `Paginator`, `ResizableSplit`, `SheetContent`, `Sidebar`, `Toaster`. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다. `CodeBlock`은 Server Component지만 문구가 클라이언트인 복사 버튼에만 있어 같은 방식으로 받습니다
- 문구 속성 `labels`를 받는 Server Component: `BreadcrumbEllipsis`, `Markdown`, `PaginationPrevious`, `PaginationNext`, `PostCard`, `Trace`, `UserCard`. `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다
- 이미 있던 속성에 더해 `LocaleProvider`로도 문구를 바꿀 수 있는 컴포넌트: `DataTable`(`emptyMessage`), `DatePicker`(`placeholder`), `GoToTop` · `InputOtp`(`ariaLabel`), `MediaImage`(`fallbackLabel`)
- 규칙: 패키지 컴포넌트에 문구를 직접 적지 않고 `SharpeningLabels`에 이름을 더합니다(`docs/ai/RULES.md` 8절, `docs/ai/EXTENDING-SHADCN.md` 8단계). `bun run verify`가 직접 적은 문구와, 가져온 기본 문구를 `labels` 없이 바로 읽는 곳을 위반으로 잡습니다

### 변경

- `Calendar`의 `selected`나 `defaultMonth`에 유효하지 않은 날짜를 넘기면 `NaN`이 적힌 빈 달력 대신 넘기지 않은 것과 같은 달을 보여 줍니다
- 루트 `README.md`를 간결한 구성으로 다시 정리했습니다(소개와 링크, 패키지, 설치 네 가지, 프리셋, skills, 문서, 개발). 게시 전 안내와 긴 설치 옵션 설명을 덜어 냈고, 레지스트리 주소의 버전 예를 없앴습니다

## [0.3.1] - 2026-12-19

### 추가

- npm 사용 중단 안내를 붙이는 수동 워크플로 `.github/workflows/npm-deprecate.yml`: 패키지와 버전 범위, 문구를 입력받아 `npm deprecate`를 실행합니다(문구를 비우면 안내를 지움). `@sharpening` 스코프의 패키지만 받습니다. 이 워크플로로 `@sharpening/shadcn`에 새 이름 `@sharpening/core`를 알리는 안내를 붙였습니다

### 변경

- npm 게시 인증을 저장소 시크릿 토큰에서 trusted publishing(OIDC)으로 바꿨습니다. `Release` 워크플로의 게시 단계가 `NODE_AUTH_TOKEN`을 넘기지 않고, npmjs.com 에 등록한 trusted publisher(`B-HS/Sharpening`의 `release.yml`)와 게시 잡의 `id-token: write`로 인증합니다

## [0.3.0] - 2026-12-19

### 변경

- React 컴포넌트 패키지의 이름을 `@sharpening/shadcn`에서 `@sharpening/core`로 바꿨습니다(호환이 깨지는 변경). `@sharpening/shadcn`은 `0.2.0`이 마지막 버전입니다. 마이그레이션: 의존성을 `@sharpening/core`로 바꾸고, import 경로(`@sharpening/shadcn/components/*` · `/lib/*` -> `@sharpening/core/components/*` · `/lib/*`), 테마 import(`@import '@sharpening/core/theme'`), Next.js `transpilePackages`, 레지스트리 CDN 주소(`https://cdn.jsdelivr.net/npm/@sharpening/core@<버전>/dist/r/{name}.json`)를 함께 바꿉니다. 레지스트리 아이템 이름(`@sharpening/<name>`), 토큰과 클래스 접두사(`--sp-*`, `.sp-*`), 저장소 폴더 `packages/shadcn`은 그대로입니다

## [0.2.0] - 2026-12-19

### 추가

- CI 의 E2E 선별과 분할: `.github/workflows/ci.yml`의 선별 잡이 이 브랜치에서 마지막으로 통과한 CI 뒤에 바뀐 파일을 분류하고(`scripts/select-e2e.ts`, `bun run test:e2e:select`), 쇼케이스 · shadcn 소스 · E2E 코드의 import 그래프와 테스트별 방문 경로 지도(`apps/showcase/e2e/route-map.json`, `bun run test:e2e:routes`)로 영향 받는 테스트만 고릅니다. 문서만 바꾼 푸시는 E2E 를 건너뛰고, 전체에 영향을 주는 변경(워크플로, 의존성, 설정, 스타일시트, 루트 레이아웃에 닿는 모듈)은 전체를 실행합니다. 고른 테스트는 300건마다 러너 하나(최대 8개)로 나눠 나란히 실행합니다. `verify` 잡에서 패키지 빌드 · 소비자 검증 · 쇼케이스 빌드를 `build` 잡으로 떼어 두 잡이 나란히 돕니다. 버전 태그의 `Release`와 수동 실행은 늘 전체를 실행합니다. E2E 의 `gotoStable`은 테스트가 방문한 경로를 `route` 주석으로 기록하고 Playwright 설정은 실행 결과를 `test-results/e2e-report.json`으로도 남깁니다. 단위 테스트 22건(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7.2절)
- Phase 6-1 `@sharpening/css` 단일 번들: `scripts/build-css.ts`가 `sharpening.css`의 `@import`를 선언 순서대로 인라인해 `packages/css/dist/sharpening.css`를 만들고, `exports`에 번들 서브패스 `./bundle`, `./bundle.css`, `./dist/sharpening.css`와 `./package.json`을 추가, `files` 화이트리스트와 `prepack` 적용
- Phase 6-2 `@sharpening/core` 레지스트리와 라이브러리 빌드: `scripts/build-registry.ts`가 `packages/shadcn/dist/r/`에 컴포넌트 81 + 지원 모듈 9 + 테마 1 + 인덱스 JSON 92개를 생성(`--base-url`, `--out-dir` 지원), `tsc` 파일 단위 ESM + `.d.ts` 빌드와 상대 import `.js` 보정, `prepack` 추가
- Phase 6-3 `@sharpening/native` 패키징: `tsc` ESM + `.d.ts` 빌드(`packages/native/scripts/build-dist.ts`, 빌드 전 `dist` 정리)와 서브패스 exports(`./tokens`, `./components/*`, `./theme/*`, `./styles/*`), `peerDependencies`(`react ^19`, `react-native >=0.79`), tarball 검증 테스트
- Phase 6-4 SemVer 릴리스 스크립트(`scripts/release.ts`)와 단위 테스트, 이 변경 이력 문서(`CHANGELOG.md`), GitHub Actions CI 워크플로(`.github/workflows/ci.yml`)
- 공용 스크립트 모듈 `scripts/lib/collect-files.ts`, `module-specifiers.ts`(TypeScript AST 기반 import 보정), `json-guards.ts`
- 루트 스크립트 `build:packages`, `release`, `test:e2e`, `test:e2e:ci`, `test:e2e:update`, `pack:packages`, `test:consumer`, `components:build`
- Phase 8 Playwright E2E(`apps/showcase/e2e`, 건수와 구성은 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`): 뷰포트 5종 x 프리셋 4종 x 라우트 8개 전체 페이지 스냅샷 160건과 열린 모달 · 접힌 Sidebar 영역 스냅샷 44건, 열린 플로팅 표면 · 쌓인 토스트 영역 스냅샷 80건, `data-radius='sharp'` 전체 페이지 스냅샷 40건(`@visual`), DOM 기하(`sharp` · `micro` 컨트롤 반경 80건, `MessageScroller` 목록 끝 7건, 키보드 포커스 표시 141건, `Command` 항목 행 높이 포함), 하이드레이션 2건, 인터랙션(`VirtualScroll` 관성 · 터치 패스스루, `Editor` 되돌리기, `ScrollbarToc` 클릭 · 현재 위치 표시 · 문서 끝 헤딩 활성, `ImageLightbox`, `ArticleFilter`, 터치 뷰포트 넘침 · 아이콘 버튼 터치 영역 · 이웃 터치 영역 겹침 · 접힌 토스트 숨은 닫기 버튼, 모달 `Escape` · 포커스 복귀 · 레이아웃 안정성, 플로팅 표면 `Escape` · 바깥 클릭 · 포인터를 둔 채 바깥 누름 · 포커스 위치)
- 모달 계열 E2E(`Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Command` 팔레트, `ImageLightbox`, 접힌 · 모바일 `Sidebar`): 지원 모듈 `e2e/support/overlay.ts`(열기 · `Escape` 닫기 · 애니메이션 종료 대기 · 영역 캡처 · 뷰포트 안 배치 · 표면 스타일 · 레이아웃 밀림 측정)와 대상 목록 `e2e/support/modal-targets.ts`, 스펙 `geometry/modal-overlays` · `geometry/sidebar-collapsed` · `interaction/modal-overlays` · `interaction/modal-layout-stability` · `visual/modal-overlays`
- 플로팅 계열 E2E(`DropdownMenu`, `ContextMenu`, `Menubar` 메뉴, `NavigationMenu` 드롭다운, 태그 필터 `Popover`, `HoverCard`, `Tooltip`, `Select`, `Combobox`, `DatePicker`, sonner 토스트): 대상 목록 `e2e/support/floating-targets.ts`(19개)와 `e2e/support/toast.ts`, `overlay.ts`의 바깥 클릭 닫기 · 테두리 색 측정 · 호버 표면 포커스 유지 · 여러 요소 합집합 캡처, `navigation.ts`의 `gotoStableWithPausedClock`, 스펙 `geometry/floating-overlays` · `geometry/toast-stack` · `interaction/floating-overlays` · `visual/floating-overlays`
- E2E가 의존하는 앱 계약: `html[data-hydrated='true']`, `data-slot` `theme-bar` · `theme-bar-scroll` · `theme-bar-brand` · `sub-bar` · `sidebar-header` · `scrollbar-toc-rail`, 모달 표면 · 배경 · 푸터의 `data-slot`과 트리거 · 닫기 버튼의 접근성 이름(전체 목록은 `docs/ai/RULES.md` 9절)
- Phase 9 `@sharpening/native` 프리미티브 7종(`SpButton`, `SpCard`, `SpInput`, `SpBadge`, `SpSectionRow`, `SpTabs`, `SpEmpty`)과 `SpThemeProvider`/`useSpTheme`, 순수 스타일 빌더(`styles/create-sp-*-styles.ts`), 스타일 불변식 · 소스 정적 검사 테스트 63건
- `ArticleFilter`의 `tagFilterLabel?: string` prop(기본값 `'태그 필터'`): 태그 필터 트리거의 접근성 이름과 선택 전 표시 문구
- `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`, `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`, `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`, `docs/bug/2026-12-04-*` 버그 기록 35건과 `docs/history/2026-12-04-roadmap-phase-6-8-9.md`(당시 `docs/ROADMAP.md`) 후속 과제 절
- ROADMAP Phase 6, 8, 9 병렬 진행 계획을 `docs/PROCESS.md`에 등록
- `ScrollbarToc` 현재 위치(활성) 표시: 화면 상단에서 `scrollOffset`만큼 내려온 기준선을 지난 마지막 헤딩의 인디케이터 버튼에 `data-active='true'`와 `aria-current='location'`을 둡니다(클릭 이동 목표와 같은 식이라 클릭한 항목이 활성이 됨, 첫 헤딩 이전에는 없음). 창 `scroll`을 `requestAnimationFrame`으로 묶어 DOM 속성만 고치므로 스크롤 중 React 리렌더는 0회이고, 인디케이터를 다시 그려도 같은 프레임에 활성을 다시 계산합니다. 시각 표현은 색 전환만 씁니다(접힌 막대 `--sp-foreground`, 펼친 라벨 글자 `--sp-foreground`, 기존 `150ms` 감속 전환, `prefers-reduced-motion`에서 즉시)
- `@sharpening/core` 지원 모듈 `internal/touch-target.ts`(`COARSE_POINTER_TOUCH_TARGET`, `COARSE_POINTER_ICON_XS_ROW_GAP`)와 레지스트리 아이템 `internal-touch-target`
- `@sharpening/core` 지원 모듈 `internal/use-opener-focus.ts`(`useOpenerFocus`)와 레지스트리 아이템 `internal-use-opener-focus`: 열릴 때 포커스가 있던 요소를 기억했다가 닫힐 때 돌려줍니다
- `SheetContent`의 `hasCloseButton?: boolean` prop(기본값 `true`): 고정 높이 바 헤더를 쓰는 시트가 기본 닫기 버튼을 끄고 헤더에 바 높이 닫기 셀을 둘 수 있게 함
- 키보드 포커스 표시 E2E `geometry/focus-indicator.e2e.ts` 141건과 지원 모듈 `e2e/support/focus.ts`(`readFocusIndicators`): 8개 라우트와 키보드로 여는 오버레이에서 `Tab`(메뉴 · 목록은 `ArrowDown`)으로 포커스를 순회하며 포커스가 더한 선이 정확히 한 줄인지, 네 변 테두리 요소에 바깥 아웃라인 · 링이 겹치지 않는지, 표시가 없는 요소가 없는지 계산 스타일로 단언. 행 높이 공용 단언 `expectFixedHeightRows`(`e2e/support/geometry.ts`)
- RTL 거울 배치 E2E `geometry/rtl-logical-direction.e2e.ts` 43건: 컴포넌트 무대 · 문서(`html`) · 열린 메뉴 표면의 `dir`을 `rtl`로 바꿨을 때 표면 안 한쪽에 붙은 컨트롤, 한쪽으로 미는 여백과 들여쓰기, 줄 끝 정렬 글, `4px` 강조선, 닫기 버튼과 머리글 끝 쪽 패딩, 메뉴 선택 표시와 단축키가 LTR 의 거울 위치에 놓이는지를 붙은 쪽 간격 · 폭 · 위쪽 간격의 같은 값으로 단언하고, 토스트가 놓이는 화면 쪽(`position`)은 그대로인지, `600px` 이하 토스트 좌우 여백이 RTL 에서도 LTR 과 같은 양쪽 `16px`인지 확인합니다(`380` · `1440`, 순수 CSS `.sp-alert` · `.sp-toast` · `.sp-table` 포함)

- 패키지 묶음 `scripts/pack-packages.ts`(`bun run pack:packages`): `@sharpening/css` · `@sharpening/scrollbar-toc` · `@sharpening/core` · `@sharpening/native`를 `prepack`(빌드 포함)과 함께 묶어 저장소 루트 `dist/packages/`에 `.tgz` 4개를 만들고 경로 · 크기 · 파일 수(`Bun.Archive.files()`)를 출력합니다(실행마다 이전 `.tgz` 삭제). 각 `package.json`의 의존으로 나눈 단계(`toPackStages`) 안에서만 병렬로 묶어, 의존하는 패키지가 먼저 묶인 뒤에 묶습니다. 단위 테스트 12건
- 외부 소비자 검증 `scripts/consumer-smoke.ts`(`bun run test:consumer`)와 템플릿 `fixtures/consumer-next`: `.tgz` 4개를 OS 임시 디렉터리의 빈 Next.js 앱에 `bun add`로 설치해 타입체크(`next typegen` + `tsc`) → `next build --webpack` → 빌드 산출물 검사(`node_modules` 안 `@source` 스캔을 증명하는 패키지 전용 클래스 3개, `--sp-*` 토큰 정의, `data-radius='sharp'` 규칙, 서버 렌더링 `data-slot` 마크업, `@sharpening/native/tokens` 값) → `next start` HTTP 확인 → Playwright(`Button` · `.sp-btn` 높이 `32px` · 반경 `2px`, `--sp-primary` 색, `sharp` 전환 시 반경 `0px`, `Dialog` 하이드레이션, 콘솔 오류 `0`건, `ScrollbarToc` 인디케이터 클릭 이동과 활성)를 검증합니다. 저장소의 Playwright를 심볼릭 링크로 재사용해 새 의존성이 없고, 템플릿은 peer 의존성을 미리 선언하지 않아 `peerDependencies` 누락이 빌드 실패로 드러납니다. 단위 테스트 19건, `.github/workflows/ci.yml`의 `verify` 잡에 Chromium 설치와 이 검증 단계 추가
- `docs/adapters/nextjs-shadcn.md`에 패키지 방식 검증 절(`pack:packages` · `test:consumer`)
- `GoToTopRail`: 창 기준 `GoToTop` 버튼이 문서 끝에서 놓이는 `60px` 띠(`h-15`, 위 `1px` 선, `bg-sidebar`, `aria-hidden`, `data-slot="go-to-top-rail"`)를 문서 맨 끝에 예약해 마지막 내용이 버튼에 가리지 않게 합니다. 문서를 `threshold`(기본 `200px`, `GoToTop`과 같은 값)보다 더 스크롤할 수 없는 화면에서는 그리지 않고, `body` 크기와 창 크기가 바뀌면 다시 판단합니다. 고정 사이드바가 있는 셸에서는 본문 열 안 끝에 둡니다(`docs/bug/2026-12-05-go-to-top-covers-end-of-document.md`)
- `Slider`의 `thumbLabels?: readonly string[]` prop: 썸마다 접근성 이름을 줍니다. 값이 2개 이상인 범위 슬라이더는 루트가 `role="group"`이 되어 `aria-label` · `aria-labelledby`를 묶음 이름으로 쓰고, 값이 하나인 슬라이더는 그 이름을 썸에 넘깁니다(`docs/bug/2026-12-04-slider-thumb-missing-accessible-name.md`)
- `DatePicker`의 `id` · `ariaLabel` · `disabled` prop과 `Combobox`의 `disabled` prop: `ariaLabel`을 주면 트리거 이름이 `<ariaLabel>, <표시 값>`이 됩니다. 두 트리거 모두 선택 전 문구를 `text-muted-foreground`로 흐리게 그립니다(`docs/bug/2026-12-04-date-picker-combobox-trigger-name-disabled.md`)
- `LinkGroup`이 `nav` 요소의 속성(`aria-label`, `id`, `data-*` 등)을 받습니다(`ComponentProps<'nav'>`에서 `children`을 뺀 속성 + `links` · `variant` · `showLabels`). 한 화면에 묶음을 여럿 둘 때 `aria-label`로 이름을 나눕니다(`docs/bug/2026-12-04-link-group-fixed-external-aria-label.md`)
- `@sharpening/scrollbar-toc` 워크스페이스 패키지(`packages/scrollbar-toc`, `0.1.0`, `private`, 원본 MIT `LICENSE` 유지): 원본 `scrollbar-toc`(npm `1.0.3`과 같은 코드)의 소스를 옮겨 이 저장소에서 빌드 · 테스트합니다. 브라우저 전역을 참조하지 않는 순수 계산 `./core/*`(`heading-levels` · `track-layout` · `scroll-target` · `active-heading`)과 DOM 계층 `./dom`(`createScrollbarToc(container, options)` -> `{ refresh, destroy }`)을 하위 경로로 나누고, `tsc` + `fixDistImports`로 ESM과 `.d.ts`만 냅니다. `prepare` · `prepack`이 빌드하므로 깨끗한 체크아웃에서도 `bun install` 뒤에 `dist/`가 있습니다. 단위 테스트 105건(DOM 테스트는 파일마다 `@happy-dom/global-registrator` 등록 · 해제)과 패키지 빌드 · tarball · DOM 없는 Node import 테스트, 개발 의존성 `@happy-dom/global-registrator` `^21.0.4`(`docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`)
- `ScrollbarToc` 키보드 포커스 펼침: 항목이 `:focus-visible`이면 호버처럼 모든 라벨이 `168x22px`로 펼쳐지고, 포커스 항목은 전역 아웃라인 대신 테두리 색 `--sp-ring` 한 줄로 표시됩니다
- `ScrollbarToc` 문서 방향: `html`의 계산된 `direction`이 `rtl`이면 인디케이터를 왼쪽 가장자리에서 `rightOffset`만큼 띄우고 라벨은 `text-align: start`입니다
- `scripts/build-registry.ts`의 `resolveWorkspaceRange` · `resolvePublishedPeerDependencies`: 레지스트리 아이템 `dependencies`의 `workspace:` 범위를 워크스페이스 버전 범위(`bun pm pack`과 같은 규칙, `@sharpening/scrollbar-toc@^0.1.0`)로 바꿉니다
- `scripts/pack-packages.ts`의 `toPackStages` · `readPackManifests`: 각 `package.json`의 의존으로 묶음 단계를 나눠, 의존하는 패키지가 먼저 묶인 뒤에 묶습니다
- 소비자 검증 템플릿 `fixtures/consumer-next`에 `ScrollbarToc` 사용과 브라우저 단언(헤딩마다 같은 라벨의 인디케이터, 클릭하면 헤딩이 `scroll-padding-top` 바로 아래로 이동, `aria-current='location'`)
- `ScrollbarToc` E2E 12건(`interaction/scrollbar-toc.e2e.ts`): 굵은 포인터 숨김, 키보드 포커스 펼침과 한 줄 포커스 표시, 키보드 포커스를 둔 채 다시 그린 뒤 포커스 · 펼침 유지, RTL 문서의 왼쪽 배치, 동작 줄이기에서 클릭 즉시 이동, `document` 버블 클릭 전달, 문서 순서와 화면 순서가 다른 같은 제목 헤딩의 이동, 숨은 · 빈 헤딩 제외, `containerSelector`로 찾은 본문 요소가 교체된 뒤 새 요소의 헤딩과 변화를 따름, 넘침 포개기(헤딩 200개를 더한 긴 문서에서 인디케이터가 트랙 안에서 겹치지 않음, 포갠 인디케이터의 이동과 활성, 다시 포갠 뒤 포커스 유지)
- 쇼케이스 사이트 구조: 메인(`/`), 컴포넌트 문서(`/components` 개요, `/components/[slug]` 81종 상세: 미리보기 · 코드 · 설치 · 설명 · props · 변형 · 버전 히스토리), 페이지 예시(`/examples` 목록, `/examples/<id>` 6종). 컴포넌트 문서 데이터는 생성기 `scripts/build-component-docs.ts`(`bun run components:build`, 계약 확인 `--check`, 내용 · 데모가 빠지면 실패하는 `--strict`)가 컴포넌트 소스의 props, 카테고리 명세, `docs/components/CATALOG.md`, 이 변경 이력, 내용 · 데모 파일에서 만들고, 공용 모듈 `scripts/lib/changelog-parser.ts` · `scripts/lib/component-api-extractor.ts`를 씁니다
- 함정 목록 `docs/ai/PITFALLS.md`: 버그 · 피드백 · 결정 · QA 기록(`docs/bug`, `docs/feedback`, `docs/acknowledge`, `docs/quality-assurance`)에서 나온 교훈 가운데 규칙 문서에 아직 없는 것을 한 문서에 모았습니다. 항목마다 ID와 근거 기록 경로가 있고, 규칙 문서와 다르면 규칙 문서가 정본이며, 규칙 문서로 올린 교훈은 이 문서에서 지웁니다
- Sharpening skills 4개(`.claude/skills/sharpening-design` · `sharpening-review` · `sharpening-extend` · `sharpening-verify`): 화면 · 위젯 만들기와 화면의 모양 · 배치 고치기, 규칙 대조 점검과 어긋나 보인다는 제보의 원인 확인, 패키지 컴포넌트 추가 · 수정과 토큰 변경, 완료 전 검증과 검사 실패 진단의 절차와 읽을 `docs/` 문서의 위치를 담습니다(규칙 본문은 복사하지 않음). `SKILL.md` frontmatter 는 세 도구가 공통으로 읽는 `name`과 `description`만 씁니다
- AI 코딩 도구별 연결: `CLAUDE.md`의 `@AGENTS.md` import(Claude Code 는 `CLAUDE.md`가 있으면 `AGENTS.md`를 자동으로 읽지 않음), `GEMINI.md`(`@./AGENTS.md` 한 줄), `.agents/skills`(`.claude/skills`로 가는 심볼릭 링크), `docs/ai/HARNESS-CONTRACT.md` 3절(도구별 연결과 skills). 결정과 미결은 `docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md`에 있습니다
- skills 검사 테스트 `scripts/skills.test.ts`: frontmatter 형식과 YAML 로 읽은 값, 본문 길이와 도구 전용 문법, 본문이 가리키는 저장소 경로의 실재, 도구별 연결(심볼릭 링크와 import 줄)을 검사합니다
- 함정 목록과 다른 현행 코드 4건의 기록 `docs/quality-assurance/2026-12-05-pitfalls-code-gaps.md`(위치 · 재현 조건 · 남은 위험만 적고 코드는 바꾸지 않음)
- 패키지 공개 준비: 네 패키지(`@sharpening/css` · `@sharpening/core` · `@sharpening/native` · `@sharpening/scrollbar-toc`)의 `private`을 없애고(같은 절 앞 항목에서 `private`으로 추가한 `@sharpening/scrollbar-toc`도 공개 패키지가 되며, 이 패키지는 `private`인 채로 버전에 실린 적이 없습니다) `license`를 MIT, `author`를 `Hyunseok Byun`으로 두었으며 `repository`(`directory`에 패키지 경로) · `homepage` · `bugs` · `keywords`와 `publishConfig.access: public`을 더했습니다. 루트와 패키지 4개에 `LICENSE`(MIT)를 두었고, 루트와 패키지 4개의 `README.md`는 영어가 기본입니다(`docs/`의 문서는 한국어). `scripts/pack-packages.test.ts`가 이 메타데이터와 tarball 의 `package.json` · `LICENSE` · `README.md` 포함을 확인합니다(`docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`)
- 레지스트리의 npm CDN 주소: 레지스트리를 따로 호스팅하지 않고 npm 패키지의 `dist/r/`를 jsDelivr(기본)와 unpkg(대안)로 받습니다(`https://cdn.jsdelivr.net/npm/@sharpening/core@<버전>/dist/r/{name}.json`). `registry.json`의 `homepage`를 GitHub 저장소 주소로 바꿨고, `docs/adapters/nextjs-shadcn.md`에 `components.json`의 `registries` 등록과 버전 고정 안내를 더했습니다. 이 주소는 패키지를 npm 에 게시한 뒤에 응답합니다
- 태그 기반 npm 게시: `v<버전>` 태그를 푸시하면 GitHub Actions 워크플로 `.github/workflows/release.yml`(`Release`)이 태그 형식과 `package.json` 6개의 버전 일치(`check`), 같은 커밋의 전체 CI(`ci`), 의존성 설치와 tarball 묶음(`pack`), 게시(`publish`)를 차례로 실행하고, 수동 실행은 게시 없이 `npm publish --dry-run`까지만 합니다. 토큰은 저장소 시크릿 `NPM_TOKEN`이고 게시 단계에만 넘깁니다. 게시 잡은 의존성을 설치하지 않고 `pack` 잡의 tarball 만 받으며, 저장소 전체에서 한 번에 하나만 실행합니다
- 게시 스크립트 `scripts/publish-packages.ts`(`bun run publish:packages`)와 단위 테스트: 태그(`v` + SemVer)와 버전 일치 확인, `dist/packages`의 tarball 점검, 의존 순서(`@sharpening/css` · `@sharpening/scrollbar-toc`가 `@sharpening/core`보다 먼저)대로 `npm view`로 이미 게시된 버전을 건너뛰고 `npm publish <tarball>`을 실행합니다. 기본은 dry-run 이고 `--publish`는 `--git-tag`가 있을 때만 게시하며, 프리릴리스는 `--tag next`로 게시합니다. 절차와 사용자가 할 일은 `docs/memory/npm-publishing.md`에 있습니다
- 사용자용 skills 3개(`distribution/skills/`의 `sharpening-setup` · `sharpening-ui` · `sharpening-ui-review`)와 목록 `distribution/skills/skills.json`: 다른 프로젝트에서 Sharpening 을 설치 · 설정하고, 규칙대로 화면을 만들고, 화면 코드를 규칙에 대조해 점검하는 절차입니다. 규칙 · 컴포넌트 · 패턴 · 어댑터 문서의 사본을 skill 마다 `references/`로 함께 묶습니다. 이 저장소 안에서 쓰는 skills 4개(`.claude/skills`)와 이름이 겹치지 않고 그대로 둡니다(`docs/ai/HARNESS-CONTRACT.md` 3.4절)
- 묶음 생성기 `scripts/build-skills-bundle.ts`(`bun run skills:bundle`)와 단위 테스트: `dist/skills-site/`에 `install.sh`, `sharpening-skills.zip`(같은 입력이면 같은 바이트), `sharpening-skills.zip.sha256`, `manifest.txt`, `manifest.json`을 만듭니다(설치 안내 페이지는 만들지 않고 쇼케이스 `/skills`가 맡습니다). `skills.json` · `SKILL.md` · 참조 경로를 검사하고 어긋나면 아무것도 쓰지 않습니다
- skills 설치 스크립트 `distribution/install.sh`(POSIX `sh`, `curl -fsSL https://b-hs.github.io/Sharpening/install.sh | sh`)와 실행 테스트 `scripts/skills-installer.test.ts`: 영어 대화형 화면(범위 · 도구 · skill 선택, 검토, 방향키 · 스페이스 · 엔터)과 `--yes` · `--scope` · `--dir` · `--tools` · `--skills` · `--uninstall` · `--list` · `--base-url` 같은 비대화형 옵션을 갖고, sha256 과 바이트 수를 확인한 뒤 Claude Code · Gemini CLI · OpenCode 의 위치에 복사합니다. 설치한 폴더에는 표시 파일 `.sharpening-skills`를 두어 그 폴더만 덮어쓰거나 지웁니다
- skills 배포 절차 문서 `docs/memory/skills-distribution.md`
- `Release` 워크플로의 Pages 배포: 잡 `pages-site`(쇼케이스 정적 내보내기와 skills 묶음 파일을 합친 사이트 생성과 Pages 아티팩트)와 `deploy-pages`(npm 게시가 성공한 뒤 `github-pages` environment 로 배포, 정식 버전 태그만). 태그 푸시의 npm 게시(`publish`)는 `pages-site`가 성공해야 실행되므로 사이트를 만들 수 없는 커밋은 게시하지 않습니다. 수동 실행의 입력 `deploy_pages`(기본 `false`)를 켜면 npm 게시 없이 지금 커밋의 사이트를 배포하고, 끄면 사이트를 아티팩트로만 남기고 배포하지 않습니다. 수동 실행의 npm 은 늘 예행(dry-run)입니다. Pages 를 Actions 방식으로 켜고 `github-pages` environment 가 `main` 브랜치와 `v*` 태그의 배포를 허용하게 하는 설정은 끝났습니다(`docs/memory/pages-site.md` 5절)
- 쇼케이스 GitHub Pages 배포(`https://b-hs.github.io/Sharpening/`): `NEXT_PUBLIC_SHOWCASE_PAGES_BASE_PATH`(`/Sharpening`)가 있을 때만 `apps/showcase/next.config.ts`가 정적 내보내기와 `basePath`를 켭니다(일반 빌드, 개발 서버, E2E 는 그대로이고 예전 경로 리다이렉트는 Pages 에서만 빠집니다). 내부 링크의 접두어를 맞추는 `SITE_BASE_PATH`(`@shared/constants/site-base-path`)를 더했고 `tech-blog` 작성자 링크 · `breadcrumb-demo` · `link-group-demo`를 접두어에 맞췄습니다. 운영 문서는 `docs/memory/pages-site.md`입니다
- 사이트 조립 명령 `bun run pages:build`(`scripts/build-pages-site.ts`와 단위 테스트 17건): skills 묶음 파일 5개와 쇼케이스 내보내기를 `dist/pages-site/`로 합친 뒤 필수 파일과 모든 HTML 의 내부 링크(`/Sharpening` 접두어, Pages 와 같은 파일 해석, 같은 호스트의 `http:` 주소 포함)를 검사하고 문제가 있으면 실패합니다. 열어야 그려지는 메뉴 · 대화상자 안의 링크는 HTML 에 없어 검사하지 못합니다. 실행하면 `apps/showcase/.next`가 내보내기 빌드로 바뀌므로 그 뒤 `bun run build`를 다시 실행합니다
- 쇼케이스 skills 설치 안내 페이지 `/skills`(헤더 내비게이션 `Skills 설치`는 `640px` 이상, 메인 진입 버튼은 모든 폭): 포함된 skill, 설치 화면, 메뉴 없이 설치하는 옵션, 설치 위치, 갱신 · 제거, 무결성 확인과 파일 링크를 한국어로 안내합니다. 설치 명령과 파일 링크는 실제 배포 주소를 씁니다. 목록과 버전은 `distribution/skills/skills.json`과 루트 `package.json`에서 빌드 때 읽고(쇼케이스 `tsconfig` alias `@shared/repo/package.json` · `@shared/repo/distribution/skills/skills.json`), Pages 빌드에서는 같은 사이트에 올라가는 묶음의 커밋과 zip SHA-256 도 보여 줍니다. E2E 6건과 기준 이미지 25장을 더했고 헤더 · 메인 진입 변경으로 기준 이미지 234장을 의도대로 갱신했습니다
- 게시 방식 전환 계획 `docs/memory/npm-publishing.md` 12절: 첫 게시만 저장소 시크릿 토큰으로 하고 그 뒤 trusted publishing(OIDC)으로 옮깁니다(패키지 설정에 `release.yml` 등록, 전환 확인 뒤 `NPM_TOKEN` 삭제). 실제 전환은 첫 게시 뒤 사용자 작업입니다
- `ScrollbarToc` 레일 호버 펼침: 레일(`data-slot='scrollbar-toc-rail'`) 위에 포인터가 올라가면 `2px` 막대에 닿지 않아도 모든 라벨이 펼쳐집니다(`packages/css/components.css`의 `body:has([data-slot='scrollbar-toc-rail']:hover, ...)`). 전역 스크롤바(`VirtualScroll mode='window'`)의 세로 트랙이 보이는 동안에는 그 트랙 위에 포인터를 올려도 펼쳐집니다. 항목 호버와 키보드 포커스 펼침은 그대로입니다
- `@sharpening/scrollbar-toc` 옵션 `trackInset`(기본 `8`)과 `minThumbLength`(기본 `0`): 인디케이터 옆에 놓인 스크롤바의 트랙 여백과 썸 최소 길이를 넘기면 막대가 그 스크롤바의 썸과 같은 높이에 놓입니다. `ScrollbarToc`는 `VirtualScroll`의 값(`4`, `28`)을 넘깁니다

### 변경

- `Release` 워크플로의 `pack` · `pages-site` 잡이 CI 를 기다리지 않고 CI 와 나란히 돕니다. npm 게시(`publish`)와 Pages 배포(`deploy-pages`)는 전과 같이 CI 가 통과한 뒤에만 실행합니다
- `Table`의 가로 스크롤이 브라우저 스크롤바 대신 `VirtualScroll` 가로 막대를 씁니다. 래퍼(`data-slot='table-container'`)는 `relative w-full overflow-x-auto overflow-y-hidden`에서 `isolate w-full`로 바뀌고, 스크롤되는 요소는 그 안의 `virtual-scroll-viewport`(`relative`)입니다. 마우스 드래그는 글자 선택, 세로 휠은 문서 스크롤로 두며(`enableDragSwipe={false}`, `enableWheelHorizontal={false}`), 막대는 마지막 행 셀의 아래 패딩 안에 나타나 표 높이를 바꾸지 않습니다. 표는 문서 방향을 따릅니다. 마이그레이션: `[data-slot=table-container]`에 `:focus-visible` 같은 스크롤 요소용 스타일을 걸던 사용처는 `[data-slot=table-container] [data-slot=virtual-scroll-viewport]`로 바꿉니다. `Markdown` 표와 `DataTable`에도 같이 적용됩니다(`docs/acknowledge/2026-12-17-table-virtual-scroll.md`)
- `CodeBlock`의 긴 줄 가로 스크롤이 브라우저 스크롤바 대신 `VirtualScroll` 가로 막대를 씁니다. 막대는 호버와 스크롤 중에만 본문 아래 여백에 나타나고, 넘치지 않는 블록에는 나타나지 않습니다. 마우스 드래그는 글자 선택, 세로 휠은 문서 스크롤로 그대로 두며(`enableDragSwipe={false}`, `enableWheelHorizontal={false}`), 루트에 `isolate`를 더해 막대가 고정 헤더 위로 올라오지 않습니다. `Markdown`의 코드 블록에도 같이 적용됩니다
- 쇼케이스는 더 이상 배포하지 않는 앱이 아니라 GitHub Pages 에 올라가는 정적 사이트로도 만들어집니다(`README.md`와 문서의 '배포하지 않는다' 서술을 고쳤습니다). `paginator-demo`의 페이지 링크는 어디에도 없던 `/docs/articles?page=N` 대신 현재 페이지의 `?page=N`을 가리킵니다
- 이름을 GitHub 저장소 이름에 맞춰 Sharpening 으로 바꿨습니다. 패키지는 `@sharpening/css` · `@sharpening/core` · `@sharpening/native` · `@sharpening/scrollbar-toc`, CSS 진입 파일은 `sharpening.css`, 네이티브 토큰 상수는 `SHARPENING_NATIVE_TOKENS`, skills 는 `sharpening-design` · `sharpening-review` · `sharpening-extend` · `sharpening-verify`입니다. 토큰과 클래스 접두사(`--sp-*`, `.sp-*`)는 그대로입니다. 쇼케이스 문서 머리의 레지스트리 이름은 스코프와 이름 사이에서 줄바꿈되고, 기준 이미지 335장을 갱신했습니다(`docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`)
- `@sharpening/core`의 `@sharpening/css`를 `dependencies`에서 `peerDependencies`(`workspace:^`, pack 후 `^0.1.0`)로 옮기고 개발용 `workspace:*`를 추가: bun · pnpm · npm이 tarball을 설치할 수 있게 함
- `@sharpening/native`의 `./tokens`를 모든 조건에서 `dist/tokens.js`(`types`는 `dist/tokens.d.ts`)로 연결하고 `files`를 `["dist"]`로 제한: Node가 `node_modules` 아래 TypeScript 소스를 로드하지 못하는 문제 해소
- `build-registry --out-dir`이 지정한 디렉터리를 비우지 않고 JSON만 만들거나 덮어쓰도록 변경(인자 없이 실행하면 `packages/shadcn/dist`만 비움)
- 릴리스 기본 날짜를 UTC가 아니라 실행 환경의 로컬 달력 날짜로 변경(`formatCalendarDate`, `--date=YYYY-MM-DD`로 덮어쓰기 가능)
- `ScrollbarToc`: `scrollOffset`은 양수(헤딩 위 여백)로 정의하고 라이브러리에는 음수로 전달, 클릭 시점의 헤딩 위치로 이동, 문서 크기 변화에 인디케이터 위치 재계산, `data-bscroll-toc`를 그룹이 아니라 버튼에 부여하고 `data-heading-level` 추가
- `TabsTrigger`에 `whitespace-nowrap`을 추가하고 탭 폭 합이 바보다 크면 `TabsList` 안에서 가로 스크롤
- `Editor` 되돌리기 후 커서를 되돌리기 전후 내용의 변경 구간으로 복원
- `/tech-blog`: 본문 행에 `lg` 이상에서 보이는 32px 우측 레일(`ScrollbarToc` 인디케이터 영역), 시리즈 레일 카드가 남는 폭을 채우도록 변경(카드 최소 폭 `256px`)
- `/ai-workbench` 보조 헤더: 제목 `truncate`, TRACE 마커는 `640px` 미만에서 숨김
- `@sharpening/native` 눌림 배경(`outline` · `ghost` · `destructive` 버튼은 `border`, 비활성 탭은 `card`), 입력 · 막대 탭의 터치 영역(음의 마진 + 패딩), 고정 높이 라벨 `numberOfLines={1}`, 탭 접근성 이름에 카운트 포함, `SP_DISABLED_OPACITY`를 `styles/sp-disabled-opacity.ts`로 이동
- `scripts/verify-system.ts` 검사 대상에 `packages/native`와 `apps/showcase/e2e` 추가, 루트 `typecheck`에 `packages/native`와 쇼케이스 E2E 타입체크 연결
- 예전 예시 경로 `/<id>` 6개(`/paas-console`, `/ai-workbench`, `/workspace-settings`, `/media-studio`, `/developer-portal`, `/tech-blog`)를 `/examples/<id>`로 `308` 영구 리다이렉트합니다(`apps/showcase/next.config.ts`). 이 이력의 앞선 항목에 적힌 예전 경로는 같은 화면을 가리킵니다
- `packages/shadcn/theme.css`의 토큰 import를 상대 경로에서 패키지 지정자 `@sharpening/css/tokens.css`로 변경(`scripts/build-tokens.ts`)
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
- `@sharpening/css`: 변형이 있는 `.sp-btn`(`outline` · `destructive` 등)도 포커스 때 `--sp-ring` 테두리, 바 크기 `.sp-btn` · `.sp-segmented-item` · `.sp-tab`은 안쪽 `1px` 링(활성 탭은 아래 선 유지), `.sp-btn-group` 안 포커스 버튼 `z-index: 1`, `.sp-range` 썸 `1px` 링, `aria-invalid` 입력은 포커스 때 `--sp-ring` 테두리
- `PopoverContent` · `HoverCardContent`의 기본 바깥 패딩(`p-3`)을 없앴습니다. 외곽 표면에 바깥 패딩을 두지 않는 불변식(`AGENTS.md`)에 맞춰, 영역마다 패딩을 갖는 내용(목록, 폼, 머리글 · 바닥글 구분선)의 선이 좌우 끝까지 닿습니다. 마이그레이션: 영역이 나뉘지 않는 짧은 문구만 담는 표면에는 `className="p-3"`을 줍니다. 주지 않으면 내용이 테두리에 붙습니다. 이미 `className="p-0"`으로 덮어쓰던 사용처는 그대로입니다(`docs/bug/2026-12-04-popover-content-default-padding.md`, `docs/bug/2026-12-05-hover-card-content-default-padding.md`)
- 떠 있는 표면의 `collisionPadding` 기본값 `8`: `PopoverContent` · `HoverCardContent` · `DropdownMenuContent` · `MenubarContent` · `ContextMenuContent`(이전 `0`)와 `SelectContent`(`position="popper"`, 이전 Radix 기본 `10`)가 화면 끝 트리거나 화면 끝 누름에서 뷰포트 끝과 `8px` 떨어집니다. `absolute`로 놓이는 `NavigationMenuContent`도 열릴 때 가로 위치를 뷰포트 양 끝 `8px` 안으로 보정합니다. `Combobox` · `DatePicker` · `ArticleFilter` 태그 필터의 팝오버도 함께 바뀝니다. 표면을 뷰포트 끝에 붙여야 하는 사용처는 `collisionPadding={0}`을 넘깁니다(`docs/bug/2026-12-05-floating-surface-viewport-edge-margin.md`, `docs/bug/2026-12-04-context-menu-overflows-viewport-edge.md`)
- `NativeSelect`의 `className`을 `<select>`가 아니라 래퍼 `div`(`data-slot="native-select"`)에 붙입니다. 폭 · 여백 · 배치 클래스(`w-48`, `max-w-xs` 등)가 래퍼에 걸려 의도대로 동작합니다. 마이그레이션: `className`으로 `<select>`의 높이 · 글자 크기(`h-9`, `text-sm` 등)를 바꾸던 사용처는 효과가 사라지므로 `className="[&>select]:h-9 [&>select]:text-sm"`처럼 자식 선택 변형으로 옮깁니다(`docs/bug/2026-12-04-native-select-invalid-width-disabled-icon.md`)
- `ButtonGroup` 가로 `default` 묶음의 높이를 고정했습니다. 묶음이 `h-8`이고 바로 아래 버튼(`data-slot="button"`)이 `h-full`로 테두리 안쪽을 채우며, 안 버튼의 `data-size`가 `sm` · `icon-sm`이면 `h-7`, `xs` · `icon-xs`이면 `h-6`, `lg` · `icon-lg`이면 `h-9`입니다. 이전에는 묶음이 안 버튼보다 테두리 `2px`만큼 높았습니다(`32px` 버튼의 묶음 `34px`). 다른 높이가 필요하면 묶음 `className`의 `h-*`로 덮어씁니다. 세로 묶음과 `flush`는 그대로입니다(`docs/bug/2026-12-04-button-group-default-height-exceeds-button.md`)
- `ScrollbarToc`: `scrollOffset`을 넘기지 않으면 고정 기본값(`88`) 대신 `html`의 `scroll-padding-block-start` 계산값을 인디케이터를 조립할 때마다 읽어, 클릭 이동 위치와 활성 판정 기준선이 해시 이동 · 키보드 포커스 이동과 같은 기준(고정 크롬 바로 아래)에 놓입니다. 인디케이터는 `scrollOffset + 8px`보다 아래에만 놓여 고정 헤더 · 보조 헤더 셀을 덮지 않고, 문서가 스크롤되지 않으면 그리지 않습니다. 마이그레이션: `@sharpening/css/reset`을 쓰지 않는 앱은 스크롤 패딩이 `0`이라 헤딩이 화면 맨 위로 이동하므로 `html`에 `scroll-padding-block-start`를 주거나 `scrollOffset`을 넘깁니다(`docs/bug/2026-12-04-scrollbar-toc-indicator-over-sticky-bars.md`, `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`)
- `@sharpening/css/reset`의 스크롤 패딩(`scroll-padding-block-start`)을 `80px` 고정(`--sp-dim-rail-chrome-height`의 2배)에서 고정 크롬 높이로 바꿨습니다. 기본은 모바일 주 헤더 `40px`(`--sp-dim-header-height-mobile`), `768px` 이상은 `44px`(`--sp-dim-header-height`)입니다. `768px` 이상에서 문서에 `[data-sticky-chrome='sub-bar']` 요소가 있으면 `84px`(+ `--sp-dim-sub-bar-height`), `.sp-sub-header`가 있으면 `68px`(+ `--sp-dim-sub-header-height`)입니다. 해시 이동 오프셋의 출처를 하나로 모으려고 `Markdown` 헤딩의 `scroll-mt-20`과 `.sp-prose` 헤딩의 `scroll-margin-top: 5.5rem`을 지웠습니다. 마이그레이션: 높이가 다른 고정 헤더를 둔 앱은 `html`의 `scroll-padding-block-start`를 덮어쓰고, `768px` 이상에서 고정되는 보조 헤더에는 `data-sticky-chrome="sub-bar"`를 붙입니다. 헤딩마다 두던 `scroll-mt-*`는 지웁니다(남기면 오프셋이 두 번 더해짐)(`docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`, `docs/bug/2026-12-04-markdown-anchor-double-offset.md`)
- 한글 줄바꿈: `@sharpening/css/reset`이 `lang`이 한국어인 요소(`:where([lang]:lang(ko))`, 보통 `<html lang="ko">`)에 `word-break: keep-all`을 주고, 한국어가 아닌 `lang`을 가진 요소(`:where([lang]:not(:lang(ko)))`)에서는 `normal`로 되돌립니다. 한국어 문구는 띄어쓰기 자리에서만 줄이 바뀌어 단어 중간에서 끊기지 않고, 중국어 · 일본어처럼 띄어쓰기 없이 쓰는 언어는 `lang`만 맞으면 글자 사이 줄바꿈을 그대로 씁니다(`keep-all`은 CJK 글자 사이 줄바꿈을 모두 막음). `html`에는 언어와 관계없이 `overflow-wrap: break-word`를 둬 띄어쓰기 없는 긴 문자열(URL, 경로)이 넘칠 때만 꺾습니다. 겹치게 된 컴포넌트의 개별 지정(`Typography` `doc` 변형의 `break-keep`, `CommentThread` · `LogFeed` 본문과 `Editor` 입력의 `break-words`)은 지웠습니다. 마이그레이션: `reset`을 불러오고 `<html lang="ko">`를 선언합니다. `lang`이 없으면 한글이 음절 단위로 줄바꿈됩니다. `reset` 없이 쓰는 앱은 `CommentThread` · `LogFeed` 본문의 긴 URL이 상자를 넘지 않도록 상위에 `overflow-wrap: break-word`(`wrap-break-word`)를 둡니다. 한국어 화면 안의 중국어 · 일본어 영역에는 `lang="zh"` · `lang="ja"`를 붙입니다(`docs/bug/2026-12-05-hangul-midword-line-break.md`)
- `Calendar`: 선택 값과 `defaultMonth`가 없으면 고정 `2026년 12월` 대신 현재 달을 보여 줍니다. 서버 렌더링과 하이드레이션 첫 화면은 `2026년 12월`이고 하이드레이션 뒤 현재 달로 바뀝니다(`useSyncExternalStore`). 값이 없는 `DatePicker`의 달력도 같습니다. 서버 렌더링부터 같은 달을 보여야 하면 `defaultMonth`를 넘깁니다(`docs/bug/2026-12-04-calendar-fixed-default-month.md`)
- `LinkGroup`의 기본 `aria-label`을 `외부 링크 모음`에서 `링크 모음`으로 바꿨습니다(내부 링크도 담음). `UserCard`는 링크 묶음에 `<이름> 링크`를 줍니다(`docs/bug/2026-12-04-link-group-fixed-external-aria-label.md`)
- `ScrollbarToc`가 `@sharpening/scrollbar-toc`의 `createScrollbarToc`를 효과에서 만들고 정리 함수에서 `destroy`하는 래퍼가 되었습니다. 공개 props와 기본값, DOM 계약(`div[data-slot='scrollbar-toc-group']`, `button[type='button'][data-bscroll-toc='true'][data-heading-level]`, `data-active` · `aria-current='location'`), 인디케이터 위치 공식은 그대로입니다. 래퍼가 메우던 클릭 시점 목표 · 최대 스크롤 제한 · 소수 위치 · 활성 표시와 문서 끝 기억 · `scroll-padding` 기본 오프셋 · 트랙 하한 · 스크롤 불가 시 숨김 · 관찰자와 rAF 예약은 패키지가 맡습니다. 래퍼는 컨테이너를 찾는 함수(`containerRef.current ?? querySelector(containerSelector)`)를 넘겨, 이전처럼 다시 그릴 때마다 컨테이너를 새로 찾고 교체되거나 나중에 나타난 본문 요소를 따릅니다
- `@sharpening/core`의 peer `scrollbar-toc` `^1.0.3`을 `@sharpening/scrollbar-toc`(`workspace:^`, pack 후 `^0.1.0`)로, 개발 의존성을 `workspace:*`로 바꿨습니다. 마이그레이션: tarball로 설치하는 소비자는 `sharpening-scrollbar-toc-<버전>.tgz`를 함께 설치합니다(빠뜨리면 npm에 없어 `bun add`가 실패). 레지스트리 방식의 `scrollbar-toc` 아이템은 `@sharpening/scrollbar-toc`가 npm에 게시될 때까지 이 의존성을 받지 못합니다(`docs/adapters/nextjs-shadcn.md`)
- `ScrollbarToc` 이동: `prefers-reduced-motion: reduce`이면 `behavior: 'instant'`로 즉시 이동합니다. 항목 클릭은 캡처 단계에서 전파를 막지 않아 `document`의 버블 단계 클릭 리스너에도 전달됩니다
- `ScrollbarToc` 표시 조건: 굵은 포인터(`pointer: coarse`) 기기에서는 폭과 상관없이 CSS로 숨습니다(DOM 유지). `2px` 막대에는 `44px` 터치 영역을 둘 수 없습니다
- `ScrollbarToc` 문서 끝 기억은 휠 · 터치 · 스크롤 키(`ArrowUp` · `ArrowDown` · `PageUp` · `PageDown` · `Home` · `End` · `Space`) 입력이 오면 지웁니다
- `ScrollbarToc` 인디케이터 묶음의 `z-index`를 인라인 스타일에서 `packages/css/components.css`의 `[data-slot='scrollbar-toc-group']` 규칙으로 옮겼습니다(값 `var(--sp-z-scroll-indicator)` 그대로)
- `ScrollbarToc` 넘침 포개기: 펼친 인디케이터가 트랙(`scrollOffset + 8px` ~ 뷰포트 아래 끝)에 다 들어가지 않으면 앞 묶음들이 트랙 위 끝에 겹쳐 가려지던 것을, 트랙 위에서 서로 가장 가까운 이웃 두 항목을 인디케이터 하나로 포개기를 다 들어갈 때까지 반복하도록 바꿨습니다(거리가 같으면 문서 앞쪽 쌍부터). 포갠 인디케이터는 버튼 하나로, 라벨 · 접근성 이름 · `data-heading-level` · 클릭 이동 대상이 포갠 헤딩 중 문서에서 가장 앞선 헤딩의 것이고, 포갠 헤딩 수를 `data-heading-count`로 두며 그중 하나가 현재 위치이면 활성입니다. 다 들어가는 문서는 배치와 DOM이 그대로입니다. 패키지 `core/track-layout`의 `TrackGroup`은 `{ top, itemIndexes }`에서 `{ top, items }`(항목마다 헤딩 번호 목록)로 바뀌었습니다(`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 결정 4, `docs/bug/2026-12-05-scrollbar-toc-overflow-overlapping-groups.md`)
- 루트 `typecheck`와 `scripts/verify-system.ts` 검사 대상에 `packages/scrollbar-toc`를 넣고, 컴포넌트 문서 데모의 허용 import 에서 `@sharpening/scrollbar-toc`를 뺐습니다(`resolveDemoAllowedPackages`)
- 쇼케이스(`apps/showcase/src`)의 물리 방향 구분선 · 한쪽 패딩 · 한쪽 밀기 · 숫자 열 정렬을 논리 방향으로 바꿨습니다(`border-l` · `border-r` -> `border-s` · `border-e`, `pl-*` · `pr-*` -> `ps-*` · `pe-*`, `ml-*` · `mr-*` -> `ms-*` · `me-*`, `text-left` · `text-right` -> `text-start` · `text-end`, 스캐너 로우프 라벨 `right-2` -> `inset-e-2`). LTR 계산값은 같고 RTL 에서만 거울 배치됩니다. 소비자가 쪽을 고르는 API(`Sheet` `side`, `Tooltip` `side`, `ResizableSplit` `left` · `right`, `ToggleGroup` 정렬 값)와 화면 고정 배치(`GoToTop` `left-4`)는 그대로입니다
- 패키지 컴포넌트의 한쪽 밀기 · 들여쓰기 · 상태색 강조선 · 표면 안 한쪽 배치와 기본 글자 정렬을 논리 방향으로 바꿨습니다. `dir="rtl"`에서만 바뀌는 동작 변경이고 LTR 계산값은 같습니다. 한쪽 밀기 · 들여쓰기: `CardAction` · `DropdownMenuShortcut` · `MenubarShortcut` `ml-auto` -> `ms-auto`, `Markdown` 목록 `pl-5` · 체크 항목 `-ml-5` -> `ps-5` · `-ms-5`, `Trace` 깊이 들여쓰기 `paddingLeft` -> `paddingInlineStart`, `ArticleFilter` `mr-1` · `pr-1` -> `me-1` · `pe-1`, `Attachment` 제거 버튼 `-mr-0.5` -> `-me-0.5`. 상태색 강조선(시작 쪽): `Alert` · `Toaster` · `Markdown` 인용과 콜아웃 `border-l-4` · `border-l-*` -> `border-s-4` · `border-s-*`, `.sp-alert` · `.sp-toast` `border-left-*` -> `border-inline-start-*`. 표면 안 한쪽 배치와 짝 패딩: `Dialog` · `Sheet` · `Drawer` 닫기 버튼 `right-3` -> `inset-e-3`과 헤더 `pr-11` -> `pe-11`(`DrawerHeader` `pl-4` -> `ps-4`), `Toaster` 닫기 `right-2` + `pr-10` -> `inset-e-2` + `pe-10`, `DropdownMenuCheckboxItem` · `DropdownMenuRadioItem` 표시 `left-2` + `pr-2 pl-7` -> `inset-s-2` + `ps-7 pe-2`, `SelectItem` 표시 `right-2` + `pr-7 pl-2` -> `inset-e-2` + `ps-2 pe-7`, `NativeSelect` 화살표 `right-2` + `pr-7 pl-2.5` -> `inset-e-2` + `ps-2.5 pe-7`, `ArticleFilter` 검색 아이콘 `left-2.5` + `pl-8` -> `inset-s-2.5` + `ps-8`, `Editor` 자리 표시 문구 `left-3` -> `inset-s-3`, `MessageScroller` 이동 버튼 `right-3` -> `inset-e-3`, `NavigationMenuContent` `left-0`과 가로 보정 `style.left` -> `inset-s-0`과 `style.insetInlineStart`(RTL 은 항목 오른쪽 끝 기준으로 뷰포트 양 끝 `8px` 안 보정). 글자 정렬: `TableHead` · `AccordionTrigger` · `Combobox` · `Command` 옵션 · `ArticleFilter` 옵션 · `Questionnaire` 선택지 `text-left` -> `text-start`, `Chart` 값 · `LogInfoList` 값 · `Trace` `Duration` `text-right` -> `text-end`, `.sp-table` 셀 `text-align: left` -> `start`, `DataTable` `align: 'right'` 열 머리글 · 셀 `text-right` -> `text-end`(효과가 없던 정렬 버튼 `ml-auto`는 뺌, 표 셀 안 `inline-flex`의 자동 여백은 `0`). 마이그레이션: 이 기본 클래스를 물리 방향(`ml-*` · `pr-*` · `right-*` · `border-l-*` 등)으로 덮던 사용처는 LTR 결과가 같지만 RTL 에서 기본값과 섞이므로 `ms-*` · `pe-*` · `inset-e-*` · `border-s-*`로 바꿉니다. 사용처가 쪽을 고르는 API(`SheetContent` `side`, `Toaster` `position`, `Tooltip` `side`), GFM 표 열 정렬, 뷰포트 고정 `GoToTop`은 물리 방향 그대로입니다(`docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md`, `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`)
- `@sharpening/native` `SpTabs` 탭 구분선을 물리 방향(`borderRightWidth` · `borderRightColor`)에서 논리 방향(`borderEndWidth` · `borderEndColor`)으로 바꿨습니다. 방향이 오른쪽에서 왼쪽인 화면에서만 구분선이 탭의 왼쪽으로 옮겨 가고 LTR 계산값은 같습니다. 스타일 소스 정적 검사에 좌우 물리 방향 선 · 여백 · 패딩 키 금지를 추가했습니다(`docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`)
- `docs/ai/RULES.md` 2절 고정폭 폰트(`font-mono`) 허용 목록을 지금 코드가 쓰는 범위에 맞춰 넓혔고, 카드 목록 격자는 `flex-1`로 늘려 화면 높이를 채우지 않으며 구역 격자의 `flex-1` 수직 채움은 유지한다는 규칙을 정리했습니다(이 항목은 문서 정리입니다. 이 규칙에 맞춘 쇼케이스 수정은 아래 '수정'의 `/components` 개요 항목에 있습니다)
- `.github/workflows/ci.yml`의 `push` 트리거를 브랜치(`branches: ['**']`)로 한정해 태그 푸시에서는 따로 돌지 않게 하고, `Release` 워크플로가 같은 커밋에서 부를 수 있도록 `workflow_call`을 더했습니다. `concurrency` 그룹에 이벤트 이름을 넣어 `Release`의 태그 푸시 실행과 같은 태그의 수동 실행이 서로의 CI 를 취소하지 않습니다. 브랜치 푸시와 풀 리퀘스트의 CI 는 전과 같습니다
- `scripts/release.ts`: 안내 문구를 태그 기반 게시 흐름(버전 커밋 푸시 -> CI 통과 -> `v<버전>` 태그 푸시)에 맞췄고 `--publish`는 계속 받지 않습니다. 버전과 `CHANGELOG.md`만 바꾸고 게시와 태그 생성은 하지 않는다는 동작은 그대로이며, 게시 스크립트가 같은 lockstep 정의를 쓰도록 `loadWorkspacePackages`를 내보냅니다
- `ScrollbarToc` 배치와 DOM 계약(`docs/acknowledge/2026-12-13-scrollbar-toc-rail-hover-and-thumb-alignment.md`): 접힌 막대의 위쪽 끝은 그 헤딩으로 이동했을 때 스크롤바 썸의 위쪽 끝이 놓이는 자리이고(트랙은 `scrollOffset + trackInset`부터 뷰포트 아래 끝 `trackInset` 위까지), `6px`보다 가까운 막대만 아래로 밉니다. 펼친 라벨은 따로 배치해 막대의 세로 가운데에 맞추고 겹칠 라벨만 `4px` 간격으로 쌓습니다. 묶음 요소 `div[data-slot='scrollbar-toc-group']`가 없어지고 인스턴스마다 `div[data-slot='scrollbar-toc']` 하나가 항목을 담으며, 항목은 `position: fixed`와 막대의 `top`, 펼친 라벨까지의 거리 `--scrollbar-toc-label-offset`을 인라인 스타일로 가집니다. `@sharpening/scrollbar-toc/core/track-layout`의 `layoutTrack`은 `TrackItem[]`(`{ headingIndexes, markerTop, labelTop }`)를 돌려주고 입력에 `trackInset` · `minThumbLength`를 받으며, 상수는 `ITEM_GAP_PX` · `MARKER_HEIGHT_PX`입니다(`TrackGroup`, `TRACK_INSET_PX`, `GROUP_ITEM_GAP_PX` 없음). `ScrollbarToc`의 props 는 그대로입니다
- `VirtualScroll`: `window` 모드의 세로 트랙이 주 헤더 높이가 아니라 `html`의 `scroll-padding-top` 계산값에서 시작합니다. 고정 서브 바(`data-sticky-chrome='sub-bar'`)가 있는 화면에서는 `84px`에서 시작해 썸이 서브 바의 줄 끝 셀을 덮지 않고, `ScrollbarToc`와 같은 트랙을 씁니다. 트랙 여백과 썸 최소 길이는 `internal/virtual-scroll-physics.ts`의 `SCROLL_TRACK_MARGIN_PX`(`4`) · `SCROLL_THUMB_MIN_SIZE_PX`(`28`)로 옮겼고 값은 그대로입니다

### 제거

- skills 묶음 생성기가 만들던 별도 안내 페이지 `index.html`과 원본 템플릿 `distribution/site/index.html`(템플릿 자리표시 · 이스케이프 · 검증 코드와 테스트 5건 포함): 설치 안내는 쇼케이스 `/skills` 페이지로 통합했고 묶음 파일은 6개에서 5개가 되었습니다. 설치 스크립트 주소와 묶음 형식은 그대로입니다
- `ScrollbarToc`의 `buttonTopOffset` prop: `scrollbar-toc@1.0.3`이 `ButtonOptions` 타입에만 선언하고 `dist/index.js` · `dist/index.cjs` 어디에서도 읽지 않아 효과가 없었습니다. 넘기던 코드는 prop을 지우면 됩니다(동작 변화 없음)
- `vendor/scrollbar-toc`(npm `scrollbar-toc@1.0.3` 빌드 산출물 사본)와 관련 설정(`.prettierignore`의 `vendor`, 루트 · 쇼케이스 `tsconfig`의 `exclude`, `apps/showcase` · `packages/shadcn`의 `file:` 의존)

### 수정

- E2E `interaction/modal-layout-stability.e2e.ts` 46건이 macOS 가 덮어쓰기 스크롤 막대를 쓰는 동안 전제 단언(네이티브 스크롤바 폭 `0` 초과)에서 모두 실패하던 문제: 이 스펙의 Chromium 실행 인자에 `--disable-features=OverlayScrollbar`를 더해 OS 설정과 무관하게 폭이 `15px`가 되게 했습니다. 단언은 그대로입니다(`docs/bug/2026-12-19-modal-layout-stability-overlay-scrollbar.md`)
- `VirtualScroll` 컨테이너 모드의 가로 썸이 RTL 뷰포트(음수 `scrollLeft`)에서 왼쪽 끝에 머물고, 썸 끌기 · 트랙 클릭이 `0 ~ max`로 잘려 움직이지 않던 문제. 썸 위치 · 끌기 · 트랙 클릭 · 관성 · 휠 변환이 뷰포트의 계산된 `direction`에 따라 `-max ~ 0` 범위를 씁니다
- `data-radius='sharp'`가 기본 팔레트(`neutral-dark`)에서 컨트롤 반경을 `0px`로 바꾸지 못하던 문제(`build-tokens.ts`가 반경 기본값을 명시도 `(0,2,0)`의 `neutral-dark` 규칙 안에 출력해 `[data-radius='sharp']`가 짐). `scripts/build-tokens.ts`가 반경 등 정적 변수를 `:root` 단독 규칙으로 분리해 색 규칙 앞에 출력하도록 고치고(생성물은 `packages/css/tokens.css`만 바뀜) `scripts/build-tokens.test.ts`에 회귀 테스트를, E2E에 `sharp` 반경 단언 80건 · 스냅샷 40건을 추가(`docs/bug/2026-12-04-sharp-radius-ignored-in-neutral-dark.md`)
- 굵은 포인터에서 28px 이하 아이콘 버튼의 터치 영역이 44px 에 못 미치던 문제(`Button` `icon-xs` `38px` · `icon-sm` `42px`, `Carousel` · `Calendar` `38px`, `Dialog` · `Sheet` · `Drawer` 닫기 `40px`, `Attachment` 제거 `36px`, `MessageScroller` · `Toaster` 닫기는 확장 없음)와 나란히 놓인 `24px` 버튼(`CommentThread` 수정 · 삭제, `Carousel` 이전 · 다음)의 히트 영역이 이웃 버튼의 보이는 영역까지 덮던 문제. 확장을 버튼 중앙의 `--sp-dim-touch-min`(`44px`) 정사각형 `::after`로 바꾸고 `24px` 버튼 묶음은 굵은 포인터에서 `gap-5`로 벌림(`packages/css`의 `.sp-btn` 아이콘 크기 포함)
- `packages/shadcn/components.json`의 `tailwind.css`가 저장소 루트 기준 경로라 shadcn CLI가 파일을 열지 못하던 문제(`theme.css`로 수정). `tsconfig` `paths`는 alias import가 타입체크를 통과한 채 파일 단위 `tsc` 빌드 산출물이 깨질 수 있어 넣지 않았고, 신규 업스트림 컴포넌트 편입 절차를 `docs/ai/EXTENDING-SHADCN.md`에 정리
- `docs/adapters/react-native-expo.md`가 존재하지 않는 `scripts/fix-dist-imports.ts`를 가리키고 빌드가 `dist/`를 비우지 않는다고 적은 오류(`packages/native/scripts/build-dist.ts`가 매번 비우고 다시 만듦)
- 소비자 검증 템플릿이 `@sharpening/core`의 npm peer 7개를 미리 선언해 `peerDependencies` 누락이 가려지던 문제(`docs/bug/2026-12-04-consumer-fixture-masks-missing-peers.md`)
- `MediaImage`가 하이드레이션 전에 로드되거나 실패한 이미지를 영구 스켈레톤으로 표시하던 문제
- `ImageLightbox` 이전/다음 버튼이 누르는 순간 17px 튀어 위쪽 절반 클릭이 무시되던 문제
- `ScrollbarToc` 인디케이터를 클릭할 수 없고 클릭해도 헤딩이 sticky 헤더 위로 사라지던 문제, 본문 위쪽 레이아웃 변경 뒤 클릭 위치가 낡던 문제, `/tech-blog`에서 본문 우측 컨트롤 위에 겹치던 문제
- `/developer-portal` 380px 문서 가로 오버플로 110px(그리드 칸 `min-w-0` 누락)과 fitted 탭 라벨 줄바꿈
- `/tech-blog` 시리즈 레일의 380px `alwaysVisible` 스위치 가림과 고해상도 보더색 빈 블록
- 굵은 포인터(터치) 기기에서 `bar-icon` 버튼과 flush 페이지네이션 링크의 터치 영역 확장으로 모든 라우트가 가로 8px 넘치던 문제
- `/ai-workbench` 380px 보조 헤더 제목 두 줄 접힘과 Ctrl+K 버튼 잘림
- `ArticleFilter` 태그 필터 콤보박스의 접근성 이름 누락
- `@sharpening/native` 막대 탭과 입력의 터치 영역 무효(`hitSlop`이 막대 밖이거나 Android `TextInput`에서 미지원), 눌림 배경이 표면과 같던 문제, `primary` 채움 배지의 `0` 라벨 대비 부족, `false`/`''` 자식이 빈 카드 영역을 만들던 문제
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
- `SidebarNavItem`: `asChild`로 `Link` 같은 요소를 넘기면 `Slot failed to slot onto its children` 예외로 렌더링이 끝나던 문제. 넘긴 요소를 복제해 그 안에 아이콘 · 라벨 `span`을 넣고 요소 하나만 `Slot`에 넘깁니다. `Slot`의 단일 자식 계약만 쓰므로 선언한 peer 범위(`radix-ui` `^1.0.0`) 전체에서 같은 마크업을 냅니다(`@radix-ui/react-slot` 1.1.1 · 1.2.3 · 1.5.0에서 확인). 접힌 상태의 `aria-label` · `title` 자동 보존은 넘긴 요소의 문자열 자식을 읽습니다(`docs/bug/2026-12-04-sidebar-nav-item-as-child-throws.md`)
- `SidebarNavItem`의 키보드 포커스 아웃라인 좌우가 스크롤 목록(`overflow-y-auto`)에 잘리던 문제: 아웃라인을 항목 안쪽에 그립니다(`focus-visible:-outline-offset-1`)(`docs/bug/2026-12-04-sidebar-nav-item-focus-outline-clipped.md`)
- `truncate leading-none` 라벨의 글자 아래쪽(하강부)이 잘리던 문제: `Attachment` 파일 이름, `CodeBlock` 파일 이름, `Combobox` 트리거 · 옵션, `LinkGroup` 라벨, `SidebarNavItem` 라벨은 `leading-normal`, `LogInfoList` 행은 `leading-4`로 바꿨습니다(`docs/bug/2026-12-04-truncate-leading-none-clips-descenders.md`)
- RTL(`dir="rtl"`)에서 셀 구분선 · 묶음 선 · 바 패딩이 반대쪽에 놓여 맞닿은 `2px` 이중 선과 빠진 선이 생기던 문제: 물리 방향(`border-l` · `border-r`, `last:border-r-0` · `first:border-l-0`, 한쪽 `pl-*` · `pr-*`)을 논리 방향(`border-s` · `border-e`, `ps-*` · `pe-*`)으로 바꿨습니다. 대상은 `ButtonGroup`(가로 묶음 · `flush`), `InputGroupAddon`, `ToggleGroup`(`flush` 시작선) · `ToggleGroupItem`, `LinkGroup` 링크, `UserCard` 통계 칸, `NavigationMenuTrigger` · `NavigationMenuLink`(드롭다운 안 선 제거 포함), `MenubarTrigger`, `PaginationLink` · `PaginationEllipsis`(`flush`), `ArticleFilter` 카테고리 셀과 검색 영역, `Editor` 툴바 · 보기 전환 · 분할 경계, `Sidebar` 레일 경계와 모바일 시트 헤더(패딩, 닫기 셀), `ImageLightbox` 헤더(패딩, 닫기 셀), `Bubble` `system` 강조선입니다. `TabsTrigger`는 `rtl:` 변형으로 선을 옮기고, `CodeBlock`의 `pre`는 `dir="ltr"`로 코드 방향을 고정합니다. LTR 계산값은 그대로입니다(`docs/bug/2026-12-04-tabs-rtl-trigger-border.md`, `docs/bug/2026-12-04-button-group-input-group-rtl-separator.md`, `docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`)
- `@sharpening/css`의 RTL 물리 방향 잔재: `.sp-tab`과 `.sp-tabs[data-variant='fitted']`의 마지막 탭, `.sp-segmented-item`과 `.sp-segmented[data-variant='flush']`, `.sp-btn-group`(버튼 겹침 `margin-inline-start: -1px`, 처음 · 마지막 버튼의 모서리 반경), `.sp-sidebar` 경계선, `.sp-page-header` 시작 패딩을 논리 속성(`border-inline-end`, `margin-inline-start`, `border-start-start-radius` 등, `padding-inline-start`)으로 바꿨습니다. LTR 계산값은 그대로입니다(`docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`)
- 고정 크롬 안 컨트롤에 포커스가 가면 문서가 반 화면가량 위로 튀던 문제(메뉴를 닫을 때의 포커스 복귀, `Tab` 진입): `@sharpening/css/reset`이 `[data-sticky-chrome='header']`와 `.sp-page-header`(모든 폭), `[data-sticky-chrome='sub-bar']`와 `.sp-sub-header`(`768px` 이상), 그리고 그 자손에 `scroll-margin-block-end: 100vh`를 줘서 포커스 이동 스크롤이 일어나지 않게 합니다. 전역 아웃라인을 그리는 요소(`outline-none` 클래스가 없는 `:focus-visible`)에는 `scroll-margin-block: 3px`를 줘 아웃라인이 크롬 밑으로 들어가지 않게 합니다. 마이그레이션: 직접 만든 고정 헤더에는 `data-sticky-chrome="header"`, `768px` 이상에서 고정되는 보조 헤더에는 `data-sticky-chrome="sub-bar"`를 붙입니다(`docs/bug/2026-12-05-focus-in-sticky-chrome-scrolls-page.md`)
- `Calendar`: 날짜 칸이 행(`role="row"`) 없이 `grid`에 바로 놓이고 모든 날짜 버튼이 `Tab` 순서에 들어가던 문제. 주 단위 행으로 묶고 `Tab` 순서에는 날짜 하나(선택한 날, 없으면 1일)만 두며, 방향키(하루 · 한 주) · `PageUp` · `PageDown`(한 달) · `Home` · `End`(주의 처음 · 끝)로 이동합니다. 달을 넘어가면 보이는 달도 바뀝니다(`docs/bug/2026-12-04-calendar-grid-without-rows.md`)
- `Checkbox`의 부분 선택(`checked="indeterminate"`)이 선택 해제처럼 보이던 문제: 채움 배경과 `Minus` 아이콘을 그립니다(`docs/bug/2026-12-04-checkbox-indeterminate-unstyled.md`)
- `Combobox`: 화살표 키 강조가 스크린리더에 전달되지 않고 옵션이 `Tab` 순서에 들어가던 문제. 검색 입력이 `role="combobox"`와 `aria-activedescendant`(강조 옵션 `id`) · `aria-expanded` · `aria-controls` · `aria-autocomplete="list"`를 갖고, 옵션은 `tabIndex={-1}`이며 강조가 바뀌면 그 옵션이 목록 안에 보이도록 스크롤합니다(`docs/bug/2026-12-04-combobox-active-option-not-announced.md`)
- `InputOtp`: 숫자가 있는 슬롯을 눌러 새 숫자를 입력하면 무시되던 문제(포커스 · 선택 변화 때 슬롯 숫자를 선택)(`docs/bug/2026-12-04-input-otp-filled-slot-ignores-click-input.md`)
- 오류 · 비활성 상태 표시: `SelectTrigger`와 `NativeSelect`는 `aria-invalid`이면 `destructive` 테두리(포커스 동안 `ring`), `InputGroup`은 안의 입력이 `aria-invalid`이면 묶음 테두리가 `destructive`, 비활성 `NativeSelect`는 화살표 아이콘도 흐리게, 비활성 `AccordionTrigger` · `ToggleGroupItem`은 `opacity-40`과 포인터 비활성으로 그립니다. `SelectTrigger`의 선택 전 문구(`data-placeholder`)는 `text-muted-foreground`입니다(`docs/bug/2026-12-04-select-aria-invalid-border.md`, `docs/bug/2026-12-04-select-placeholder-not-muted.md`, `docs/bug/2026-12-04-input-group-invalid-border-hidden.md`, `docs/bug/2026-12-04-native-select-invalid-width-disabled-icon.md`, `docs/bug/2026-12-04-accordion-disabled-trigger-unstyled.md`, `docs/bug/2026-12-04-toggle-group-disabled-no-visual-state.md`)
- 스크린리더 문구: `BreadcrumbEllipsis`의 `생략됨`이 `aria-hidden` 안에 있어 읽히지 않던 문제(`aria-hidden` 제거), `PaginationEllipsis`(`aria-hidden`)의 읽히지 않는 `sr-only` 문구 제거, `Markdown` 체크리스트 항목에 완료 여부 문구(`sr-only`) 추가(`docs/bug/2026-12-04-breadcrumb-ellipsis-dead-sr-only.md`, `docs/bug/2026-12-04-pagination-ellipsis-flush-height-and-dead-sr-only.md`, `docs/bug/2026-12-04-markdown-checklist-state.md`)
- `Editor`: 편집 영역에 키보드 포커스 표시가 없던 문제(안쪽 아웃라인), 툴바가 넘칠 때 마지막 서식 버튼과 보기 전환 셀 사이가 `2px` 이중 선이 되던 문제(넘칠 때 마지막 버튼의 선 제거), `md` 미만에서 분할 버튼이 사라지고 `sm` 미만에서 보기 전환 버튼 이름이 비던 문제(분할 버튼은 모든 폭에서 보이고 라벨은 `sm` 이상, 세 버튼에 `aria-label` · `aria-pressed`), 2열 배치에서 편집 영역이 남는 높이를 채우지 않던 문제(`flex-1`)(`docs/bug/2026-12-04-editor-focus-indicator.md`, `docs/bug/2026-12-04-editor-toolbar-double-border.md`, `docs/bug/2026-12-04-editor-view-mode-cells.md`, `docs/bug/2026-12-04-demo-columns-uneven-height.md`)
- `CommentThread` · `LogFeed`의 빈 상태가 2열 배치에서 남는 높이를 채우지 않아 아래가 비던 문제(`flex-1`)(`docs/bug/2026-12-04-demo-columns-uneven-height.md`)
- 모달 머리글의 긴 제목이 기본 닫기 버튼 아래로 들어가던 문제: `DialogContent` · `SheetContent`가 `data-has-close-button`을 갖고, 닫기 버튼이 있으면 `DialogHeader` · `SheetHeader`의 오른쪽 패딩이 `pr-11`(`44px`)입니다. `DrawerHeader`는 항상 `pr-11`입니다(`docs/bug/2026-12-04-dialog-header-under-close-button.md`, `docs/bug/2026-12-04-sheet-header-under-close-button.md`, `docs/bug/2026-12-04-drawer-header-under-close-button.md`)
- `ArticleFilter`: `lg` 미만에서 카테고리 스트립과 태그 · 검색 영역 사이에 `8px` 틈이 생기던 문제, 한 줄 배치에서 카테고리 셀이 바 높이보다 `4px` 짧던 문제, 개수 `0`이 흐려지지 않던 문제, 선택 태그 제거 버튼에 굵은 포인터 터치 영역이 없던 문제(태그 줄 간격 `pointer-coarse:gap-y-6` 포함)(`docs/bug/2026-12-04-article-filter-stacked-gap.md`, `docs/bug/2026-12-04-article-filter-strip-short-of-bar.md`, `docs/bug/2026-12-04-article-filter-zero-count.md`, `docs/bug/2026-12-04-article-filter-tag-remove-touch-target.md`)
- `MediaImage` 실패 플레이스홀더: 자체 테두리가 바깥 썸네일 테두리와 겹쳐 `2px`가 되던 문제(테두리 제거), 문구가 단어 중간에서 끊기고 작은 썸네일에서 넘치던 문제(`p-3`, `leading-4`)(`docs/bug/2026-12-04-media-image-failure-placeholder-double-border.md`, `docs/bug/2026-12-04-media-image-placeholder-label-wrap.md`)
- `PostCard`: 공지 · 호버 · 숨김 카드의 배경이 반투명해 헤어라인 격자의 틈 색이 비치던 문제. 배경은 `--sp-muted`를 `--sp-card`에 섞은 불투명 색이고, 숨김 카드는 카드 대신 내용에 `opacity-50`을 줍니다(키보드 포커스 동안 링크는 `opacity-100`)(`docs/bug/2026-12-04-post-card-translucent-background.md`)
- `Progress`: `max`를 `100`이 아닌 값으로 주면 막대가 가득 차 보이던 문제(인디케이터를 `value / max` 비율로 그리고, `max`가 `0` 이하이면 `100`을 씀)(`docs/bug/2026-12-04-progress-max-ignored-in-indicator.md`)
- `Questionnaire`: 테두리 없는 합성에서 질문이 선택지에 붙고 선택지 높이가 `34.5px`로 소수이던 문제(질문 `float-left` · `leading-4`, 선택지 `min-h-8` · `py-1.5`)(`docs/bug/2026-12-04-questionnaire-legend-gap-fractional-option-height.md`)
- `FieldLegend`: 제목과 첫 필드 사이가 `4px`로 붙던 문제(`mb-1`에서 `mb-3`)(`docs/bug/2026-12-04-field-legend-gap-collapsed.md`)
- `Table`: 셀 안 절대 위치 요소가 스크롤 래퍼를 빠져나가 문서 가로 넘침을 만들던 문제(래퍼 `relative`)(`docs/bug/2026-12-04-table-container-sr-only-overflows-page.md`)
- `Toaster`: 로딩 스피너가 아이콘 칸이 아니라 토스트 왼쪽 위 모서리에 뜨던 문제(아이콘 칸 `relative`), 본문과 닫기 버튼 사이 `12px` 확보(`pr-8`에서 `pr-10`)(`docs/bug/2026-12-04-toast-loading-spinner-detached-from-icon-slot.md`)
- `Trace`: 스팬 이름 글자 아랫부분이 잘리고 행 높이가 소수이던 문제, 헤더 단위 `(Nms)`가 대문자로 바뀌던 문제. 행 `h-8` · 헤더 `h-7` 고정 높이와 `leading-4`로 그리고, 상태 표시는 Marker 컴포넌트 대신 `6px` 상태색 점과 이름 `span`입니다(`docs/bug/2026-12-04-trace-span-label-clipped-fractional-rows.md`)
- `UserCard`: 좁은 카드에서 이름이 역할 배지에 밀려 말줄임되던 문제(이름 · 배지 줄 `flex-wrap`), 통계 칸이 보더색 덩어리로 보이고 항목 수가 3의 배수가 아니면 빈 칸이 드러나던 문제(항목 수만큼 같은 폭 칸 `grid-flow-col auto-cols-fr`, 칸 사이 `1px` 선, 라벨 · 값 `truncate`)(`docs/bug/2026-12-04-user-card-name-truncated-by-role-badge.md`, `docs/bug/2026-12-04-user-card-stats-border-tinted-cells.md`)
- `VirtualScroll`: 2축(`orientation="both"`) 스크롤에서 두 썸 트랙이 오른쪽 아래 모서리에서 겹치던 문제(각 트랙 끝을 상대 트랙 두께 `10px`만큼 비움)(`docs/bug/2026-12-04-virtual-scroll-corner-thumb-overlap.md`)
- `GoToTop`: 숨은 버튼이 `Tab` 순서에 남던 문제(숨김 동안 `inert`)(`docs/bug/2026-12-04-go-to-top-hidden-tab-order.md`)
- `Pagination`: 굵은 포인터에서 `default` 변형의 이웃 링크 터치 영역이 겹치고 `PaginationPrevious` · `PaginationNext`에 터치 영역 확장이 없던 문제(굵은 포인터 간격 `gap-4`, 이전 · 다음 `44px` 확장), `flush` 바에서 `PaginationEllipsis`가 바 높이를 채우지 않고 위로 붙던 문제(링크와 같은 셀 모양)(`docs/bug/2026-12-05-pagination-touch-targets.md`, `docs/bug/2026-12-04-pagination-ellipsis-flush-height-and-dead-sr-only.md`)
- `ScrollbarToc`: 항목을 눌러 이동한 헤딩이 고정 헤더 밑으로 `1px` 미만 들어가던 문제(목표 위치를 `getBoundingClientRect` 기준으로 계산하고 내림)(`docs/bug/2026-12-05-scrollbar-toc-heading-under-header-subpixel.md`)
- `ScrollbarToc`(원본 `scrollbar-toc` 라이브러리 결함): 전역 `history.pushState` · `replaceState` 패치와 매 프레임 `requestAnimationFrame` 폴링, 렌더 시점에 고정된 클릭 목표와 정수 위치, 크기 · 내용 변화 재계산 없음, `type` 없는 버튼과 텍스트 일치 대응으로 같은 제목의 다른 헤딩으로 이동하던 문제, 동작 줄이기 설정 무시, 모든 수준 제외 시 `DOMException`, `buttonHeight: 0` 무시, 헤딩이 많은 긴 문서에서 묶음이 뷰포트 밖으로 밀리던 문제(200 헤딩에서 40묶음 중 33개), 다듬지 않은 라벨 · 빈 헤딩 · 숨은 헤딩 인디케이터, 사용자가 스크롤해도 남던 문서 끝 기억(`docs/bug/2026-12-05-scrollbar-toc-library-lifecycle-and-globals.md`, `docs/bug/2026-12-05-scrollbar-toc-navigation-and-layout.md`, `docs/bug/2026-12-05-scrollbar-toc-heading-collection-and-pinned-memory.md`)
- `Toaster`: `toast.error`의 `4px` 강조선이 `destructive`가 아니라 기본 `primary`로 그려지던 문제. sonner 가 공통 `classNames.toast`(`border-s-primary`)와 종류별 키를 한 토스트에 함께 달아, 같은 속성의 유틸리티가 Tailwind 출력 순서(이름순)로 승부했습니다. 종류별 색을 `data-type` 변형(`data-[type=success]:border-s-success` · `data-[type=error]:border-s-destructive` · `data-[type=warning]:border-s-warning` · `data-[type=info]:border-s-ring`)으로 바꿔 명시도로 이기게 했습니다. 오류 토스트만 색이 바뀌고(LTR · RTL) 다른 종류의 계산값은 같습니다. 순수 CSS `.sp-toast`는 속성 선택자 명시도로 이미 맞았습니다(`docs/bug/2026-12-05-toast-error-accent-uses-primary.md`)
- `Toaster`: 폭 `600px` 이하 RTL 에서 `*-right` 위치(기본 `bottom-right`)의 토스트가 화면 왼쪽 `8px` · 오른쪽 `24px`에 놓이던 문제. sonner 의 데스크톱 규칙 `[data-x-position='right'] { right: var(--offset-right) }`가 명시도로 모바일 규칙을 이겨 목록의 `right`가 `24px`로 남고, RTL 과잉 제약 상자는 `left`를 버리고 이 값을 씁니다. 목록에 `[@media(max-width:600px)]:rtl:right-(--mobile-offset-right)!`를 줘 LTR 과 같은 양쪽 `16px`(`mobileOffset`)로 맞췄습니다. 사용처 `className`은 이 클래스 뒤에 합칩니다. LTR 과 데스크톱 계산값은 같습니다(`docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`)
- 쇼케이스 `/components` 개요: `3840x2160`에서 카테고리별 카드 격자가 남는 화면 높이를 받아 카드 행이 내용보다 늘어나던 문제(행이 하나인 카테고리는 약 `54px`, 행이 둘인 카테고리는 행마다 약 `27px`). 카테고리 구역 · 카드 상자 · 격자의 세로 늘림을 지워 행 높이가 그 행에서 가장 긴 카드의 내용 높이와 같아졌고, 남는 높이는 페이지 바탕으로 둡니다. 나머지 뷰포트 4종과 메인(`/`)의 배치는 그대로입니다. 회귀 단언 5건(`geometry/component-doc-layout.e2e.ts`)을 더했고 `3840x2160` 첫 화면 기준 이미지 4장을 갱신했습니다(`docs/bug/2026-12-05-components-overview-cards-stretch-on-uhd.md`)
- `ScrollbarToc`: 막대의 세로 위치가 전역 스크롤바(`VirtualScroll mode='window'`) 썸과 맞지 않던 문제. 막대는 뷰포트 전체 높이에 비례 배치하고 썸은 주 헤더 아래 트랙을 움직여, 항목을 눌러 이동한 뒤 썸의 위쪽 끝이 막대에서 `1440x900` 기준 `-36px` ~ `+33px` 벗어났고, 펼친 라벨 자리에 막대를 그려 묶인 항목과 밀린 묶음도 실제 위치에서 벗어났습니다. 막대와 썸이 같은 트랙을 쓰고 접힌 막대와 펼친 라벨의 자리를 따로 계산해, 헤딩으로 이동하면 썸의 위쪽 끝이 그 헤딩의 막대와 같은 높이(`0.5px` 이내)에 놓입니다(`docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`)

## [0.1.0] - 2026-12-03

### 추가

- 디자인 토큰 SSOT 파이프라인(`tokens:build`)과 `@sharpening/css`, `@sharpening/core`, `@sharpening/native`, `apps/showcase` 워크스페이스
- `@sharpening/core` 컴포넌트 81종과 6종 실전 시안 쇼케이스(`/workspace-settings`, `/paas-console`, `/ai-workbench`, `/media-studio`, `/developer-portal`, `/tech-blog`)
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
