# PROCESS

## 작업: CI 의 E2E 를 고르게 나누고 설치 파일을 캐시 (완료)

사용자 지시(2027-01-02): 15분 걸리는 E2E 조각을 고르게 나누고 캐시를 적용한다. 결정 기록: `docs/acknowledge/2026-12-19-ci-e2e-selection-and-sharding.md`의 후속 결정.

- [x] 1. 스펙마다 모든 샤드에 나누기 — `dealTestsToShards`, `--test-list-dir`, 시험 1건. 여덟 목록의 합이 전체 3414건과 같음
- [x] 2. Chromium 과 글꼴 캐시 — `.github/actions/setup-browser`
- [x] 3. CI 에서 확인 — 캐시를 만든 `53225974418` 412초, 쓴 `53226735676` 362초(둘 다 전체 3414건 통과). 가장 느린 조각은 333초이고 설치는 13 ~ 32초다. 고치기 전 `Release` `53220842066`의 가장 느린 조각은 15.5분이었다

## 작업: 관측 화면의 컴포넌트 다섯, `1.3.0` 게시 (완료)

사용자 지시(2027-01-02): 관측 서버의 화면을 Sharpening 으로 만들면서 모자란 컴포넌트를 더하고 태그로 게시한다. 결정 기록: `docs/acknowledge/2027-01-02-observability-components.md`.

- [x] 1. 구현과 단위 시험 — `time-series-chart`, `sparkline`, `heatmap`, `flame-graph`, `trace-waterfall`, 내부 모듈 3개
- [x] 2. 문서와 쇼케이스 — 내용 문서 5개, `CATALOG.md`, `ai-and-observability.md`, `CHANGELOG.md`, PaaS 콘솔의 관측 탭
- [x] 3. 실제 화면에서 확인 — 관측 서버의 화면 26개를 `1440`과 `390`에서 열어 보고, 시간 축의 마지막 글자가 잘리던 것을 고쳤다
- [x] 4. 버전 올림과 darwin 기준 이미지 갱신 — `bun run release minor --apply`, 어댑터 문서의 tarball 이름, 생성물. `test:e2e:update` 4201건 통과, 1건은 부하 중 창이 열리는 도중에 잰 높이(`55.16px`)라 실패했고 그 파일만 다시 돌려 11건 통과. 사이드바가 있는 화면의 `1.2.1` 변경도 이때 함께 갱신
- [x] 5. CI 통과와 `main` 병합 — `1c7bcf8`, `main` CI `53219656602` 통과
- [x] 6. 태그 `v1.3.0` 푸시와 `Release` 확인 — `Release` `53220842066` 통과(전체 E2E 포함). 네 패키지 `latest` `1.3.0`, `@sharpening/core` peer `^1.3.0`, Pages `manifest.txt` `version=1.3.0`. `core`는 게시하고 약 4분 뒤부터 조회됐다. 관측 서버에서 npm 으로 받아 타입체크와 빌드 통과

## 작업: iOS 디자인 시스템 (진행 중)

사용자 지시(2027-01-01): 메모 앱의 iPhone 화면에서 정한 규칙을 Sharpening 의 iOS 디자인 시스템으로 만든다. 컴포넌트보다 규칙이 중심이다. 결정 기록: `docs/acknowledge/2027-01-01-ios-design-system.md`.

- [x] 1. 토큰 — `tokens/ios.json`, `build-tokens.ts`의 Swift 출력, `docs/tokens.json`의 `ios`
- [x] 2. 규칙과 화면 종류 — `docs/ios/RULES.md`, `docs/ios/SCREENS.md`
- [x] 3. Swift 패키지 — `ios`(뼈대 3종, 컨트롤 9종), 시험 8건, 소스 검사 `scripts/ios-source.test.ts`
- [x] 4. 견본 앱과 사진 — `fixtures/consumer-ios`, `bun run ios:gallery`, `docs/ios/images`
- [x] 5. 진입 문서, 어댑터, skills, CI 의 `ios` 잡
- [x] 6. 검증 게이트와 CI 통과, `main` 병합(사용자 지시 2027-01-01). npm 패키지 네 개는 바뀐 것이 없어 게시하지 않음
- [ ] 7. iOS 18 · 26 과 실제 기기에서 확인 — `docs/quality-assurance/2027-01-01-ios-test-debt.md`

## 작업: `Sidebar`를 접을 때 아이콘을 제자리에, `1.2.1` 게시 (진행 중)

사용자 지시(2026-12-31): 접을 때 아이콘은 그 자리에 있고 글자만 가려져야 한다. 공통 컴포넌트면 고쳐서 태그로 게시한다. 기록: `docs/bug/2026-12-31-sidebar-icons-jump-on-collapse.md`.

- [x] 1. 구현과 시험 — `sidebar.tsx`, 단위 시험 2건, `sidebar-collapsed` E2E에 전환 중 좌표 확인
- [x] 2. 문서 — 내용 문서, `docs/components/layout-and-navigation.md`, `CHANGELOG.md`
- [x] 3. 버전 올림 — `bun run release patch --apply`, `bun.lock`, 어댑터 문서의 tarball 이름, 생성물
- [x] 4. CI 통과와 `main` 병합 — `60ee45e`, `bee49a9`. 시험 파일의 순서에 따라 실패하던 문구 시험을 함께 고쳤다(`docs/bug/2026-12-31-label-tests-depend-on-file-order.md`)
- [x] 5. 태그 `v1.2.1` 푸시와 `Release` 확인 — `main` CI `52882033663` 통과, `Release` `52884622377` 통과(전체 E2E 포함). 네 패키지 `latest` `1.2.1`, `@sharpening/core` peer `^1.2.1`, `workspace:` 없음
- [x] 6. darwin 기준 이미지 갱신 — 사이드바가 있는 화면. `1.3.0` 작업에서 함께 갱신

## 작업: 안쪽 스크롤을 `VirtualScroll`로, `1.2.0` 게시 (완료)

사용자 지시(2026-12-30): 이 디자인 시스템을 쓰는 곳은 모두 `VirtualScroll`의 막대를 쓴다. 스크롤이 컴포넌트 안에 있는 `Textarea` · `Command` · `Combobox` · `DatePicker`를 바꾼다. 결정 기록: `docs/acknowledge/2026-12-30-inner-virtual-scroll.md`.

- [x] 1. 구현과 단위 시험 — 네 컴포넌트, `internal/overlay-track.ts`, `internal/textarea-scrollbar.client.tsx`, `VirtualScroll`의 숨기는 타이머와 길이 다시 재기
- [x] 2. 문서와 E2E 스펙 — 내용 문서 5개, `docs/components/*.md` 3개, `CHANGELOG.md`, `inner-scrollbars` 5건
- [x] 3. 버전 올림 — `bun run release minor --apply`, `bun.lock`, 어댑터 문서의 tarball 이름, 생성물
- [x] 4. CI 통과와 사용자 확인 뒤 `main` 병합 — `b0941ad`
- [x] 5. darwin 기준 이미지 갱신 — 커밋 `6ed2792`. `test:e2e:update` 4183건 통과, 바뀐 이미지 139장과 새 이미지 29장(`examples/memo-workspace`), 경로 지도 스펙 45개 · 테스트 3400건. `examples/developer-portal` 25장은 `GoToTop` 행의 쓰인 예시에 `08 메모`가 더해진 것이고 크기와 배치는 같다
- [x] 6. 태그 `v1.2.0` 푸시와 `Release` 확인 — `main` CI `52728512047` 통과, `Release` `52728891732` 통과(전체 E2E 포함). 네 패키지 `latest` `1.2.0`, `@sharpening/core` peer `^1.2.0`, `workspace:` 없음, Pages `manifest.txt` `version=1.2.0`

## 작업: 페이지 예시 08 메모 작업 공간 (진행 중)

사용자 결정(2026-12-29): 메모 앱의 화면 시안을 승인했고, 카탈로그에 없는 여섯 가지(폴더 트리, 블록 편집, 키보드 위 도구 막대, 목록 밀기, 두 줄 찾기 창, 이력 비교)를 예시로 먼저 만든다. 결정 기록: `docs/acknowledge/2026-12-29-memo-workspace-example.md`.

- [x] 1. 순수 로직과 단위 시험 — `entities/memo`, `apps/showcase/tests/memo-model.test.ts` 23건
- [x] 2. 화면 — `features/memo-workspace`, `widgets/memo-workspace`, `/examples/memo-workspace`
- [x] 3. 등록과 문서 — 예시 목록, 카탈로그 시안 경로, 시안 08 블루프린트, 네 칸 접힘 계약, `CHANGELOG.md`, 생성물
- [x] 4. E2E 스펙 — `interaction/memo-workspace`, `geometry/memo-workspace-columns`, 모달 대상 `MEMO_SEARCH_DIALOG`
- [x] 5. 검증 게이트(E2E 제외) — `format:check` · `typecheck` · `lint` · `verify` · `bun test` · `build`
- [ ] 6. CI 의 E2E 통과
- [ ] 7. darwin 기준 이미지 추가와 갱신 — 새 경로, 예시 메뉴, 메인 · 예시 목록, 컴포넌트 문서의 예시 표시. macOS 에서 `bun run test:e2e:update` 뒤 `bun run test:e2e:routes`
- [ ] 8. 여섯 가지 가운데 패키지 컴포넌트로 올릴 것 결정

## 작업: `1.1.0` 게시 (완료)

사용자 결정(2026-12-25): 날짜 직접 입력과 이미지 상태, 사이드바 값 자리를 `1.1.0`으로 게시한다. 절차는 `docs/memory/npm-publishing.md` 4절.

- [x] 1. 버전 올림 — `bun run release minor --apply`, 버전을 예로 적은 문서 수정, 생성물
- [x] 2. 검증 게이트, 기준 이미지, 게시 예행 — `format:check` · `typecheck` · `lint` · `verify` · `bun test` 799건 · `build:packages` · `test:consumer` · `build` 통과. `test:e2e` 4042건 가운데 `/skills`의 버전 표기 25건만 달라 갱신했고 다시 실행해 25건 통과. `publish:packages --git-tag=v1.1.0` 네 패키지 dry-run 통과
- [x] 3. 커밋 `0bdbd50` · CI `51765151278` 통과, 태그 `v1.1.0`의 `Release` `51766153302` 통과, 네 패키지 `1.1.0` 게시와 Pages 배포
- [x] 4. 게시 뒤 확인과 기록 — `latest` `1.1.0`, `@sharpening/core` peer `^1.1.0`과 `react-dom` `^19.0.0`, 새 폴더 `bun add` 설치, CDN 주소, Pages `manifest.txt`. 게시가 끝난 뒤 레지스트리 목록에 네 패키지가 모두 보이기까지 약 3분이 걸렸다

## 작업: 날짜 직접 입력, 이미지 상태, 사이드바 값 자리 (완료, 게시 전)

사용자 결정(2026-12-25): 이 디자인 시스템을 쓰는 사이트들의 화면 시안을 승인했고, 그 시안에 필요한 보강 다섯 가지(`DatePicker` · `Calendar`, `ImageLightbox`, `MediaImage`, `SidebarNavItem`, `CodeBlock`)만 더한다. 지금 쓰는 곳은 고치지 않아도 모양과 동작이 같아야 한다. 결정 기록: `docs/acknowledge/2026-12-25-date-input-and-media-states.md`.

