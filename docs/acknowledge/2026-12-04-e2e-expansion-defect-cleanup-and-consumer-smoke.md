# 2026-12-04 — 남은 결함 정리 · E2E 범위 확장 · 패키지 묶음과 외부 소비자 검증 결정 기록

## 대상 파일

- 결함 수정: `packages/shadcn/components/*`(`button`, `button-group`, `toggle`, `calendar`, `carousel`, `message-scroller`, `log-feed`, `slider`, `checkbox`, `radio-group`, `switch`, `input`, `textarea`, `link-group`, `tabs`, `navigation-menu`, `command`, `scrollbar-toc`, `toast`, `tooltip`, `select` 외), `packages/shadcn/internal/{touch-target,use-opener-focus}.ts`, `packages/css/components.css`, `scripts/build-tokens.ts`(생성물 `packages/css/tokens.css`), `packages/shadcn/components.json`
- E2E: `apps/showcase/e2e/**`(지원 모듈 `support/{overlay,modal-targets,floating-targets,toast,radius,focus,geometry,navigation,interaction,constants}.ts`와 스펙 27개 파일, 기준 이미지 295장)
- 패키지 묶음 · 소비자 검증: `scripts/pack-packages.ts`, `scripts/consumer-smoke.ts`와 각 단위 테스트, `fixtures/consumer-next/**`, `.github/workflows/ci.yml`

## 리포트

사용자 지시(2026-12-04)는 "E2E 범위 확장과 남은 결함 정리를 모두 끝낸 뒤 마지막에 패키지 `.tgz`를 만든다"였습니다. 쇼케이스 빌드와 Playwright는 한 번에 한 에이전트만 실행할 수 있어 단계를 직렬로 진행했습니다(결함 정리 → `components.json` → 모달 → 플로팅 → `sharp` → 독립 리뷰 2건 → 리뷰 반영 → 일관성 결함 → 패키지 묶음 · 소비자 검증 → 소비자 검증 리뷰와 반영). 이 문서는 그 단계들의 결정과 근거를 주제별로 모으고, 사용자 확인이 필요한 항목은 마지막 절에 분리합니다. 검증하지 못한 항목은 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 6절과 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절에 있습니다. 이 라운드로 앞선 `docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`의 일부 서술이 해소됐고, 그 문서의 해당 항목에 해소 표시와 이 문서로의 안내를 달았습니다.

## 1. 진행 방식과 범위

