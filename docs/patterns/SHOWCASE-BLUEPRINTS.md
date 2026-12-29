# 8종 실전 시안 블루프린트 (SHOWCASE-BLUEPRINTS)

`R-BMS`의 8종 웹 아키타입, `image-crop-scanner`의 2대 핵심 화면, `bblog` + `scrollbar-toc`의 기술 블로그·마크다운·마이크로 로그 아키타입, 운영 관리 화면의 상세 화면 유형, 그리고 네 칸까지 늘어나는 메모 작업 공간을 `apps/showcase`의 8개 표준 시안으로 통합한 기준 설계도입니다.

## 시안 01 — PaaS 배포·관측 콘솔 (`/examples/paas-console`)

- **계승 아키타입**: `R-BMS` 2열 `AppShell`(접이식 `Sidebar` 256/48px + 모바일 `Sheet` 288px + `Ctrl+B`) + `11-C Metric Overview` + `11-F Query Console` + `11-A Signal List` + `10-10 State Triad`.
- **Server / Client 경계**:
    - **Server (`widgets/paas-console/paas-console.tsx`)**: 페이지 제목과 `Breadcrumb`(`asChild` + `Link`), 4열 헤어라인 KPI 격자(`Progress`, `Chart`), 리소스 할당 `Table`(0값 muted 규칙 적용), 보관 정책 `Empty` 화면을 서버에서 직접 렌더링합니다.
    - **Client 리프 (`features/paas-console/*.client.tsx`, 각 1파일 1컴포넌트)**:
        - `console-shell.client.tsx`: 사이드바 접힘·모바일 드로어 상태만 보유하고 `{children}` 인터리빙으로 서버 본문을 감쌉니다.
        - `console-header-actions.client.tsx`: 실시간 `Toggle`+`Spinner`, 새로고침 `Tooltip`, 인시던트 `Sheet`(`Alert` + `Calendar`).
        - `deployment-explorer.client.tsx`: 리전 `Combobox`, 환경 `Select`, 기간 `ToggleGroup`, `DatePicker`, State Triad 전환 `DropdownMenu`(`Ready` / `Skeleton` / `Alert`+재시도 / `Empty`), 숫자·문자열 인식 정렬 `DataTable`, 클립보드 복사 `ContextMenu`, 합성 `Pagination`.

## 시안 02 — AI Agent 워크벤치 & Trace 디버거 (`/examples/ai-workbench`)

- **계승 아키타입**: `R-BMS` `/ai` 분석 화면 + `/replays/[id]` `Trace Waterfall` + 정밀 인스펙터.
- **Server / Client 경계**:
    - **Server (`widgets/ai-workbench/ai-workbench.tsx`)**: 헤더 타이틀·`Marker`, 초기 시스템·에이전트 `Message` 목록, 서버 렌더링 `CodeBlock`(복사 버튼만 내부 리프 분리), 모델 `HoverCard`, 인스펙터 상세 `Accordion`을 서버에서 생성해 슬롯으로 전달합니다.
    - **Client 리프 (`features/ai-workbench/*.client.tsx`)**:
        - `workbench-toolbar.client.tsx`: LTR/RTL `ButtonGroup` 전환, `Ctrl/Cmd+K` 전역 단축키 리스너 + 키보드 방향키 탐색을 지원하는 `Popover`+`Command` 팔레트.
        - `agent-session-panel.client.tsx`: `DirectionProvider`, `ResizableSplit`, `MessageScroller`, `Bubble`+`Questionnaire`, `Attachment` 제거, 프롬프트 실행 폼(`InputGroup`+`Input`, `Textarea` 제출 시 실제 메시지 및 `Trace` 스팬 동적 추가), `Collapsible` 워터폴.

## 시안 03 — SaaS 워크스페이스 설정·보안·결제 (`/examples/workspace-settings`)