- [x] 1. 설계와 결정 — 속성, 확정 규칙, 문구 이름, WAI-ARIA 날짜 선택 창 대조
- [x] 2. 구현과 단위 시험 — `DatePicker` · `Calendar`(`lib/date.ts`), `ImageLightbox` · `MediaImage`(`internal/media-failure.client.tsx`), `SidebarNavItem` `trailing`, `CodeBlock` 주소 색(`docs/bug/2026-12-25-code-block-url-shown-as-comment.md`)
- [x] 3. 문서와 데모 — 속성 표 설명 6개, `docs/components/*.md` 4개, 어댑터 4 · 5절, RULES 2 · 4 · 7 · 9절, 사용자용 skill `sharpening-ui`, 패키지 README, `CHANGELOG.md`, 생성물. 데모는 `DatePicker`에 직접 입력 예시 하나
- [x] 4. E2E 스펙 추가 — `date-picker-input` 9건, `image-lightbox-states` 5건(전체 4028건 -> 4042건). 타입 검사와 목록만 확인했고, 같은 순서의 조작을 3288 이 아닌 포트의 빌드에서 손수 쓴 스크립트로 돌려 확인. 낮은 화면 2건과 확대한 화면 1건은 수정 전 코드에서 어긋나는 것도 확인
- [x] 4-1. 검토 지적 반영 — 창 초점을 잃을 때 확정하지 않기, 낮은 화면의 팝오버 높이, 달을 넘겨도 글자와 오류 유지, 조합 중 `Escape`와 `229` 키, 작은 그림 없는 이미지의 불러오는 중 유지와 실패 알림, `LogFeed` 이미지 타입 좁히기, `DatePicker` 요약 문장 되돌리기(목록 화면의 기준 이미지를 바꾸지 않음), 레지스트리로 함께 다시 받을 컴포넌트 안내, 시험 보조 코드 통합, 테스트 부채 문서(`docs/quality-assurance/2026-12-25-date-input-and-media-states-test-debt.md`)
- [x] 4-2. 두 번째 검토 지적 반영 — 키보드로 옮긴 포커스를 팝오버 안에서 보이는 자리까지 스크롤, `Tab`을 누를 때 포커스보다 먼저 확정(`flushSync`, `@sharpening/core` peer 에 `react-dom` 추가), 상태를 쓰는 이미지가 목록에 있으면 알림 칸을 늘 두기, 실패한 이미지의 이름을 `alt` · `caption` · `id` 순서로 고르기, `status`가 있으면 `url`을 요청하지 않는 것의 단위 시험, 단축키로 저장하는 화면의 주의와 `--overwrite`가 덮는 파일 안내
- [x] 5. 검증 게이트(E2E 제외, 4-2 반영 뒤 다시 실행) — `format:check` · `typecheck` · `lint` · `verify`(위반 0건) · `bun test` 799건 · `build:packages`(레지스트리 98개) · `test:consumer` · `build` 통과, `skills:bundle` 실행
- [x] 6. E2E 전체 실행(2026-12-25, darwin) — 4042건 가운데 4040건 통과(새 14건 포함), 시각 스냅샷 2건만 다름. `components/date-picker` 무대는 크기 `762x476` 그대로이고 `y` `290 ~ 364`에 더한 직접 입력 예시만 다르며 그 위는 차이 0, `components/image-lightbox` 무대는 원래 `530px`이 차이 0이고 아래에 빈 바탕 `26px`만 늘어남(의존 목록에 `internal/media-failure.client`가 더해져 한 줄 늘어남, 그 항목을 빼면 `530px`)
- [x] 6-1. 기준 이미지 2장 갱신 뒤 전체 E2E 4042건 통과(실패 0, 6.3분), 경로 지도 다시 생성
- [x] 7. 커밋 · 푸시. 버전 올림과 게시는 이 작업에 넣지 않는다

## 작업: `1.0.0` 게시 (완료)

사용자 결정(2026-12-25): 다음 버전은 `0.4.0`이 아니라 `1.0.0`으로 게시한다. 호환이 깨지는 변경은 없고 첫 정식 버전으로 올린다. 절차는 `docs/memory/npm-publishing.md` 4절.

- [x] 1. 버전 올림 — `bun run release 1.0.0 --apply`, 버전을 예로 적은 문서 수정, 생성물
- [x] 2. 검증 게이트, 기준 이미지, 게시 예행 — `format:check` · `typecheck` · `lint` · `verify` · `bun test` 665건 · `build:packages` · `test:consumer` · `build` · `test:e2e` 4028건 통과(기준 이미지 29장 갱신), `publish:packages --git-tag=v1.0.0` 네 패키지 dry-run 통과
- [x] 3. 커밋 `7e96cd6` · CI `51734928726` 통과, 태그 `v1.0.0`의 `Release` `51735925202` 통과, 네 패키지 `1.0.0` 게시와 Pages 배포
- [x] 4. 게시 뒤 확인과 기록 — `latest` `1.0.0`, `@sharpening/core` peer `^1.0.0`, 새 폴더 `bun add` 설치, CDN 주소, Pages `manifest.txt`

## 작업: 컴포넌트 문구 속성 `labels`와 `LocaleProvider` (게시 전)

사용자 결정(2026-12-25): 컴포넌트에 언어별 문구 속성을 추가한다. 지금 쓰는 곳은 고치지 않아도 같은 한국어가 나와야 한다. 여러 개 고르기, 링크 컴포넌트 바꾸기 같은 다른 기능은 이번에 넣지 않는다. 결정 기록: `docs/acknowledge/2026-12-25-component-text-props.md`.

- [x] 1. 설계와 결정 — 문구 이름은 `packages/shadcn/lib/labels.ts`의 `SharpeningLabels`(묶음 29개) 한 곳, `labels` 속성과 `LocaleProvider`, 자리표시 `{name}`
- [x] 2. 컴포넌트 적용 — `labels`를 받는 export 26개, 기존 속성과 `LocaleProvider`로 바꾸는 컴포넌트 5개. Server Component 는 Server Component 로 유지
- [x] 3. 검사 — `verify`의 고정 문구 검사(`scripts/lib/fixed-labels.ts`), 단위 시험 `packages/shadcn/tests/labels*.test.*` · `locale.test.tsx`(기본 문구, 영어 문구를 넘긴 화면에 한글이 남지 않음, 덮는 순서), 소비자 검증에 서버 페이지의 `LocaleProvider` 확인 추가
- [x] 4. 문서와 데모 — 속성 표 설명, `docs/components/*.md`, `docs/adapters/nextjs-shadcn.md` 5절, RULES 8 · 9절, EXTENDING 8단계, 사용자용 skills 3개, `CHANGELOG.md`, 생성물. 데모는 `Calendar`에 영어 예시 추가(`LocaleProvider`), `Paginator`에 이름 구분(`labels`)
- [x] 5. 검증 게이트(E2E 제외) — `format:check` · `typecheck` · `lint` · `verify`(위반 0건) · `bun test` 664건 · `build:packages` · `test:consumer` · `build` 통과(5-1 반영 뒤 다시 실행한 결과)
- [x] 5-1. 검토 지적 반영 — 고정 문구 검사가 구조 분해로 꺼낸 속성, 속성값 객체 안의 문구, 가져온 기본 문구(`*_LABELS`)를 바로 읽는 곳을 놓치던 것과 `(props) =>` 컴포넌트를 잘못 잡던 것, `Calendar`가 유효하지 않은 날짜에서 예외를 내던 것, `exactOptionalPropertyTypes`를 켠 레지스트리 사용처의 타입 오류, 시험 보조 코드 중복, 패키지 README 와 어댑터 5.1절의 빠진 설명
- [x] 6. E2E 실행 — 4028건 가운데 4007건 통과, 21건 실패(모두 `component-docs` 시각 회귀이고 아래 6-2 의 의도한 차이). 처음 실행에서 함께 실패한 38건(`deploy-date-picker` 4, `incident-sheet` 4, `ai-workbench` `380` 5, `doc-303` 25)은 문구를 한 문자열로 이어 그리며 텍스트 노드 경계가 달라져 생긴 차이라 `formatLabelParts`와 `Trace` 머리글로 고쳤고, 차이 0 이 됐다
- [x] 6-1. 6 의 수정 뒤 검증 게이트 다시 실행 — `format:check` · `typecheck` · `lint` · `verify` · `bun test` 665건 · `build:packages` · `test:consumer` · `build` 통과
- [x] 6-2. 기준 이미지 21장 갱신 뒤 전체 E2E 4028건 통과 — `/components/calendar` 무대(영어 달력 추가), `/components/dialog` 첫 화면(`1440` · `2560` · `3840`), 내부 모듈 목록이 한 줄 늘어 무대 높이만 `26px` 커진 `article-filter` · `attachment` · `carousel` · `comment-thread` · `pagination` · `paginator` · `sidebar` · `toast` 무대
- [x] 7. 커밋 · 푸시. 버전 올림과 게시는 이 작업에 넣지 않는다

## 작업: 페이지 예시 07 운영 관리 콘솔 (완료)

사용자 지시(2026-12-25): 관리 화면에 맞는 상세 화면 예시가 없어 모두 `Sheet`로 처리하게 되므로 예시를 더 만든다. 붙어 있는 행의 높이는 같아야 하고, 사이드바 푸터와 페이지의 페이징 바 높이도 같아야 한다. 화면을 확인받은 뒤 커밋한다.

- [x] 1. 화면 — 개요, 회원 목록과 빠른 보기 `Sheet`, 회원 상세, 메시지 나누어 보기, 문서 목록, 문서 편집 상세(7개 경로). `768px` 이상은 고정 높이 셸이고 칸마다 머리와 하단 바가 있다
- [x] 2. 규칙과 문서 — `docs/ai/RULES.md` 5 · 7 · 9절, `CHECKLIST.md` 8 · 10 · 12번, `DECISION-MATRIX.md`, `docs/patterns/layouts-and-states.md` 5절, `SHOWCASE-BLUEPRINTS.md` 시안 07, 사용자용 skill
- [x] 3. 검사 — 새 스펙 `admin-console-shell` 59건, `admin-console-rows` 91건. 기존 경로 · 모달 · 플로팅 목록에 새 화면 등록. 전체 2676건 -> 4028건
- [x] 4. 검토 — 규칙, 배치, 측정, 동작으로 나눠 세 차례 검토하고 고침
- [x] 5. 사용자 확인(2026-12-25) 뒤 기준 이미지 241장 추가와 82장 갱신, 전체 E2E, 경로 지도 갱신

## 작업: trusted publishing 전환과 `0.3.1` 게시 (완료)

사용자 작업(2026-12-19): npmjs.com 에서 네 패키지(`@sharpening/core` · `css` · `scrollbar-toc` · `native`)에 trusted publisher 등록(GitHub Actions, `B-HS` / `Sharpening`, `release.yml`, environment 없음, `Allow npm publish`). 등록은 2일 안에 게시가 성공해야 유효하다. 절차는 `docs/memory/npm-publishing.md` 12절.

- [x] 1. `release.yml` 게시 단계에서 `NODE_AUTH_TOKEN` 을 넘기지 않게 수정(OIDC 로만 인증되는지 확인하려는 것)
- [x] 2. `0.3.1` 버전 올림, 생성물, 검증 게이트, 기준 이미지, 게시 예행 — `format:check` · `typecheck` · `lint` · `verify` · `bun test` 545건 · `build:packages` · `test:consumer` · `build` 통과, `test:e2e`는 `/skills` 시각 스냅샷 25건만 실패(버전 표기) -> 갱신 뒤 2676건 통과, `publish:packages --git-tag=v0.3.1` 네 패키지 dry-run 통과, `pages:build` 통과
- [x] 3. 커밋 · 푸시 · CI, 태그 `v0.3.1` 푸시와 `Release` 확인 — 커밋 `6616659`, CI `50502425401` 통과, `Release` `50503028865` 통과(6분 18초). 게시 단계에 토큰을 넘기지 않은 채 네 패키지 `0.3.1` 게시와 provenance 기록
- [x] 4. 게시 뒤 확인과 기록 — `latest` `0.3.1`, `@sharpening/core` peer `^0.3.1`, Pages `manifest.txt` `0.3.1`, `docs/memory/npm-publishing.md` 12-6절
- [x] 5. 루트 `README.md` 를 간결한 구성으로 다시 정리(199줄 -> 153줄: 소개와 링크, 패키지, 설치 4가지, 프리셋, skills, 문서, 개발)
- [x] 6. 토큰 정리 — 사용자 확인 뒤 저장소 시크릿 `NPM_TOKEN` 삭제(`gh secret list` 비어 있음). `npm-deprecate.yml`은 임시 토큰을 등록해야 쓸 수 있음
- 남은 사용자 작업: npm 웹사이트 Access Tokens 화면에서 그 토큰 폐기