1. 루트 `package.json` · `tsconfig.json` · `bun.lock` · `.gitignore` · `.prettierignore` · `scripts/verify-system.ts` · `scripts/build-tokens.ts` · `docs/PROCESS.md`와 생성 파일(`packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, `docs/tokens.json`)은 메인 세션만 고쳤습니다. 각 단계가 이 파일들의 변경이 필요하다고 보고하면 메인 세션이 적용했습니다(`sharp` 토큰 수정, 루트 스크립트 `pack:packages` · `test:consumer` 추가).
2. 저장소는 여전히 Git 저장소가 아닙니다. `git init` · 커밋 · 푸시 · `publish`는 실행하지 않았습니다. 형제 저장소와 `vendor/`는 읽기 전용으로 다뤘습니다.
3. Phase 7(원본 프로덕트 역이식)은 범위 밖입니다(`docs/feedback/2026-12-04-sharpening-is-the-goal-not-source-product-update.md`).
4. 단언은 약화하지 않았습니다. 허용 오차는 `0`이고, 반복 단언 앞에는 요소 개수 하한이나 정확한 개수를 먼저 단언해 "요소 0개면 통과"하는 경로를 없앴습니다. 결함을 고칠 때마다 수정 전 빌드에서 새 스펙이 실패하는 것을 재현해 판별력을 확인했습니다. 앞선 실행이 고친 모달 결함 6건은 Git이 없어 수정 전 소스로 되돌릴 수 없어 이번에 재현하지 않았고, 현재 빌드에서 회귀 스펙이 통과하는 것만 확인했습니다.

## 2. 터치 영역 방식

1. **중앙 정렬 `--sp-dim-touch-min`(`44px`) 정사각형 `::after`**: 굵은 포인터(`pointer-coarse`)에서만 28px 이하 아이콘 버튼 중앙에 44px 정사각형 `::after`를 둡니다. 공용 상수는 `packages/shadcn/internal/touch-target.ts`의 `COARSE_POINTER_TOUCH_TARGET`이며 12곳이 씁니다(2회 이상이라 공통화). 근거는 기존 `pointer-coarse:after:-inset-2`가 모자랐다는 실측입니다. 절대 위치 `::after`의 `inset` 기준은 테두리 박스가 아니라 패딩 박스라 `1px` 테두리가 있으면 한 변이 `2px`씩 줄어, `icon-xs` `38px` · `icon-sm` `42px` · `Carousel`/`Calendar` `38px` · `Dialog`/`Sheet`/`Drawer` 닫기 `40px` · `Attachment` 제거 `36px`였습니다. 크기별 `-inset`을 다시 계산하는 대신 크기와 테두리에 무관한 정사각형으로 통일했고 이미 있던 토큰을 그대로 씁니다. `::after`의 `translate` 변수는 Tailwind `@property`(`inherits: false`)라 버튼의 `active:translate-y-px`와 섞이지 않습니다(빌드 CSS에서 확인).
2. **확장이 없던 버튼도 범위에 포함**: `MessageScroller` 최신 메시지 이동 버튼(`28px`)과 `Toaster` 닫기 버튼(`20px`). 아이콘 버튼이 아닌 `Markdown` 헤딩 앵커 링크(`14px`)와 `Checkbox`/`Radio`(`16px`)는 제외했습니다. `packages/css`의 `.sp-btn[data-size='icon*']::after`도 같은 방식으로 바꿨습니다.
3. **이웃 겹침**: 나란히 놓인 `24px` 버튼(`CommentThread` 수정 · 삭제, `Carousel` 이전 · 다음)은 뒤 버튼의 확장 영역이 앞 버튼의 보이는 부분을 덮었습니다. 굵은 포인터에서만 `gap-5`(`COARSE_POINTER_ICON_XS_ROW_GAP`)를 주어 중심 거리를 `44px`로 맞췄습니다. `/ai-workbench` 첨부 칩 묶음은 사용처가 한 곳이라 상수로 빼지 않고 `pointer-coarse:gap-y-4`를 인라인했습니다. 규칙은 `docs/ai/RULES.md` 7절에 있습니다.
4. **이웃 겹침 단언은 `max(|dx|, |dy|) >= 44`**: 28px 이하 버튼 모든 쌍의 중심 거리 가로 · 세로 중 큰 값이 `44` 이상인지 봅니다. 정사각형 전체를 스캔하면 정확히 `44px`로 맞닿은 묶음에서도 픽셀 스냅 때문에 `1px` 줄이 겹쳐 나와 허용 오차 없이 쓸 수 없었습니다.
5. **히트 영역 측정은 두 방식을 함께**: `elementFromPoint`로 가로 · 세로 연속 히트 구간을 재는 방식(이웃에 가려지는지, 잘리는지)과 `::after` 사용 크기 단언입니다. 반 픽셀 경계에서 히트 구간이 `1px` 과대 측정될 수 있어 사용 크기 단언이 크기 부족을 보완합니다.
6. **`MessageScroller`는 굵은 포인터 전용이 아니라 항상 `pb-13`(`52px` = 버튼 오프셋 `12` + 버튼 `28` + 간격 `12`)**: 보이는 버튼이 마지막 `Questionnaire` 선택지를 가리는 것도 RULES 위반이라, 보이지 않는 터치 영역만 피하는 수정으로는 부족했습니다. 목록이 내용 높이로 늘어나는 `/ai-workbench` `380` · `768`에서 페이지가 `40px` 길어져 기준 이미지 10장을 다시 만들었습니다.
7. **접힌 토스트의 뒤쪽 내용은 `pointer-events: none`**: `opacity: 0`으로 숨은 뒤쪽 토스트의 닫기 버튼이 탭을 받아 읽지 않은 토스트가 닫혔습니다. 펼친 더미에서는 `pointer-events: auto`를 단언합니다.

## 3. `ScrollbarToc` 활성 판정과 문서 끝 처리

1. **판정식은 클릭 이동 목표와 같은 식**: 각 헤딩의 목표를 `min(readDocumentOffsetTop(heading) - scrollOffset, 최대 스크롤)`로 두고 `목표 <= window.scrollY`인 마지막 헤딩을 활성으로 봅니다. 클릭한 항목이 곧 활성이 되는 일관성이 이 식에서 나옵니다. 매 `requestAnimationFrame`마다 현재 `offsetTop`을 읽으므로 문서 높이가 그대로인 채 본문만 밀려도 다음 스크롤부터 맞습니다.
2. **문서 끝 처리**: 처음 구현(최대 스크롤을 모르는 판정)은 `/tech-blog`의 `1440` 1개, `2560` 3개, `3840` 5개 헤딩에서 활성이 될 수 없었고 `3840x2160`에서는 표시가 한 번도 나타나지 않았습니다(독립 리뷰 지적, `docs/bug/2026-12-04-scrollbar-toc-active-unreachable-headings.md`). 이전 E2E는 문서 끝에 뷰포트 높이의 빈 블록을 덧붙여 이 조건을 가렸습니다. 목표를 최대 스크롤로 제한해 문서 끝까지 스크롤하면 마지막 헤딩이 활성이 되게 했고, 닿지 못하는 항목을 클릭하면 그 헤딩을 `ref`에 기억해 문서 끝에 머무는 동안 그 항목을 활성으로 둡니다.
3. **기억 해제는 "문서 끝에 한 번 닿은 뒤 끝을 벗어남"**: 부드러운 스크롤 도중에 기억이 지워지지 않게 하기 위해서입니다. 이미 문서 끝에 있을 때 클릭하면 `scroll` 이벤트가 없으므로 클릭 핸들러가 다음 프레임 판정을 직접 예약합니다.
4. **표현**: 활성 버튼에 `data-active='true'`와 `aria-current='location'`(RULES 9절 표에 반영)을 두고, 시각은 색만 바꿉니다(접힌 막대 `--sp-foreground`, 펼친 라벨의 활성 글자 `--sp-foreground`). 크기 · 위치 · 테두리는 그대로이고 전환은 기존 인디케이터 `150ms` 감속을 따르며 `prefers-reduced-motion`에서는 즉시 바뀝니다. `h1`은 비활성 톤이 이미 `foreground`라 접힌 막대만으로는 구분되지 않지만 명세에 "비활성 톤 유지"가 있어 바꾸지 않았고, 펼친 라벨과 `aria-current`로 구분됩니다.
5. **스크롤 중 React 리렌더 `0`회**: `rAF`로 묶어 DOM 속성만 고칩니다. 리렌더 수는 전역 커밋 수가 아니라 `ScrollbarToc` 파이버 단위로 셉니다(`/tech-blog`는 `CommentThread` 지연 활성화 등으로 다른 커밋이 생김). 최소 React DevTools 훅이 `containerRef` · `contentKey` props를 가진 파이버를 찾고 이전 커밋과 다른 파이버이면서 `PerformedWork` 플래그가 있을 때만 렌더로 세며, 탭 전환으로 렌더 수가 늘어나는 양성 대조를 함께 둡니다.
6. **`buttonTopOffset` 제거**: `scrollbar-toc@1.0.3`이 `ButtonOptions` 타입에만 선언하고 `dist/index.js` · `dist/index.cjs` 어디에서도 읽지 않아 래퍼 props · 명세 · `CHANGELOG.md`에서 지웠습니다. 쇼케이스에 쓰는 곳이 없었고 동작 변화는 없습니다.

## 4. 메뉴 행 높이

1. **메뉴 · 목록 행은 `h-7`(`28px`) + `leading-none`**: `DropdownMenuItem` · `CheckboxItem` · `RadioItem`, `ContextMenuItem`, `MenubarItem`, `SelectItem`, `Combobox` 옵션, `ArticleFilter` 태그 행. 기존에는 `py-1.5` 패딩과 내용 높이의 합으로 같은 메뉴 안에서도 `24` · `26` · `28` · `32px`로 갈렸습니다. `28px`은 `Kbd`(`20px`)가 들어가도 위아래 `4px`이 남는 가장 작은 컴팩트 토큰(`CONTROL_HEIGHT_COMPACT_PX`)이고 `SelectItem`과 라디오 항목이 이미 쓰던 높이입니다.
2. **`Command` 항목과 `NavigationMenu` 드롭다운 링크도 같은 행**: 플로팅 단계는 이 둘을 범위 밖으로 두고(각각 모달 기준 이미지 4장과 드롭다운 기준 이미지 4장이 바뀌므로) 결정을 넘겼고, 일관성 단계에서 `Command` 항목을 `h-7 items-center leading-none`(`Kbd`가 있는 행 `32px` → `28px`)으로, 드롭다운 링크를 `h-7 justify-start`(가운데 정렬 · `32px` → 왼쪽 정렬 · `28px`)로 바꿨습니다. 쇼케이스 드롭다운의 `gap-1`과 링크 `px-2.5`는 유지했고, 바에 놓인 트리거 · 최상위 링크 셀은 그대로입니다.
3. **행 높이 공용 단언** `expectFixedHeightRows`는 `e2e/support/geometry.ts`에 두었습니다(플로팅과 모달 스펙이 함께 씀).
4. **`Tooltip`만 `collisionPadding` 기본값 `8`**(`TOOLTIP_COLLISION_PADDING_PX`): 화면 끝 트리거의 툴팁이 Floating UI의 소수 폭 반올림 때문에 뷰포트 밖으로 `0.140625px` 나갔습니다. 메뉴와 팝오버는 화면 끝 트리거와 표면 끝을 맞추는 배치(`align='end'`)가 의도이고 폭이 정수라 넘치지 않아 주지 않았습니다. 소비자는 prop으로 덮어쓸 수 있습니다.
    - 이후 변경: `docs/bug/2026-12-05-floating-surface-viewport-edge-margin.md`(모든 떠 있는 표면 기본 `8`)
5. **`Select`의 트리거 최소 폭은 테두리를 가진 표면에**: `min-w-(--radix-select-trigger-width)`가 테두리 안쪽 뷰포트에 걸려 목록이 트리거보다 `2px` 넓었습니다. `popper` 모드에서 `SelectContent` 표면으로 옮겼습니다. 목록 정렬 기대는 표면별로 다릅니다(`Select`는 트리거와 폭이 같아야 하고 `Combobox` · `DatePicker` · 태그 필터는 트리거보다 좁지 않으면 됨).
6. **토스트 쌓임**: sonner는 `data-styled='true'`일 때만 뒤쪽 내용을 숨기는데 `Toaster`가 `unstyled`라 그 규칙이 빠져 뒤쪽 글자가 비쳤습니다. 같은 규칙(`[&[data-expanded=false][data-front=false]>*]:opacity-0`)을 토스트 클래스에 옮겼습니다.

## 5. 포커스 한 줄

1. **하나의 선만 그린다는 원칙에서 세 패턴으로 정리**: (a) 테두리가 네 변 보이는 컨트롤은 `outline-none` + `focus-visible:border-ring`, (b) 테두리를 공유하는 셀(바 크기, `TabsTrigger`, `NavigationMenu` 셀, `ToggleGroupItem`, `LinkGroup` 링크, `ButtonGroup` 안 `Button`)은 `outline-none` + 안쪽 `ring-1`이며 옆 테두리 색을 바꾸지 않음, (c) 나머지는 전역 아웃라인(`reset.css`). `AGENTS.md`의 "테두리 컨트롤에 외부 `ring-1` 중첩 금지, 바 셀은 안쪽 링"과 기존 `Button` 패턴에 맞춘 것이며 `docs/ai/RULES.md` 4절에 있습니다.
2. **`Button`의 `focus-visible:border-ring`은 `FRAMED_FOCUS` 상수로 바 밖 크기에만**: 기본 클래스에 두면 바 크기의 옆 테두리가 `ring` 색이 되고 안쪽 링이 겹쳐 두 줄이 됩니다. `focus-visible:border-border` 덮어쓰기는 색 테두리(`destructive`)를 포커스 때 바꾸므로 택하지 않았습니다. `Toggle`도 같은 구조입니다. 따라서 `buttonVariants`에 커스텀 크기를 추가할 때는 `FRAMED_FOCUS`를 포함해야 합니다.
3. **상태 색이 포커스 색을 이기던 문제는 `state:focus-visible:border-ring`으로**: Tailwind v4는 `data-*` · `aria-*` 변형을 `focus-visible`보다 뒤에 내보내 선택된 `Checkbox` · `RadioGroupItem` · `Switch`, 켜진 `Toggle`, `aria-invalid` 입력에서 상태 테두리 색이 이겼습니다.
4. **오류(`aria-invalid`) 필드는 포커스 동안 `ring` 테두리**(`shadcn`의 `Input` · `Textarea` · `Button`과 `.sp-*` 공통): 1px 단일 두께 규칙 안에서 대안은 오류 필드에 포커스 표시가 없는 것뿐이었습니다. 오류 문구와 `aria-invalid`가 오류를 전달합니다. 사용자 확인 항목입니다(9절).
5. **`TabsContent`는 패널 안쪽 `1px` 아웃라인**(`focus-visible:-outline-offset-1`): 박스 그림자 링은 자식 배경에 가려지고 바깥 아웃라인은 `overflow` 부모에 잘립니다. `Command` 검색창은 입력 행의 `focus-within:border-ring`(아래 선)으로, `Combobox` 검색 입력의 아래 선 패턴과 맞췄습니다.
6. **E2E의 "표시"는 포커스가 더한 것**: 자기 휴지 상태 대비 아웃라인, 링(오프셋 `0`, 번짐 `0`, 퍼짐 `> 0`), 자신 또는 가까운 조상 3단계의 테두리 색 변화(`focus-within` 틀), 메뉴 행의 배경 · 투명도 변화입니다. 링 색 비교만 하면 상태 색에 덮인 테두리를 놓칩니다. "테두리가 보인다"는 휴지 상태에서 네 변이 모두 보이는 것으로 정의해, 한쪽 테두리 + 안쪽 링인 바 셀을 한 줄로 셉니다. 키보드로 닿은 `:focus-visible` 요소만 판정하고, 포인터로 연 컨텍스트 메뉴처럼 스스로 포커스를 받는 컨테이너는 건너뛴 뒤 `ArrowDown`으로 이어 갑니다. 호버로만 열리는 표면은 키보드로 닿는 내용이 없어 제외했습니다. 유한 전환(`transition`)이 끝나기를 기다린 뒤 읽는 것은 전체 스위트 부하에서 전환 시작 직전의 투명 값을 읽던 실제 flake를 고친 결과입니다.
7. **한 줄 통일 결과 기준 이미지 30장이 바뀌었습니다**: 예상한 16장(`ai-workbench/command-palette` 4, `developer-portal/getting-started-navigation-menu` 4, `paas-console/deploy-date-picker` 4, `paas-console/incident-sheet` 4)과 예상 밖 14장(`mobile-sidebar-sheet` 2, `gallery-lightbox` 4, `log-feed-lightbox` 4, `invite-dialog-invalid` 4). 예상 밖 14장은 모두 바 `Button` 수정(포커스된 닫기 셀의 `border-l`이 `ring`에서 `border` 색으로, 오류 입력이 `ring` 테두리로)의 결과이고 30장 모두 픽셀 차이 범위와 확대 이미지로 하나씩 검토했습니다.

## 6. `sharp` 토큰 수정

1. **원인**: `scripts/build-tokens.ts`가 반경 · 간격 · 타이포 같은 정적 변수를 색 변수와 같은 규칙 `:root, [data-palette='neutral'][data-theme='dark'] { ... }`에 출력했습니다. 이 선택자는 명시도 `(0,2,0)`이라 `[data-radius='sharp']`(`(0,1,0)`)가 순서와 무관하게 져서 기본 팔레트(`neutral-dark`)에서 `--sp-radius-control`이 `2px`로 남았습니다. `neutral-light` · `warm-*`는 정상이었습니다. 하드코딩 반경이 아니라 토큰 값 결정의 결함이고, `ThemeBar`의 반경 전환이 기본 팔레트에서 효과가 없었을 것입니다.
2. **수정**: 메인 세션이 `buildCssTokens`에서 정적 변수를 별도 `:root { ... }` 규칙으로 분리해 색 규칙 앞에 출력하고 `bun run tokens:build`로 다시 생성했습니다(`:root`와 `[data-radius='sharp']`는 명시도가 같고 뒤에 오는 쪽이 이김). 바뀐 생성물은 `packages/css/tokens.css` 하나이고 `scripts/build-tokens.test.ts`에 회귀 테스트를 더했습니다. 수정 뒤 전체 E2E 1424건(당시 기준)이 통과했습니다.
3. **택하지 않은 대안**: `packages/css/components.css`에서 덮어쓰기. `@layer components` 안이라 레이어 밖 `tokens.css` 규칙을 이기지 못하고, 이기게 만들어도 `theme.css`만 쓰는 shadcn 레지스트리 소비자는 여전히 깨져 증상 가리기가 됩니다. 소비자 검증 템플릿은 `data-radius='sharp'` 전환 시 반경 `0px`을 브라우저에서 단언해 이 경로도 덮습니다.
4. **발견 경위**: `sharp` 단계가 회귀 단언(`sharp` 기하 35건 실패)으로 결함을 재현하고 수정 패치를 격리 복사본에서 검증해 메인 세션에 넘겼습니다. 소유 경로 밖 파일이라 직접 고치지 않고, `components.css` 우회도 하지 않았습니다. 기록은 `docs/bug/2026-12-04-sharp-radius-ignored-in-neutral-dark.md`입니다.

## 7. `sharp` 매트릭스 크기

1. **전체 페이지 스냅샷은 라우트 7 x 뷰포트 5 x `neutral-dark` = 35장**: 반경은 팔레트 · 테마와 독립이라 전체 매트릭스(`sharp` x 프리셋 4종 = 140장)로 두 배 늘리지 않았습니다. 35장은 약 `5.98MiB`입니다. 파일명은 `<뷰포트>--neutral-dark-sharp.png`입니다.
2. **픽셀 비교 전에 `html`의 `--sp-radius-*` 계산값을 단언**: 속성(`data-radius`)만 단언했다면 이 결함을 놓쳤을 것입니다.
3. **기하 단언 70건은 라우트 7 x 뷰포트 5 x 모드 2**: `sharp`는 보이는 모든 요소의 네 모서리 반경이 `0px`이고 예외가 없으며, `micro`는 컨트롤 `2px` · 썸 `1px`이고 `2px` 컨트롤이 1개 이상 있음을 먼저 단언해 모드 구분을 보입니다. 정해진 컨트롤 목록이 아니라 보이는 모든 요소를 훑고, 슬롯 표(`RADIUS_TOKEN_BY_SLOT`)에 있는 컨트롤은 슬롯별 기대 반경과 비교합니다. 새 컨트롤을 만들면 이 표에 등록해야 합니다(RULES 9절).
4. **규칙상 예외는 바 일체형 `Button` 크기(`bar`, `bar-sm`, `bar-icon`)와 `variant='flush'`의 `rounded-none` 하나뿐**이며 기대를 구조 반경 `0px`로 둡니다. 측정에서 빼는 것은 Radix 폼 미러 숨김 입력(그려지지 않음)뿐입니다.
5. **한계**: `sharp` x 다른 팔레트 · 테마 105건, 열린 모달 · 플로팅 · 토스트의 `sharp` 모습, 호버 · 포커스 반경은 측정하지 않습니다(`docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 6-4절).