- **계승 아키타입**: `R-BMS` `/settings` + `/admin/builds` Admin CRUD + `react-hook-form` + `zodResolver` + **`380px ~ 3840px` 3열 헤어라인 밀도 격자(`grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 flex-1`)**.
- **Server / Client 경계**:
    - **Server (`widgets/workspace-settings/workspace-settings.tsx`)**: 중복 페이지 헤더 없이 3열 헤어라인 구역(`01 기본 정보·청구`, `02 보안·TOTP·감사 정책`, `03 구성원 권한·실시간 감사 스트림`), 하단 요약 지표(`PLAN TIER`, `CYCLE`, `PRIMARY REGION`), 보안 `Alert`, 감사 `Item` 목록을 서버에서 렌더링합니다.
    - **Client 리프 (`features/workspace-settings/*.client.tsx`, 6개 독립 SFC)**:
        - `workspace-audit-drawer.client.tsx`: 드래그로 닫을 수 있는 하단 `Drawer`에 서버 렌더링 감사 로그 `{children}` 수용.
        - `workspace-general-form.client.tsx`: `workspaceGeneralSchema`(Zod) + `useForm` 기반 검증(`FieldSet`, `FieldGroup`, `Field`, `FieldLabel`, `Input`, `NativeSelect`, `RadioGroup`, `Slider`, 인라인 `FieldError`).
        - `workspace-security-form.client.tsx`: 6자리 `InputOtp`(중간 자리 수정·붙여넣기·검증), `Separator`, `Switch`, `Checkbox`.
        - `workspace-invite-dialog.client.tsx`: `workspaceInviteSchema`(Zod) 검증 후 멤버 목록에 즉시 추가하고 닫히는 `Dialog`.
        - `workspace-delete-dialog.client.tsx` & `workspace-members-card.client.tsx`: 구성원 `Card`(`Avatar`, `Item`, `Badge`)와 파괴적 2차 확인 `AlertDialog`.

## 시안 04 — 정밀 미디어·문서 스튜디오 (`/examples/media-studio`)

- **계승 아키타입**: `image-crop-scanner` 에디토리얼 4코너 레티클 드롭존(`01 / 02 / 03` 피처 스트립) + 다크 캔버스 크롭 프리뷰 + 다중 탭 보정 레일(`SavePanel`).
- **Server / Client 경계**:
    - **Server (`widgets/media-studio/media-studio.tsx`)**: 인스펙터 정적 헤더와 `01 / 02 / 03` 헤어라인 피처 스트립(`STUDIO_HERO_FEATURES`)을 서버에서 렌더링해 슬롯으로 전달합니다.
    - **Client 리프 (`features/media-studio/*.client.tsx`)**:
        - `scanner-studio.client.tsx`: `Menubar` 및 전역 단축키(`Ctrl+O`, `Ctrl+W`, `R`), 로컬 이미지 드래그앤드롭·파일 선택을 지원하는 4코너 `.sp-reticle` `Empty` 드롭존, 실시간 필터·회전이 반영되는 다크 캔버스 `Carousel`+`AspectRatio`, `ContextMenu`, ICC `HoverCard`.
        - `scanner-inspector.client.tsx`: 우측 `ScrollArea` 보정 레일(`Marker` 변경 감지, 색 공간 `ToggleGroup`, `톤 · 선명도` / `회전 · 포맷` `Tabs`, `.range-edge` DNA `Slider`, `PNG` 선택 시 압축 품질 슬라이더 자동 생략).

## 시안 05 — 개발자 포털 & 81종 커버리지 허브 (`/examples/developer-portal`)

- **계승 아키타입**: `R-BMS` `/guide`(`max-w-3xl` 좌측 정렬 문서) + 멀티프레임워크 컴포넌트 포털.
- **Server / Client 경계**:
    - **Server (`widgets/developer-portal/developer-portal.tsx`)**: `NavigationMenu`(`h-sub-bar`), `Breadcrumb`(`asChild` + `Link`), 시맨틱 `Typography`(`h1`, `doc`, `eyebrow`), `Alert`, 프레임워크별 설치 `Tabs` + 서버 `CodeBlock`, FAQ `Accordion`을 서버에서 렌더링합니다.
    - **Client 리프 (`features/coverage-matrix/coverage-matrix.client.tsx`)**: 81종 전체 컴포넌트 실시간 검색 `Input`과 빈 결과 초기화(`Empty`) 및 헤어라인 `Card` 매트릭스만 클라이언트로 분리합니다.