## 작업: 패키지 이름 `@sharpening/shadcn` -> `@sharpening/core` 와 `0.3.0` 게시 (완료)

사용자 지시(2026-12-19): `@sharpening/shadcn`이 아니라 `@sharpening/core`로 배포한다. `@sharpening/shadcn@0.2.0`은 같은 날 이미 게시돼 그대로 남고, 새 이름은 다음 버전 `0.3.0`으로 게시한다. 폴더 `packages/shadcn`은 그대로 둔다.

- [x] 1. 이름 변경 — 패키지 `name`, 워크스페이스 의존, import 경로, 테마 import, 스크립트 · 테스트 · 소비자 템플릿, 현행 문서와 skills(35개 파일 치환과 조사 · 정렬 기대값 · 도입 항목 정규식 수정). 과거 기록 문서(`docs/bug` · `docs/acknowledge` · `docs/history`)는 그대로. 결정 기록 `docs/acknowledge/2026-12-19-package-rename-core.md`
- [x] 2. 생성물 · 검증 게이트 · 기준 이미지 · 경로 지도 — `components:build`, `format:check` · `typecheck` · `lint` · `verify` · `bun test` 545건 · `build:packages` · `test:consumer` · `build` 통과. `test:e2e`는 시각 스냅샷 99건만 실패(패키지 이름과 버전 표기) -> 기준 이미지 99장 갱신 뒤 2676건 통과, 경로 지도 다시 생성
- [x] 3. `0.3.0` 버전 올림과 검증, 게시 예행 — `bun run release minor --apply`, `bun install`, 버전 예시 문서 수정, `pack:packages`(`sharpening-core-0.3.0.tgz`, peer `^0.3.0`), `publish:packages --git-tag=v0.3.0` 네 패키지 dry-run 통과, `pages:build` 통과
- [x] 4. 커밋 · 푸시 · CI, 태그 `v0.3.0` 푸시와 `Release` 확인 — 커밋 `3bece93`, CI `50494286225` 통과(6분 10초), 태그 `v0.3.0`의 `Release` `50494901356` 통과(6분 7초), 네 패키지 `0.3.0` 게시와 Pages 배포
- [x] 5. 게시 뒤 확인과 기록 — `latest` `0.3.0`, `@sharpening/core` peer `^0.3.0`, 두 CDN `200`, 빈 폴더 `bun add` 설치, Pages `manifest.txt` `0.3.0`. 새 패키지 이름은 게시 뒤 약 3분 동안 패키지 주소가 `404`였음(`docs/memory/npm-publishing.md` 1절). 설치 안내 문서와 인계 문서를 게시 후 상태로 고침
- [x] 6. `vendor/` tarball 을 쓰던 프로젝트 다섯 개를 npm 설치로 전환 — `wg-banga`(`fde3882`, `@sharpening/css` `0.3.0`), `Calendar`(`7b1a837`), `Storage`(`2ad0749`), `mail`(`1167c00`), `bblog`(`54fd275`). 각 저장소에서 타입체크 · 테스트 · 빌드 통과와 Vercel 빌드 성공 확인. `mail` · `bblog`는 `vercel`을 fast-forward 해 운영 배포 성공(기록 커밋 `bf25e06`, `7322291`)
- [x] 7. npm 의 `@sharpening/shadcn`에 사용 중단 안내 — 수동 워크플로 `.github/workflows/npm-deprecate.yml`(커밋 `37f0b46`) 실행 `50499498032`, `npm view @sharpening/shadcn deprecated`로 문구 확인
- 남은 사용자 작업: trusted publishing 전환(`docs/memory/npm-publishing.md` 12절). npmjs.com 의 패키지 설정 화면이 비밀번호 재확인을 요구해 등록은 사용자가 한다

## 작업: CI 의 E2E 선별과 분할 (완료)

사용자 지시(2026-12-19): CI 가 20분 가까이 걸린다. 캐시 적용을 확인하고, 파이프라인을 병렬로 돌릴 수 있는지 보고, E2E 를 git diff 기준으로 영향 받는 부분만 실행하게 바꿔 최대한 줄인다. 결정 기록: `docs/acknowledge/2026-12-19-ci-e2e-selection-and-sharding.md`, 규칙: `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7.2절.

- [x] 1. 측정 — CI 17분 11초 가운데 `Run E2E` 985초(2163건, 러너 1대, 워커 2개). 의존성 설치 3 ~ 7초, 브라우저 설치 15 ~ 34초라 캐시는 더하지 않음
- [x] 2. 경로 기록 — `gotoStable`의 `observeRoutes`가 방문 경로를 `route` 주석으로 남기고 JSON 리포터가 `test-results/e2e-report.json`에 씀
- [x] 3. 선별 — `scripts/lib/e2e-impact.ts`(분류, 경로 범위, 선택, 샤드 계획), `scripts/lib/e2e-import-graph.ts`(import 그래프, 스펙 해시), `scripts/select-e2e.ts`(`bun run test:e2e:select`), `scripts/build-e2e-route-map.ts`(`bun run test:e2e:routes`), 경로 지도 `apps/showcase/e2e/route-map.json`(스펙 38개, 2163건), 단위 테스트 22건(전체 545건)
- [x] 4. 워크플로 — `ci.yml`에 `select` 잡과 `e2e` 샤드 매트릭스(300건마다 1개, 최대 8개), `verify`에서 `build` 잡 분리. `release.yml`은 `e2e_scope: full`, `pack` · `pages-site`가 CI 와 나란히 돌고 `deploy-pages`가 `ci` 성공을 직접 확인
- [x] 5. E2E 환경 결함 수정 — `modal-layout-stability` 스펙 46건이 macOS 덮어쓰기 스크롤 막대에서 전제 단언으로 실패. `--disable-features=OverlayScrollbar` 추가(`docs/bug/2026-12-19-modal-layout-stability-overlay-scrollbar.md`)
- [x] 6. 로컬 검증 — `format:check` · `typecheck` · `lint` · `verify`(위반 0건) · `bun test` 545건 · `actionlint` · `bun run test:e2e` 2676건 통과. `--test-list` 건수가 선별 건수와 같은 것을 변경 예 8가지로 확인
- [x] 7. 원격 확인 — 전체 6분할 `50488167289`(`427eaeb`) 6분 6초, 일부 `50488853883`(`9253c5d`) 46건 · 2분 38초, 전체 8분할 `50489278020`(`5373f10`) 5분 14초, `Release` 수동 실행 `50489277512`(게시 없음) 5분 38초. 모두 통과
- [x] 8. 생략 경로 확인 — 문서 커밋 `50b363c`의 CI `50490246200`에서 `select`가 0건을 골라 `e2e`가 건너뛰어짐(1분 49초). 건너뛴 잡 이름에 식이 그대로 보여 `e2e` 잡의 `name`을 지움(샤드는 `e2e (1)` ~ `e2e (8)`로 표시)

## 작업: 첫 npm 게시 `v0.2.0` (게시 완료, trusted publishing 전환은 사용자 작업 대기)

사용자 지시(2026-12-19): 버전 태그가 올라갈 때마다 GitHub Actions 가 npm 에 게시한다. 워크플로(`.github/workflows/release.yml`)는 커밋 `f95fcd2` 에서 만들었고 실제 태그 게시는 이번이 처음이다. 저장소 시크릿 `NPM_TOKEN` 은 2026-12-19 에 등록됐고 토큰 만료일은 2027-03-19 이다. 절차는 `docs/memory/npm-publishing.md` 4절.

- [x] 1. 버전 올림 — `bun run release minor --apply`(`0.1.0` -> `0.2.0`, `CHANGELOG.md` `## [0.2.0] - 2026-12-19`), `tokens:build`(변경 없음) · `components:build`(생성물 1개 갱신), `bun install`로 `bun.lock`의 워크스페이스 버전 5곳 갱신, 버전을 예로 적은 문서 9개 수정
- [x] 2. 검증 게이트 — `format:check` · `typecheck` · `lint` · `verify`(위반 0건) · `bun test` 523건 · `build:packages` · `test:consumer` · `build` 통과. `test:e2e`는 2676건 중 시각 스냅샷 37건만 실패(버전 표기 변경) -> 기준 이미지 37장 갱신 뒤 2676건 통과
- [x] 3. 로컬 게시 예행 — `pack:packages`(tarball 4개, `@sharpening/shadcn` peer `^0.2.0`), `publish:packages --git-tag=v0.2.0`(네 패키지 dry-run 통과), `pages:build`(파일 630개, 내부 참조 9827개 확인) 뒤 `build` 재실행
- [x] 4. 커밋 · `main` 푸시 · CI 확인 — 릴리스 커밋 `d4c9fa1`, 기록 커밋 `92772c5`, CI `50484974392` 통과(`verify` 2분 21초, `e2e` 23분 36초). 그 뒤 CI 변경 커밋 `427eaeb` · `9253c5d` · `5373f10`도 통과
- [x] 5. 태그 `v0.2.0` 푸시와 `Release` 실행 확인 — 사용자 확인 뒤 `4c5c549`에 태그 푸시, `Release` `50491252438` 통과(6분 36초), 네 패키지 `0.2.0` 게시와 Pages 배포
- [x] 6. 게시 뒤 확인 — 게시 약 5분 뒤부터 레지스트리 조회 `200`, `latest` `0.2.0`, peer `^0.2.0`, provenance, unpkg `200`, 새 폴더 `bun add` 설치, Pages `manifest.txt` `0.2.0`(`docs/memory/npm-publishing.md` 1절). jsDelivr `registry.json`은 보이기 전에 요청한 `404`가 10분 캐시됨
- [ ] 7. trusted publishing 전환 — npmjs.com 에서 네 패키지에 `release.yml` 등록(사용자 작업), 다음 버전 태그에서 확인, `NPM_TOKEN` 삭제와 `NODE_AUTH_TOKEN` 줄 제거

## 작업: Table 가로 스크롤을 VirtualScroll 로 (완료)

결정 기록: `docs/acknowledge/2026-12-17-table-virtual-scroll.md`.

- [x] 1. 사용처 · 계약 확인과 결정 — `table-container` 유지, 층 가두기, 막대와 마지막 행, RTL
- [x] 2. `table.tsx` · `virtual-scroll.tsx`(RTL 범위) 수정, 쇼케이스 포커스 선택자 2곳
- [x] 3. 문서 원천 · 생성물 · CHANGELOG · PITFALLS Y-15 · DECISION-MATRIX · CodeBlock 결정 기록의 '바꾸지 않은 것'
- [x] 4. E2E `table-scroll.e2e.ts` 7건 추가(전체 2669 -> 2676건), 기준 이미지 1장 갱신
- [x] 5. 검증 게이트 — `format:check` · `typecheck` · `lint` · `verify`(위반 0건) · `bun test` 523건 · `build:packages` · `test:consumer` · `test:e2e`(2675 통과, `components/table` 무대 1장만 다름 -> 갱신 뒤 해당 검사 통과)

## 작업: CodeBlock 가로 스크롤을 VirtualScroll 로 (완료)

사용자 지시(2026-12-17): `docs/acknowledge/2026-12-17-code-block-virtual-scroll.md`.