## 8. 오버레이 캡처 방식

1. **영역 캡처**: 열린 표면 사각형에 사방 `16px` 여백을 더한 영역만 비교합니다(`expectRegionScreenshot`, `OVERLAY_CAPTURE_MARGIN_PX`). 같은 상태를 전체 페이지로 찍으면 `/tech-blog` `1440` 한 장이 약 `170KB`라 상태 수만큼 용량이 커지고 열린 표면의 변화가 큰 이미지 안에 묻힙니다. 영역 캡처는 한 자릿수 이상 작아서 모달 영역 44장(약 `0.67MiB`)과 플로팅 · 토스트 영역 76장(약 `0.47MiB`)을 합쳐도 전체 페이지 140장(약 `26.4MiB`)보다 훨씬 작습니다.
2. **범위**: `380x812`과 `1440x900` x `neutral-dark` · `neutral-light`만 찍습니다. 상태는 모달 10개와 접힌 `Sidebar`(11개 x 4 = 44장), 플로팅 표면 18개와 쌓인 토스트(19개 x 4 = 76장)입니다. 접힌 `Sidebar`는 오버레이가 아니고 의도적으로 레이아웃을 바꾸므로 그림자 · 뷰포트 단언에서는 뺐습니다. 쇼케이스에 배치된 표면은 빠짐없이 목록에 넣었고, 배치되지 않은 변형은 화면에 쓸 때 `MODAL_TARGET` · `FLOATING_TARGET`에 등록하면 자동으로 덮입니다.
3. **키보드로 열기**: 기본 활성화는 포커스 후 `Enter`이고, 포커스 표시가 캡처에 담깁니다. 호버(`Tooltip` · `HoverCard`)와 컨텍스트 메뉴는 대상별로 지정합니다.
4. **캡처 안정화**: 표면과 배경의 유한 애니메이션 종료와 레이아웃 프레임 2개를 기다리고, 창 스크롤 인디케이터의 `data-visible='false'`를 기다립니다. 지연이 있는 표면은 고정 대기 대신 `data-state`(`Tooltip` `delayed-open`, `HoverCard` `open`)를 폴링합니다. 토스트는 가짜 시계를 멈춘 채 띄우고 sonner의 enqueue 타이머만 `16ms`씩 진행해 수명이 흐르지 않게 합니다(그래서 `gotoStableWithPausedClock`이 `navigation.ts`로 올라갔고 멈춘 뒤에는 `rAF`도 멈추므로 `waitForLayoutFrames`를 부르지 않음).
5. **닫기 · 포커스 기대는 Radix 기본 동작**: `Escape`는 트리거(또는 연 요소)로 돌려주고, 바깥 클릭 뒤 포커스는 모달 메뉴와 `Select`는 트리거로, 비모달 표면(`Popover` 계열, `Menubar`, `NavigationMenu`)은 클릭한 곳으로 갑니다(비모달이 포커스를 끌어오면 사용자가 클릭한 곳을 빼앗기므로). 클릭 지점은 페이지 내용을 누르지 않도록 포커스를 받지 않는 고정 탐침(`8px`, 최상위 `z-index`)입니다. `HoverCard`는 포인터가 트리거를 떠나면 스스로 닫혀 클릭이 없어도 통과하던 거짓 통과가 있어, 포인터를 트리거 위에 둔 채 탐침에 이벤트를 보내는 `closeOverlayWithOutsidePressInPlace`로 바꿨습니다(대상의 `closesOnPointerLeave` 필드).
6. **모달 메뉴와 `Select`는 열리면 바깥에 `aria-hidden`을 거는** 탓에 역할 기반 트리거 로케이터가 요소를 찾지 못해, 트리거 로케이터에 `includeHidden: true`를 주고 열기 전에 개수 1개를 단언합니다.
7. **위치 기대값은 Floating UI의 계산식 그대로**: `round(트리거 아래 + 4)`, `round(clamp(정렬 기준, 0, 뷰포트 - 폭))`. 반올림을 모델에 넣어 허용 오차 없이 단언합니다.
8. **모달 단계에서 새로 찾은 결함**: `ImageLightbox` 이전/다음 버튼이 이미지 좌우 가장자리를 `380`에서 `28px`, `768`에서 `12px` 덮었습니다. 이미지 영역 좌우 패딩을 이미지가 2장 이상일 때 `px-14`(`56px` = 가장자리 `12` + 버튼 `32` + 간격 `12`)로 두어 고쳤고, 회귀 단언은 이미지 사각형이 아니라 이미지가 놓이는 영역 경계와 버튼 사이 간격 `12px`을 봅니다(이미지 사각형만 재면 `1440` 이상에서 겹침이 숨어 수정 전에도 통과). 앞선 실행이 고친 닫기 버튼 위치 · 반 픽셀 번짐 · 포커스 복귀(`useOpenerFocus`) · `Escape` 처리 · 카운터 줄바꿈 · 키캡 넘침은 `CHANGELOG.md`와 `docs/bug/2026-12-04-*`에 있습니다.
9. **단계 보고의 목록 누락 보정**: 독립 리뷰가 단계 보고의 "쇼케이스의 떠 있는 표면 15개를 모두 캡처"에서 `Tooltip` 4곳이 빠졌음을 찾았고(그중 프리셋 트리거 툴팁은 오른쪽 끝에 있고 테마 전환 툴팁은 끝에서 `40px`), 3개를 대상에 더했습니다. 내보내기 툴팁은 트리거가 문서를 불러오기 전 `disabled`라 열 수 없어 부채로 기록했습니다.