## 시안 06 — 기술 블로그 & 마크다운 스튜디오 (`/examples/tech-blog`)

- **계승 아키타입**: `bblog` 에디토리얼 아카이브·`contentEditable` 마크다운 에디터·댓글 스레드·마이크로 로그 피드·이미지 라이트박스 + `scrollbar-toc` 동적 목차 + 2D 관성 물리 `VirtualScroll`.
- **Server / Client 경계**:
    - **Server (`widgets/tech-blog/tech-blog.tsx`)**: `h-sub-bar` 보조 헤더(`md:w-rail` `256px` 수직 정렬), `Breadcrumb`, 좌측 프로필 레일(`UserCard`, `MediaImage`, `LogInfoList`, `LinkGroup`)을 서버에서 직접 렌더링합니다. 본문 행 우측에는 `lg` 이상에서 보이는 `40px`(`w-10`) 레일(`data-slot='scrollbar-toc-rail'`)을 두어 `ScrollbarToc` 인디케이터가 본문 컨트롤과 겹치지 않게 합니다.
    - **Client 리프 (`features/tech-blog/*.client.tsx`, 각 1파일 1컴포넌트)**:
        - `horizontal-series-strip.client.tsx`: `alwaysVisible` 실시간 토글과 마우스 드래그 스와이프·휠 가로 변환이 적용된 가로 `VirtualScroll` 시리즈 레일.
        - `blog-archive-explorer.client.tsx`: `ArticleFilter`(카테고리·생성형 다중 태그·검색) + `PostCard` 반응형 격자 + `Paginator` 스마트 윈도우 페이지네이션.
        - `markdown-studio-panel.client.tsx`: 아티클 리더(`Markdown` + `ScrollbarToc`)와 분할 실시간 `Editor` 전환 탭.
        - `interactive-community-panel.client.tsx`: `CommentThread`(비밀글·인라인 수정·`AlertDialog` 삭제), `LogFeed`(작성·이미지 첨부), `ImageLightbox` 갤러리.

## 시안 07 — 운영 관리 콘솔과 상세 화면 3종 (`/examples/admin-console`)

- **계승 아키타입**: 시안 01의 `AppShell` + 레코드 상세 · 나누어 보기 · 편집 상세 + 높이와 개수가 같은 나란한 목록 + 사이드바 푸터와 이어지는 하단 바. 행 높이와 상세를 고르는 기준은 `docs/patterns/layouts-and-states.md` 5절입니다.
- **경로**: 운영 개요(`/examples/admin-console`), 회원 목록 · 상세(`/members`, `/members/[memberId]`), 메시지 목록 · 본문(`/messages`, `/messages/[messageId]`), 문서 목록 · 편집(`/documents`, `/documents/[documentId]`). 동적 경로는 `generateStaticParams`와 `dynamicParams = false`로 모두 정적 생성합니다.
- **Server / Client 경계**:
    - **Server (`app/examples/admin-console/**`, `widgets/admin-console/*.tsx`)**: `layout.tsx`가 셸을 한 번만 그려 화면을 옮겨도 사이드바 접힘이 유지됩니다. `admin-pane.tsx`가 모든 화면의 칸(머리 -> 도구 줄 -> 안쪽 스크롤 본문 -> 하단 바)을, `admin-bottom-bar.tsx`가 하단 바를 맡고, 화면별 `*-screen.tsx`가 구역 골격과 정적 행을 서버에서 렌더링합니다.
    - **Client 리프 (`features/admin-console/*.client.tsx`, 각 1파일 1컴포넌트)**:
        - `admin-shell.client.tsx`: 사이드바 접힘 · 모바일 `Sheet` 상태와 고정 높이 셸. `{children}` 인터리빙으로 서버 화면을 감쌉니다.
        - `overview-*.client.tsx`: 집계 기간 `ToggleGroup`에 따라 바뀌는 지표와 서비스별 요청, 나란한 목록 구역, 요청 전체 보기 `Sheet`.
        - `members-*.client.tsx` · `documents-*.client.tsx`: 검색 · `Select` · `ToggleGroup` 필터 바와 정렬 `Table`. 회원 목록은 `Paginator`와 빠른 보기 `Sheet`(`member-quick-view.client.tsx`)를 더합니다.
        - `member-detail-*.client.tsx`: 권한 폼(`react-hook-form` + `zodResolver`), 세션 종료, 이용 정지 `Dialog`, 삭제 `AlertDialog`, 저장 바.
        - `message-*.client.tsx`: 목록 칸과 본문 칸이 함께 쓰는 읽음 · 보관 상태, 하단 바에서 여는 답장 폼.
        - `document-*.client.tsx`: 같은 값을 폼 · JSON · 미리 보기로 바꿔 보는 편집기와 저장 바.
        - `admin-leave-guard.client.tsx`: 저장하지 않은 변경이 있을 때 링크 이동은 `AlertDialog`로, 새로고침과 탭 닫기는 `beforeunload`로 확인합니다.