- [x] 1. 가능 여부 확인과 결정 — 서버 렌더링 유지, 드래그 스와이프 · 휠 변환 끔, 층 가두기, 방향 고정 위치
- [x] 2. `packages/shadcn/components/code-block.tsx` 수정, 문서 원천 · 생성물 · CHANGELOG · PITFALLS R-03 · DECISION-MATRIX
- [x] 3. E2E `code-block-scroll.e2e.ts` 7건 추가(전체 2662 -> 2669건), 기준 이미지 7장 갱신
- [x] 4. 검증 게이트 — `format:check` · `typecheck` · `lint` · `verify`(위반 0건) · `bun test` 523건 · `build:packages` · `test:consumer` · `test:e2e`(2662 통과, 아래 7장만 다름 -> 갱신 뒤 해당 검사 통과)

## 작업: ScrollbarToc 레일 호버 펼침과 스크롤바 썸 위치 정합 (완료)

사용자 지시(2026-12-13): `docs/acknowledge/2026-12-13-scrollbar-toc-rail-hover-and-thumb-alignment.md`. 레일에 커서가 올라가면 목차를 펼치고, 인디케이터와 스크롤바의 위치를 정확히 맞춘다.

- [x] 1. 원인 측정과 결정 기록 — 스크롤바는 전역 `VirtualScroll mode='window'`. 막대는 뷰포트 전체 높이에, 썸은 주 헤더 아래 트랙에 놓여 `1440x900`에서 `-36px` ~ `+33px` 어긋남. 결정 문서와 `docs/bug/2026-12-13-scrollbar-toc-markers-off-window-scrollbar-thumb.md`
- [x] 2. 코어 배치 계산 — `layoutTrack`이 `TrackItem[]`(`headingIndexes` · `markerTop` · `labelTop`)를 돌려줌. 막대는 그 헤딩으로 이동했을 때 썸의 위쪽 끝 자리(가까우면 `6px` 간격), 라벨은 막대 가운데에 맞추고 겹칠 것만 쌓음. 입력 `trackInset` · `minThumbLength`
- [x] 3. DOM 계층 — 묶음 요소를 없애고 `div[data-slot='scrollbar-toc']` 하나와 항목. 항목은 막대 `top`과 `--scrollbar-toc-label-offset`
- [x] 4. CSS — 펼침 조건에 레일 호버와 window 스크롤바 트랙 호버 추가, 펼칠 때 `translate`로 라벨 자리로 이동
- [x] 5. 래퍼와 `VirtualScroll` — window 트랙이 `html`의 `scroll-padding-top`에서 시작(고정 서브 바 화면 `84px`), 트랙 여백 `4` · 썸 최소 길이 `28`을 `internal/virtual-scroll-physics.ts`에서 함께 씀
- [x] 6. 단위 테스트 — `bun test` 523건 통과(518 -> 523), 썸 정합 테스트 `packages/shadcn/tests/scrollbar-toc-track.test.ts` 추가
- [x] 7. E2E 계약과 스펙, 기준 이미지 — `scrollbar-toc.e2e.ts` 55 -> 71건(레일 호버 12, 썸 정합 4), 전체 2646 -> 2662건. 새 16건은 수정 전 빌드에서 모두 실패 확인. 기준 이미지 43장 갱신(레일 안 막대 위치만 다름)
- [x] 8. 문서 원천 · 생성물 · 버그 기록 · CHANGELOG — `editorial-and-scroll.md`, `RULES.md` 5 · 6 · 9절, `PITFALLS.md`(S-10 · V-11 · E-28), 내용 파일 2개와 생성물, 패키지 `README`, 테스트 부채 2절 7 ~ 11번과 0-1절, E2E QA 문서, 색인
- [x] 9. 검증 게이트 — `format:check` · `typecheck` · `lint` · `verify`(위반 0건) · `bun test` · `build:packages` · `test:consumer` · `components:build` · `test:e2e`(2662건, darwin 시각 포함) 통과. 구현 커밋 `2bdc066`, 문서 커밋 `65568c5`. 푸시 뒤 CI(`49087550590`)의 `verify` · `e2e`(Linux) 잡 통과
- [x] 10. Pages 배포 — 수동 실행 `49094911613`(`main` `f401929`, `deploy_pages=true`, `publish` 건너뜀)으로 배포. 실제 주소의 `/examples/tech-blog` · `/components/scrollbar-toc`에서 `div[data-slot='scrollbar-toc']` 하나, 막대와 썸 위쪽 끝 차이 `0.3px` 이하, window 트랙 시작 `44` · `84px`, 레일 호버 펼침 확인(`1440x900`)

## 작업: 쇼케이스 GitHub Pages 배포와 skills 설치 안내 통합 (배포 완료, 사용자 결정 1건 대기)

사용자 결정(2026-12-09): `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md` 세 번째 후속 절. 쇼케이스를 GitHub Pages 에 올리고, skills 설치 안내를 쇼케이스 페이지로 통합한다.

- [x] 1. 쇼케이스 정적 내보내기 모드 — `SHOWCASE_PAGES_BASE_PATH` 가 있을 때만 export · basePath, 그때는 예전 경로 리다이렉트 없음. 일반 `<a>` 로 그리던 내부 링크(데모 3개, tech-blog) 접두어 대응. 커밋 `d8e5166`
- [x] 2. Pages 사이트 조립과 배포 — `bun run pages:build`(쇼케이스 내보내기 + skills 파일 5개, 내부 링크 9825개 검사), 묶음 생성기의 별도 안내 페이지 제거, `release.yml` 의 `pages-site` · `deploy-pages` 잡과 수동 입력 `deploy_pages`, 태그 게시는 사이트 조립 성공 뒤. 커밋 `d8e5166`
- [x] 3. skills 설치 안내 페이지 `/skills` — 진입점은 첫 화면 버튼(모든 폭)과 헤더 셀(640px 이상), E2E 등록(2553 -> 2646건), 새 기준 이미지 25장 · 갱신 234장. 커밋 `29a7ca7`
- [x] 4. 문서 정리 — `docs/memory/pages-site.md`(새), skills-distribution · npm-publishing · README · RULES 9절 · QA · HANDOFF · 색인 · CHANGELOG. 커밋 `4f09b9e`
- [x] 5. 검토 · 검사 · 배포 — 독립 검토 두 관점의 지적 8건 중 7건 반영, 로컬 검사 10종 통과(darwin 전체 E2E 는 2600 통과 · 46 실패, 실패는 모두 이 Mac 의 트랙패드 겹침 스크롤바 때문에 폭 0 인 전제 조건, 해당 스펙은 바뀌지 않았고 CI Linux 에서 통과), 커밋 3개 worktree 검증 통과, CI(`48172149085`) 통과, 수동 배포(`48172202160`, `deploy_pages=true`)로 첫 배포. 실제 주소에서 라우트 · 404 · skills 파일 · 체크섬 · 실제 설치 · 페이지 이동 확인
- [ ] 6. 사용자 결정 대기: 640px 미만 헤더의 `Skills 설치` 셀(A: 아이콘 셀로 항상 둠, 380px 기준 이미지 갱신 / B: 숨김 유지와 규칙 예외 기록)

## 작업: trusted publishing 전환 준비와 skills 배포(GitHub Pages + 설치 TUI) (완료)

사용자 결정(2026-12-06): `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md` 두 번째 후속 절. 첫 게시만 토큰, 그 뒤 trusted publishing. skills 는 GitHub Pages 에 `.zip` 과 설치 스크립트를 올리고 터미널에서 대화형 TUI 로 설치한다. 묶음에는 다른 프로젝트용 사용자 skills 3개(설치 · 설정, 화면 만들기, 규칙 점검)와 문서 사본을 넣는다. 갱신은 버전 태그 때 npm 게시와 같은 실행에서 한다.

- [x] 1. 사용자용 skills 3개 작성(`distribution/skills/`, 저장소 skills 와 이름이 겹치지 않게)과 묶을 문서 목록 — `sharpening-setup`(문서 7개) · `sharpening-ui`(21개) · `sharpening-ui-review`(20개), `skills.json`. 커밋 `d0bba13`
- [x] 2. 묶음 생성기와 Pages 사이트, Release 워크플로의 묶음 · Pages 배포 잡 — `bun run skills:bundle`(zip · sha256 · manifest.txt/json · install.sh · index.html, 재현 가능), `skills-bundle` 잡과 `deploy-skills` 잡(정식 버전 태그에서 npm 게시 성공 뒤에만, 프리릴리스는 배포하지 않음). 커밋 `a242623`
- [x] 3. 설치 스크립트 TUI(`distribution/install.sh`, POSIX sh) — 범위 · 도구 · skill · 확인 단계, 방향키 · 스페이스 · 엔터, Ctrl-C 와 취소에서 터미널 복원, sha256 확인, 표시 파일 있는 폴더만 갱신 · 제거, 비대화형 옵션. 자동 테스트 56건(셸별), pty 대화형 확인. 커밋 `4c191f1`
- [x] 4. 문서 — `docs/memory/skills-distribution.md`(새), `docs/memory/npm-publishing.md`(trusted publishing 전환 절차), README skills 절, HARNESS-CONTRACT 3절, 색인 · HANDOFF · CHANGELOG · AGENTS. 커밋 `ca46e6f`
- [x] 5. 검토 · 검사 · 원격 확인 — 독립 검토 두 관점의 지적 13건 반영(프리릴리스 Pages 배포는 결정 4번 취지대로 건너뛰게 함), 로컬 검사 13종(shellcheck sh · dash, actionlint, format, typecheck, lint, verify, test 506건, skills:bundle, components:build --check, build, build:packages, test:consumer) 통과, 커밋 4개 worktree 검증 통과. 임시 프로젝트에 설치해 Claude Code · OpenCode 가 skill 3개를 인식하는 것 확인. GitHub Pages 를 Actions 방식으로 켜고(`https://b-hs.github.io/Sharpening/`) `github-pages` environment 에 `v*` 태그 배포 규칙 추가. CI(`47648593786`, Ubuntu dash 에서 테스트 488건) 통과, 게시 없는 수동 실행(`47648629472`)에서 `skills-bundle` 포함 전 잡 통과(`publish` · `deploy-skills` 건너뜀)

## 작업: 이름 변경(Sharpening)과 npm 공개 준비 (저장소 작업 완료, 사용자 작업 대기)

사용자 결정(2026-12-06): `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`. 이름은 GitHub 저장소 이름을 따르고, 패키지는 npm 공개 레지스트리에 `@sharpening` 스코프와 MIT 라이선스로 올린다. shadcn 레지스트리 JSON 은 npm 패키지에 함께 넣고, 쇼케이스 사이트는 지금 배포하지 않는다. 후속 사용자 결정(같은 문서의 후속 절): 게시는 GitHub Actions 가 버전 태그마다 검증 뒤 그 태그 버전으로 하고 토큰은 사용자가 저장소 시크릿으로 제공한다, `README` 는 영어 기본, `author` 는 `Hyunseok Byun`, 레지스트리 기본 CDN 은 jsDelivr. 사용자 작업은 npm 조직 생성, 토큰 발급과 시크릿 등록, 버전 태그 푸시다.