## 9. `components.json` 결정

1. **`tailwind.css`는 `theme.css`로**: 이 `components.json`이 있는 디렉터리 기준 상대 경로여야 합니다. 저장소 루트 기준(`packages/shadcn/theme.css`)으로 쓰면 shadcn CLI(4.24.0)가 `packages/shadcn/packages/shadcn/theme.css`를 열다가 `ENOENT`로 실패했습니다.
2. **`tsconfig` `paths`는 넣지 않기로 결정**: `add`와 `info`가 이 패키지 안에서 동작하려면 `@shared/ui` 등 6개 `paths`가 필요하지만(스크래치에서 확인), 패키지 소스는 상대 import만 쓰고 파일 단위 `tsc` 빌드는 alias를 다시 쓰지 않으므로 `paths`를 넣으면 alias import가 타입체크를 통과한 채 산출물이 깨져 묶일 수 있습니다. 빌드가 깨지는 지점이 타입체크에서 소비자 설치 단계로 밀리는 셈이라 얻는 편의보다 위험이 큽니다.
3. **대신 쓰는 절차**: 신규 업스트림 컴포넌트는 `packages/shadcn`에서 `bunx shadcn@latest view <name>`으로 원본을 읽어 `docs/ai/EXTENDING-SHADCN.md`의 10단계로 직접 변환하거나, 저장소 밖 스크래치 사본에서 `add`를 실행한 뒤 필요한 파일만 가져와 상대 import로 바꿉니다. 이 저장소 안에서 `add`를 실행하지 않습니다(`-o`는 Sharpening 컴포넌트를 업스트림 원본으로 덮어쓰고, `-o` 없이도 `package.json` 의존성 · `theme.css` 서식이 바뀌며 `package.json` `files`와 `tsconfig` `include` 밖에 `hooks/`가 생김). 업스트림 `radix-nova` 항목은 `cn`을 npm 패키지 `cn`에서 import하므로 변환 때 `../lib/cn`으로 되돌립니다.
4. 파일은 삭제하지 않았습니다. 저장소 코드와 `scripts/build-registry.ts`는 이 파일을 읽지 않고 소비 프로젝트의 `components.json`과도 별개입니다.