## 시안 08 — 메모 작업 공간 (`/examples/memo-workspace`)

- **계승 아키타입**: 시안 07의 고정 높이 셸과 나누어 보기 + 본문 옆에 하나만 열리는 옆 칸. 폴더 · 목록 · 본문 · 옆 칸의 네 칸이 폭에 따라 한 칸까지 접힙니다. 폭 기준은 `docs/patterns/layouts-and-states.md` 6절입니다.
- **경로**: 하나(`/examples/memo-workspace`)입니다. 새 메모가 화면 안에서 생기므로 메모별 정적 경로를 두지 않습니다. 메모를 서버에 저장하는 제품에서는 메모마다 경로를 둡니다.
- **Server / Client 경계**:
    - **Server (`app/examples/memo-workspace/page.tsx`, `widgets/memo-workspace/memo-workspace.tsx`)**: 상태 공급자와 셸을 잇습니다.
    - **순수 로직 (`entities/memo/*.ts`)**: 폴더 트리의 줄과 방향키(`memo-tree.ts`), 블록 나누기 · 합치기 · 옮기기(`memo-block.ts`), 줄 비교(`memo-diff.ts`), 찾기와 낱말 나누기(`memo-search.ts`), 폭에 따른 칸(`memo-layout.ts`), 밀기 판정(`memo-swipe.ts`). `apps/showcase/tests/memo-model.test.ts`가 시험합니다.
    - **Client 리프 (`features/memo-workspace/*.client.tsx`, 각 1파일 1컴포넌트)**: 카탈로그에 없는 여섯 가지를 기존 컴포넌트와 토큰으로 조합합니다.
        - 폴더 트리 `memo-folder-tree`: `SidebarNavItem` 위의 `role='tree'`. 줄 `36px`, 단계마다 `16px`, `Tab` 멈춤은 하나이고 방향키로 옮깁니다.
        - 블록 편집 `memo-editor-body` · `memo-block-row` · `memo-block-menu` · `memo-block-handle`: 줄마다 높이가 글을 따르는 `textarea`, `/`로 여는 넣기 메뉴(`Popover` + `listbox`), 끌어서 옮기는 손잡이. 끌기로 하는 일은 손잡이 메뉴와 `Alt` + 위아래 화살표로도 됩니다.
        - 키보드 위 도구 막대 `memo-block-toolbar`: `768px` 이상은 머리 아래 `36px`, 미만은 글을 쓰는 동안 하단 바 자리에 `40px`. 화면 키보드가 올라오면 `visualViewport`로 잰 높이만큼 올려 붙입니다.
        - 목록 밀기 `memo-swipe-row`: 터치에서만 밀리고, 같은 동작이 `ContextMenu`에 있습니다. 닫힌 줄의 버튼은 `inert`입니다.
        - 두 줄 찾기 창 `memo-search-dialog`: `Dialog` + `combobox` · `listbox`, 결과 `56px`, 찾은 낱말은 `bg-signal/20`.
        - 이력 비교 줄 `memo-diff-row`: 더한 줄 `success`, 지운 줄 `destructive`의 시작 쪽 `4px` 선과 `15%` 바탕. 색만으로 알리지 않도록 더하기 · 빼기 아이콘과 숨김 문구를 함께 둡니다.