- [x] 1. 이름 변경 — 표기 3종을 `sharpening` 으로 일괄 변경(추적 파일 161개, 1360곳), 파일 이름 6개 변경, 의존성 재설치와 생성물 재생성, 문서의 로컬 절대 경로 정리. 컴포넌트 문서 머리의 레지스트리 이름이 슬래시 뒤에서 접히게 수정. 기준 이미지 335장 갱신(크기 변화는 `components/select` 무대 1장 `701` -> `700`). macOS 전체 E2E 2553건, Linux(Docker, `fonts-noto-cjk`) 2065건 통과. 커밋 `c919c46`, CI 통과
- [x] 2. npm 공개 준비
    - [x] 2-1. 패키지 메타데이터 · `LICENSE` · `README` — 4개 패키지 `private` 해제, MIT, `repository`(directory) · `homepage` · `bugs` · `keywords` · `publishConfig.access: public`, 루트와 패키지 `LICENSE` · `README`, 묶음 테스트(단위 테스트 358 -> 365건). `bun run test:consumer` 통과. 커밋 `24570b2`
    - [x] 2-2. 레지스트리 npm CDN — `registry.json` `homepage` 를 GitHub 주소로, 버전 고정 CDN 주소(jsDelivr 기본, unpkg 대안) 안내, 로컬 정적 서버로 `components.json` `registries` 네임스페이스 설치 확인(shadcn CLI 4.24.1, `add` · `list` · `view`), 게시 전 `scrollbar-toc` 아이템은 npm 404 로 실패(게시 뒤 해소 예정). 단위 테스트 367건. 커밋 `9e2287d`
    - [x] 2-3. 태그 기반 자동 게시 — `.github/workflows/release.yml`(`check` -> `ci`(`ci.yml` 재사용) -> `pack` -> 태그 푸시만 `publish`, 수동 실행은 `publish-dry-run`), `ci.yml` 의 `push` 를 브랜치로 한정하고 `workflow_call` 추가, `scripts/publish-packages.ts`(기본 dry-run, 의존 순서, 이미 게시된 버전 건너뛰기, 프리릴리스는 `next`), 절차 문서 `docs/memory/npm-publishing.md`. 커밋 `f95fcd2`
    - [x] 2-4. `README` 영어 전환(루트와 패키지 4개)과 `author: Hyunseok Byun`. 커밋 `89fba7c`
    - [x] 2-5. 문서 정리 — 어댑터 설치 안내(npm 기준, 첫 게시 전에는 tarball), HANDOFF · llms · AGENTS · CHANGELOG, 미결 기록 해소 표시, 테스트 부채 문서의 낡은 항목 3개. 커밋 `8320c6d`
    - [x] 2-6. 독립 검토 두 관점(파이프라인 정확성 · 보안, 문서 정확성)의 지적 13건 반영, 로컬 검사 10종(actionlint, format, typecheck, lint, verify, test 411건, build, build:packages, test:consumer, 예행 게시) 통과, 커밋 3개 worktree 검증 통과. 원격: 브랜치 푸시 CI(`47618888837`) 통과, 게시 없는 수동 실행(`47618910049`)에서 `check` -> `ci / verify` · `ci / e2e` -> `pack` -> `publish-dry-run` 통과(네 패키지 예행 게시 통과, `publish` 건너뜀). 러너 npm `11.19.1` · Node `v24.22.3`
- [ ] 3. 사용자 작업(절차는 `docs/memory/npm-publishing.md` 3 · 4 · 5절): npm 조직 `sharpening` 생성, granular 토큰(`Read and write (publish and stage)`, `Bypass 2FA`) 발급, 저장소 시크릿 `NPM_TOKEN` 등록, 첫 버전(추천 `bun run release minor` 로 `0.2.0`) 커밋과 태그 `v0.2.0` 푸시, 게시 뒤 확인(같은 문서 4절, 테스트 부채 문서 6-6절 3 · 4번). npm 은 2027년 1월에 토큰 직접 게시를 없앨 예정이라 그 전에 trusted publishing 또는 staged publishing 으로 옮길지 정해야 한다

재개 때 알아 둘 사실

- 게시 전 인증 없이 되는 예행은 `bun run pack:packages` 뒤 `bun run publish:packages --git-tag=v<버전>` 이다(tarball 점검, `npm view`, `npm publish <tarball> --dry-run`). `bun publish --dry-run` 은 인증이 없으면 목록 출력 뒤 `missing authentication` 으로 멈추므로 게시에 쓰지 않는다.
- 첫 게시 직후 확인할 것은 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 6-6절 3 · 4번에 있다(두 CDN 의 `dist/r/registry.json` 응답, CDN 주소로 `shadcn add`, `scrollbar-toc` 아이템 설치).
- 게시는 `bun publish` 가 아니라 `bun pm pack` 이 만든 tarball 을 `npm publish <tarball>` 로 올린다. `workspace:` 범위는 묶을 때 버전으로 바뀌고(`@sharpening/shadcn` peer `^<버전>`), 게시 스크립트가 tarball 에 `workspace:` 가 남아 있으면 게시하지 않는다.

## 작업: docs 최종 검증과 Sharpening skills 작성 (완료)

사용자 지시(2026-12-05): `docs/` 를 마지막으로 검증한 뒤, `docs/` 를 기준으로 Sharpening skills(디자인 하니스)를 만든다. 주 대상은 Claude, 보조는 OpenCode, 예비는 Gemini 다. 배포 방식 논의는 skills 가 끝난 뒤에 한다.

- [x] 1. docs 최종 검증 — AI 진입 문서(`AGENTS.md`, `docs/ai/*`, `docs/llms.txt`), 컴포넌트 · 토대 · 패턴 문서, 어댑터 · 변경 이력 · QA 문서, 문서 간 일관성과 경로를 코드와 대조하고 확인된 지적을 고친다 — 4관점 지적 90건을 코드와 다시 대조해 87건 수정(사실이 아닌 지적 0건), 3건은 넘김: `Tooltip` 루트 · 트리거의 `data-slot` 없음(코드 유지, 명세에 적힌 동작), 네이티브 `SpBadge` `0` 예외의 상위 규칙 채택(사용자 결정 대기), 이 문서의 옛 경로(아래 완료 절에 현재 경로 병기). 진입 순서와 검증 게이트의 정본을 `docs/ai/HARNESS-CONTRACT.md` 1절로 모음. `CATALOG.md` · `CHANGELOG.md` 수정으로 `component-doc.generated.ts` 재생성
- [x] 2. 도구별 skills 형식 조사 — Claude Code(주), OpenCode(보조), Gemini CLI(예비)의 공식 문서 기준 — Claude Code 2.1.337 · OpenCode 2.4.3 은 로컬 CLI 로 확인, Gemini CLI 0.72.0 은 문서와 소스로 확인(미설치). 세 도구 모두 Agent Skills 형식(`<이름>/SKILL.md`)을 읽음: Claude 는 `.claude/skills`, OpenCode 는 `.claude/skills` · `.agents/skills` · `.opencode/skills`, Gemini 는 `.agents/skills` · `.gemini/skills`. Claude Code 는 `CLAUDE.md` 가 있으면 `AGENTS.md` 를 자동으로 읽지 않음(`@AGENTS.md` import 필요), Gemini 는 기본이 `GEMINI.md`
- [x] 3. skills 설계와 작성 — Claude 용을 기준으로 만들고 OpenCode · Gemini 는 같은 원본을 쓰는 얇은 연결로. 결정 기록 `docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md`
    - [x] 3-1. 교훈 정제 초안 — 기록 152개에서 교훈 318건을 뽑아 208건으로 합침(규칙 문서에 있음 92 · 일부만 69 · 없음 47). 보완 제안 76건을 두 관점으로 다시 확인(그대로 통과 35, 범위를 좁힘 35, 결정과 어긋남 3, 제외 3)
    - [x] 3-2. 사용자 결정 6건(skills 가 `docs/` 를 직접 가리킴, skills 4개, 네이티브 `SpBadge` `0` 예외 확정, 교훈은 `docs/ai/PITFALLS.md` 에, 카드 목록 격자는 늘리지 않고 구역 격자는 `flex-1` 유지, `font-mono` 허용 목록을 코드에 맞춤)
    - [x] 3-3. `docs/ai/PITFALLS.md` 작성과 규칙 문서 결정 반영(`flex-1`, `font-mono`, `SpBadge`) — 함정 목록 80개 항목(화면 36 · 패키지 컴포넌트 20 · 테스트 12 · 작업 절차 8 · 결정 대기 4), `RULES.md` 2절 `font-mono` 쓰임새 목록(패키지 사용처 38곳 · 순수 CSS 4곳 모두 포함)과 6절 구역 격자 · 카드 목록 격자 경계, 미결 기록 2곳에 해소 표시. 독립 검토로 6건 수정. 드러난 코드 차이: `/components` 개요 카드 격자가 `3840x2160` 에서 행을 늘림(3-4 에서 수정), 함정 목록과 다른 현행 코드 4건(기록만)
    - [x] 3-4. skills 4개(`.claude/skills/sharpening-design` · `-review` · `-extend` · `-verify`), 도구별 연결(`CLAUDE.md` 의 `@AGENTS.md`, `GEMINI.md`, `.agents/skills` 링크), 색인 문서 갱신 — skill 본문 131 ~ 160줄, frontmatter 는 `name` · `description` 만. `docs/ai/HARNESS-CONTRACT.md` 3절(도구별 연결과 skills), 검사 테스트 `scripts/skills.test.ts` 28건. 독립 검토 두 관점(정확성, 처음 읽는 에이전트)의 지적 34건 중 33건 반영(1건은 정본과 일치해 유지). skill 경계는 고치는 위치로 나눔(`packages` 소스는 `sharpening-extend` 에서 시작)
    - [x] 3-5. 규칙 결정과 달랐던 코드 정리 — `/components` 개요 카드 격자가 `3840x2160` 에서 행을 늘리던 문제 수정(`a73c571`, 회귀 단언 5건, 기준 이미지 4장, `docs/bug/2026-12-05-components-overview-cards-stretch-on-uhd.md`). 함정 목록과 다른 현행 코드 4건은 기록만(`docs/quality-assurance/2026-12-05-pitfalls-code-gaps.md`). 정본 문장 3곳 정리(`components:build -- --check` 는 계약 위반만 확인, darwin 은 `test:e2e` 하나, 새 무대 기준 이미지는 `--update-snapshots=missing`)
- [x] 4. skills 검증(독립 리뷰, 실제 도구에서 인식 확인), 커밋 · 푸시 — 포맷 · 타입 · 린트 · verify · 단위 테스트 358건, macOS 전체 E2E 2553건 통과. Claude Code 는 skill 목록 4개와 `@AGENTS.md` import 로 `AGENTS.md` 가 로드되는 것을 새 세션에서 확인, OpenCode 2.4.3 은 격리 환경에서 `OPENCODE_DISABLE_PROJECT_CONFIG` 를 풀고 `GET /api/skill` 에 4개가 나오는 것을 확인, Gemini CLI 는 미설치라 미확인. 커밋 `a73c571` · `65156c7` · `baf2381`, CI(`baf2381`) verify · e2e 통과

## 작업: RTL 후속 결정 4건 (완료)

사용자 결정(2026-12-05): `docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md` 의 후속 사용자 결정 절.

- [x] 1. React Native `SpTabs` 구분선을 `borderEnd*` 로(`create-sp-tabs-styles.ts`, 소스 · 스타일 불변식 테스트, 어댑터 문서, CHANGELOG)
- [x] 2. `toast.error` 강조선을 `destructive` 로(종류별 색이 CSS 출력 순서에 기대지 않게) — 종류별 색을 sonner `data-type` 변형(`data-[type=error]:border-s-destructive` 등, 명시도 `(0,2,0)`)으로, `.sp-toast`는 이미 속성 선택자 명시도로 맞음. 강조선 색 E2E 2건 추가(수정 전 빌드에서 `error`만 실패), 기준 이미지 변경 0
- [x] 3. `600px` 이하 RTL 토스트 좌우 여백을 양쪽 `16px` 로 — 원인은 sonner 데스크톱 규칙 `[data-x-position='right'] { right: var(--offset-right) }`(명시도 `(0,2,0)`)가 모바일 `right`를 이겨 `24px`가 남고 RTL 과잉 제약 상자가 `left`를 버리는 것. `Toaster` 목록에 `[@media(max-width:600px)]:rtl:right-(--mobile-offset-right)!`(사용처 `className`은 뒤에 합침). E2E 1건 추가(수정 전 빌드에서 `8` · `24`로 실패), 토스트 관련 스펙 5개 209건 통과, 기준 이미지 변경 0
- [x] 4. 포갠 `ScrollbarToc` 인디케이터는 지금 모양 유지(변경 없음)
- [x] 5. 검증(macOS 전체 E2E, 관련 기준 이미지), 커밋 · 푸시 · CI — macOS 2548건 · 단위 테스트 330건 · 소비자 검증 통과, 기준 이미지 변경 0. 커밋 `2a9ef7b` · `b83129c` · `26092b3`, CI(`26092b3`) verify · e2e 통과