## 10. `.tgz` 위치와 소비자 검증 방식

1. **위치와 순서**: `bun run pack:packages`가 저장소 루트 `dist/packages/`(루트 `dist` 규칙으로 Git 무시 대상)에 `.tgz` 3개를 만듭니다. 사용자 지시대로 E2E 범위 확장과 결함 정리를 모두 끝낸 뒤 마지막 단계에서 만들었고 `publish`는 하지 않았습니다. 세 패키지를 `Promise.all`로 병렬 `pack`하며(각 `prepack` 빌드는 자기 패키지 폴더에만 씀) 파일 수는 출력 파싱이 아니라 `Bun.Archive.files()`로 tarball에서 직접 읽습니다. 실행마다 이전 `.tgz`를 `fs.rm`으로 지우고, `pack`이 실패하면 기존 `.tgz`도 사라지므로 다시 실행해야 합니다.
2. **소비자 검증은 `fixtures/consumer-next` 템플릿을 임시 디렉터리로 복사**: 루트 `workspaces` 글롭 밖에 있고 `verify-system.ts`의 검사 대상이 아니지만 `format:check`는 덮습니다. `bun add <tarball 3개>` 외에 `transpilePackages`, `tsconfig` `paths`, 별도 `@source`, 상대 경로 import를 쓰지 않아 문서(`docs/adapters/nextjs-shadcn.md`)가 안내하는 설치 그대로 검증합니다. `node_modules/@sharpening/*`는 심볼릭 링크가 아닌 실제 디렉터리입니다.
3. **빌드 산출물 검사로 `@source` 스캔을 증명**: 패키지 소스에만 나타나는 유틸리티 3개(`rounded-[var(--sp-radius-control)]`, `max-h-[calc(100dvh-2rem)]`, `internal/`에만 있는 `pointer-coarse:after:size-(--sp-dim-touch-min)`)가 빌드 CSS에 있는지 보고, 단위 테스트가 이 3개가 템플릿 소스에 없음을 단언합니다. 토큰은 `var()` 참조가 아니라 정의(`--sp-x:`)를 요구하고, `sharp` 규칙은 최소화가 따옴표를 바꾸는 세 형태를 모두 받습니다.
4. **브라우저 단계는 새 의존성 없이 저장소의 Playwright(`1.65.2`)를 재사용**: `apps/showcase/node_modules/@playwright/test`의 실제 경로를 임시 프로젝트 `node_modules`에 심볼릭 링크하고 그 패키지의 `cli.js test`를 템플릿 자체 설정으로 실행합니다. `scripts/`에서 Playwright를 직접 import하면 Bun의 격리 설치에서 루트 `tsc`가 해석하지 못하고 루트 `tsconfig`는 고칠 수 없어서입니다. 스펙은 `*.e2e.ts`라 `bun test`가 줍지 않고, 템플릿 타입체크와 `next build`가 스펙도 타입체크합니다. `next start`와 Playwright는 `Bun.serve({ port: 0 })`로 고른 빈 포트를 `CONSUMER_BASE_URL`로 받고(없으면 설정이 던져 `3000` 같은 기본 포트로 새지 않음) 서버는 `finally`에서 끕니다. 하이드레이션은 `DialogTrigger`의 `__reactProps$` 키를 폴링한 뒤 클릭해 `Dialog`가 열리는지로 증명합니다.
5. **템플릿은 peer를 미리 선언하지 않음**: 처음 템플릿이 `@sharpening/shadcn`의 npm peer 7개를 자기 `dependencies`로 선언하고 단위 테스트가 그것을 강제해, 패키지 `peerDependencies`의 누락이 가려졌습니다(독립 리뷰 지적, `docs/bug/2026-12-04-consumer-fixture-masks-missing-peers.md`). peer를 지운 `tailwind-merge` · `clsx` 변형 tarball에서 문서 절차대로 만든 소비자는 `next build`가 `Module not found`로 실패했는데 옛 템플릿은 통과했습니다. 이제 템플릿은 `next` · `react` · `react-dom`과 Tailwind · TypeScript 도구만 선언하고(`react`는 모든 패키지의 peer이지만 Next 앱은 항상 직접 선언하며 쇼케이스 핀과 같아야 함), 단위 테스트는 세 패키지의 peer(`@sharpening/*`와 `react` 제외)를 템플릿이 선언하지 않는 것과 목록에 `tailwind-merge` · `react-native`가 있음을 요구합니다. 저장소 쪽 누락은 `scripts/build-registry.ts`가 pack 단계에서 이미 막고(`Package tailwind-merge is imported by a component but missing from peerDependencies`), tarball 쪽 누락은 소비자 빌드가 막습니다. 단, 검사 도구용 tarball 변형 실행은 하니스 옵션으로 추가하지 않고 손으로 한 번 확인했습니다(테스트 전용 코드를 하니스에 넣지 않기 위해).
6. **판별력**: 일부러 깨뜨린 템플릿 4종이 각각 예상한 단계에서 0이 아닌 코드로 끝났습니다(`@sharpening/shadcn/theme` import 제거 → 산출물 검사, `@sharpening/css/components` import 제거 → 브라우저 단계 `.sp-btn` `17px`, 하이드레이션 불일치 → React `#418`, 타입 오류 → 타입체크 `TS2339`). 리뷰 단계에서 `use client` 제거, `@source` 제거, `@sharpening/css` 미설치, `.d.ts` 제거 변형도 각각 실패하는 것을 확인했습니다.
7. **CI**: `ci.yml`의 `verify` 잡이 `Build packages` 다음에 `bunx playwright install --with-deps chromium`(`apps/showcase`)과 `bun run test:consumer`를 실행합니다. 실제 실행기에서는 아직 돌려 보지 않았습니다.
8. **문서 정정 2건**: `docs/adapters/react-native-expo.md`가 존재하지 않는 `scripts/fix-dist-imports.ts`를 가리켜 `packages/native/scripts/build-dist.ts`와 `fixDistImports`로 고쳤고, 같은 문서가 "빌드 전에 `dist/`를 비우지 않는다"고 적었으나 빌드가 매번 비우므로 바로잡았습니다.
9. **패키징 결함은 찾지 못함**: 문서 그대로 설치하면 우회 없이 타입체크, `webpack` 빌드, Tailwind 스캔, `'use client'` 경계, 브라우저 검사가 통과했습니다(웜 캐시 약 11~13초). 리뷰 단계에서 같은 절차가 `bun`, `pnpm 12.6.0`, `npm 11.20.0`에서 peer 자동 설치와 빌드를 통과하고 기본 Turbopack 빌드와 `moduleResolution: nodenext`(컴포넌트 81개 진입점과 `lib/cn`)도 통과함을 손으로 확인했습니다(자동화되지 않음).

