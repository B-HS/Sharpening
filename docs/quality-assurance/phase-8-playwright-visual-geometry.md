# Phase 8 — Playwright 시각 회귀 · DOM 기하 E2E 검증

`apps/showcase`를 프로덕션 빌드로 띄운 뒤 실제 Chromium 렌더링 결과를 (1) 뷰포트 5종 x 프리셋 4종 전체 페이지 스냅샷과 열린 모달 · 플로팅 표면 · 토스트 영역 스냅샷, (2) DOM 기하 단언, (3) `VirtualScroll` · `Editor` · `ScrollbarToc` · 모달 · 플로팅 계열 인터랙션 단언으로 자동 회귀 검증합니다. 인터랙션 E2E 는 같은 인프라 위의 `e2e/interaction/`에 있습니다. 전체 1560건(스냅샷 295, 기하 985, 하이드레이션 2, 인터랙션 278)입니다. 스냅샷에는 `data-radius='sharp'`(완전 직각) 전체 페이지 35건이, 기하에는 sharp · micro 컨트롤 반경 70건이 들어 있습니다.

## 1. 구성

| 경로                                                   | 역할                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/showcase/playwright.config.ts`                   | 고정 포트 `3288` 웹서버(빌드 + `next start`), `**/*.e2e.ts` 수집, 스냅샷 경로와 허용 오차                                                                                                                                                                                                                                                                       |
| `apps/showcase/e2e/tsconfig.json`                      | E2E 전용 타입체크 설정(`bun run typecheck`에 연결)                                                                                                                                                                                                                                                                                                              |
| `apps/showcase/e2e/support/constants.ts`               | 포트, 뷰포트 5종(`VIEWPORT` 키 조회와 `VIEWPORTS` 목록, `sm` · `md` · `lg` 경계 분할), `ROUTE_PATH`에서 유도한 라우트 7개와 `ROUTE_ID_BY_PATH`, 프리셋 4종과 `NEUTRAL_PRESETS`, 레이아웃 불변 px, 터치 영역 상수, `data-slot` 선택자                                                                                                                            |
| `apps/showcase/e2e/support/viewport.ts`                | `applyViewport(viewport, options)`: describe 블록에 뷰포트 크기와 추가 픽스처 옵션을 적용                                                                                                                                                                                                                                                                       |
| `apps/showcase/e2e/support/preset.ts`                  | `localStorage` 프리셋 주입(`storageState`)과 적용 단언                                                                                                                                                                                                                                                                                                          |
| `apps/showcase/e2e/support/navigation.ts`              | 하이드레이션 · 폰트 · 레이아웃 프레임 대기 후 반환하는 `gotoStable`, `waitForLayoutFrames`, 가짜 시계를 설치해 탐색한 뒤 멈추는 `gotoStableWithPausedClock`                                                                                                                                                                                                     |
| `apps/showcase/e2e/support/geometry.ts`                | `getBoundingClientRect`, 오른쪽 `1px` 선(`readRightHairline`), 문서 오버플로, 문서 끝 스크롤, 텍스트 줄 수, 내용이 상자 밖으로 나간 요소(`readOverflowingDescendants`), 터치 히트 영역(`readTouchHitAreas`, `expectTouchHitAreas`), 중앙 정사각형 안 자기 히트 점 수(`readSquareHitCounts`) 측정                                                                |
| `apps/showcase/e2e/support/interaction.ts`             | 시리즈 레일 `VirtualScroll` 로케이터와 폭 계산, 넘침 · 비넘침 뷰포트 분할, 가로 스크롤 · 창 스크롤 측정, React 렌더 카운터 훅(`installReactRenderCounter`, `readReactRenderStats`), Sidebar 접힘 상태 대기(`waitForSidebarState`, `SIDEBAR_TOGGLE_SHORTCUT`)                                                                                                    |
| `apps/showcase/e2e/support/overlay.ts`                 | 오버레이 공통 절차와 측정: 열기(`openOverlay`), `Escape` 닫기와 포커스 복귀(`closeOverlayWithEscape`), 애니메이션 종료 대기, 영역 캡처(`expectRegionScreenshot`), 뷰포트 안 배치(`expectInsideViewport`), 표면 스타일 · 테두리 · 그림자 소유자, 레이아웃 밀림 기록(`recordSettledLayout`, `readLayoutShifts`), 스크롤바 폭(`readScrollbarGutter`). API 는 3.6절 |
| `apps/showcase/e2e/support/modal-targets.ts`           | 모달 계열 대상 10개(`MODAL_TARGET`: 라우트, 트리거 · 표면 · 배경 로케이터, 적용 뷰포트, 기대 테두리 · 닫기 버튼 위치 · 가운데 정렬 폭)와 `openModalTarget`, `listModalTargets`                                                                                                                                                                                  |
| `apps/showcase/e2e/support/floating-targets.ts`        | 플로팅 계열 대상 18개(`FLOATING_TARGET`: 라우트, 트리거 · 표면 · 행 로케이터, 여는 방법 · 열림 상태 · 포인터 이탈로 닫히는지(`closesOnPointerLeave`) · 포커스 위치, 기대 반경 · 행 높이 · 목록 정렬, `Escape` · 바깥 클릭 뒤 포커스 위치)와 `openFloatingTarget`, `listFloatingTargets`                                                                         |
| `apps/showcase/e2e/support/toast.ts`                   | 토스트 쌓기 상수(sonner 간격 `14px`, 축소 `5%`, 화면 여백 `24` · 모바일 `16px`, 모바일 기준 `600px`)와 멈춘 시계에서 토스트를 띄우는 `raiseToasts`                                                                                                                                                                                                              |
| `apps/showcase/e2e/support/radius.ts`                  | 반경 모드별 토큰 기대값(`RADIUS_TOKEN_PX`), 슬롯별 반경 토큰 표(`RADIUS_TOKEN_BY_SLOT`), 보이는 요소의 네 모서리 반경 측정(`readRadiusElements`), `html` 반경 토큰의 계산값 단언(`expectRadiusTokensResolved`), 기대 모서리(`toExpectedCorners`)                                                                                                                |
| `apps/showcase/e2e/support/focus.ts`                   | 키보드 포커스 순회와 포커스 표시 판정(`readFocusIndicators`). 3.2절 키보드 포커스 표시 참고                                                                                                                                                                                                                                                                     |
| `apps/showcase/e2e/support/screenshot.css`             | 캡처 시점에만 주입하는 네이티브 스크롤바 · 캐럿 제거 스타일                                                                                                                                                                                                                                                                                                     |
| `apps/showcase/e2e/visual/snapshot-matrix.e2e.ts`      | 전체 페이지 스냅샷 매트릭스 140건(`@visual` 태그, 반경 `micro`)                                                                                                                                                                                                                                                                                                 |
| `apps/showcase/e2e/visual/modal-overlays.e2e.ts`       | 열린 모달 · 접힌 Sidebar 영역 스냅샷 44건(`@visual` 태그)                                                                                                                                                                                                                                                                                                       |
| `apps/showcase/e2e/visual/floating-overlays.e2e.ts`    | 열린 플로팅 표면 · 쌓인 토스트 영역 스냅샷 64건(`@visual` 태그)                                                                                                                                                                                                                                                                                                 |
| `apps/showcase/e2e/visual/sharp-radius.e2e.ts`         | `data-radius='sharp'` 전체 페이지 스냅샷 35건(`@visual` 태그, 7 라우트 x 뷰포트 5종 x `neutral-dark`)                                                                                                                                                                                                                                                           |
| `apps/showcase/e2e/geometry/*.e2e.ts`                  | 기하 단언 985건(허용 오차 0). 반경은 `sharp-radius.e2e.ts` 70건, 키보드 포커스 표시는 `focus-indicator.e2e.ts` 131건, 모달 계열은 `modal-overlays.e2e.ts` 192건, `sidebar-collapsed.e2e.ts` 16건, 플로팅 계열은 `floating-overlays.e2e.ts` 370건, `toast-stack.e2e.ts` 15건, `MessageScroller` 목록 끝은 `message-scroller.e2e.ts` 7건                          |
| `apps/showcase/e2e/hydration/media-image.e2e.ts`       | 하이드레이션 이전에 로드되거나 실패한 이미지 표시 회귀 2건                                                                                                                                                                                                                                                                                                      |
| `apps/showcase/e2e/interaction/*.e2e.ts`               | 인터랙션 단언 278건(아래 3.4절의 스펙별 건수 참고)                                                                                                                                                                                                                                                                                                              |
| `apps/showcase/e2e/__screenshots__/darwin/chromium/**` | 기준 이미지. 전체 페이지는 `<라우트>/<뷰포트>--<프리셋>.png`, 상태별 영역은 `<라우트>/<상태>/<뷰포트>--<프리셋>.png`                                                                                                                                                                                                                                            |

- 뷰포트: `380x812`, `768x1024`, `1440x900`, `2560x1440`, `3840x2160` (`deviceScaleFactor` 1)
- 프리셋: `neutral-dark`, `neutral-light`, `warm-dark`, `warm-light` (반경은 기본 `micro`)
- 라우트: `/`, `/paas-console`, `/ai-workbench`, `/workspace-settings`, `/media-studio`, `/developer-portal`, `/tech-blog`
- 루트 `bun test`는 `*.test.*`, `*.spec.*`만 수집하므로 Playwright 스펙은 반드시 `*.e2e.ts`로 이름 짓습니다.
- 스펙 작성 규칙: 뷰포트는 `applyViewport`로 적용하고, 단일 뷰포트는 `VIEWPORT.DESKTOP`처럼 키로 조회합니다(배열 인덱스 금지). 요소 목록을 반복해 단언할 때는 반복 전에 개수 하한(`toBeGreaterThan`, `toHaveCount`)을 먼저 단언해 0개일 때 단언 없이 통과하는 경로를 막습니다. DOM 이 보장하는 항상 참인 단언(예: `scrollLeft <= scrollWidth - clientWidth`)은 쓰지 않습니다. 오버레이가 "닫히지 않았다"를 단언할 때는 레이아웃 프레임을 기다린 뒤 `data-state='open'`을 함께 단언합니다. `toBeVisible()`만으로는 닫힘 애니메이션이 끝나기 전의 표면을 열린 것으로 봅니다.

## 2. 실행 명령

모두 `apps/showcase`에서 실행합니다.

| 목적                                  | 명령                                                          |
| ------------------------------------- | ------------------------------------------------------------- |
| 전체 스위트(스냅샷 + 기하 + 인터랙션) | `bun run test:e2e`                                            |
| CI용(스냅샷 제외)                     | `bun run test:e2e:ci`                                         |
| 기준 이미지 갱신                      | `bun run test:e2e:update`                                     |
| 특정 스펙만                           | `bunx playwright test e2e/geometry/theme-bar.e2e.ts`          |
| 인터랙션만                            | `bunx playwright test e2e/interaction`                        |
| 제목으로 좁히기                       | `bunx playwright test --grep "desktop-1440x900 neutral-dark"` |
| 실패 리포트 열기                      | `bunx playwright show-report`                                 |
| 실패 trace 열기                       | `bunx playwright show-trace test-results/<폴더>/trace.zip`    |
| E2E 타입체크                          | `bunx tsc -p e2e/tsconfig.json --noEmit`                      |

- 포트 `3288`에 서버가 없으면 Playwright가 `bun run build && bun run start --port 3288`을 직접 실행하고 종료 시 정리합니다.
- 로컬에서는 포트 `3288`에 이미 떠 있는 서버를 재사용합니다(`reuseExistingServer`). 반복 작업 시 별도 터미널에서 `bun run build && bun run start --port 3288`을 띄워 두면 빌드를 건너뜁니다. `CI` 환경 변수가 있으면 재사용하지 않고 항상 새로 빌드합니다.
- 재사용 중인 서버는 소스 변경을 반영하지 않습니다. 소스를 고쳤다면 서버를 종료하고 다시 빌드한 뒤 실행합니다.

## 3. 검증 항목

### 3.1 스냅샷 매트릭스 (`e2e/visual/snapshot-matrix.e2e.ts`, `@visual`)

- [x] 7개 라우트 x 뷰포트 5종 x 프리셋 4종 = 140건을 전체 페이지로 캡처해 기준 이미지와 비교합니다. 기대 결과: `threshold` 0, `maxDiffPixels` 0 에서 차이 0픽셀.
- [x] 프리셋은 UI 클릭이 아니라 앱의 영속 키(`sharpning-preset`)를 `storageState`로 탐색 전에 주입하고, 앱의 pre-paint 스크립트가 `html`에 반영한 `data-palette`, `data-theme`, `data-radius`, 테마 클래스를 단언한 뒤 캡처합니다.
- [x] 같은 빌드에서 전체 스위트를 두 번 연속 실행해 두 번 모두 차이 0으로 통과함을 확인했습니다(추가로 `--repeat-each=3` 420건 통과).
- [x] 기준 이미지의 픽셀 하나를 1/255만 바꾼 음성 대조에서 `1 pixels are different`로 실패함을 확인했습니다(허용 오차가 실제로 0임을 검증).

#### 열린 모달 · 접힌 Sidebar 영역 (`e2e/visual/modal-overlays.e2e.ts`, `@visual`, 44건)

- [x] 뷰포트 `380x812`, `1440x900` x 프리셋 `neutral-dark`, `neutral-light`에서 아래 상태를 연 뒤, 전체 페이지가 아니라 **표면 사각형에 사방 `16px` 여백을 더한 영역만**(뷰포트로 잘라 정수 픽셀로) 캡처합니다. 기대 결과: `threshold` 0, `maxDiffPixels` 0 에서 차이 0픽셀.

| 라우트                | 상태 폴더                     | 여는 방법                                  | 캡처 뷰포트 |
| --------------------- | ----------------------------- | ------------------------------------------ | ----------- |
| `/workspace-settings` | `invite-dialog`               | `멤버 초대` 버튼(`Dialog`)                 | 380, 1440   |
| `/workspace-settings` | `invite-dialog-invalid`       | 위 상태에서 빈 값으로 `초대 발송`          | 380, 1440   |
| `/workspace-settings` | `delete-alert-dialog`         | `워크스페이스 삭제` 버튼(`AlertDialog`)    | 380, 1440   |
| `/workspace-settings` | `audit-drawer`                | `감사 로그` 버튼(`Drawer`)                 | 380, 1440   |
| `/paas-console`       | `incident-sheet`              | `활성 인시던트 시트 열기` 버튼(`Sheet`)    | 380, 1440   |
| `/paas-console`       | `mobile-sidebar-sheet`        | `모바일 사이드바 열기` 버튼                | 380         |
| `/paas-console`       | `sidebar-collapsed`           | `Ctrl+B`로 데스크톱 Sidebar 접기           | 1440        |
| `/ai-workbench`       | `command-palette`             | `Ctrl+K` 버튼(`Popover` + `Command`)       | 380, 1440   |
| `/tech-blog`          | `gallery-lightbox`            | `아키텍처 갤러리` 버튼(`ImageLightbox`)    | 380, 1440   |
| `/tech-blog`          | `log-feed-lightbox`           | 로그 두 번째 첨부 이미지(`2 / 2`에서 열림) | 380, 1440   |
| `/tech-blog`          | `comment-delete-alert-dialog` | `댓글 삭제` 버튼(`CommentThread`)          | 380, 1440   |
| `/tech-blog`          | `log-delete-alert-dialog`     | 첫 `로그 삭제` 버튼(`LogFeed`)             | 380, 1440   |

- [x] 트리거는 포커스 후 `Enter`로 엽니다. 포인터를 움직이지 않으므로 호버 상태가 캡처에 섞이지 않고, 열린 뒤 포커스를 받은 컨트롤의 포커스 표시가 함께 고정됩니다. 접힌 Sidebar 는 포커스 표시 없는 상태를 얻으려고 단축키로 접습니다.
- [x] 캡처 전에 표면과 배경의 유한 애니메이션 종료, `data-state='open'`, 표면 안 포커스, 라이트박스 이미지 로드(`complete`, `opacity` 1, 스켈레톤 `0`개), 창 스크롤 인디케이터의 `data-visible='false'`를 조건으로 기다립니다.
- [x] 모바일 Sidebar 시트는 `md` 미만에서만, 접힌 Sidebar 는 `md` 이상에서만 존재하므로 각각 한 뷰포트에서만 캡처합니다.
- [x] 같은 빌드에서 전체 스위트 1회와 `--repeat-each=3`(132건)을 연달아 실행해 모두 차이 0 으로 통과했습니다.
- [x] 캡처한 44장을 모두 열어 잘림 · 겹침 · 스켈레톤 고착이 없는지 확인합니다. 처음 만든 `380` 라이트박스 4장에는 이전/다음 버튼이 이미지 좌우를 `28px`씩 덮은 모습이 담겨 있어, 컴포넌트를 고친 뒤 그 4장만 다시 만들었습니다(5절).
- 인시던트 `Sheet` 4장에 담겨 있던 `Calendar` `이전 달` 버튼의 두 줄 포커스 표시(자기 테두리 + 전역 아웃라인)는 2026-12-04 일관성 결함 단계에서 테두리 한 줄로 고쳤고 이 4장을 다시 만들었습니다(`docs/bug/2026-12-04-focus-indicator-double-line.md`, 5절).

#### 열린 플로팅 표면 · 쌓인 토스트 영역 (`e2e/visual/floating-overlays.e2e.ts`, `@visual`, 76건)

- [x] 뷰포트 `380x812`, `1440x900` x 프리셋 `neutral-dark`, `neutral-light`에서 아래 19개 상태를 연 뒤 표면 사각형에 사방 `16px` 여백을 더한 영역만 캡처합니다. 토스트는 쌓인 토스트 3개의 합집합 사각형을 씁니다(`readCaptureClip`이 여러 요소를 합칩니다). 기대 결과: `threshold` 0, `maxDiffPixels` 0 에서 차이 0픽셀.

| 라우트              | 상태 폴더                         | 여는 방법                                                         |
| ------------------- | --------------------------------- | ----------------------------------------------------------------- |
| `/`                 | `preset-dropdown-menu`            | ThemeBar `팔레트 및 반경 프리셋 설정`(화면 오른쪽 끝) `Enter`     |
| `/`                 | `theme-toggle-tooltip`            | ThemeBar 테마 전환 버튼(오른쪽 끝에서 `40px`) 호버                |
| `/`                 | `preset-trigger-tooltip`          | ThemeBar `팔레트 및 반경 프리셋 설정`(화면 오른쪽 끝) 호버        |
| `/paas-console`     | `status-dropdown-menu`            | `상태 시뮬레이션` `Enter`                                         |
| `/paas-console`     | `environment-select`              | `배포 환경 선택` `Enter`(`Select`)                                |
| `/paas-console`     | `region-combobox`                 | `리전 필터` `Enter`(`Combobox`)                                   |
| `/paas-console`     | `deploy-date-picker`              | `DatePicker` 트리거 `Enter`                                       |
| `/paas-console`     | `deployment-context-menu`         | 배포 표 첫 셀 우클릭(`ContextMenu`)                               |
| `/paas-console`     | `refresh-tooltip`                 | `메트릭 새로고침` 호버                                            |
| `/paas-console`     | `incident-sheet-trigger-tooltip`  | `활성 인시던트 시트 열기` 호버                                    |
| `/paas-console`     | `toast-stack`                     | 멈춘 시계에서 `메트릭 새로고침` · `즉시 배포` · `메트릭 새로고침` |
| `/media-studio`     | `file-menubar-menu`               | Menubar `파일` `Enter`                                            |
| `/media-studio`     | `canvas-context-menu`             | 캔버스 안내 문구 우클릭(아이콘 행)                                |
| `/media-studio`     | `icc-hover-card`                  | `프로파일 ICC` 호버(`HoverCard`)                                  |
| `/ai-workbench`     | `model-hover-card`                | `모델 정보` 호버(`HoverCard`)                                     |
| `/ai-workbench`     | `text-direction-tooltip`          | `텍스트 방향 전환 (현재 LTR)` 호버                                |
| `/developer-portal` | `getting-started-navigation-menu` | 보조 바 `시작하기` `Enter`(`NavigationMenu` 드롭다운)             |
| `/tech-blog`        | `tag-filter-popover`              | `태그 필터` `Enter`(`Popover`)                                    |
| `/tech-blog`        | `editor-bold-tooltip`             | `실시간 Markdown Editor` 탭을 연 뒤 `굵게 (600)` 호버             |

- [x] 지연이 있는 표면은 고정 대기 없이 상태를 폴링합니다. 툴팁(`delayDuration` `200ms`)은 `data-state='delayed-open'`, `HoverCard`(`openDelay` `700ms`)는 `data-state='open'`이 될 때까지 기다린 뒤 유한 애니메이션 종료와 레이아웃 프레임 2개를 기다립니다. 호버로 여는 표면은 포커스를 옮기지 않았음을 함께 확인합니다(`focusTarget: 'unchanged'`).
- [x] 토스트는 가짜 시계(`gotoStableWithPausedClock`)를 멈춘 채 띄우고 sonner가 토스트를 넣는 타이머만 `16ms`씩 진행해, 수명(`4000ms`)이 흐르지 않은 상태로 캡처합니다.
- [x] 같은 빌드에서 2회 연속 차이 0 으로 통과했고, `--repeat-each=3`에서도 차이 0 입니다.
- [x] 64장을 모두 열어 잘림 · 겹침 · 빈 블록을 확인했습니다. 처음 측정에서 찾은 결함 4건(5절, `docs/bug/2026-12-04-*`)을 고친 뒤에 만든 이미지입니다. 리뷰 반영 단계에서 더한 툴팁 3개 상태 12장(`preset-trigger-tooltip`, `incident-sheet-trigger-tooltip`, `text-direction-tooltip`)도 모두 열어 잘림 · 겹침이 없음을 확인했습니다.
- `deploy-date-picker` 4장의 `Calendar` `이전 달` 두 줄 포커스 표시와 `getting-started-navigation-menu` 4장의 가운데 정렬 · `32px` 드롭다운 링크는 2026-12-04 일관성 결함 단계에서 고쳤고 이 8장을 다시 만들었습니다(`docs/bug/2026-12-04-focus-indicator-double-line.md`, `docs/bug/2026-12-04-navigation-menu-dropdown-link-centered.md`, 5절).

#### `data-radius='sharp'` 전체 페이지 (`e2e/visual/sharp-radius.e2e.ts`, `@visual`, 35건)

- [x] `sharp`(컨트롤 반경 `0px`)는 1급 프리셋이지만 반경이 팔레트 · 테마와 독립으로 동작하므로 매트릭스를 두 배로 늘리지 않고 7개 라우트 x 뷰포트 5종 x `neutral-dark` = 35건으로 덮습니다. 파일은 `<라우트>/<뷰포트>--neutral-dark-sharp.png`입니다. 기대 결과: `threshold` 0, `maxDiffPixels` 0 에서 차이 0픽셀.
- [x] 프리셋은 `localStorage`(`sharpning-preset`)에 `{ palette: 'neutral', theme: 'dark', radius: 'sharp' }`를 탐색 전에 주입하는 기존 경로(`createPresetStorageState`, 앱의 pre-paint 스크립트)를 그대로 씁니다. 캡처 전에 `html`의 `data-palette` · `data-theme` · `data-radius`와 테마 클래스를 단언하고, 추가로 `--sp-radius-structure` · `--sp-radius-control` · `--sp-radius-thumb`의 **계산값**이 `0px`임을 단언합니다. 속성만 보면 이 단계에서 찾은 캐스케이드 결함(`docs/bug/2026-12-04-sharp-radius-ignored-in-neutral-dark.md`)을 놓칩니다.
- [x] 같은 빌드에서 2회 연속 차이 0 으로 통과했습니다.
- [x] 기준 이미지를 같은 라우트 · 뷰포트의 `micro` 이미지와 비교했습니다. 35쌍 모두 이미지 크기(문서 높이)가 같아 레이아웃은 그대로이고, 다른 픽셀은 쌍당 `60 ~ 3,711`개입니다. `380` · `1440`의 `workspace-settings` · `tech-blog` · `paas-console` · `home` · `ai-workbench`를 직접 열어 배지 · 입력 · 버튼 모서리가 직각이 된 것과, 알파 합성 경계(둥근 모서리 경로와 직사각형 경로의 `1/255 ~ 2/255` 차이)뿐이고 잘림 · 겹침 · 빈 블록이 없음을 확인했습니다.
- 덮지 않는 조합: `sharp` x `neutral-light` · `warm-dark` · `warm-light`(105건), 열린 모달 · 플로팅 표면 · 토스트의 `sharp` 모습(8절).

### 3.2 기하 단언 (`e2e/geometry/*.e2e.ts`, 허용 오차 0)

- [x] ThemeBar 세로 스크롤 트랩 없음: `[data-slot="theme-bar-scroll"]`의 `scrollHeight === clientHeight`. 7개 라우트 x 뷰포트 5종. (`theme-bar.e2e.ts`)
- [x] 최상단 헤더 높이와 고정: `[data-slot="theme-bar"]`의 높이가 `380px`에서 `40px`, `768px` 이상에서 `44px`, `top` 0, `position: sticky`. 7개 라우트 x 뷰포트 5종. `/tech-blog`에서는 문서를 끝까지 스크롤한 뒤에도 `top` 0 유지를 뷰포트 5종에서 확인합니다. (`theme-bar.e2e.ts`)
- [x] 2단 헤더와 Sidebar 정합: `/paas-console`에서 `[data-slot="sidebar-header"]`와 `[data-slot="sub-bar"]`의 `getBoundingClientRect().bottom` 차이 0px, `top` 차이 0px, 두 높이 `40px`. ThemeBar 브랜드 셀과 Sidebar의 우측 `1px` 선 x 좌표 일치, 그 선의 끝이 `256px`, 보조 헤더 시작이 `256px`. `768px` 이상 뷰포트 4종. (`sidebar-sub-bar.e2e.ts`)
- [x] 같은 행 Input 계열 + Button 높이 일치: 아래 4개 행에서 모든 컨트롤 높이의 최대 - 최소가 0px 이고 기대 토큰과 같음. 뷰포트 5종. (`control-row-height.e2e.ts`)
    - `/paas-console` 배포 필터 바: `Combobox`, `SelectTrigger`, `ToggleGroup`, `DatePicker`, `Button` 2개 = `36px`
    - `/ai-workbench` 프롬프트 실행 행: `InputGroup`, `Button` = `32px`
    - `/workspace-settings` 인증 코드 확인 행: `InputOtp`, `Button` = `32px`
    - `/tech-blog` 아티클 필터 검색 행: 태그 필터 `Button`, `Input`, `Button` = `32px`
- [x] 데스크톱 분할 워크벤치 이중 스크롤 0px: `/ai-workbench`, `/media-studio`에서 `documentElement`의 `scrollHeight - clientHeight`, `scrollWidth - clientWidth`가 모두 0, 문서 끝으로 스크롤해도 `scrollY` 0. `1024px` 이상 뷰포트 3종. (`document-scroll.e2e.ts`)
- [x] 문서 수준 가로 오버플로 0px: 7개 라우트 x 뷰포트 5종에서 `scrollWidth - clientWidth === 0`. `/developer-portal` `380px` 결함의 회귀 방지 단언입니다. (`document-scroll.e2e.ts`)
- [x] 시리즈 레일 카드 채움(`series-strip.e2e.ts`, 10건): 뷰포트 5종에서 레일 스크롤 뷰포트의 배경이 투명이고 첫 카드가 뷰포트 왼쪽 끝에 붙으며 카드 사이 틈이 정확히 `1px`. 레일이 카드 폭 합(`2055px`) 이상인 `2560`, `3840`에서는 가로 스크롤 `0`, 마지막 카드 오른쪽 남는 폭 `0px`. 레일이 좁은 `380`, `768`, `1440`에서는 카드 폭 `256px` 유지, 최대 스크롤이 `2055 - 레일 폭`. 레일 폭은 `lg` 이상에서 `뷰포트 - 256 - 32`(작성자 레일과 ScrollbarToc 레일)입니다. (`docs/bug/2026-12-04-series-strip-border-colored-block-on-wide-screens.md` 회귀 방지)
- [x] 고정 높이 바 라벨 한 줄 유지(`bar-label-line.e2e.ts`, 25건): 뷰포트 5종에서 `/ai-workbench` 보조 헤더 제목이 한 줄이고 높이 `40px` 이하, 도구 `ButtonGroup`이 뷰포트 오른쪽 끝에 붙고 묶음과 각 버튼의 `scrollWidth - clientWidth`가 `0`(잘림 없음). `/paas-console`, `/media-studio`, `/developer-portal`, `/tech-blog`의 보이는 모든 `TabsTrigger` 라벨이 한 줄이고 `TabsList`에 세로 스크롤이 없음. (`docs/bug/2026-12-04-ai-workbench-sub-bar-wraps-on-mobile.md`, `docs/bug/2026-12-04-fitted-tabs-label-wraps-on-mobile.md` 회귀 방지)

#### 열린 모달 오버레이 (`modal-overlays.e2e.ts`, 192건)

대상은 `e2e/support/modal-targets.ts`의 10개입니다(`/workspace-settings` 초대 `Dialog` · 삭제 `AlertDialog` · 감사 로그 `Drawer`, `/paas-console` 인시던트 `Sheet` · 모바일 Sidebar `Sheet`, `/ai-workbench` `Command` 팔레트, `/tech-blog` 갤러리 · 로그 첨부 `ImageLightbox` · 댓글 삭제 · 로그 삭제 `AlertDialog`). 뷰포트 5종에서 실행하며 모바일 Sidebar 시트만 `380px` 전용입니다.

- [x] 뷰포트 안 배치와 잘림(46건): 표면의 네 변이 레이아웃 뷰포트를 `0px`도 넘지 않고, 표면 자신의 `scrollWidth - clientWidth`, `scrollHeight - clientHeight`가 `0`이며, 안쪽 스크롤 컨테이너 밖에 있는 컨트롤(`button`, `a[href]`, `input`, `select`, `textarea`)이 1개 이상이고 모두 표면 사각형 안에 있고, 내용이 자기 상자보다 넓은 후손이 없고(`readOverflowingDescendants`), 문서 가로 넘침이 `0`입니다.
- [x] 표면 불변식(46건): 네 모서리 반경 `0px`, 표면 테두리가 대상별 기대값(`Dialog` · `AlertDialog` · `Popover` 네 변 `1px`, 오른쪽 `Sheet` 왼쪽 `1px`, 왼쪽 `Sheet` 오른쪽 `1px`, `Drawer` 위 `1px`)과 같고, 표면과 모든 후손의 `0`이 아닌 테두리가 1개 이상이며 `1px`이 아닌 것은 인시던트 `Sheet`의 `Alert` 왼쪽 `4px` 의미 막대뿐입니다. 문서 전체에서 드롭 섀도(바깥 `box-shadow` 중 색이 투명하지 않고 오프셋 · 블러 · 스프레드 중 하나가 `0`이 아닌 층)를 가진 요소는 플로팅 스크롤 버튼(`맨 위로 이동`, `최신 메시지로 이동`)을 빼면 그 표면 하나뿐입니다.
- [x] 닫기 버튼 위치(15건, 초대 `Dialog` · 감사 로그 `Drawer` · 인시던트 `Sheet` x 뷰포트 5종): `aria-label='닫기'` 버튼이 1개, `position: absolute`, `24x24px`, 표면 위쪽과 오른쪽 변에서 테두리 + `12px` 안쪽입니다(`docs/bug/2026-12-04-overlay-close-button-misplaced.md` 회귀 방지).
- [x] 가운데 정렬(30건, `Dialog` · `AlertDialog` · `ImageLightbox` 6개 x 뷰포트 5종): 열림 애니메이션이 끝난 뒤 `translate`와 `transform` 계산값이 `none`, 폭이 `min(뷰포트 - 32, 최대 폭)`(`448px`, 라이트박스 `1024px`), 왼쪽 위치가 `(뷰포트 - 폭) / 2`, 위아래 여백이 `16px` 이상입니다(`docs/bug/2026-12-04-centered-dialog-half-pixel-blur.md` 회귀 방지).
- [x] 다이얼로그 내부 컨트롤 높이(5건): 초대 `Dialog`의 `Input`과 `NativeSelect`가 `32px`, 푸터 `취소` · `초대 발송`이 `28px`입니다. 쇼케이스의 모달 안에는 같은 행에 `Input` 계열과 `Button`을 나란히 둔 곳이 없어, 폼 컨트롤끼리와 푸터 버튼끼리의 높이 토큰 일치로 단언했습니다.
- [x] 푸터 방향(24건): `DialogFooter` · `AlertDialogFooter` 4개에서 버튼이 2개이고 높이 `28px`, `640px` 미만은 실행 버튼이 위 · 취소가 아래이며 좌우 변이 같고 겹치지 않고, `640px` 이상은 두 버튼의 `top`이 같고 취소가 실행의 왼쪽입니다. 뷰포트 5종 20건에 더해 경계 `639px` · `640px`에서 초대 `Dialog`와 삭제 `AlertDialog` 4건을 실행합니다.
- [x] 라이트박스 헤더(10건): 헤더 높이 `40px`, 카운터(`n / total`)와 캡션이 각각 한 줄입니다(`docs/bug/2026-12-04-image-lightbox-counter-wraps-on-mobile.md` 회귀 방지).
- [x] 라이트박스 이전/다음 버튼과 이미지(10건, 라이트박스 2개 x 뷰포트 5종): `이전 이미지` · `다음 이미지` 버튼과 `MediaImage`가 각각 1개이고, 이미지가 놓이는 영역(버튼의 부모에서 테두리와 패딩을 뺀 안쪽)이 두 버튼에서 정확히 `12px` 떨어져 시작하고 끝나며, 이미지 사각형이 그 영역 안에 있습니다. 이미지 사각형만 재면 쇼케이스 이미지(고유 폭 `800px`)가 영역을 채우지 않는 `1440` 이상에서 겹침이 숨으므로 영역을 함께 잽니다(`docs/bug/2026-12-04-image-lightbox-nav-buttons-cover-image.md` 회귀 방지).
- [x] `Command` 팔레트 항목 행(5건, 뷰포트 5종): `role='option'` 항목이 1개 이상이고 모든 행이 `Kbd` 유무와 관계없이 `28px`, `flex` 계열 · `align-items: center`, 줄 높이 = 글자 크기, 보이는 자식(라벨 · `Kbd`)의 세로 중심이 행 중심과 같고 행 안 세로 넘침 `0`, 행이 표면 안입니다. 플로팅 행 높이와 같은 공용 단언(`e2e/support/geometry.ts`의 `expectFixedHeightRows`)을 씁니다. 수정 전 빌드에서 5건 모두 `32px`로 실패했습니다(`docs/bug/2026-12-04-command-item-row-height.md` 회귀 방지).
- [x] 모바일 Sidebar 시트 헤더(1건, `380px`): 헤더 높이 `40px`이고 하단이 ThemeBar 하단과 같은 `y`, 닫기 셀이 헤더 위쪽에서 시작해 높이 `39px`(`36px` 이상), 폭 `40px`, 시트 오른쪽 `1px` 선 바로 안쪽에 붙고, 제목이 한 줄입니다.

#### 접힌 Sidebar (`sidebar-collapsed.e2e.ts`, 16건, `768px` 이상 뷰포트 4종)

- [x] 헤더 정합: `사이드바 접기`를 누른 뒤 `data-collapsed='true'`와 폭 전환 종료를 기다리고, Sidebar 폭 `48px`, Sidebar 헤더 `top`이 `44px`, 보조 헤더와 `top` · `bottom` 차이 `0px`, 두 높이 `40px`입니다.
- [x] 수직선: Sidebar 오른쪽 `1px` 선이 `x = 48px`에서 끝나고 보조 헤더가 `48px`에서 시작해 뷰포트 오른쪽 끝까지 이어지며, ThemeBar 브랜드 셀의 선은 `256px` 그대로입니다. Sidebar 안에 내용이 자기 상자보다 넓은 요소가 없고 문서 가로 넘침이 `0`입니다(`docs/bug/2026-12-04-collapsed-sidebar-footer-keycap-overflow.md` 회귀 방지).
- [x] 항목: 항목 4개가 각각 `aria-label`과 `title`에 라벨을 보존하고 글자 없이 아이콘 1개만 가지며, 폭 `47px` · 높이 `36px`, 아이콘 중심이 항목 중심과 가로 · 세로 모두 일치합니다. 포커스는 `사이드바 펼치기` 버튼에 남습니다.
- [x] 단축키: `Ctrl+B`로 접으면 `48px`, 다시 누르면 `256px`로 돌아오고 헤더 하단 차이 `0px`, 보조 헤더가 `256px`에서 시작합니다.

#### 열린 플로팅 표면 (`floating-overlays.e2e.ts`, 370건, 뷰포트 5종)

대상은 `e2e/support/floating-targets.ts`의 18개입니다(`DropdownMenu` 2, `Tooltip` 6, `Select`, `Combobox`, `DatePicker`, `ContextMenu` 2, `Menubar`, `HoverCard` 2, `NavigationMenu` 드롭다운, 태그 필터 `Popover`). 화면 오른쪽 끝에 붙은 트리거(ThemeBar 프리셋 버튼: 프리셋 메뉴와 프리셋 툴팁)와 끝에서 `40px` 떨어진 테마 전환 툴팁을 포함합니다. 쇼케이스의 `TooltipContent` 7곳 중 `/media-studio` `현재 보정값으로 내보내기` 툴팁만 대상에서 뺐습니다. 트리거가 문서를 불러오기 전에는 `disabled`라 포인터 이벤트를 받지 않아 열 수 없습니다(8절 테스트 부채).

- [x] 뷰포트 안 배치(90건): 표면 네 변이 레이아웃 뷰포트를 `0px`도 넘지 않고, 표면의 `scrollWidth - clientWidth` · `scrollHeight - clientHeight`가 `0`, 내용이 자기 상자보다 넓은 후손이 없고, 컨트롤이 있는 표면(`Combobox`, `DatePicker`, 태그 필터, `NavigationMenu`)은 안쪽 스크롤 밖 컨트롤이 1개 이상이고 모두 표면 안이며, 문서 가로 넘침이 `0`입니다(`docs/bug/2026-12-04-tooltip-overflows-viewport-edge.md` 회귀 방지).
- [x] 표면 불변식(90건): 네 모서리 반경이 구조 `0px`(툴팁만 컨트롤 `2px`), 표면 네 변 테두리 `1px`, 표면과 모든 후손의 `0`이 아닌 테두리가 1개 이상이고 모두 `1px`, 문서의 드롭 섀도 소유자가 플로팅 스크롤 버튼을 빼면 그 표면 하나뿐입니다.
- [x] 호버 테두리(90건): 트리거에 호버하기 전후, 그리고 표면을 연 뒤 표면 자신과 표면 안 모든 행 · 버튼 · 링크에 차례로 호버하는 동안 트리거와 표면(후손 포함)의 모든 테두리 변 색이 처음과 같습니다. 음성 대조로 `:hover`에 `border-color`를 바꾸는 스타일을 주입하면 표면 · 트리거 모두 실패함을 확인했습니다.
- [x] 행 높이와 세로 중앙(45건, 행이 있는 대상 9개): 행이 1개 이상이고 모든 행 높이가 `28px`(`NavigationMenu` 드롭다운 링크 포함), `display`가 `flex` 계열 · `align-items: center`, 줄 높이가 글자 크기와 같고(`leading-none`), 보이는 자식(아이콘 · 글자 `span` · `Kbd` · 선택 표시)의 세로 중심이 행 중심과 같고, `svg`는 `display: block`, 행 안 세로 넘침 `0`, 행이 표면 안입니다(`docs/bug/2026-12-04-menu-row-height-inconsistent.md` 회귀 방지).
- [x] 트리거 높이와 목록 정렬(20건, `Select` · `Combobox` · `DatePicker` · 태그 필터): 열린 동안 트리거 높이가 행 토큰(`36px`, 태그 필터 `32px`)이고, 목록 위쪽이 `round(트리거 아래 + 4)`, 왼쪽이 정렬 기준(`start`는 트리거 왼쪽, `end`는 트리거 오른쪽 - 목록 폭)을 뷰포트 안으로 자른 값의 반올림과 같습니다. `Select`는 목록 폭이 트리거 폭과 같고, 나머지는 트리거보다 좁지 않습니다(`docs/bug/2026-12-04-select-list-wider-than-trigger.md` 회귀 방지). 같은 행 컨트롤과의 높이 일치는 닫힌 상태에서 `control-row-height.e2e.ts`가 봅니다.
- [x] 툴팁 내용(30건): `display`가 `flex` 계열 · `flex-direction: row` · `align-items: center` · 줄 높이 = 글자 크기, 표면 높이가 한 줄 높이(줄 높이 + 패딩 + 테두리)와 같고, `Editor` 툴팁의 자식 2개(라벨 · 단축키)는 세로 중심이 표면 중심과 같고 왼쪽에서 오른쪽으로 겹치지 않게 놓입니다.
- [x] `NavigationMenu` 드롭다운(5건): 링크 2개, 표면 위쪽이 트리거 아래 + `4`이고 보조 바 아래쪽 이상, 뷰포트 안이며, 표면 안쪽 네 모서리(`1px` 안)와 링크 중심 6곳의 `elementFromPoint`가 모두 표면 안 요소라 잘리거나 가려지지 않았고, 링크 라벨이 한 줄이며, 링크 글자가 링크 왼쪽 + 테두리 + 왼쪽 패딩 위치에서 시작합니다(왼쪽 정렬, 링크마다 차이 `0`). `380px` 포함 뷰포트 5종입니다. 수정 전 빌드에서 행 높이(`32px`)와 글자 시작 위치가 실패했습니다(`docs/bug/2026-12-04-navigation-menu-dropdown-link-centered.md` 회귀 방지).

#### 키보드 포커스 표시 (`focus-indicator.e2e.ts`, 131건, 뷰포트 5종)

지원 모듈 `e2e/support/focus.ts`의 `readFocusIndicators(page, scope, isInitialFocusFromKeyboard)`가 실제 키 입력으로 포커스를 옮기며 잽니다.

- 순회: 라우트는 `body`에서 `Tab`을 눌러 포커스가 문서 밖으로 감싸져 돌아올 때(`activeElement`가 `body`)까지, 오버레이는 열린 표면 안에서 같은 요소로 돌아오거나 표면 밖으로 나갈 때까지 누릅니다. 첫 `Tab`이 포커스를 옮기지 않는 표면(Radix 메뉴 · `Select`)은 `ArrowDown`으로 행을 순회합니다. 상한 `600`걸음을 넘으면 실패합니다. 라우트 순회는 끝 상태가 `wrapped`임을 단언합니다.
- 대상: 7개 라우트(35건), 키보드 · 우클릭으로 여는 `FLOATING_TARGET`(호버 표면 제외, 50건), 모든 `MODAL_TARGET`(46건). 포인터로 연 표면(우클릭 `ContextMenu`)이 스스로 포커스를 받은 표면 컨테이너는 키보드 포커스가 아니므로 기록하지 않고, 그 뒤 `ArrowDown`으로 닿은 행부터 기록합니다. `:focus-visible`이 아닌 포커스는 기록하지 않습니다.
- 판정: 측정 요소의 유한 CSS 전환이 끝나기를 기다린 뒤(전환이 시작 대기 중이면 시작값을 읽음) 각 요소의 포커스 상태 계산 스타일을 포커스가 다른 곳에 있을 때 읽은 자기 쉬는 상태와 비교해, 포커스가 더한 것을 셉니다. 선은 바깥 아웃라인(스타일 `none`이 아니고 폭 `> 0`, 색이 투명하지 않음), `box-shadow` 링(오프셋 · 블러 `0`, 스프레드 `> 0`, 색이 투명하지 않음), 보이는 테두리 변의 색 변화입니다. 요소 자신과 가장 가까운 조상 3단계(`focus-within` 테두리, 예: `Command` 검색창 행)를 봅니다. 배경색 · `opacity` 변화(메뉴 행의 `bg-muted`, 리사이저)는 표시로 인정하지만 선으로 세지 않습니다.
- 단언(한 객체로 모아 실패 시 네 목록을 함께 보여 줌): 순회한 요소가 1개 이상, 쉬는 상태를 읽지 못한 요소 `0`, 쉬는 상태에서 네 변 테두리가 모두 보이는 요소 중 포커스 때 아웃라인이나 링을 가진 요소 `0`, 더해진 선이 2줄 이상인 요소 `0`, 표시가 없는 요소 `0`. 실패 항목은 `태그 슬롯 이름 [self outline, self ring]`처럼 더해진 선을 보여 줍니다.
- 수정 전 빌드에서 131건 중 66건이 실패했습니다(ThemeBar 라우트 링크 · `NavigationMenuLink` · `LinkGroup` 링크의 안쪽 링 + 아웃라인, 바 `Button`의 한쪽 테두리 색 + 안쪽 링, `Calendar` · `Carousel` · `MessageScroller` · `LogFeed` 첨부 · `SliderThumb`의 테두리 + 아웃라인 · 링, 선택된 `Checkbox` · `RadioGroupItem` · `Switch`, `TabsContent`, `Command` 검색창의 표시 없음). 수정 후 새 프로덕션 빌드에서 131건이 통과합니다(`docs/bug/2026-12-04-focus-indicator-double-line.md` 회귀 방지).
- 판별력: 같은 수정 후 빌드에서 순회 결과를 덤프해 라우트마다 기록 수(`1440` 기준 `/tech-blog` 102개 등)와 표시 종류(선 1줄, 메뉴 행 · 리사이저의 배경 변화)를 확인했습니다. 스크롤 가능해 Chrome 이 `tabindex` 없이 포커스를 주는 `pre` · 표 컨테이너 · `VirtualScroll` 뷰포트도 기록됩니다.

#### MessageScroller 목록 끝 (`message-scroller.e2e.ts`, 7건)

- [x] 뷰포트 5종(가는 포인터): `/ai-workbench`의 `[data-slot='message-scroller']`가 1개이고, 스크롤 영역(첫 자식)을 끝까지 스크롤한 뒤 마지막 내용의 아래쪽이 `최신 메시지로 이동` 버튼 위쪽보다 `12px` 이상 위에 있습니다. 스크롤 영역 안에 보이는 컨트롤(`button`, 링크, 입력, `radio` 등)이 1개 이상이고, 그 컨트롤들의 보이는 영역 안 모든 픽셀 중심에서 `elementFromPoint`가 버튼을 가리키지 않습니다.
- [x] `380` · `768` 굵은 포인터(`hasTouch` + `isMobile`): 같은 조건에서 버튼 중심 위 `22px`(터치 영역 위쪽)이 마지막 내용 아래쪽 이상이고, 컨트롤의 보이는 영역이 버튼의 `44px` 터치 영역에 덮이지 않습니다(`docs/bug/2026-12-04-message-scroller-button-covers-last-content.md` 회귀 방지). 수정 전 빌드에서는 `380` · `768`의 4건이 실패했습니다(가는 포인터 `-28`, 터치 영역 `-36`).

#### 토스트 (`toast-stack.e2e.ts`, 15건, 뷰포트 5종)

- [x] 하나(5건): 멈춘 시계에서 `메트릭 새로고침`으로 띄운 토스트가 뷰포트 안이고 오른쪽 · 아래 여백이 `24px`(`600px` 이하 `16px`), 폭이 `320px`(`600px` 이하 `뷰포트 - 32`), 반경 `2px`, 테두리 위 · 오른쪽 · 아래 `1px` · 왼쪽 `4px`, `flex-direction: row` · `align-items: center`, 드롭 섀도 소유자 없음, 아이콘 · 본문 · 닫기 버튼의 세로 중심이 토스트 중심과 같고 왼쪽부터 아이콘 → 본문 → 닫기 순서로 겹치지 않습니다.
- [x] 접힌 더미(5건): 토스트 3개를 띄우면 첫 번째(최신)만 `data-front='true'`, 모두 `data-expanded='false'`, `z-index`가 `3 · 2 · 1`, 변환이 `matrix(1, 0, 0, 1, 0, 0)` · `matrix(0.95, 0, 0, 0.95, 0, -14)` · `matrix(0.9, 0, 0, 0.9, 0, -28)`, 레이아웃 높이가 모두 최신 토스트 높이와 같고, 최신 토스트 자식의 `opacity`는 모두 `1` · `pointer-events`는 모두 `auto`, 이전 토스트 자식은 모두 `opacity` `0` · `pointer-events` `none`입니다(`docs/bug/2026-12-04-toast-stack-behind-content-visible.md`, `docs/bug/2026-12-04-toast-hidden-close-button-tappable.md` 회귀 방지).
- [x] 펼친 더미(5건): 최신 토스트에 호버하면 3개 모두 `data-expanded='true'`, 모든 자식 `opacity` `1` · `pointer-events` `auto`, 이웃 토스트 사이 간격이 정확히 `14px`(겹침 없음)이고 모두 뷰포트 안입니다.

#### 컨트롤 반경 (`sharp-radius.e2e.ts`, 70건, 7 라우트 x 뷰포트 5종 x 2 모드)

- [x] `sharp` 모드(35건): 앱의 영속 키로 `sharp`를 주입한 뒤 `html`의 반경 토큰 계산값이 `0px`이고, 보이는 모든 요소(`body` 하위, 그려지지 않는 요소 제외)의 네 모서리 `border-radius`가 전부 `0px`입니다. 예외 목록은 없습니다. 반복 전에 슬롯 표(`RADIUS_TOKEN_BY_SLOT`)에 있는 컨트롤이 1개 이상 있음을 먼저 단언합니다.
- [x] `micro` 모드(35건, 기본 프리셋): 반경 토큰이 `0 / 2 / 1px`이고, 컨트롤 슬롯(`button`, `badge`, `input`, `textarea`, `checkbox`, `radio-group-item`, `switch`, `kbd`, `alert`, `avatar`, `bubble`, `attachment`, `input-group`, `toggle-group`, `popover-trigger`)은 `2px`, 썸(`switch-thumb`, `slider-thumb`, `virtual-scroll-thumb-x · y`)은 `1px`입니다. `2px` 컨트롤이 1개 이상 있음을 먼저 단언하므로 두 모드가 실제로 다르게 계산됨을 보입니다. 슬롯이 있으나 표에 없는 요소는 둥글면 실패하고, 슬롯 없는 네이티브 요소(`code`, `select`, OTP 칸 등)는 `2px` 또는 `1px`만 허용합니다.
- 규칙상 예외(문서에 근거 있음): 바 일체형 사이즈(`Button`의 `data-size='bar' | 'bar-sm' | 'bar-icon'`, `data-variant='flush'`)는 `rounded-none`이라 두 모드 모두 `0px`입니다(`docs/components/forms-and-actions.md` 반경 항목). 테스트는 이들의 기대값을 구조 반경 `0px`로 둡니다.
- 측정에서 제외하는 요소: Radix가 폼 제출용으로 두는 숨김 입력(`opacity: 0`, `aria-hidden`, `radio` 계열)은 브라우저 기본 `50%` 반경을 가지지만 그려지지 않습니다.
- 수정 전 빌드에서 `sharp` 35건이 모두 실패합니다(`--sp-radius-control` `2px`, 기대 `0px`). 원인은 하드코딩 반경이 아니라 `neutral-dark` 규칙이 `[data-radius='sharp']`보다 명시도가 높아 반경 토큰이 갱신되지 않은 것이었습니다(`docs/bug/2026-12-04-sharp-radius-ignored-in-neutral-dark.md`).

### 3.3 하이드레이션 회귀 (`e2e/hydration/media-image.e2e.ts`)

- [x] `/tech-blog`의 모든 `[data-slot="media-image"] img`가 `complete`이고 `opacity` 1이며 스켈레톤이 남아 있지 않음.
- [x] 하이드레이션 전에 실패한 이미지: 문서 응답(HTML 속성과 flight 페이로드)의 첫 `MediaImage` 주소를 `404` 주소로 바꾸고, 그 응답이 도착할 때까지 `_next/static` 스크립트를 붙잡아 `error`가 하이드레이션보다 먼저 나게 합니다. 하이드레이션 전에 발생한 `error` 수가 깨뜨린 이미지 수와 같음을 먼저 단언한 뒤, 스켈레톤 `0`개, 실패 표시(`role='img'`)가 깨뜨린 이미지 수만큼, 나머지 이미지는 `opacity` 1 임을 확인합니다. 주소 치환이 한 건도 일어나지 않으면 테스트가 실패하므로 페이로드 형식이 바뀌면 바로 드러납니다.

### 3.4 인터랙션 (`e2e/interaction/*.e2e.ts`)

`/tech-blog`의 실제 화면에서 검증합니다. 모션을 검증하는 테스트는 `reducedMotion: 'no-preference'`로 덮어쓰고, 관성 · 자동 숨김처럼 시간에 따라 진행하는 동작은 Playwright 가짜 시계(`page.clock.install` 후 `pauseAt`, `runFor`)로 시간을 직접 진행해 고정 대기 없이 결정적으로 단언합니다.

#### VirtualScroll 가로 시리즈 레일 (`virtual-scroll.e2e.ts`, 15건)

- [x] 마우스 드래그 관성 스와이프(`380`, `768`, `1440`, 레일이 가로로 넘치는 뷰포트 3종): 가짜 시계를 `16ms`씩 진행하며 `160px`을 8단계로 끌면 드래그 중 `data-dragging='true'`, 놓은 직후 `scrollLeft`가 정확히 `160`, 한 프레임 뒤 `160`보다 크고(관성 진행), 물리 상수에서 유도한 정지 상한(`v`가 최대 `3.2px/ms`에서 정지 임계 `0.02px/ms`까지 마찰 `0.94`로 감쇠하는 83프레임 + 1프레임 = `1401ms`)을 지난 뒤 위치가 다음 상한 구간 동안 변하지 않으며, 정지 위치가 직후 위치보다 크고 최대 스크롤보다 작습니다(가장자리에 막혀 멈춘 것이 아니라 마찰로 멈췄음).
- [x] 세로 휠의 가로 관성 변환(같은 뷰포트 3종, `no-preference`): `deltaY 240` 휠 한 번으로 `scrollLeft`가 관성으로 증가했다가 같은 정지 상한 안에 멈추고, 창의 `scrollX`, `scrollY`는 그대로입니다.
- [x] 세로 휠의 가로 변환과 끝 경계 통과(같은 뷰포트 3종, `reduce`): `deltaY 240`이 `scrollLeft` 정확히 `240`으로 바뀌고 문서는 움직이지 않으며, 오른쪽 끝에 닿은 뒤의 `deltaY 120`은 레일을 그대로 두고 문서 `scrollY`를 정확히 `120` 늘립니다.
- [x] `alwaysVisible` 토글(같은 뷰포트 3종): 기본 켜짐에서 가로 트랙 `data-visible='true'`, `opacity` 1, 뷰포트 `padding-bottom` `12px`이며 숨김 지연(`1200ms`)이 지나도 유지됩니다. 스위치를 끄면 즉시 숨고(`opacity` 0, `padding-bottom` 0), 레일에 호버하면 보이며, 벗어난 뒤 `1199ms`까지는 보이고 `1200ms`에 숨습니다. 다시 켜면 즉시 보이고 지연이 지나도 유지됩니다.
- [x] 넘치지 않는 레일(`2560`, `3840`): `alwaysVisible`이 켜져 있어도 `data-scrollable='false'`이면 트랙을 표시하지 않고 호버에도 숨은 상태를 유지합니다.
- [x] 모바일 네이티브 터치 스크롤(`380`, `hasTouch` + `isMobile`): 제스처 전에 레일 스크롤 뷰포트에 `data-dragging` 변화(`attributeOldValue`)를 기록하는 `MutationObserver`와 `pointerdown`, `pointercancel`, `pointerup` 캡처 리스너를 설치합니다. CDP `Input.synthesizeScrollGesture`(`gestureSourceType: 'touch'`)의 가로 `300px` 스와이프와 세로 `300px` 스와이프 각각에서 기록이 정확히 `['pointerdown:touch', 'pointercancel:touch']`입니다. 즉 터치 포인터가 레일에 닿았고, 브라우저가 네이티브 패닝을 시작하며 포인터를 취소했고, `data-dragging`은 한 번도 바뀌지 않았습니다(JS 드래그 경로 미진입). 가로 스와이프는 레일을 스크롤하고 창은 그대로이며, 세로 스와이프는 레일을 그대로 두고 문서를 스크롤합니다. 터치 포인터의 암묵적 포인터 캡처(`gotpointercapture`)는 네이티브 경로에서도 발생하므로 판별 기준에서 뺐습니다.

#### Editor Undo/Redo (`editor.e2e.ts`, 5건, `1440x900`)

- [x] 첫 진입 시 `실행 취소`, `다시 실행` 버튼이 모두 비활성입니다.
- [x] 단축키: 문서 끝 입력 후 `Ctrl/Cmd+Z`로 내용과 커서(입력 전 위치)가 돌아오고 `실행 취소` 비활성 · `다시 실행` 활성, 히스토리 시작에서 한 번 더 누르면 변화가 없으며, `Ctrl/Cmd+Shift+Z`와 `Ctrl/Cmd+Y`가 내용과 커서(입력 직후 위치)를 다시 적용하고 끝에서 `다시 실행`이 비활성이 됩니다. 매 단계에서 편집기 포커스를 확인합니다.
- [x] 툴바 버튼: 같은 흐름을 `실행 취소` · `다시 실행` 버튼 클릭으로 수행하고 포커스 · 커서 · 버튼 활성 상태를 확인합니다.
- [x] 문서 중간 입력을 되돌리면 커서가 입력한 위치로 돌아오고, 다시 실행하면 입력 직후 위치로 갑니다(`docs/bug/2026-12-04-editor-undo-caret-jumps-to-document-end.md` 회귀 방지).
- [x] 선택 영역 굵게(`Ctrl/Cmd+B`) 후 선택 영역이 마커 안쪽 범위로 유지되고, 되돌리면 원래 선택 영역이 그대로 복원되며, 다시 실행하면 서식이 재적용되고 커서가 기록된 위치(닫는 마커 앞)에 놓입니다.

#### ScrollbarToc (`scrollbar-toc.e2e.ts`, 43건)

- [x] 인디케이터 구조(`1024px` 이상 3종): 본문 헤딩 수와 같은 수의 `button[data-bscroll-toc='true']`가 문서 순서대로 헤딩 텍스트와 `data-heading-level`을 가지며, 접힌 상태 높이 `2px`와 수준별 폭(`h1` `18px`, `h2` `14px`, `h3` `10px`), 호버 시 모든 항목이 `168x22`로 펼쳐집니다.
- [x] 클릭 이동(`1024px` 이상 3종): 문서 끝에 뷰포트 높이만큼의 빈 블록을 덧붙여 모든 이동 목표가 최대 스크롤로 잘리지 않게 합니다(원래 `3840`은 최대 스크롤이 `156px`이라 목표 5개가 모두 `156`으로 잘려 오프셋을 판별하지 못했습니다). 헤딩이 2개 이상이고 인디케이터 수가 같으며, 모든 목표 `offsetTop - 88`이 `0`보다 크고 최대 스크롤 이하이며 서로 다름을 먼저 단언합니다. 각 항목을 클릭하기 전에 창을 `0`으로 되돌려 클릭마다 실제 이동이 일어나게 하고, 창 `scrollY`가 `offsetTop - 88`과 정확히 같아지며 이동 후 헤딩 상단이 sticky ThemeBar 하단보다 아래에 있습니다(`88 > 44`).
- [x] 위쪽 레이아웃 변경 후 인디케이터 재계산(`1024px` 이상 3종): 시리즈 레일의 `alwaysVisible` 스위치를 꺼 본문 위쪽 높이를 `12px` 줄이면 인디케이터 위치가 바뀌고, 그 위치가 창 `resize`로 강제로 다시 그린 결과와 같습니다.
- [x] 위쪽 레이아웃 변경 후 클릭(`1440`, `2560`, `3840`): 같은 빈 블록을 덧붙인 뒤 스위치를 끄고 카테고리 `성능·물리`로 목록을 줄여 모든 헤딩의 문서 위치를 올리고, 각 항목 클릭(클릭 전 `scrollY` `0`)이 변경 후의 `offsetTop - 88`로 이동합니다. 변경 전후 모두 목표가 잘리지 않고 서로 다르며, 이동 목표가 변경 전과 달라진 헤딩이 2개 이상임을 함께 단언해 헛통과를 막습니다.
- [x] 문서 높이가 그대로인 이동 후 클릭(`1440`, `2560`, `3840`): 빈 블록을 덧붙인 뒤 리더 영역을 `position: relative; top: 40px`로 밀어 문서 높이와 인디케이터 위치는 그대로 둔 채 헤딩만 내린 뒤, 클릭이 현재 헤딩 위치로 이동합니다. 관찰자가 반응하지 않는 경우의 클릭 시점 계산을 검증합니다.
- [x] 인디케이터 레일(`1024x768`, `1440`, `2560`, `3840`): `[data-slot='scrollbar-toc-rail']`이 보이고 폭 `32px`, 문서 가로 오버플로 `0`. 스크롤 `0`, 중간, 끝에서 화면 안의 모든 인디케이터가 레일 사각형 안에 있고 그 중심점 바로 아래 요소가 레일입니다. (`docs/bug/2026-12-04-scrollbar-toc-indicator-overlaps-content.md` 회귀 방지)
- [x] `1024px` 미만(`380`, `768`)에서는 헤딩이 2개 이상임을 먼저 단언한 뒤, 인디케이터를 렌더링하되 표시하지 않고 레일도 숨깁니다.
- [x] 현재 위치 표시(`1024px` 이상 3종, 12건). 모두 문서 끝에 빈 블록을 덧붙여 목표가 잘리지 않게 하고, 활성 판정은 스크롤 뒤 레이아웃 프레임 2개를 기다린 다음 `data-active` 또는 `aria-current`를 가진 항목 목록 전체를 `[{ index, dataActive: 'true', ariaCurrent: 'location' }]`(또는 빈 목록)과 비교합니다.
    - 스크롤 위치별: 스크롤 `0`에서 활성 항목이 없고, 각 헤딩의 목표 `offsetTop - 88`보다 `1px` 위에서는 앞 항목(첫 헤딩이면 없음), 목표에서는 그 항목만 활성입니다. 다시 `0`으로 올리면 활성이 사라집니다.
    - 클릭 후: 클릭 이동 테스트와 같은 흐름(클릭 전 `scrollY` `0`)으로 각 항목을 클릭해 목표에 도착하면 그 항목이 활성입니다.
    - 다시 그린 뒤 유지: 스크롤 앵커링을 끄고(`overflow-anchor: none`, 스크롤 이벤트 없이 다시 그리기만 일어나게 함) 두 번째와 세 번째 목표의 중간으로 스크롤한 뒤, 기존 버튼에 표식 속성을 달고 (1) 시리즈 레일 `alwaysVisible` 스위치를 스크롤 없이 눌러 문서 높이를 줄이고 (2) 창 `resize`를 발생시킵니다. 각 단계에서 표식 버튼이 모두 사라지고 새 버튼 수가 헤딩 수와 같으며 `scrollY`가 그대로이고 같은 항목이 활성입니다.
    - 리렌더 0회: 탐색 전에 최소 React DevTools 전역 훅을 설치해 커밋마다 `containerRef` · `contentKey` props 를 가진 파이버(`ScrollbarToc`)를 찾고, 이전 커밋과 다른 파이버이면서 `PerformedWork` 플래그가 있으면 렌더로 셉니다. 초기 렌더가 1회 이상 잡힌 것을 확인한 뒤 모든 목표를 차례로 스크롤하며 활성이 바뀌는 동안 렌더 수가 그대로이고, 마지막에 편집기 탭과 리더 탭을 오가면 렌더 수가 늘어(카운터가 실제로 렌더를 잡는다는 양성 대조) 단언이 헛통과하지 않습니다. 같은 페이지에서 `CommentThread` 지연 활성화 같은 다른 컴포넌트의 커밋은 세지 않습니다.
- [x] 빈 블록 없는 실제 문서(`1440`, `2560`, `3840`, 6건). 최대 스크롤로 목표에 닿지 못하는 헤딩이 1개 이상임을 먼저 단언합니다(`1440` 1개, `2560` 3개, `3840` 5개).
    - 끝까지 스크롤: 스크롤 `0`에서 활성이 없고, 목표를 최대 스크롤로 제한한 서로 다른 값마다 `1px` 위와 그 값에서 활성 항목이 `제한한 목표 <= scrollY`인 마지막 헤딩과 같으며, 최대 스크롤에서는 마지막 헤딩이 활성입니다. `3840`은 최대 스크롤 `156px`이라 `155`에서는 활성이 없고 `156`에서는 마지막 헤딩입니다.
    - 클릭: 각 항목을 `scrollY` `0`에서 클릭하면 `min(offsetTop - 88, 최대 스크롤)`에 도착하고 그 항목이 활성입니다(닿지 못하는 항목 포함).
- [x] 문서 끝 클릭 기억(`2560`, `3840`, 2건): 닿지 못하는 헤딩이 2개 이상이고 그 첫 번째가 마지막 헤딩이 아님을 단언합니다. 그 항목을 클릭하면 문서 끝에서 그 항목이 활성이고 창 `resize`로 다시 그려도 유지됩니다. `1px` 위로 벗어나면 위치 기준 항목이 활성이 되고, 다시 끝으로 가면 기억이 지워져 마지막 헤딩이 활성입니다.
- 위 실제 문서 조건 8건 중 7건이 수정 전 빌드에서 실패했습니다. 통과한 1건은 `1440` 클릭 테스트로, 닿지 못하는 항목이 마지막 헤딩 하나뿐이라 문서 끝에서도 원래 판정과 결과가 같기 때문입니다. 같은 뷰포트의 끝까지 스크롤 테스트는 실패했습니다(`docs/bug/2026-12-04-scrollbar-toc-active-unreachable-headings.md` 회귀 방지).
- [x] 현재 위치 표시 모션(`1440x900`, 2건): `no-preference`에서 `h2` 항목의 `background-color` · `color` 전환이 각각 정확히 한 번 `0.15s` `cubic-bezier(0.2, 0, 0, 1)`이고, 비활성 막대 색 `--sp-muted-foreground`에서 활성 후 `--sp-foreground`로 바뀌며 사각형(위치 · 크기)이 같습니다. 기본 `reduce`에서는 두 전환의 길이가 `1e-05s`(`reset.css` 전역 규칙)이고 활성 직후 첫 판정에서 이미 `--sp-foreground`이며, 다른 항목에 호버해 펼치면 모든 항목이 `168x22`이고 호버한 항목을 뺀 나머지 중 활성 항목만 글자색 `--sp-foreground`, 나머지는 `--sp-muted-foreground`입니다. 토큰 색은 토큰마다 새 탐침 요소로 읽습니다(한 요소의 색을 바꿔 읽으면 전역 `transition`으로 보간 중인 값이 나옵니다).

#### ImageLightbox 이전/다음 버튼 (`image-lightbox.e2e.ts`, 10건)

- [x] 클릭 지점(뷰포트 5종): 열림 애니메이션이 끝난 뒤 `다음 이미지`, `이전 이미지` 버튼의 정중앙과 상단에서 `2px` 지점을 클릭해 카운터가 `1 / 2`, `2 / 2` 사이를 오갑니다.
- [x] 누름 상태(뷰포트 5종): 버튼의 세로 중심이 이미지 영역의 세로 중심과 같고, 마우스를 누르고 있는 동안 버튼의 세로 이동이 `1px` 이하이며 포인터가 버튼 안에 남습니다. (`docs/bug/2026-12-04-image-lightbox-nav-button-jumps-on-press.md` 회귀 방지)

#### ArticleFilter 태그 필터 (`article-filter.e2e.ts`, 5건)

- [x] 접근성 이름(뷰포트 5종): `[data-slot='article-filter']` 안의 콤보박스가 하나이고 이름 `태그 필터`로 찾을 수 있습니다. 열어서 태그 하나를 선택해 표시 문구가 `태그 (1)`로 바뀐 뒤에도 접근성 이름은 `태그 필터`입니다. (`docs/bug/2026-12-04-article-filter-tag-combobox-missing-name.md` 회귀 방지)

#### 터치 기기 레이아웃 뷰포트 (`touch-viewport.e2e.ts`, 30건)

- [x] `hasTouch` + `isMobile`(`pointer: coarse`)인 `380`, `768` 뷰포트에서 7개 라우트 모두 `window.innerWidth`가 기기 폭과 같고 문서 가로 오버플로가 0입니다(`docs/bug/2026-12-04-touch-target-expansion-horizontal-overflow.md` 회귀 방지).
- [x] 아이콘 버튼 터치 영역(같은 뷰포트 2종 x `/ai-workbench` · `/media-studio` · `/tech-blog`, 6건): `(pointer: coarse)`가 참임을 먼저 단언하고, `checkbox` · `radio` · `switch` 역할을 뺀 `button` 중 테두리 박스가 `28px` 이하인 것이 1개 이상임을 단언한 뒤 각각을 화면 중앙으로 스크롤해 잽니다. 중앙이 그 버튼에 맞고, 절대 위치 `::after`의 사용 크기가 가로 · 세로 `44px` 이상이며, 중앙에서 가로 · 세로로 `1px`씩 `elementFromPoint`를 찍어 그 버튼(또는 자손)에 맞는 연속 구간이 `44px` 이상입니다. 이웃 버튼의 확장이 덮으면 구간이 짧아집니다. 측정 뒤 문서 가로 넘침은 `0`입니다(`docs/bug/2026-12-04-icon-touch-target-below-44px.md` 회귀 방지).
- [x] 토스트 닫기 버튼(같은 뷰포트 2종, 2건): `/tech-blog`의 `원문 복원`으로 토스트를 띄워 닫기 버튼 1개를 같은 방법으로 잽니다.
- [x] 이웃 아이콘 버튼 터치 영역 겹침(같은 뷰포트 2종 x `/ai-workbench` · `/media-studio` · `/tech-blog`, 6건): `28px` 이하 버튼이 2개 이상임을 단언하고, 모든 쌍의 중심 가로 거리와 세로 거리 중 큰 값이 `44px` 이상입니다(정사각형 터치 영역이 겹치지 않는 조건). 중심을 지나는 가로 · 세로 히트 런은 모서리 겹침을 잡지 못해 이 단언을 더했습니다. `/ai-workbench` `380px`의 두 줄로 접힌 첨부 칩(가로 `31`, 세로 `34px`)이 수정 전에 실패했습니다(`docs/bug/2026-12-04-attachment-row-touch-targets-overlap.md` 회귀 방지). `Carousel` · `CommentThread`의 `gap-5` 묶음은 정확히 `44px`입니다.
- [x] 접힌 토스트 더미의 숨은 닫기 버튼(같은 뷰포트 2종, 2건): 멈춘 시계에서 `/paas-console` 토스트 3개를 띄우고 뒤쪽 닫기 버튼 2개와 앞 닫기 버튼 1개를 확인한 뒤, 각 버튼 중심의 `44x44` 정사각형 1936점에서 `elementFromPoint`를 찍습니다. 앞 버튼은 1936점 모두 자기 자신(양성 대조), 뒤쪽 버튼은 0점입니다. 수정 전에는 뒤쪽 버튼이 326점을 차지했습니다(`docs/bug/2026-12-04-toast-hidden-close-button-tappable.md` 회귀 방지).

#### 모달 오버레이 (`modal-overlays.e2e.ts`, 52건)

- [x] `Escape`와 포커스 복귀(38건, `380` · `1440` x 대상 x 키보드 · 클릭): 트리거를 `Enter` 또는 클릭으로 열어 표면이 `data-state='open'`이고 포커스가 표면 안에 있음을 확인한 뒤, `Escape`로 표면이 사라지고 포커스가 트리거에 있습니다. `Trigger` 없이 여는 `/tech-blog` 대상 4개와 모바일 Sidebar 시트가 포함됩니다(`docs/bug/2026-12-04-controlled-overlay-focus-not-restored.md` 회귀 방지).
- [x] `Command` 팔레트(4건, `380` · `1440`): 검색어 `layout`을 입력하면 항목이 `3`개에서 `1`개로 줄고, `Escape`를 누른 뒤 레이아웃 프레임이 지나도 `data-state='open'`이며 검색어가 비고 항목이 `3`개로 돌아오고 검색창에 포커스가 남습니다. 한 번 더 누르면 닫히고 포커스가 트리거로 갑니다(`docs/bug/2026-12-04-command-palette-escape-skips-query-clear.md` 회귀 방지). `Ctrl+K`로 열면 검색창에 포커스가 가고 같은 단축키로 닫힙니다.
- [x] `Drawer` 핸들 드래그(2건, `1440`): 핸들을 `63px` 끌면 끄는 동안 표면이 정확히 `63px` 내려가고, 놓으면 `data-state='open'` · `transform` `none` · 원래 위치입니다. `64px` 끌면 닫히고 포커스가 트리거로 돌아옵니다.
- [x] 닫기 버튼 터치 영역(6건, `hasTouch` + `isMobile`, `380` · `768` x 초대 `Dialog` · 감사 로그 `Drawer` · 인시던트 `Sheet`): `(pointer: coarse)`가 참이고, 닫기 버튼 1개의 `::after` 크기와 히트 런이 가로 · 세로 `44px` 이상이며, 버튼에서 `10px` 넓힌 영역이 표면의 위 · 오른쪽 변 안에 있고 문서 가로 넘침이 `0`입니다. 모바일 Sidebar 시트의 닫기는 바 높이 셀이라 대상이 아닙니다(3.2절에서 높이 `36px` 이상을 단언).
- [x] 열린 `Sheet` 안 `Calendar` 달 이동 버튼 터치 영역(2건, 같은 조건의 `380` · `768`, 인시던트 `Sheet`): `이전 달` · `다음 달` 버튼이 2개이고 둘 다 `28px` 이하로 측정 대상에 들며, `::after` 크기와 히트 런이 가로 · 세로 `44px` 이상이고 문서 가로 넘침이 `0`입니다.

#### 플로팅 표면 닫기와 포커스 (`floating-overlays.e2e.ts`, 72건, `380` · `1440`)

- [x] `Escape`(36건): 대상마다 연 뒤 `Escape`로 표면이 사라지고 포커스가 정해진 곳에 있습니다. 트리거로 여는 메뉴 · 목록 · 팝오버 · `NavigationMenu`는 트리거, 배포 표 `ContextMenu`는 우클릭으로 포커스를 받은 탭 패널(`tabs-content`), 캔버스 `ContextMenu`와 호버 표면은 연 때와 같은 곳(`body`, `Editor` 툴팁은 탭)입니다.
- [x] 바깥 클릭(32건, `HoverCard`를 뺀 대상): 뷰포트 왼쪽 아래에 포커스를 받지 않는 고정 탐침(`8px`, 최상위 `z-index`)을 붙이고 그 중심을 클릭하면 표면이 사라집니다. 포커스는 모달 메뉴(`DropdownMenu` 2개, `Select`)면 트리거, 비모달 표면(`Combobox`, `DatePicker`, 태그 필터, `Menubar`, `NavigationMenu`)과 호버 표면 · 캔버스 `ContextMenu`면 `body`, 배포 표 `ContextMenu`는 탭 패널입니다. 비모달 표면이 바깥 클릭 뒤 트리거로 포커스를 끌어오지 않는 것은 Radix 기본 동작이며 의도입니다(사용자가 클릭한 곳을 존중).
- [x] 포인터를 둔 채 바깥 누름(4건, `HoverCard` 2개): `HoverCard`는 포인터가 트리거를 떠나면 `closeDelay` 뒤 스스로 닫힙니다. 그래서 포인터를 탐침으로 옮기는 실제 클릭은 바깥 누름 처리가 깨져도 통과합니다. 대신 포인터를 트리거 위에 둔 채 탐침에 `pointerdown` · `mousedown` · `pointerup` · `mouseup` · `click`을 순서대로 보내(`closeOverlayWithOutsidePressInPlace`) 바깥 누름만으로 닫히는지 봅니다. 포커스는 `body`에 남습니다. 판별력: `window` 캡처 단계에서 `pointerdown` 전파를 막아 바깥 누름 처리를 끊은 스크래치 변형에서, 예전 실제 클릭 방식은 2건 모두 통과했고 이 방식은 2건 모두 실패했습니다. `Tooltip`은 포인터 이탈만으로 닫히지 않으므로(리뷰 탐침: 3초 뒤에도 열림) 실제 클릭 방식을 유지합니다.

#### 모달 레이아웃 안정성 (`modal-layout-stability.e2e.ts`, 46건, 뷰포트 5종)

- [x] 이 스펙만 `launchOptions.ignoreDefaultArgs: ['--hide-scrollbars']`로 띄운 브라우저에서 실행합니다. Playwright 헤드리스 기본값은 스크롤바를 폭 `0`으로 숨겨, 스크롤바 폭만큼의 흔들림을 원천적으로 볼 수 없기 때문입니다. 탐침 요소로 네이티브 스크롤바 폭이 `0`보다 큼을 먼저 단언합니다(이 환경에서 `15px`).
- [x] 닫힌 상태에서 문서 스크롤바가 차지하는 폭(`innerWidth - clientWidth`)이 `0`이고, 트리거를 화면 안으로 스크롤해 레이아웃이 멈춘 뒤 `body` 아래 모든 요소의 사각형을 기록합니다. 모달을 연 뒤 같은 요소를 다시 재서 위치나 크기가 달라진 요소가 `0`개이고(기록한 요소 수는 `0`보다 큼), 창 스크롤 위치가 같고, 문서 스크롤바 폭과 문서 가로 넘침이 `0`입니다.
- [x] 음성 대조: 서빙되는 CSS 에서 `body,html{scrollbar-width:none}`과 `::-webkit-scrollbar{display:none}`을 지운 변형을 스크래치에서 실행하면 닫힌 상태의 문서 스크롤바 폭이 `15`, 모달을 열면 `0`이 되고 `position: fixed` 요소 7개(`virtual-scroll-track-y`, `go-to-top` 등)가 `15px` 이동한 것으로 기록됐습니다. 원본에서는 `0`개입니다.

#### 안정성

- [x] 인터랙션 스위트 3회 연속 실행: 42건씩 모두 통과(4.5 ~ 5.3초, 워커 9개), 실패 · flaky 0.
- [x] 추가 부하 확인: `--repeat-each=5` 210건 통과(18.4초).
- [x] 음성 대조: 관성 테스트 2종을 `reducedMotion: 'reduce'`로 바꾼 스크래치 사본은 6건 모두 관성 단언(`Expected: > 160`, `Expected: > 240`)에서 실패했습니다. 수정 전 빌드에서는 ScrollbarToc 6건, 터치 뷰포트 14건, Editor 2건, 모바일 `alwaysVisible` 1건이 실패해 각 결함을 재현했습니다.
- [x] 2026-12-04 제품 결함 수정 단계: 수정 전 빌드에서 새 회귀 스펙 37건이 실패했습니다(ScrollbarToc 11, ImageLightbox 10, 시리즈 레일 8, ArticleFilter 5, 고정 높이 바 라벨 2, MediaImage 1). 클릭 시점 계산만 뺀 변형 빌드에서는 `문서 높이가 그대로인` 2건만 실패했습니다. 수정 후 새 빌드에서 전체 389건이 2회 연속 통과했고, 스냅샷을 제외한 249건은 `--repeat-each=5` 1245건이 통과했습니다.
- [x] 2026-12-04 E2E 테스트 강화 단계(판별력 확인): 같은 빌드의 `_next/static` 청크를 `page.route`로 고쳐 쓰는 변형을 스크래치 하네스에서 실행했습니다.
    - VirtualScroll 터치 가드 무력화(`"touch"===e.pointerType`을 항상 거짓으로): 이전 터치 테스트는 통과했고, 새 테스트는 기록에 `data-dragging:false->true`, `data-dragging:true->false`가 끼어 실패했습니다. 리뷰어의 `PointerEvent.prototype.pointerType`을 `'mouse'`로 바꾸는 변형에서도 실패했습니다.
    - ScrollbarToc 오프셋 부호 반전(`- scrollOffset`을 `+ scrollOffset`으로): 이전 스펙은 `3840` 클릭 테스트가 통과했고(`1440`, `2560`만 실패), 새 스펙은 클릭 테스트 9건(뷰포트 3종 x 3종류)이 모두 실패했습니다.
    - 변형 없는 같은 하네스에서는 두 스펙 모두 통과했습니다.
- [x] 2026-12-04 E2E 테스트 강화 단계(안정성): 새 프로덕션 빌드에서 전체 391건이 2회 연속 통과(23.8초, 24.4초, 실패 · flaky 0), `bun run test:e2e:ci` 251건 통과, `virtual-scroll.e2e.ts`와 `scrollbar-toc.e2e.ts`는 `--repeat-each=5` 180건 통과했습니다.
- [x] 2026-12-04 남은 결함 · 미구현 단계: 수정 전 빌드에서 새 스펙 22건(현재 위치 표시 14, 터치 영역 8)이 실패했습니다(히트 런 `최신 메시지로 이동` `29`, `이전 슬라이드` · `댓글 수정` `28`, 토스트 닫기 `21`). `ScrollbarToc`의 스크롤 리스너에서 `setState`를 부르는 변형 빌드에서는 리렌더 0회 테스트 3건이 `Expected: 1, Received: 7`로 실패했습니다. 수정 후 새 프로덕션 빌드에서 전체 418건이 2회 연속 통과(26.9초, 27.3초), 두 스펙은 `--repeat-each=5` 285건 통과했고 기준 이미지는 하나도 바뀌지 않았습니다(활성 표시는 스크롤 `0`의 전체 페이지 캡처에 나타나지 않고, 터치 영역은 굵은 포인터에서만 바뀜).
- [x] 2026-12-04 통합 단계: `/developer-portal` 보조 바 내비게이션 라벨 한 줄 유지 회귀 5건(`geometry/bar-label-line.e2e.ts`, 뷰포트 5종) 추가, `theme.css` 토큰 import 변경과 `NavigationMenu` 수정 뒤 새 프로덕션 빌드에서 전체 396건 통과(31.0초), `bun run test:e2e:ci` 256건 통과
- [x] 2026-12-04 모달 계열 범위 확장 단계: 수정 전 빌드에서 새 비시각 스펙 290건 중 90건이 실패했습니다(닫기 버튼 위치 16 · 표면 밖 넘침 16 · 닫기 터치 영역 6, 가운데 정렬 변환 30, 포커스 복귀 18, 라이트박스 카운터 줄바꿈 2, `Command` `Escape` 2). 첫 수정 빌드에서는 접힌 Sidebar 넘침 4건과 모바일 시트 닫기 위치 1건이 추가로 실패해 두 번째 수정으로 이어졌습니다. 최종 프로덕션 빌드에서 전체 751건 통과(1.1분), 새 스펙 5개는 `--repeat-each=3` 999건 통과(1.3분), 기존 기준 이미지 140개는 바이트 단위로 그대로입니다.
- [x] 2026-12-04 모달 계열 범위 확장 단계(기준 이미지 검토와 마무리): 라이트박스 이전/다음 버튼 회귀 스펙 10건은 수정 전 빌드에서 10건 모두 실패했습니다(버튼과 이미지 영역 사이 간격 `380`에서 `-28`, 나머지 뷰포트에서 `-12`, 기대 `12`). 수정 후 빌드에서 영역 스냅샷 44건 중 `380` 라이트박스 4건만 달라졌고(달라진 픽셀의 범위가 이전 이미지 사각형 `x 33 ~ 347`, `y 313 ~ 491`과 같음) 나머지 40건과 전체 페이지 140건은 그대로입니다. `Calendar` 달 이동 버튼 터치 영역 2건을 더해, 새 프로덕션 빌드에서 전체 763건이 2회 통과(45.9초, 46.2초), 모달 스펙 5개는 `--repeat-each=3` 1035건 통과(1.1분)했습니다.

- [x] 2026-12-04 일관성 결함 단계: 수정 전 빌드에서 새 · 강화 단언이 실패했습니다(키보드 포커스 표시 131건 중 66건, `Command` 항목 행 높이 5건 `32px`, `NavigationMenu` 드롭다운 행 높이 · 글자 시작 위치). 수정 후 새 프로덕션 빌드의 첫 전체 실행에서 1560건 중 기준 이미지 30건만 실패했습니다(5절 갱신 목록). 갱신한 새 빌드에서 전체를 연속 실행하자 두 번째 실행에서 `/` `3840x2160`의 `81종 커버리지 인덱스` 버튼 1건이 표시 없음으로 실패했습니다. 포커스 직후 `border-color` 전환(`reduce`에서 `0.01ms`)이 아직 시작 대기 중이라 투명한 시작값을 읽은 것이고, 같은 테스트 70회 반복에서는 재현되지 않았습니다. 측정 전에 측정 요소의 유한 전환이 끝나기를 기다리도록 고친 뒤 전체 1560건이 2회 연속 통과(1.7분, 1.7분, 실패 · flaky 0)했고, 포커스 스펙은 `--repeat-each=5` 655건이 통과(1.2분)했습니다. 음성 대조로 `outline` 변형 버튼에 바깥 아웃라인을, `Switch` 포커스 테두리를 쉬는 색으로 되돌리는 스타일을 주입하면 세 판정(테두리 + 바깥 선, 2줄 이상, 표시 없음)이 모두 해당 요소를 보고했습니다.
- [x] 2026-12-04 플로팅 계열 범위 확장 단계: 수정 전 빌드에서 새 비시각 스펙 385건 중 55건이 실패했습니다(행 높이 · `leading-none` 40, 테마 전환 툴팁 뷰포트 넘침 `0.140625px` 5, `Select` 목록 폭 `146`/`144` 5, 접힌 토스트 뒤쪽 내용 `opacity` `1` 5). 수정 후 새 프로덕션 빌드에서 새 비시각 스펙 385건과 새 영역 스냅샷 64건이 통과했고, 전체 1212건이 통과(1.3분), 새 스펙 4개는 `--repeat-each=3` 1347건이 통과(1.5분)했습니다. 기존 기준 이미지 184장은 바이트 단위로 그대로입니다(열린 메뉴 · 토스트는 기존 캡처에 담기지 않음).

### 3.5 새 화면을 추가할 때

- [ ] 라우트를 추가하면 `e2e/support/constants.ts`의 `ROUTE_PATH`에 등록하고(`ROUTES`와 스냅샷 폴더 이름은 경로에서 유도됩니다) 기준 이미지를 생성합니다.
- [ ] 같은 행에 Input 계열과 Button을 새로 배치하면 `control-row-height.e2e.ts`의 `CONTROL_ROWS`에 행을 등록합니다.
- [ ] 좌측 `Sidebar`가 있는 2단 헤더 화면을 추가하면 보조 헤더에 `data-slot='sub-bar'`를 부여하고 `sidebar-sub-bar.e2e.ts`에 라우트를 추가합니다.
- [ ] 고정 높이 바(`h-9`, `h-sub-bar`)에 제목이나 `Tabs`를 새로 두면 `bar-label-line.e2e.ts`에 라우트를 등록합니다.
- [ ] 풀블리드 화면에 `ScrollbarToc`를 추가하면 `lg` 이상에서 우측 `32px` 레일(`data-slot='scrollbar-toc-rail'`)을 두고 `scrollbar-toc.e2e.ts`의 레일 단언에 라우트를 추가합니다.
- [ ] 모달(`Dialog`, `AlertDialog`, `Sheet`, `Drawer`, 팔레트, 라이트박스)을 화면에 추가하면 `e2e/support/modal-targets.ts`의 `MODAL_TARGET`에 등록합니다. 기하 · 포커스 · 레이아웃 안정성 · 영역 스냅샷 스펙이 그 목록을 돌므로 스펙은 고치지 않고, 기준 이미지만 생성합니다.
- [ ] 메뉴 · 팝오버 · 툴팁 · 호버 카드 · 셀렉트 · 콤보박스 · 날짜 선택 · 내비게이션 드롭다운을 화면에 추가하면 `e2e/support/floating-targets.ts`의 `FLOATING_TARGET`에 등록합니다. 뷰포트 안 배치 · 표면 불변식 · 호버 테두리 · 행 높이 · 목록 정렬 · 닫기와 포커스 · 영역 스냅샷 스펙이 그 목록을 돌므로 스펙은 고치지 않고 기준 이미지만 생성합니다.
- [ ] 인터랙션 스펙은 `e2e/interaction/*.e2e.ts`에 두고 `@visual` 태그를 붙이지 않습니다. 전역 설정이 `reducedMotion: 'reduce'`이므로 관성 스와이프나 부드러운 스크롤처럼 모션 자체를 검증하는 스펙은 `test.use({ reducedMotion: 'no-preference' })`로 덮어씁니다.

### 3.6 오버레이 지원 모듈 (`e2e/support/overlay.ts`)

모달 계열과 플로팅 계열(메뉴, 팝오버, 툴팁, 셀렉트, 콤보박스, 날짜 선택, 내비게이션 드롭다운, 토스트) 스펙이 같은 함수를 씁니다.

| 함수                                                                                        | 동작                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `openOverlay(page, { trigger, overlay, backdrop?, activation?, focusTarget?, openState? })` | 트리거를 실행하고(`activation`: `'keyboard'` 기본, `'click'`, `'hover'`, `'context-menu'`), 표면이 보이고 `data-state`가 `openState`(기본 `'open'`, 정규식 가능, `null`이면 생략)이며 표면과 `backdrop`의 유한 애니메이션이 끝나고 포커스가 `focusTarget`(`'overlay'` 기본: 표면 안, `'trigger'`: 트리거에 남음, `'unchanged'`: 열기 전과 같은 요소, 호버 표면용)에 있을 때까지 기다립니다 |
| `closeOverlayWithEscape(page, { overlay, focusTarget })`                                    | `Escape`를 누르고 표면이 사라지며 `focusTarget`에 포커스가 있음을 단언합니다                                                                                                                                                                                                                                                                                                               |
| `closeOverlayWithOutsideClick(page, { overlay, focusTarget })`                              | 뷰포트 왼쪽 아래에 포커스를 받지 않는 고정 탐침을 붙여 그 중심을 클릭하고, 표면이 사라지며 `focusTarget`에 포커스가 있음을 단언합니다. 페이지 내용을 누르지 않으므로 클릭 자체가 동작을 일으키지 않습니다                                                                                                                                                                                  |
| `closeOverlayWithOutsidePressInPlace(page, { overlay, focusTarget })`                       | 같은 탐침에 `pointerdown` · `mousedown` · `pointerup` · `mouseup` · `click`을 보내고 실제 포인터는 움직이지 않습니다. 포인터 이탈로도 닫히는 표면(`HoverCard`)의 바깥 누름만 검증할 때 씁니다.                                                                                                                                                                                             |
| `readBorderColors(target)`                                                                  | 요소와 후손의 `0`이 아닌 테두리 변마다 `slot` · `side` · `color`. 호버 전후 비교에 씁니다                                                                                                                                                                                                                                                                                                  |
| `waitForAnimationsFinished(...locators)`                                                    | 요소와 후손의 유한 CSS 애니메이션 · 전환이 끝나기를 기다립니다. 스피너 같은 무한 애니메이션은 건너뜁니다                                                                                                                                                                                                                                                                                   |
| `expectRegionScreenshot(page, target, snapshotPath, marginPx?)`                             | 창 스크롤 인디케이터가 숨은 뒤, 요소 사각형 + 여백(기본 `16px`)을 뷰포트로 자른 영역만 기준 이미지와 비교합니다. `snapshotPath`는 `[라우트, 상태, 파일명]`                                                                                                                                                                                                                                 |
| `readCaptureClip(target, marginPx?)`                                                        | 위 영역의 `{ x, y, width, height }`. 로케이터가 여러 요소(쌓인 토스트)에 맞으면 합집합 사각형                                                                                                                                                                                                                                                                                              |
| `expectInsideViewport(target)` / `readViewportFit(target)`                                  | 크기가 `0`보다 크고 네 변이 뷰포트를 넘지 않음을 단언하고 측정값(`outside`, `contentOverflow`)을 돌려줍니다. 스스로 스크롤하는 표면(목록이 긴 메뉴)은 `contentOverflow`를 단언하지 않습니다                                                                                                                                                                                                |
| `readEscapedControls(target)`                                                               | 안쪽 스크롤 컨테이너 밖의 컨트롤 수(`controlCount`)와 표면 사각형을 벗어난 컨트롤 이름(`escaped`)                                                                                                                                                                                                                                                                                          |
| `readSurfaceStyle(target)`                                                                  | 네 모서리 반경, 네 변 테두리 폭, `translate`, `transform` 계산값                                                                                                                                                                                                                                                                                                                           |
| `readBorderEdges(target)`                                                                   | 표면과 후손의 `0`이 아닌 테두리 변 목록(`slot`, `side`, `width`)                                                                                                                                                                                                                                                                                                                           |
| `readDropShadowOwners(page)`                                                                | 문서에서 드롭 섀도를 가진 요소 목록(`slot`, `label`). 인셋 층과 투명 층은 세지 않습니다                                                                                                                                                                                                                                                                                                    |
| `recordSettledLayout(page)` / `readLayoutShifts(record)`                                    | 레이아웃이 멈춘 뒤 `body` 아래 모든 요소의 사각형을 기록하고, 나중에 같은 요소를 다시 재 달라진 요소(`shifted`)와 기록 수(`recordedCount`)를 돌려줍니다                                                                                                                                                                                                                                    |
| `readScrollbarGutter(page)`                                                                 | 네이티브 스크롤바 폭과 문서 스크롤바가 차지하는 폭                                                                                                                                                                                                                                                                                                                                         |

- 모달 대상 목록과 `openModalTarget(page, target, activation?)`(트리거 1개 확인, 열기, 대상별 준비 대기 후 `{ trigger, overlay }` 반환), `listModalTargets(viewport)`는 `e2e/support/modal-targets.ts`에 있습니다. 여러 스펙이 함께 쓰는 접근성 이름(`MODAL_CLOSE_BUTTON_NAME`, `LIGHTBOX_PREVIOUS_BUTTON_NAME`, `LIGHTBOX_NEXT_BUTTON_NAME`)과 그림자 허용 대상(`FLOATING_SCROLL_BUTTON_LABELS`)도 같은 파일에서 내보냅니다.
- 플로팅 대상 목록과 `openFloatingTarget(page, target)`(준비 단계 실행, 트리거 1개 확인, 대상별 방법으로 열기, 표면 1개 확인 후 `{ trigger, overlay }` 반환), `listFloatingTargets(viewport)`는 `e2e/support/floating-targets.ts`에 있습니다. 모달 메뉴 · `Select`는 열리면 바깥 요소에 `aria-hidden`을 걸므로 역할 기반 트리거 로케이터에 `includeHidden: true`를 줍니다. 토스트는 `e2e/support/toast.ts`의 `raiseToasts(page, triggerNames)`와 `e2e/support/navigation.ts`의 `gotoStableWithPausedClock`(멈춘 뒤에는 애니메이션 프레임도 멈추므로 `waitForLayoutFrames`를 부르지 않음)을 씁니다.
- `e2e/support/geometry.ts`의 `readOverflowingDescendants(locator)`는 내용이 자기 상자보다 넓은 요소(`slot`, `text`, `overflowPx`)를 돌려줍니다. 스크롤 컨테이너, 말줄임 요소, 인라인 상자, `1px` 이하의 숨김 요소는 제외합니다.

## 4. 스냅샷 안정화 방식

- 모션: `reducedMotion: 'reduce'`로 앱의 `prefers-reduced-motion` 규칙을 적용하고, `toHaveScreenshot`의 `animations: 'disabled'`로 남은 애니메이션을 정지합니다.
- 하이드레이션: `AppProviders`가 마운트 후 `html`에 남기는 `data-hydrated='true'`를 기다립니다. 라이트 프리셋에서는 테마 전환 버튼 아이콘이 하이드레이션 전후로 달라지므로(서버 스냅샷은 기본 프리셋) 이 대기가 없으면 캡처가 흔들립니다.
- 폰트와 프레임: `document.fonts.ready` 이후 `requestAnimationFrame` 두 번을 기다려 `ResizeObserver` 와 RAF 기반 후속 레이아웃을 끝냅니다.
- 비결정 요소: 캐럿은 `caret: 'hide'`와 `screenshot.css`의 `caret-color: transparent`로, 네이티브 스크롤바는 `screenshot.css`의 `scrollbar-width: none`으로 제거합니다.
- 환경 고정: `deviceScaleFactor` 1, `locale` `ko-KR`, `timezoneId` `Asia/Seoul`, 외부 네트워크 요청 0건(이미지는 모두 data URI).
- 영역 캡처: 트리거를 키보드로 열어 포인터 호버를 남기지 않습니다. 트리거에 포커스를 주면 문서가 스크롤될 수 있고 그 뒤 `1200ms` 동안 창 스크롤 인디케이터가 보이므로, `expectRegionScreenshot`이 인디케이터의 `data-visible='false'`를 기다린 뒤 캡처합니다. 라이트박스는 이미지가 로드돼 스켈레톤이 사라진 뒤 캡처합니다.
- 재시도 없음(`retries: 0`). 흔들리는 테스트를 재시도로 가리지 않습니다.

## 5. 기준 이미지

- 위치: `apps/showcase/e2e/__screenshots__/{platform}/{projectName}/<라우트>/<뷰포트>--<프리셋>.png`
- 2026-12-04 인터랙션 E2E 단계에서 `/tech-blog` 16개(`380` 4개: 시리즈 레일 헤더 한 줄 정렬, `1440` · `2560` · `3840` 12개: ScrollbarToc 인디케이터 수준 표시와 위치)를 의도한 변경으로 갱신했습니다. 아래 용량은 갱신 전 측정값입니다.
- 2026-12-04 제품 결함 수정 단계에서 28개를 갱신했습니다. 나머지 112개는 바이트 단위로 그대로입니다.
    - `/tech-blog` 20개: `380` · `768` 8개는 시리즈 레일 하단 `12px` 스크롤바 띠가 보더색에서 바탕색으로 바뀐 것뿐입니다(`warm-dark`는 카드 사이 틈 색이 1/255 달라짐). `1440` · `2560` · `3840` 12개는 우측 `32px` ScrollbarToc 레일과 그만큼 좁아진 본문 열, `2560` · `3840`의 시리즈 레일 카드 채움이 더해졌습니다. `1440`은 문서 높이가 `2512px`에서 `2531px`로 늘었습니다.
    - `/ai-workbench` `380` 4개: 보조 헤더 한 줄 제목과 잘리지 않는 도구 버튼(`y 40 ~ 79px` 범위만 변화).
    - `/developer-portal` `380` 4개: 한 줄 `fitted` 탭 라벨(`y 286 ~ 321px` 범위만 변화).
- 2026-12-04 모달 계열 범위 확장 단계에서 영역 기준 이미지 44개를 새로 만들었습니다(3.1절 표). 기존 140개는 하나도 바뀌지 않았습니다. 44개 합계 705,529바이트(약 0.67MiB), 가장 큰 파일은 30,160바이트(`tech-blog/log-feed-lightbox/desktop-1440x900--neutral-light.png`)입니다. 같은 상태를 전체 페이지로 캡처했다면 `/tech-blog` `1440` 한 장이 약 170KB 이므로 영역 캡처가 한 자릿수 이상 작습니다.
- 같은 단계의 기준 이미지 검토에서 `tech-blog/gallery-lightbox`와 `tech-blog/log-feed-lightbox`의 `mobile-380x812` 4장(`neutral-dark`, `neutral-light`)을 다시 만들었습니다. 이전/다음 버튼이 이미지를 덮지 않도록 이미지 영역 좌우 패딩을 넓혀 이미지 폭이 `314px`에서 `234px`로 줄어든 것이 유일한 변화입니다(헤더, 버튼 위치, 표면 크기는 그대로). `1440` 라이트박스 4장을 포함한 나머지 180장은 바이트 단위로 그대로입니다.
- 2026-12-04 플로팅 계열 범위 확장 단계에서 영역 기준 이미지 64개를 새로 만들었습니다(3.1절 둘째 표). 기존 184개는 바이트 단위로 그대로입니다. 64개 합계 460,295바이트(약 0.44MiB), 가장 큰 파일은 15,280바이트(`home/preset-dropdown-menu/mobile-380x812--neutral-light.png`)입니다.
- 2026-12-04 `sharp` 단계에서 전체 페이지 기준 이미지 35개(`*--neutral-dark-sharp.png`)를 새로 만들었습니다(3.1절). 기존 248개는 바이트 단위로 그대로입니다. 35개 합계 6,270,965바이트(약 5.98MiB), 가장 큰 파일은 438,377바이트(`tech-blog/uhd-3840x2160--neutral-dark-sharp.png`)입니다.
- 2026-12-04 리뷰 지적 반영 단계에서 10개를 갱신하고 12개를 새로 만들었습니다. 나머지 273개는 바이트 단위로 그대로입니다.
    - `/ai-workbench` `380` · `768` 전체 페이지 `micro` 8개(프리셋 4종)와 `sharp` 2개: `MessageScroller` 스크롤 영역 아래 패딩이 `12px`에서 `52px`로 늘어, 목록이 내용 높이로 늘어나는 이 두 폭에서 페이지가 `40px` 길어졌습니다(`380` `1232` -> `1272px`, `768` `1087` -> `1127px`). 버튼이 `Audit Only` 선택지의 오른쪽 끝(`비차단` 표시)을 덮던 모습이 사라지고 버튼이 선택지 아래 자기 띠에 놓입니다. 그 아래 내용은 `40px` 내려간 것 말고 바뀌지 않았습니다. `sharp` 2장은 `scripts/build-tokens.ts` 반경 패치를 적용한 스크래치 복사본 빌드에서 만들었습니다(저장소에는 패치가 아직 없어 `sharp` 35건은 저장소 빌드에서 실패합니다).
    - 플로팅 영역 툴팁 12개(`home/preset-trigger-tooltip`, `paas-console/incident-sheet-trigger-tooltip`, `ai-workbench/text-direction-tooltip` x `380` · `1440` x `neutral-dark` · `neutral-light`), 합계 31,092바이트.
- 2026-12-04 일관성 결함 단계에서 영역 기준 이미지 30개를 갱신했습니다. 나머지 265개는 바이트 단위로 그대로입니다. 갱신 전후를 픽셀 차이 범위로 확인하고 확대해 직접 열어 보았습니다.
    - `ai-workbench/command-palette` 4장(`380` · `1440` x `neutral-dark` · `neutral-light`): 항목 3개가 `32px`에서 `28px`로 줄어 이미지 높이가 `242`에서 `230px`, 검색창 행 아래 선이 포커스 표시(`ring` 색)입니다.
    - `developer-portal/getting-started-navigation-menu` 4장: 드롭다운 링크 2개가 왼쪽 정렬 · `28px`가 되어 이미지 높이가 `110`에서 `102px`입니다.
    - `paas-console/deploy-date-picker` 4장, `paas-console/incident-sheet` 4장: 열릴 때 포커스를 받은 `Calendar` `이전 달` 버튼 주변 `30x30` 영역(228픽셀)만 바뀌었습니다. 바깥 아웃라인이 사라지고 테두리 한 줄이 `ring` 색입니다.
    - 예상 밖 14장, 모두 같은 포커스 결함 수정 때문입니다. `paas-console/mobile-sidebar-sheet` 2장, `tech-blog/gallery-lightbox` 4장, `tech-blog/log-feed-lightbox` 4장은 열릴 때 포커스를 받는 바 아이콘 닫기 셀(`Button size='bar-icon'` + `border-l`)의 왼쪽 선 `1px x 39px`만 `ring` 색에서 `border` 색으로 바뀌었습니다(안쪽 링 한 줄은 그대로). `workspace-settings/invite-dialog-invalid` 4장은 검증 오류로 포커스를 받은 이메일 입력의 테두리가 `destructive`에서 `ring` 색으로 바뀌었습니다(`aria-invalid:focus-visible:border-ring`, 오류 문구와 라벨 색은 그대로).
- 현재 총용량: 295개, 35,171,716바이트(약 33.54MiB).
- 이전 측정 총용량: 295개, 35,172,269바이트(약 33.54MiB). 전체 페이지 `micro` 140개 27,708,566바이트, 전체 페이지 `sharp` 35개 6,271,621바이트(약 5.98MiB), 모달 영역 44개 700,695바이트(약 0.67MiB), 플로팅 영역 76개 491,387바이트(약 0.47MiB).
- 아래는 전체 페이지 140개의 이전 측정값입니다. 총용량: 140개, 27,676,581바이트(약 26.4MiB). 뷰포트별 `380` 4.69 / `768` 5.02 / `1440` 5.18 / `2560` 5.40 / `3840` 6.10 MiB. 가장 큰 파일은 약 499KB(`tech-blog/uhd-3840x2160--warm-light.png`).
- 캡처 범위 선택: 전체 페이지 캡처를 사용합니다. 같은 조건의 뷰포트 캡처는 약 18.5MiB 로 7.9MiB 작지만, `380px`에서 `/developer-portal`은 문서 높이 7223px 중 812px(약 11%)만 담겨 81종 컴포넌트 대부분이 검증에서 빠집니다. 용량 증가분보다 폴드 아래 회귀 검출 가치가 크다고 판단했습니다.
- 전체 페이지 캡처 중 Chromium 은 레이아웃 뷰포트를 문서 크기로 잠시 넓혔다가 되돌리며 `resize` 이벤트를 한 번 발생시킵니다. 현재 화면은 이 과정에서 결과가 달라지지 않음을 반복 실행으로 확인했습니다. 높이 기반 미디어 쿼리나 `resize` 에 반응해 모양이 바뀌는 요소를 추가하면 이 점을 다시 확인합니다.

### 갱신 절차

1. 의도한 시각 변경인지 먼저 확인합니다. 의도하지 않은 차이는 기준 이미지를 갱신하지 않고 원인을 고칩니다.
2. 포트 `3288`의 기존 서버를 종료합니다(오래된 빌드 재사용 방지).
3. `bun run test:e2e:update`를 실행합니다. 달라진 기준 이미지만 다시 씁니다. 일부만 갱신하려면 `bunx playwright test --update-snapshots --grep "<제목 일부>"`를 씁니다.
4. `bun run test:e2e`를 한 번 더 실행해 차이 0으로 통과하는지 확인합니다.
5. 바뀐 PNG 를 눈으로 검토한 뒤 변경 사유와 함께 반영합니다.

## 6. 실패 시 확인 순서

1. 실패 종류를 구분합니다. `A snapshot doesn't exist`는 기준 이미지 누락, `N pixels are different`는 시각 차이, `expect(received).toBe(expected)`는 기하 단언 위반, `toHaveAttribute data-hydrated` 타임아웃은 하이드레이션 실패입니다.
2. 서버가 최신 빌드인지 확인합니다. 포트 `3288`에 오래된 서버가 남아 있으면 종료하고 다시 실행합니다.
3. `bunx playwright show-report`에서 expected / actual / diff 이미지를 비교합니다. 실패 산출물은 `apps/showcase/test-results/`에 남습니다.
4. `trace.zip`을 `bunx playwright show-trace`로 열어 실패 시점의 DOM 과 콘솔을 확인합니다.
5. 스냅샷이 한꺼번에 조금씩 달라지면 코드가 아니라 환경(운영체제 버전, 설치 폰트, Playwright · Chromium 버전)을 먼저 의심합니다(7절).
6. 기하 단언이 실패하면 허용 오차를 늘리거나 `test.skip` 으로 감추지 않고 원인을 고친 뒤 `docs/bug/`에 증상 · 원인 · 해결을 남깁니다.

## 7. 플랫폼 종속과 CI 방침

- 기준 이미지는 macOS(darwin) 전용입니다. 생성 환경은 macOS 27.2, Apple Silicon, Playwright 1.65.2 의 Chromium headless shell 입니다. 경로에 `{platform}`을 넣어 다른 운영체제의 기준 이미지가 섞이지 않게 했습니다.
- 앱은 웹폰트를 내려받지 않고 시스템 폰트로 대체합니다. 생성 환경에는 `Pretendard`, `JetBrains Mono`가 설치돼 있지 않아 `.SF NS`, `Apple SD Gothic Neo`, `Menlo`로 렌더링됐습니다. 두 폰트가 설치된 macOS 에서는 글리프가 달라져 스냅샷 전체가 실패할 수 있습니다.
- CI(Linux)는 `bun run test:e2e:ci`(`--grep-invert @visual`)로 스냅샷을 제외하고 기하 · 하이드레이션 · 인터랙션 단언만 실행합니다. Linux 기준 이미지는 아직 없으므로 Linux 에서 `bun run test:e2e`를 그대로 실행하면 `@visual` 295건이 기준 이미지 누락으로 실패합니다.
- CI 에서 `bunx playwright install --with-deps chromium` 으로 브라우저를 설치해야 합니다.
- `modal-layout-stability.e2e.ts`는 스크롤바를 숨기지 않은 브라우저에서 네이티브 스크롤바 폭이 `0`보다 크다고 먼저 단언합니다. macOS 헤드리스 셸에서는 `15px`입니다. Linux 헤드리스에서는 아직 실행해 보지 않았습니다. 그 환경에서 폭이 `0`이면 46건이 그 단언에서 실패하므로, 스크롤바가 자리를 차지하는 실행 인자를 주어야 합니다.

## 8. 테스트 부채

| 항목                                         | 재현 조건 · 생략 이유                                                                                                                                                                                                                                                                                                                                | 남은 위험                                                                        | 필요 시점                                                                           |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| Linux 기준 이미지                            | Linux 에서 `@visual` 실행. 고정 컨테이너 이미지와 폰트 번들 결정이 선행돼야 해 생략                                                                                                                                                                                                                                                                  | CI 에서 시각 회귀를 잡지 못함                                                    | CI 에 시각 회귀 게이트를 넣기로 할 때                                               |
| 시스템 폰트 의존                             | `Pretendard` 또는 `JetBrains Mono` 가 설치된 macOS 에서 `@visual` 실행                                                                                                                                                                                                                                                                               | 개발 장비에 따라 `@visual` 295건 전체 실패                                       | 두 번째 개발 장비에서 스냅샷을 실행할 때                                            |
| `data-radius='sharp'`와 다른 팔레트 · 테마   | `sharp`는 `neutral-dark`만 스냅샷(35건)을 두고, 반경은 팔레트 · 테마와 독립이라 전체 매트릭스를 두 배로 늘리지 않음. `sharp` x `neutral-light` · `warm-dark` · `warm-light` 105건과 열린 모달 · 플로팅 표면 · 토스트의 `sharp` 모습은 캡처 · 측정하지 않음. 컨트롤 반경 기하 단언도 정적 페이지에서만 실행하고 호버 · 포커스 · 열린 표면은 보지 않음 | `sharp` 에서 팔레트별 색 조합이나 열린 표면 모서리 회귀 미검출                   | `sharp` 를 `neutral-dark` 밖의 배포 대상으로 정할 때, 또는 표면 반경 토큰을 바꿀 때 |
| Firefox · WebKit                             | Chromium 만 내려받아져 있음                                                                                                                                                                                                                                                                                                                          | 엔진별 렌더링 차이 미검출                                                        | 브라우저 지원 범위를 확정할 때                                                      |
| 쇼케이스에 없는 플로팅 변형                  | `DropdownMenuCheckboxItem`, `Select`의 `item-aligned` 위치와 긴 목록 스크롤, `Combobox` 빈 결과, 태그 추가 행(검색어 입력 뒤에만 나타남), 토스트 `action` · `cancel` 버튼과 `error` · `warning` 유형, 위 · 왼쪽으로 뒤집혀 열리는 표면은 쇼케이스에 배치되지 않았거나 이번 상태 목록에 넣지 않음                                                     | 해당 변형의 배치 · 행 높이 · 시각 회귀 미검출                                    | 그 변형을 화면에 쓸 때 `FLOATING_TARGET`에 등록                                     |
| 메뉴 키보드 탐색                             | 화살표 · `Home` · `End` · 문자 탐색, 하위 메뉴 열기는 Radix 기본 동작이라 단언하지 않음                                                                                                                                                                                                                                                              | 메뉴 항목 감싸기를 바꿀 때 키보드 탐색 회귀 미검출                               | 메뉴 항목 구조를 바꿀 때                                                            |
| 굵은 포인터의 호버 표면                      | `Tooltip` · `HoverCard`는 터치에서 열리지 않음(Radix 동작). `hasTouch` 에뮬레이션에서 대체 경로를 검증하지 않음                                                                                                                                                                                                                                      | 터치 기기에서 툴팁 정보에 접근할 방법이 없음                                     | 터치 기기 지원 범위를 정할 때                                                       |
| 토스트 레이아웃 경계 `600px`                 | sonner는 `600px` 이하에서 전폭 모바일 배치로 바뀜. `380` · `768`만 실행하고 `600` · `601`은 실행하지 않음                                                                                                                                                                                                                                            | 경계 폭에서 여백 · 폭 회귀 미검출                                                | 토스트 배치를 바꿀 때                                                               |
| RTL 레이아웃의 플로팅 표면                   | `/ai-workbench` 방향 전환(`RTL`) 뒤 표면 정렬 · 행 아이콘 순서를 검증하지 않음                                                                                                                                                                                                                                                                       | RTL 에서 `align='start'` 표면 위치 회귀 미검출                                   | RTL 지원 범위를 정할 때                                                             |
| 플로팅 폭의 폰트 의존                        | 툴팁처럼 글자 폭으로 크기가 정해지는 표면의 폭이 시스템 폰트에 따라 달라짐. 뷰포트 안 배치 단언은 폭과 무관하지만, 폭이 정수가 되는 폰트에서는 반올림 넘침을 재현하지 못함                                                                                                                                                                           | 다른 폰트 환경에서 `collisionPadding` 회귀가 숨을 수 있음                        | Linux CI 에서 기하 단언을 실행할 때                                                 |
| 쇼케이스에 없는 모달 변형                    | `Sheet`의 `top` · `bottom` 방향, `SheetFooter` · `DrawerFooter`, `Command`를 `Dialog` 안에 둔 팔레트, 이미지 1장짜리 `ImageLightbox`, 같은 행에 `Input`과 `Button`을 둔 모달 폼은 쇼케이스에 배치된 곳이 없어 열 수 없음                                                                                                                             | 해당 변형의 배치 · 푸터 방향 · 행 높이 회귀 미검출                               | 그 변형을 화면에 쓸 때 `MODAL_TARGET`에 등록                                        |
| 영역보다 넓은 라이트박스 이미지              | 쇼케이스 이미지의 고유 폭이 `800px`이라 `1440` 이상에서 이미지가 영역을 채우지 않음. 버튼과 겹치지 않는지는 이미지가 놓이는 영역의 경계로 단언하고, 큰 이미지가 실제로 그 경계에서 멈추는지는 `380` · `768`에서만 확인됨                                                                                                                             | 큰 화면에서 큰 이미지의 `max-w-full` 회귀 미검출                                 | 고유 폭이 `1024px`보다 큰 이미지를 쇼케이스에 넣을 때                               |
| 삭제 확정 뒤 포커스                          | `CommentThread` · `LogFeed`에서 삭제를 확정하면 연 버튼이 있던 행이 사라져 포커스가 `body`로 감. `Escape`로 닫는 경로의 복귀만 단언                                                                                                                                                                                                                  | 삭제 뒤 키보드 사용자의 위치 상실                                                | 목록 컴포넌트의 삭제 후 포커스 정책을 정할 때                                       |
| Safari 의 클릭 포커스                        | Safari 는 마우스 클릭으로 버튼에 포커스를 주지 않아 `Trigger` 없는 모달은 연 요소를 알 수 없음. Chromium 에서만 검증                                                                                                                                                                                                                                 | Safari 에서 마우스로 연 모달을 닫은 뒤 포커스가 `body`에 남음                    | 브라우저 지원 범위를 확정할 때                                                      |
| `MediaImage` 하이드레이션 전 실패의 `subSrc` | 서버 렌더링되는 `subSrc` 사용처가 없어 폴백 전환은 E2E 로 확인하지 못함. 실패 표시와 같은 `handleError` 분기                                                                                                                                                                                                                                         | 하이드레이션 전 실패에서 `subSrc` 전환 회귀 미검출                               | `subSrc` 를 서버 렌더링 화면에 쓸 때                                                |
| `MediaImage` 재요청 방식의 엔진 차이         | 같은 주소를 `src` 에 다시 넣어 이벤트를 다시 받는 동작을 Chromium 에서만 확인                                                                                                                                                                                                                                                                        | Firefox · WebKit 에서 실패 표시 전환 미검증                                      | 브라우저 지원 범위를 확정할 때                                                      |
| ScrollbarToc 문서 높이 불변 이동             | 문서 높이가 그대로인 채 본문만 밀리면 인디케이터 화면 위치가 다음 재계산까지 낡은 값으로 남음(클릭 이동은 정확)                                                                                                                                                                                                                                      | 인디케이터 표시 위치가 실제 비율과 어긋남                                        | 위치 변화 감지를 넣기로 할 때                                                       |
| `fitted` 탭 바 가로 스크롤 조작              | `380px` `/developer-portal` 에서 넘친 탭 바를 스크롤하거나 잘린 탭을 선택하는 동작은 검증하지 않음(한 줄 유지와 넘침 없음만 단언)                                                                                                                                                                                                                    | 넘친 탭 접근 회귀 미검출                                                         | 탭 바 넘침 표시를 넣기로 할 때                                                      |
| ScrollbarToc 문서 끝 클릭 기억의 중단 경로   | 클릭한 항목의 부드러운 스크롤이 문서 끝에 닿기 전에 사용자가 다른 곳으로 스크롤하면 기억이 남아, 나중에 문서 끝에 닿을 때 마지막 헤딩 대신 그 항목이 활성일 수 있음. `reducedMotion: 'reduce'`에서만 실행해 중단 경로를 재현하지 않음                                                                                                                | 드문 순서에서 문서 끝 활성 항목이 마지막 헤딩과 다름                             | 사용자 입력(휠 · 터치 · 키)으로 기억을 지우기로 할 때                               |
| 쇼케이스 내보내기 툴팁                       | `/media-studio` `현재 보정값으로 내보내기` 툴팁은 트리거가 문서를 불러오기 전 `disabled`라 열리지 않아 플로팅 대상에 없음. 같은 `TooltipContent`(`collisionPadding` `8`)와 같은 바 오른쪽 배치                                                                                                                                                       | 그 툴팁에만 준 배치 prop 회귀 미검출                                             | 문서를 불러온 상태를 E2E 로 만들 때                                                 |
| ScrollbarToc `contentKey` 변경 경로          | 다시 그리기 유지는 `ResizeObserver`(문서 높이 변화)와 창 `resize` 경로로 검증. `contentKey` 변경은 같은 `mountToc`를 거치지만 이펙트를 다시 실행하는 경로라 따로 단언하지 않음                                                                                                                                                                       | 이펙트 재실행 사이 한 프레임 동안 인디케이터가 없는 구간의 회귀 미검출           | `contentKey`를 바꾸는 화면을 추가할 때                                              |
| 기본 변형 Pagination 히트 영역 겹침          | 쇼케이스에 기본 변형(`28px` `icon-sm` 링크, `gap-1`) 페이지네이션이 없어 측정 불가. 중심 거리 `32px`이라 `44px` 확장이 이웃 링크와 겹침                                                                                                                                                                                                              | 굵은 포인터에서 링크 가장자리를 누르면 이웃 페이지로 이동                        | 기본 변형 페이지네이션을 화면에 쓸 때                                               |
| 히트 런의 `1px` 과대 측정                    | 경계가 반 픽셀에 놓이면 `elementFromPoint`가 양쪽 경계를 모두 포함해 런이 실제보다 `1px` 길 수 있음. `::after` 사용 크기 단언을 함께 두어 크기 부족은 잡지만 `1px` 겹침은 못 잡을 수 있음                                                                                                                                                            | 이웃 히트 영역이 `1px` 겹치는 회귀 미검출                                        | 히트 측정 정밀도가 문제 될 때                                                       |
| Editor 다시 실행 후 선택 영역                | 히스토리는 편집 직후 커서 하나만 기록해 서식 재적용 후 선택 범위가 커서로 접힘. 현재 동작을 그대로 단언                                                                                                                                                                                                                                              | 굵게 다시 실행 후 같은 범위를 연달아 서식할 수 없음                              | 히스토리에 선택 범위를 기록하기로 할 때                                             |
| Editor IME 조합 중 Undo                      | 한국어 조합 입력은 Playwright 로 재현이 불안정해 생략                                                                                                                                                                                                                                                                                                | 조합 중 단축키 처리 회귀 미검출                                                  | IME 처리 코드를 바꿀 때                                                             |
| VirtualScroll 썸 드래그 · 트랙 클릭, 창 모드 | 로드맵 범위(드래그 관성 · 휠 · 표시 토글) 밖                                                                                                                                                                                                                                                                                                         | 썸 드래그 비율 · 트랙 클릭 부드러운 이동 회귀 미검출                             | 썸 조작을 바꿀 때                                                                   |
| 프레임워크 무관 CSS 포커스 표시              | `packages/css`의 `.sp-*` 컨트롤은 쇼케이스에 쓰이지 않아 `focus-indicator.e2e.ts`가 덮지 않음. 2026-12-04 수정은 저장소 밖 스크래치 페이지에서 계산 스타일로만 확인                                                                                                                                                                                  | `.sp-*` 포커스 표시 회귀 미검출                                                  | `.sp-*` 컨트롤을 렌더링하는 검증 페이지를 만들 때                                   |
| 상태가 있는 포커스 조합                      | 라우트 순회는 처음 상태에서만 포커스함. 오류(`aria-invalid`) 상태 `Input` · `Textarea`, 켜진 `Toggle`(바 밖 크기), 기본 변형 `ButtonGroup`, 포커스 가능한 `.sp-btn-group`은 쇼케이스 순회에서 닿지 않아 단언되지 않음(오류 입력은 `invite-dialog-invalid` 기준 이미지에만 담김)                                                                      | 상태 색이 포커스 색을 이기는 회귀 미검출                                         | 그 상태를 순회 경로에 둘 때(예: 오류를 띄운 뒤 순회)                                |
| 포커스 표시의 실제 가시성                    | 계산 스타일만 봄. 조상의 `overflow`가 바깥 아웃라인을 잘라 화면에 보이지 않는 경우, 링 · 테두리 색이 배경과 대비가 낮은 경우는 판정하지 않음                                                                                                                                                                                                         | 스타일은 있으나 보이지 않는 포커스 표시 미검출                                   | 포커스 표시 대비 기준(WCAG 2.4.11)을 도입할 때                                      |
| 실제 기기 터치                               | 터치는 Chromium CDP 합성 제스처로만 검증(`preventFling`)                                                                                                                                                                                                                                                                                             | iOS Safari · Android 의 관성 플링, 스크롤 체이닝 차이 미검출                     | 모바일 브라우저 지원 범위를 확정할 때                                               |
| 가로 트랙패드 휠(`deltaX` 우세)              | 세로 휠 변환만 검증                                                                                                                                                                                                                                                                                                                                  | 트랙패드 가로 스크롤 처리 회귀 미검출                                            | 휠 변환 조건을 바꿀 때                                                              |
| 터치 패스스루의 `preventDefault` 경로        | 기록은 `data-dragging` 변화와 포인터 이벤트 순서로 JS 드래그 진입을 판별. `touchmove` 의 `preventDefault` 여부는 직접 관찰하지 않고 `pointercancel` 발생(브라우저 패닝 시작)과 실제 스크롤로 간접 확인                                                                                                                                               | 드래그 상태를 건드리지 않고 네이티브 스크롤만 막는 회귀는 스크롤 단언으로만 잡힘 | 터치 처리에 `touchmove` 리스너를 추가할 때                                          |