## 작업: RTL 방향 정책과 ScrollbarToc 넘침 정책 (완료)

사용자 결정(2026-12-05): 남은 정책 4건을 정한다. 결정 기록 `docs/acknowledge/2026-12-05-rtl-direction-and-toc-overflow-policy.md`.

- [x] 1. 패키지 RTL — 한쪽으로 미는 여백 · 들여쓰기, 상태색 강조선(inline-start), 표면 안 닫기 버튼 배치, 기본 글자 정렬을 논리 방향으로(`4c33605`)
- [x] 2. 쇼케이스 RTL — 데모 · 사이트 셸 · 예시 화면의 남은 물리 방향 구분선 · 한쪽 패딩을 논리 방향으로(`43ee3c8`)
- [x] 3. `ScrollbarToc` 넘침 — 트랙에 다 들어가지 않으면 이웃한 두 항목을 포개어 하나의 인디케이터로(`b6c9223`, 포갠 수는 `data-heading-count`)
- [x] 4. 통합 검증(RTL 거울 측정, macOS 전체 E2E, Docker Linux), 커밋 · 푸시 · CI(`ace82d7` CI 통과, e2e 잡 약 18분) — LTR 계산값 비교 360건 차이 0, RTL 거울 E2E 42건 추가(`24f73ea`, 수정 전 빌드에서 41건 실패), macOS 2545건 2회 연속 · Linux(Docker) 2057건 통과, 기준 이미지 36건 갱신(내용 문구 변경). 발견한 기존 결함: `toast.error` 강조선이 `destructive` 대신 `primary`(`docs/bug/2026-12-05-toast-error-accent-uses-primary.md`), sonner 모바일 RTL 토스트 좌우 여백 비대칭

## 작업: 쇼케이스 사이트 구조 개편 — 컴포넌트 문서 페이지와 페이지 예시 통합 (완료)

사용자 지시(2026-12-04): Git 원격은 `https://github.com/B-HS/Sharpening` 을 쓴다. 81종 커버리지 허브를 실제 컴포넌트를 보여 주는 문서 페이지로 바꾼다(좌측 사이드바, 우측에 선택된 컴포넌트 · 설명 · 사용법 · props 설명 · 버전 히스토리 등). 헤더의 예시 페이지들은 "페이지 예시" 메뉴 하나로 묶어 하나의 레이아웃에서 선택해 보게 한다. 사이트 구성은 메인 + 컴포넌트 소개 + 소개 · 설치 문서(추후 생성) + 예시 페이지다.

메인 세션의 결정: 경로는 `/`(메인), `/components` · `/components/[slug]`(컴포넌트 문서), `/examples` · `/examples/[slug]`(페이지 예시)로 한다. props 이름 · 타입 · 기본값은 컴포넌트 소스에서 TypeScript 로 추출하고 한국어 설명은 컴포넌트별 내용 파일에 둔 뒤 생성기가 합치며, 설명이 빠지거나 낡으면 게이트가 실패한다. 버전 히스토리는 `CHANGELOG.md` 에서만 유도한다. 사용법 코드는 실제로 컴파일되는 데모 소스를 그대로 보여 준다. 소개 · 설치 문서는 이번 범위에서 만들지 않는다.

- [x] 0. Git 저장소 초기화와 초기 커밋 푸시(`715ba60`), 작업 계획 등록
- [x] 1. 컴포넌트 문서 데이터 생성기(`scripts/build-component-docs.ts`, `bun run components:build`)와 데이터 계약, 기준 컴포넌트 3종(`button`, `dialog`, `tabs`) — props는 TypeScript 타입 체커로 추출, `--check` · `--strict` 모드, 단위 테스트 20건
- [x] 2. 사이트 구조 개편 — 헤더(컴포넌트 · 페이지 예시 메뉴), `/examples/*` 로 예시 6종 이동(예전 경로는 308 리다이렉트), 메인 페이지 재구성
- [x] 3. 컴포넌트 문서 페이지 — 사이드바 레이아웃, 개요, 상세(미리보기 · 코드 · 설치 · 설명 · props · 변형 · 히스토리), 컴포넌트 목록의 출처를 생성 데이터로 통일. 패키지 결함 2건 수정(`SidebarNavItem asChild`, `ScrollbarToc` 인디케이터 위치)
- [x] 4. 81종 데모와 문서 내용 작성(10개 묶음 병렬) — 서버 데모 44종, 클라이언트 데모 37종, `components:build --strict` 81종 통과
- [x] 5. 전 페이지 시각 점검과 수정 — 81종을 380 · 1440, 다크 · 라이트로 캡처해 점검(시각 문제 166건 수정), 작성 중 드러난 패키지 결함 37건 수정(반증 2건, 정책 사안 1건 보류), 클라이언트 데모 페이지별 코드 분할, 한국어 404 화면, TOC 레일 40px 통일. 최종 캡처 문제 0종
- [x] 6. E2E 개편 — 경로 · 헤더 변경 반영, 기준 이미지 갱신, 컴포넌트 문서 페이지 검증 추가. 전체 2388건(스냅샷 488, 기하 1353, 하이드레이션 2, 인터랙션 545)이 Turbopack 빌드에서 통과, 활성 기준 이미지 487장. 쓰이지 않게 된 예전 기준 이미지 258장은 커밋 때 삭제
- [x] 6-1. 공통 다듬기 — 스크롤 오프셋, 고정 크롬 포커스, 말줄임 하강부 잘림, RTL 물리 방향 잔재, 떠 있는 표면 여백(`collisionPadding` 기본 `8`), `HoverCard` 기본 패딩, `Pagination` 터치 영역, `GoToTopRail`, `ScrollbarToc` 데모 조건부 마운트. 결정 3건: browserslist `firefox 113`(Next.js 기본값 `firefox 111`로는 oklch 가 lab 으로 낮춰짐), 전역 `keep-all` + `overflow-wrap: break-word`(`anywhere`는 최소 내용 폭을 줄여 영문 · 숫자 단어 중간 줄바꿈 120건 → 1077건), 넓은 화면 카드는 늘리지 않고 열 수와 정보 밀도로 채움. 전체 2491건이 2회 연속 통과(@visual 제외 2003건), 의도한 기준 이미지 192장 갱신
- [x] 6-2. Linux CI 재현(Docker) — 첫 CI(`7560c24`) e2e 실패 11건의 원인 3가지(Linux 헤드리스의 합성 터치 제스처가 패닝을 시작하지 않음, 한글 대체 글꼴 WenQuanYi Zen Hei 로 380 헤더 6px 넘침, NavigationMenu 호버 열림과 Enter 토글 경합)를 aarch64 컨테이너에서 재현. 글꼴은 번들하지 않고 CI 에 `fonts-noto-cjk` 를 설치한다(사용자 결정, `docs/acknowledge/2026-12-05-linux-ci-korean-font.md`)
- [x] 7. 독립 리뷰(패키지 · 쇼케이스 앱 · E2E와 기준 이미지 3관점) 및 지적 사항 반영 — 지적 14건(중요 1건: `SidebarNavItem` 이 radix-ui 1.5.0 미만에서 라벨 · asChild 를 잃음) 모두 사실 확인 뒤 수정, Linux 3건 수정, 통합 검증 중 Editor 툴팁 경합 1건 추가 수정. macOS 2491건 2회 연속 · Linux(Docker, CI 조건) 2003건 통과, 기준 이미지 59장 갱신. 커밋 `00afa85` · `1a5f1f5` · `d89be06` · `5b784d5`
- [x] 7-2. `scrollbar-toc` 통합과 고도화 — `vendor/scrollbar-toc`의 빌드 산출물(v1.0.3) 대신 원본 소스(`https://github.com/B-HS/scrollbar-toc`)를 워크스페이스 패키지 `packages/scrollbar-toc`(작업용 이름 `@sharpening/scrollbar-toc`, 사용자 결정)로 옮겨 tsc ESM 으로 빌드한다. 순수 계산(`core`)과 DOM 컨트롤러(`createScrollbarToc`)로 나누고 래퍼 기능을 코어로 옮겼으며, 원본 결함 14건과 독립 리뷰 지적 3건을 고쳤다. 1024px 이상 굵은 포인터 기기에서는 숨긴다(사용자 결정). 결정 기록 `docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`. macOS 2501건 2회 연속 · Linux 2013건 · 소비자 검증(tarball 4개) 통과, 기준 이미지 변경 0. 커밋 `3714a13` · `c1938c9` · `34c578a`. 배포 이름 · 라이선스 · npm 게시는 배포 논의에서 정한다
- [x] 7-3. 폴더 및 파일 정리 — 전수 조사(코드 · 문서 · 저장소 구조)로 만든 정리안 15묶음 중 사용자가 고른 10묶음을 실행했다(동작 변화 없는 정리만, 묶음 하나가 커밋 하나: `8185e70` ~ `e245d05`). 보류: E2E 반복 상수 승격, 파일 안에서만 쓰는 export 정리, docs/bug 색인(skills 작업 때 정함). 마무리 검증: 전체 게이트, macOS 전체 E2E 2501건(기준 이미지 변경 0), 소비자 검증, 패키지 묶음 4개 통과
    - [x] 1. 쓰이지 않는 타입 · 함수 · 설정 제거
    - [x] 2. shadcn 내부 모듈 단위 테스트를 `packages/shadcn/tests/` 로 이동, native 테스트 보조 모듈 위치 맞춤
    - [x] 3. 컴포넌트 카탈로그 상수를 `entities/component-doc` 으로 이동
    - [x] 4. E2E 스펙의 support 중복 재선언 제거
    - [x] 5. native · scrollbar-toc 빌드 스크립트와 scripts 헬퍼 공통화
    - [x] 6. 쇼케이스의 쓰이지 않는 `@sharpening/native` 의존 제거
    - [x] 7. `.gitignore` · `.prettierignore` 정리
    - [x] 8. 현행 문서의 낡은 사실 수정(예전 예시 경로, 이름, 수치)
    - [x] 9. `llms.txt` 색인과 진행 기록 동기화, 해소된 결정 표시
    - [x] 10. `ROADMAP.md` 를 `docs/history/` 로 이동(사용자 결정), `HANDOFF.md` 사실 갱신(사용자 결정)
- [x] 8. 문서 동기화, 전 게이트 통과, 커밋 · 푸시, CI 결과 확인(문서 동기화는 7-3 의 문서 묶음 8 · 9 · 10 으로 처리) — 초기 커밋 뒤 미커밋으로 쌓인 변경을 논리 단위별 커밋으로 나눈다(맞물린 파일은 같은 커밋, 각 커밋은 별도 작업 디렉터리에서 타입체크 · 단위 테스트 확인). 이후 워크플로는 단계 경계마다 커밋한다(`docs/feedback/2026-12-05-commit-at-each-verified-stage.md`)
    - [x] 8-1. 6-1 까지의 변경을 6개 커밋으로 분할 — 패키지 결함 수정(`7153e79`), 문서 생성기와 81종 문서 · 데모(`0357dc8`), 사이트 개편(`0f84911`), Turbopack · browserslist(`917d477`), E2E 재구성과 예전 기준 이미지 258장 삭제(`76310f5`), 진행 기록. 활성 기준 이미지 487장
    - [x] 8-2. CI 확인 — 첫 실행(`7560c24`) e2e 11건 실패를 6-2 · 7 에서 고친 뒤 `73e391d` · `f29a659` · `8e15af4` 의 CI(GitHub Actions ubuntu-latest)가 verify · e2e 모두 통과. e2e 잡 약 16~18분(제한 30분)