## 11. 사용자 확인이 필요한 미결 항목

이전 문서 6절의 항목 중 아래는 그대로 남아 있습니다(번호는 그 문서 기준). 1 공개 배포 여부와 라이선스(해소됨: 2026-12-06 사용자 결정으로 npm 공개 게시와 MIT 확정, 실제 첫 게시는 사용자 작업으로 남음, `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`), 2 레지스트리 호스팅 URL(해소됨: 2026-12-06 사용자 결정으로 npm CDN 주소 사용, jsDelivr 기본과 unpkg 대안, 같은 문서), 3 `CHANGELOG.md`의 `0.1.0` 날짜, 4 Git 저장소화와 원격(해소됨: 초기 커밋 `715ba60`, 원격 `https://github.com/B-HS/Sharpening`, 첫 CI `7560c24`, 기준 이미지는 LFS 없이 일반 추적. 아래는 해소 전 기록: 기준 이미지는 이제 `295`장 약 `33.54MiB`이고 `ci.yml`에 소비자 검증 단계가 늘었음), 5 CI의 시각 회귀 게이트(`@visual`은 이제 `295`건), 8 브라우저 지원 범위, 9 Expo 소비자 시뮬레이션, 10 배지 `0` 규칙 예외의 상위 규칙 반영(해소됨: 2026-12-05 사용자 결정으로 예외를 상위 규칙으로 확정, `docs/ai/RULES.md` 2절에 적혀 있음, `docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md` 사용자 결정 3번). 아래는 이번 라운드에서 새로 생긴 항목입니다.