- 다음 작업(사용자와 함께): `docs/` 를 기준으로 한 Sharpening skills(Claude · OpenCode · Gemini 용 디자인 하니스), 배포 방식(npm 또는 VPS, 패키지 최종 이름 · 라이선스 · shadcn 레지스트리 소비자 처리 포함)

## 작업: E2E 범위 확장 · 남은 결함 정리 · 최종 패키지 묶음과 외부 소비자 검증 (완료)

사용자 지시(2026-12-04): E2E 범위 확장과 남은 결함·미구현 정리를 모두 끝낸 뒤, 마지막에 패키지 `.tgz` 파일을 만들어 외부 소비자 검증을 한다. 쇼케이스 빌드와 Playwright 는 한 번에 한 에이전트만 실행할 수 있어 E2E 관련 단계는 직렬로 진행한다.

- [x] 1. 남은 결함·미구현 — `icon-xs` 터치 영역을 `RULES.md` 의 44px 규칙에 맞춤, `ScrollbarToc` 현재 위치(활성) 표시 구현, 쓰이지 않는 `buttonTopOffset` prop 정리
- [x] 2. `packages/shadcn/components.json` 경로·alias 정리 및 실제 CLI 동작 확인 — `tailwind.css` 경로 수정. `add`용 `tsconfig` `paths`는 넣지 않기로 결정(alias import가 타입체크를 통과하면 파일 단위 `tsc` 빌드 산출물이 깨진 채 묶일 수 있음)
- [x] 3. E2E 범위 확장(모달 계열) — `Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Command`, `ImageLightbox`, 접힌 `Sidebar` 상태의 시각·기하 검증
- [x] 4. E2E 범위 확장(플로팅 계열) — 메뉴·팝오버·툴팁·셀렉트·콤보박스·날짜 선택·내비게이션 드롭다운·토스트 상태의 시각·기하 검증
- [x] 5. E2E 범위 확장(`data-radius='sharp'`) — 라우트 7 x 뷰포트 5 스냅샷과 반경 기하 단언. `sharp`가 기본 팔레트에서 무시되던 토큰 명시도 결함을 `scripts/build-tokens.ts`에서 수정(반경 기본값을 `:root` 단독 규칙으로 분리)
- [x] 6. 독립 리뷰 및 지적 사항 반영 — 제품 코드·테스트 2개 관점 지적 7건 중 6건 수정(`ScrollbarToc` 문서 끝 헤딩 활성, 숨은 토스트 닫기 탭, `MessageScroller`·첨부 칩 터치 영역 겹침, `HoverCard` 공허한 테스트, 누락된 툴팁 대상), 1건은 문서 정리로 7번에서 처리. 이어서 결정 대기로 남았던 일관성 결함 3건(포커스 표시 한 줄, `NavigationMenu` 드롭다운 왼쪽 정렬·28px, `Command` 항목 28px) 수정과 키보드 포커스 E2E 131건 추가
- [x] 7. 통합 — `ROADMAP.md`·`HANDOFF.md`·`llms.txt`·`AGENTS.md`·`CHANGELOG.md`·`docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md`·테스트 부채 문서 동기화. 최종 통과: `tokens:build`(생성물 변화 없음), `format:check`, `typecheck`, `lint`, `verify`(컴포넌트 81종 · TS/TSX 207개 · 문서 84개 위반 0건), `bun test` 173 pass, `build:packages`, `test:e2e` 1560 pass(프로덕션 빌드 포함), `test:e2e:ci` 1265 pass
- [x] 8. 최종 패키지 묶음 — `bun run pack:packages`가 `dist/packages/`에 `.tgz` 3개 생성(`sharpening-css-0.1.0.tgz` 12,180바이트, `sharpening-shadcn-0.1.0.tgz` 204,810바이트, `sharpening-native-0.1.0.tgz` 14,331바이트). `bun run test:consumer`가 `fixtures/consumer-next` 템플릿을 임시 디렉터리에 복사해 `.tgz` 설치 → 타입체크 → `next build --webpack` → 산출물 검사 → `next start` HTTP 확인 → Playwright 계산 스타일 확인까지 통과(전 게이트 통과 뒤 마지막에 실행)