1. **`@sharpening/native`의 `react-native` peer를 선택으로 바꿀지**: 필수 peer라 `@sharpening/native/tokens`만 읽는 웹 소비자에도 bun이 `react-native`와 의존 트리를 자동 설치합니다(설치와 빌드는 성공, 소비자 검증 템플릿 설치에서 확인). 웹 소비자를 지원 대상으로 본다면 `packages/native/package.json`에 `peerDependenciesMeta { "react-native": { "optional": true } }`를 두는 안이 있으나 React Native 사용자의 peer 계약이 바뀌므로 사용자 결정이 필요합니다. 어댑터 문서 두 곳에 현재 동작이 적혀 있습니다.
2. **오류 필드의 포커스 표시 정책**: 5절 4번. 오류 필드는 포커스 동안 `ring` 테두리를 보입니다(라벨 · 오류 문구는 빨강 유지). 되돌리면 `destructive` 테두리를 복원하는 대신 오류 필드의 포커스 표시가 없어집니다. 이 라운드에서 기준 이미지 `workspace-settings/invite-dialog-invalid` 4장이 이 모습으로 바뀌었습니다.
3. **소비자 검증의 peer 버전이 최신으로 흐르는 것을 받아들일지**: 템플릿이 peer를 선언하지 않아 `lucide-react`, `radix-ui`, `sonner` 등이 범위 안 최신으로 풀립니다(실제 소비자와 같은 결과). 따라서 이 저장소 변경 없이 호환되지 않는 새 버전이 나오면 CI의 소비자 단계가 실패할 수 있고, 이는 의도한 동작입니다. 소비자 단계만 실패하면 먼저 이 가능성을 봅니다.
4. **삭제 확정 뒤 포커스 정책**: `CommentThread` · `LogFeed`에서 삭제를 확정하면 연 버튼이 있던 행이 사라져 포커스가 `body`로 갑니다. `Escape`로 닫는 경로의 복귀만 검증합니다. 목록 컴포넌트의 삭제 후 포커스 위치(다음 행, 목록 컨테이너 등)는 설계 결정이 필요합니다.
5. **터치 기기에서 `Tooltip` · `HoverCard` 정보에 접근하는 방법**: Radix 동작상 터치에서는 열리지 않습니다. 대체 경로를 둘지 지원 범위를 정해야 합니다.
6. **`ScrollbarToc` 문서 끝 기억의 중단 경로(해소됨)**: 2026-12-05 `scrollbar-toc` 워크스페이스 패키지 통합(커밋 `3714a13`)에서 문서 끝 기억을 사용자 입력(wheel, touch, key)이 오면 지우도록 정했고 구현했습니다(`docs/acknowledge/2026-12-05-scrollbar-toc-workspace-package.md`). 아래는 해소 전 기록입니다. 클릭한 항목의 부드러운 스크롤이 문서 끝에 닿기 전에 사용자가 휠 · 터치 · 키로 다른 곳으로 가면 기억이 남아, 나중에 문서 끝에 닿을 때 마지막 헤딩 대신 그 항목이 활성일 수 있습니다. 사용자 입력으로 기억을 지우는 방식을 도입할지 정해야 합니다.
7. **포커스 표시 대비 기준(WCAG 2.4.11) 도입 여부**: 현재 E2E는 계산 스타일만 보므로 조상의 `overflow`가 아웃라인을 잘라 보이지 않는 경우나 낮은 대비를 판정하지 못합니다. 기준을 채택하면 가시성 단언을 추가해야 합니다.
8. **`sharp`를 `neutral-dark` 밖의 배포 대상으로 볼지**: 다른 팔레트 · 테마 105건과 열린 표면 · 호버 · 포커스의 `sharp` 모습을 측정 범위에 넣을지 정해야 합니다.
9. **Linux 실행 전제**: 모달 레이아웃 안정성 46건은 네이티브 스크롤바 폭이 `0`보다 큰 환경을 전제하고 macOS 헤드리스에서만 실행했습니다. Linux CI에서 폭이 `0`이면 그 단언에서 실패하므로 스크롤바가 자리를 차지하는 실행 인자를 줄지 정해야 합니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 7절).

## 12. 이전 문서에서 해소된 서술

`docs/acknowledge/2026-12-04-phase-6-8-9-packaging-e2e-native.md`의 다음 서술은 이 라운드로 사실과 달라져 해소 표시를 달았습니다. 지원 모듈 7개와 JSON 90개(현재 9개와 92개), `ScrollbarToc` 활성 표시 미구현과 `buttonTopOffset` 잔존(6절 6번), `data-radius='sharp'` 미캡처(6절 7번, 부분 해소), `packages/shadcn/components.json`의 경로 문제(6절 13번), 터치 영역 확장 방식(5-2절 16번), 기준 이미지 수와 용량.