남은 결정(사용자 확인 필요): `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절(예: `@sharpening/native`의 `react-native` peer를 선택 사항으로 둘지, 오류 필드의 포커스 표시 정책), 공개 배포 여부와 라이선스. Git 저장소화는 해소됨(초기 커밋 `715ba60`, 원격 `B-HS/Sharpening`, 첫 CI `7560c24`, 기준 이미지는 LFS 없이 일반 추적). 저장소 밖 스크래치 디렉터리에 임시 프로젝트 약 15GB가 남아 있으며 삭제 명령이 권한에서 거부돼 지우지 못했다.

## 작업: ROADMAP Phase 6 · 8 · 9 병렬 진행 (완료)

`docs/ROADMAP.md`(현재 `docs/history/2026-12-04-roadmap-phase-6-8-9.md`)의 Phase 6(패키지 빌드·배포 파이프라인), Phase 8(Playwright 시각 회귀·기하 E2E), Phase 9(React Native 프리미티브)를 워크플로 병렬 트랙으로 진행한다. Phase 7(원본 3개 프로덕트 역이식)은 `bblog`(`vercel`)·`image-crop-scanner`(`prod`)·`R-BMS`(`dev`) 배포 브랜치를 수정하는 작업이라 이번 실행에서 제외했다. 작업을 마친 뒤 사용자가 현재 목적은 Sharpening 자체이며 원본 프로덕트 갱신이 아니라고 확정해 Phase 7은 범위 밖으로 보류한다(`docs/feedback/2026-12-04-sharpening-is-the-goal-not-source-product-update.md`).

트랙별 파일 소유권: 루트 `package.json`·`tsconfig.json`·`bun.lock`·`scripts/verify-system.ts`·공유 문서(`llms.txt`, `HANDOFF.md`, `ROADMAP.md`, `AGENTS.md`)는 메인 세션(통합 단계)만 수정한다.

- [x] 0. 사전 조사 및 계획 등록 — 로드맵·핸드오프·검증 게이트 확인, 트랙 분해와 파일 소유권 확정
- [x] 1. 의존성 사전 설치 — `@playwright/test@1.65.2` + Chromium(`apps/showcase`), `react-native@0.88.1`·`react@19.3.0`·`@types/react`(`packages/native`), 기준선 게이트(`verify` 81종 위반 0건, `bun test` 12 pass, `format:check`, 루트 `tsc`) 통과 확인
- [x] 2. Phase 6-1 `@sharpening/css` 단일 번들·레이어 배포 검증 및 `exports`/`files` 확정 — `scripts/build-css.ts` 결정적 연결 번들(`dist/sharpening.css`), 번들 서브패스 3종 추가, tarball 14개 서브패스 해석 확인
- [x] 3. Phase 6-2 `@sharpening/shadcn` 레지스트리 JSON 빌드(`scripts/build-registry.ts`) 및 `tsc` ESM·타입 빌드 — 컴포넌트 81 + 지원 모듈 7 + 테마 1 아이템, 스크래치 소비자에서 `shadcn add`(로컬 파일·URL) 전 아이템 설치 및 `tsc` 통과 확인
- [x] 4. Phase 9 `@sharpening/native` 프리미티브 7종(`SpButton`, `SpCard`, `SpInput`, `SpBadge`, `SpSectionRow`, `SpTabs`, `SpEmpty`) 및 일관성 테스트 — `SpThemeProvider`/`useSpTheme`, 순수 스타일 빌더, 불변식 테스트 50건
- [x] 5. Phase 6-3 `@sharpening/native` ESM + `.d.ts` 패키징 및 `exports` 검증 — `tsc` 빌드와 상대 import `.js` 보정, 서브패스 exports, 패키징 테스트 13건
- [x] 6. Phase 6-4 SemVer 릴리스 스크립트 및 CI 워크플로 — `scripts/release.ts`(기본 dry-run, publish 미구현), `CHANGELOG.md`, `.github/workflows/ci.yml`(verify + e2e 잡)
- [x] 7. Phase 8 Playwright 인프라, DOM 기하 단언, 뷰포트×프리셋 스냅샷, 인터랙션 E2E — 스냅샷 140·기하 144·하이드레이션 1·인터랙션 42건, 실제 결함 6건 수정(`docs/bug/2026-12-04-*`)
- [x] 8. 통합 — 루트 스크립트·`tsconfig`·`.prettierignore` 연결, `verify-system.ts` 검사 대상에 `packages/native`·`apps/showcase/e2e` 추가, `scripts/editor-history.test.ts`(현재 `packages/shadcn/tests/editor-history.test.ts`) 추가, 전 게이트 통과(`verify` 180개 파일 위반 0건, `bun test` 124 pass, `test:e2e` 327 pass)
- [x] 9. 독립 리뷰 및 지적 사항 반영 — 5개 관점 리뷰와 반증 검증으로 지적 40건 중 확인 34 · 개연성 4 · 반증 2건 판정, 반증 2건을 뺀 38건과 사전 인지 2건(ArticleFilter 접근성 이름, fitted 탭 줄바꿈) 수정. 통합 단계에서 `theme.css` 토큰 import를 패키지 지정자로 변경(pkg-3), `.gitignore` vendor dist 예외(R1), `/developer-portal` 보조 바 내비게이션 라벨 줄바꿈 수정, `scripts/lib/is-record.ts` 공용화 처리
- [x] 10. 문서 동기화 및 최종 게이트 — `ROADMAP.md`, `HANDOFF.md`, `llms.txt`, `AGENTS.md`, `CHANGELOG.md`, 컴포넌트 명세·`RULES.md`·`CHECKLIST.md`, `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`, `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md`, `docs/bug/2026-12-04-*` 14건 정리. 최종 통과: `tokens:build`(생성물 변화 없음), `format:check`, `typecheck`, `lint`, `verify`(컴포넌트 81종 · TS/TSX 186개 · CSS 8개 · 문서 61개 위반 0건), `bun test` 145 pass, `build:packages`, `test:e2e` 396 pass(프로덕션 빌드 포함), `test:e2e:ci` 256 pass

남은 결정(사용자 확인 필요): 공개 배포 여부와 라이선스. Git 저장소화(기준 이미지 보관 방식 포함)는 해소됨(초기 커밋 `715ba60`, 원격 `B-HS/Sharpening`, 첫 CI `7560c24`, 기준 이미지는 LFS 없이 일반 추적). Phase 7은 범위 밖으로 보류했고 다음 작업은 acknowledge 문서들의 미결 절 중 Sharpening 안에서 끝나는 일에서 고른다. 근거는 `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`와 `docs/history/2026-12-04-roadmap-phase-6-8-9.md` 후속 과제 절에 있다.

## 작업: Sharpening 전체 감사 교정 및 표준화 페이즈 진행 (완료)

`R-BMS`와 `image-crop-scanner`의 웹페이지·디자인 언어를 통합하는 `sharpening` 저장소의 빌드·CSS·Next.js(SSR/CSR)·shadcn 66종 컴포넌트·FSD 구조·AI 문서 결함을 전수 교정하고, 실동작 쇼케이스와 검증 파이프라인을 완성한다.

- [x] 1. 전체 감사 진단 및 작업 기준 수립 — `R-BMS`, `image-crop-scanner`, `sharpening`, `llm-rules` 대조 완료 및 6대 구조 결함 식별 (`docs/PROCESS.md`)
- [x] 2. 워크스페이스 · 토큰 파이프라인 · CSS 캐스케이드 계층 교정 — `@sharpening/*` 워크스페이스 연결, `theme.css`의 `@source './components'` 추가 및 중복 `@import 'tailwindcss'` 제거, `packages/css` `@layer base/components` 분리, `.sp-reticle` 4코너 복원, 전 워크스페이스 `typecheck` 통과
- [x] 3. `packages/shadcn` 66종 컴포넌트 SSR/CSR 경계 · 프리미티브 · 접근성 교정 — 원시 `Radix*.Root` 재export 0건 달성, `CodeBlock` 서버 컴포넌트 전환(`CodeBlockCopy` 리프 분리), `Pagination` 합성 서버 컴포넌트화, `Label`/`Attachment` 클라이언트 경계 보정, `Typography` 시맨틱 태그 매핑, `InputOtp`·`DataTable`·`Calendar`·`Command`·`Combobox`·`ResizableSplit`·`Sidebar`·`Breadcrumb`·`Drawer` 버그 및 WAI-ARIA 수정 완료
- [x] 4. `apps/showcase` FSD · Next.js App Router(RSC/CSR) 정석 재설계 및 실동작 고도화 — 거대 클라이언트 모놀리스 및 다중 export 해체, 13개 `*.client.tsx` 최소 리프 분리, 반응형·영속 `ThemeSwitcher`, `react-hook-form`+`zodResolver` 설정·초대 폼, 드래그앤드롭·다중 탭 보정 스튜디오 구현 및 전수 `typecheck` 통과
- [x] 5. AI-Driven `docs/` 전면 정정 및 표준화 — `nextjs-shadcn.md` SSR/CSR 가이드 재작성, `PROVENANCE.md`·`SHOWCASE-BLUEPRINTS.md`·`RULES.md`·`DECISION-MATRIX.md`·`EXTENDING-SHADCN.md`·어댑터·컴포넌트 명세·`llms.txt` 동기화 완료
- [x] 6. 자동 검증 게이트(`scripts/verify-system.ts`) 및 `bun:test` 고도화 — 문자열 리터럴 제외 렉서 주석 검사, 원시 Radix 재export·`*.client.tsx`·SFC 다중 export·`@layer`/`@source` 게이트 추가 및 테스트 5건 통과
- [x] 7. 통합 검증 및 마무리 — `tokens:build`, `format:check`, 루트·패키지·쇼케이스 `typecheck`, `eslint`, `bun test`(5 pass), `bun run verify`(컴포넌트 66종·TS/TSX 109개·CSS 7개·문서 26개 위반 0건), `next build --webpack` 프로덕션 정적/서버 빌드 및 Tailwind v4 CSS 번들 생성 확인 완료

기준 문서: `AGENTS.md`, `docs/llms.txt`, `R-BMS/docs/acknowledge/design.md`, `R-BMS/docs/web/2026-10-14-design-direction.md`, `image-crop-scanner/docs/memory/edge-design.md`, `llm-rules/docs/claudecode/rules/{core,common,frontend,fsd,comments}.md`

## 작업: 시각 정밀도 · 바(Bar) 크롬 · 정렬 · 패딩 9개 항목 표준화 (완료)

사용자 리뷰에서 확인된 리사이저 폭, 동일 행 컨트롤 높이 일치, 텍스트+아이콘 중앙 정렬, 카드 패딩 및 구분선 밀착, 탭·토글 경계 가시성, 토스트 수평 정렬, 헤더·툴바·페이지네이션·탭 바 `h-full` 무여백 규칙 등 9개 항목을 코드와 AI 문서 전반에 반영한다.

- [x] 1. 작업 계획 등록 — 9개 교정 항목을 `docs/PROCESS.md` 체크리스트로 구조화
- [x] 2. 토큰 및 순수 CSS(`packages/css`) 보정 — 라이트/다크 경계선 가시성 보강, `.sp-tabs` 좌우 패딩 제거 및 셀 경계 추가, `.sp-segmented` 테두리 가시화, `.sp-toast` 수평 정렬, `.sp-btn[data-size='bar']` 일체형 바 버튼 및 `leading-none` 정렬 반영
- [x] 3. `packages/shadcn` 컴포넌트 교정 — `ResizableSplit` `1px`/`2px` 선택(`handleWidth`), 컨트롤 기본 높이 `h-8`(32px) 통일(`InputOtp`, `Combobox`, `DatePicker`, `ToggleGroup`), 아이콘+텍스트 `leading-none` 중앙 정렬(`Button`, `Attachment`, `Badge` 등), `TabsList` `px-0` 및 셀 구분선, `ToggleGroup` 가시적 테두리 및 `flush` 변형, `Toaster`/`Tooltip` 수평 정렬, `Button`/`Toggle`/`Pagination`/`Menubar`/`NavigationMenu` 바 일체형(`bar`/`flush`) 지원
- [x] 4. `apps/showcase` 전 화면 적용 — 홈 카드 `p-0` 및 구분선 양끝 밀착(Image 4), `ThemeBar`·`PaasConsole`(헤더·필터·페이지네이션·탭)·`AiWorkbench`(프롬프트+실행 버튼 높이 일치 및 헤더)·`WorkspaceSettings`(OTP+검증 버튼 높이 일치 및 풀블리드 구분선)·`MediaStudio`(인스펙터 패딩 제거 및 메뉴바)·`DeveloperPortal` 일괄 반영
- [x] 5. AI 디자인 가이드 및 `docs/feedback/` 문서화 — `RULES.md`, `DECISION-MATRIX.md`, `HARNESS-CONTRACT.md`, `CHECKLIST.md`, `layouts-and-states.md`, `components/*.md`에 9개 시각·구조 규칙 명문화 및 `docs/feedback/` 기록 생성
- [x] 6. 검증 게이트(`verify-system.ts`) 보강 및 빌드 확인 — `w-1` 두꺼운 리사이저·토스트 수직 적층·탭 패딩·버튼 중앙 정렬 안티패턴 검사 추가 후 `format:check`, `lint`, `typecheck`, `verify`, `bun test`, `bun run build` 통과 확인

기준 문서: `AGENTS.md`, `docs/ai/RULES.md`, `docs/patterns/layouts-and-states.md`

## 작업: 1px 선 일원화 · 최소 헤더 · 반응형(380px~3840px) 밀도 · 포커스/호버 정밀화 10개 항목 (완료)

2차 시각 검수에서 확인된 전 구간 `1px` 선 통일, 활성 버튼 상하 보더 정합성, 바 버튼 무간격 통합 및 아이콘·드롭다운 최소화, 모바일 상하/태블릿·PC 좌우 배치, `380px~3840px`(QHD/UHD) 전 해상도 공백 해소, 마지막 탭 우측 보더 제거, 절제된 호버, `1px` 포커스 아웃라인, 단일 헤더 및 `1자` 수직선 정렬을 반영한다.

- [x] 1. 작업 계획 등록 및 토큰·브레이크포인트 갱신 — 전 프리셋 단일 `--sp-border` `1px` 대비 통일 및 `xs(380px)`~`5xl(3840px)` 브레이크포인트·바 열 폭 토큰 생성
- [x] 2. `packages/css` · `packages/shadcn` 정밀 교정 — 모든 구분선·리사이저·탭 인디케이터·포커스 아웃라인 `1px` 고정(`ring` 중첩 제거), 호버 시 테두리 흑화 제거(배경만 미세 전환), 마지막 탭/버튼탭 `last:border-r-0`, 활성 셀 상하 `1px` 보더 일치, `Questionnaire` 태블릿·PC 좌우 배치 적용
- [x] 3. 헤더 최소화 및 `1자` 수직선 관통 정렬 — `ThemeSwitcher` 아이콘 클릭 전환(Dark/Light) + 프리셋 `DropdownMenu` 최소화 및 무간격(`gap-0`) 통합, 중복 2단 헤더 제거 및 상하 바 열 트랙(`256px` 스파인 등) 일직선 정렬
- [x] 4. 전 시안 `380px~3840px`(Mobile~QHD~UHD) 다단 밀도 개편 — 홈 허브, `/workspace-settings`(다단 헤어라인 격자 전환), `/paas-console`(와이드 우측 쿼터·상태 레일 병렬화), `/ai-workbench`, `/media-studio`, `/developer-portal` 고해상도 공백 해소
- [x] 5. AI 디자인 가이드 및 `docs/feedback/` 문서화 — 10개 규칙을 `AGENTS.md`, `RULES.md`, `DECISION-MATRIX.md`, `HARNESS-CONTRACT.md`, `CHECKLIST.md`, 패턴·컴포넌트 문서 및 `docs/feedback/`에 명문화
- [x] 6. 검증 게이트 강화 및 통합 빌드 확인 — `verify-system.ts`에 `2px` 포커스 중첩·`hover:border-foreground`·`w-0.5` 리사이저·말단 탭 보더 차단 규칙 추가 후 전 검증 및 `next build` 통과 확인

## 작업: Sticky 헤더 제어 · 맥락별 탭 말단 보더 · 이중 보더(Double Border) 방지 마무리 (완료)

최종 검수에서 확인된 최상단 `sticky` 및 모바일 헤더 높이·중첩 제어, 배치 장소(오픈형 바 vs 내장형 컨테이너)에 따른 마지막 탭 `border-r` 분기, 이중 보더(`2px` 겹침) 원천 차단을 코드와 가이드라인에 반영한다.

- [x] 1. 이중 보더 및 `sticky` 구간 전수 점검 — `button`(`size='bar*'` 잔존 `border-x`), `item`(`last:border-b-0` 누락), `coverage-matrix` 격자 경계, 모바일 서브바 `sticky` 중첩 지점 식별
- [x] 2. 토큰 · CSS · shadcn · 쇼케이스 수정 — 모바일 컴팩트 헤더(`40px`) 및 최상단 단일 `sticky` 적용, `size='bar*'` 기본 `border-0` 전환으로 이중 보더 제거, `TabsList`(`variant='bar' | 'fitted'`) 맥락별 말단 `border-r` 분기 반영
- [x] 3. AI 디자인 가이드 및 `docs/feedback/` 명문화 — Sticky 중첩 예산·모바일 헤더 높이, 장소별 말단 `border-r` 판별 기준, 단일 경계 소유(이중 보더 금지) 3대 규칙 문서화
- [x] 4. 검증 게이트 보강 및 최종 빌드 확인 — `verify-system.ts` 갱신 후 `tokens:build`, `format:check`, `lint`, `typecheck`, `verify`, `bun test`, `bun run build` 통과 확인

## 작업: bblog · scrollbar-toc 통합 고도화, 2D 물리 VirtualScroll, 마이크로 애니메이션, 스크롤/2단 헤더 정밀화 및 Handoff 문서화 (완료)

`bblog` 및 `scrollbar-toc` 컴포넌트 15종을 Sharpening 디자인 시스템 규격으로 이식·고도화하고, 2D 관성 물리 `VirtualScroll`, 전사 마이크로 모션, `data-scroll-behavior="smooth"`, `1px` 상단 스크롤 제거, 2단 헤더-사이드바 헤더 높이 일치 및 차기 페이즈/핸드오프 문서를 완결한다.

- [x] 1. `scrollbar-toc` 로컬 벤더 의존성 연결 및 워크스페이스 구성
- [x] 2. 토큰 확장(`sub-bar-height`, 마이크로 모션), 전사 애니메이션, `data-scroll-behavior="smooth"`, `1px` 상단 스크롤 제거 및 2단 헤더-사이드바 높이 일치
- [x] 3. `code-block` 구문 하이라이팅 고도화 및 `bblog`/`scrollbar-toc` 신규 15종 컴포넌트 구현 (총 81종)
- [x] 4. `06 기술 블로그 & 마크다운 스튜디오 (/tech-blog)` 시안 구현 및 전역 `VirtualScroll`/`GoToTop` 연결
- [x] 5. AI 가이드·카탈로그·`PROVENANCE`·`ROADMAP.md`·`HANDOFF.md`·`llms.txt` 정비
- [x] 6. 검증 게이트 강화, 물리 엔진·마크다운 파서 단위 테스트 추가 및 전 게이트·프로덕션 빌드 확인
