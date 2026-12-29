# 패턴 — 레이아웃 및 상태 계약 (Layouts & States)

## 1. 8가지 표준 페이지 레이아웃 (`380px` 모바일 ~ `3840px` 4K UHD 대응)

1. **2단 AppShell (`/examples/paas-console`)**: 좌측 `Sidebar`(`256px` / 접힘 `48px`, 상단 헤더 `h-sub-bar` `40px`) + 우측 풀폭 본문(2단 보조 헤더 `h-sub-bar` `40px`로 좌측 사이드바 헤더와 수평선 단차 `0px` 일치). `2xl:`(`>=1536px`, QHD/UHD)에서는 배포 `DataTable`(`8열`)과 실시간 리소스 쿼터 레일(`4열`)을 좌우 병렬 배치해 고해상도 공백을 없앱니다.
2. **분할 Resizable 워크스페이스 (`/examples/ai-workbench`)**: 데스크톱에서 `lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden`으로 이중 문서 스크롤을 차단하고 `1px`(`w-px`) `ResizableSplit`으로 대화 스트림(`MessageScroller`)과 실행 `Trace` 인스펙터를 분할하며, 내부 선택 카드(`Questionnaire`)는 모바일 1열·태블릿/PC 2열 좌우로 배치합니다.
3. **다단 구역화 설정 격자 (`/examples/workspace-settings`)**: 좌상단 `max-w-xl` 단일 열 방치 대신 `grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-px bg-border flex-1` 헤어라인 격자로 `380px`부터 `3840px`까지 화면 전체를 균형 있게 채웁니다.
4. **특수 캔버스·툴바 워크벤치 (`/examples/media-studio`)**: 데스크톱 뷰포트 높이 구속 + 단일 `Menubar`(`h-sub-bar`, `256px` 스파인 수직선 정렬) + 반응형 16:9 `AspectRatio` 캔버스(`max-w-2xl 3xl:max-w-4xl`) + 우측 `p-0` 파라미터 인스펙터.
5. **다단 에디토리얼 문서·허브 (`/examples/developer-portal`)**: 수직선 정렬 `NavigationMenu`(`h-sub-bar`) + 상단 `xl:grid-cols-12`(문서·코드 `7열` + 가이드·FAQ `5열`) + 하단 `3xl:grid-cols-6` 풀폭 커버리지 매트릭스.
6. **기술 블로그 & 마크다운 스튜디오 (`/examples/tech-blog`)**: `h-sub-bar` 보조 바 + 좌측 프로필·메타 레일(`256px`: `UserCard`, `MediaImage`, `LogInfoList`, `LinkGroup`) + 상단 2D 관성 물리 가로 `VirtualScroll` 시리즈 스트립 + `ArticleFilter`/`PostCard`/`Paginator` + `Markdown`/`Editor`/`ScrollbarToc`(`lg` 이상에서 우측 `40px`(`w-10`) 인디케이터 레일 `data-slot='scrollbar-toc-rail'`을 본문 행의 세 번째 열로 예약) + `CommentThread`/`LogFeed`/`ImageLightbox`.
7. **운영 관리 AppShell + 상세 화면 3종 (`/examples/admin-console`)**: 좌측 `Sidebar`를 공유하는 고정 높이 셸 안에서 칸마다 머리(`h-sub-bar`) -> 안쪽 스크롤 본문 -> 하단 바(`h-sub-bar`)를 둡니다. 나란한 목록(운영 개요), 필터 · 표(회원 · 문서 목록)와 빠른 보기 `Sheet`(회원 목록), 레코드 상세(회원), 나누어 보기(메시지), 편집 상세(문서)를 한 셸에서 보여 줍니다. 상세를 고르는 기준은 5절입니다.
8. **네 칸까지 늘어나는 작업 공간 (`/examples/memo-workspace`)**: `Sidebar`(`256px` / 접힘 `48px`) + 목록(`w-context-panel` `320px`) + 본문 + 옆 칸(`320px`). 옆 칸은 한 번에 하나만 열리고, 폭이 모자라면 6절의 차례로 접힙니다.

## 2. 반응형 스크롤, 2D VirtualScroll 및 Sticky 헤더 모델

- **최상단 주 헤더**: 모든 뷰포트에서 `sticky top-0 z-30`으로 고정하며 **`border-b border-border`만 사용**합니다(`border-y`/`border-t` 금지). 내부 가로 스크롤 영역은 반드시 `overflow-x-auto overflow-y-hidden`으로 잠가 `1px` 세로 스크롤 트랩을 제거합니다. 높이는 모바일 `40px`(`h-header-mobile`), 데스크톱 `44px`(`md:h-header`)입니다.
- **2단 헤더와 좌측 `Sidebar` 헤더 높이 동기화**: 2단 헤더 구조에서 좌측에 `Sidebar`가 붙을 때는 `Sidebar` 상단 헤더와 우측 2단 헤더 모두 `h-sub-bar`(`40px` / `--sp-dim-sub-bar-height`)로 동일하게 맞춥니다.
- **2D 물리 `VirtualScroll`**: 전역 세로 인디케이터(`mode='window'`)와 컨테이너 가로·세로·양방향(`orientation='horizontal' | 'vertical' | 'both'`)을 지원합니다. 모바일 터치는 네이티브 패스스루, 마우스 환경은 휠 가로 변환(양끝 경계에서는 문서 세로 스크롤 통과) 및 `4px` 데드존 + RAF 관성 감쇠 드래그 스와이프를 제공하며, `alwaysVisible` prop으로 스크롤바 상시 표시 여부를 제어합니다.
- **모바일 (`< 768px`)**: 문서 전체 네이티브 스크롤을 사용하며 **주 헤더 1개만 `sticky`**로 고정합니다. 줄바꿈될 수 있는 필터 바·서브 메뉴바·탭 바는 `static`으로 흘려 작은 화면의 본문 가시 영역을 보호합니다.
- **데스크톱 (`>= 768px`)**: 단일 행 서브 바(`Menubar`, `NavigationMenu` 바)에 한해 `md:sticky md:top-header md:z-20`으로 2단까지 중첩할 수 있으며 합산 높이는 `84px`(주 헤더 `44px` + `h-sub-bar` `40px`) 이하로 제한합니다. 고정되는 서브 바에는 `data-sticky-chrome='sub-bar'`를 붙입니다. 서브 바는 상단 보더 없이 `border-b`만 소유해 주 헤더 하단 보더와 겹치지 않게 합니다.
- **앵커 오프셋**: 해시 · 포커스 · `ScrollbarToc` 이동 위치와 `ScrollbarToc` · `VirtualScroll mode='window'`의 트랙 시작은 `@sharpening/css/reset`의 `html` `scroll-padding-block-start` 하나가 정합니다(모바일 `40px`, `768px` 이상 `44px`, 고정 서브 바 `[data-sticky-chrome='sub-bar']`가 있으면 `84px`, `.sp-sub-header`면 `68px`). 고정 주 헤더에 `data-sticky-chrome='header'`, `768px` 이상에서 고정되는 서브 바에 `data-sticky-chrome='sub-bar'`를 붙이고 섹션 · 헤딩에 `scroll-mt-*`를 두지 않습니다(더하면 오프셋이 두 번 들어감, `docs/ai/RULES.md` 5절).
- **문서 끝 레일**: 문서가 창 스크롤되는 페이지는 스크롤 내용의 끝에 `GoToTopRail`을 둬 전역 `GoToTop` 버튼이 마지막 내용을 가리지 않게 합니다. 고정 `Sidebar`가 있으면 본문 열 안 끝에, 데스크톱 높이가 고정된 워크벤치는 `lg:hidden`으로 둡니다(`docs/bug/2026-12-05-go-to-top-covers-end-of-document.md`).
- **고정 높이 셸과 하단 바 (`/examples/admin-console`)**: `Sidebar` 푸터와 페이지 하단 바를 모두 `h-sub-bar`(`40px`)로 두고, `768px` 이상에서 셸을 `md:h-[calc(100dvh-var(--sp-dim-header-height))] md:overflow-hidden`으로 고정해 두 바의 위 선과 아래 끝을 같은 줄에 놓습니다. 스크롤은 머리와 하단 바 사이의 본문에서만 일어납니다. `768px` 미만은 문서 스크롤이고 하단 바와 `GoToTopRail`(`md:hidden`)이 내용 끝에 차례로 옵니다(`docs/ai/RULES.md` 5절).

## 3. 상태 렌더링 순서

데이터를 불러오는 모든 블록은 아래 분기 순서를 고정합니다.

1. **로딩**: 스피너 단독 대신 콘텐츠와 동일한 높이와 열 구조의 `Skeleton`을 그립니다.
2. **오류**: `Alert variant='destructive'` (`role='alert'`) + 재시도 버튼.
3. **빈 상태**: `Empty` + 제목 + 한 줄 설명 + 최대 1개의 `outline sm` 동작 버튼.
4. **결과**: 실데이터 렌더링. 숫자는 `tabular-nums`, 값이 0이면 `text-muted-foreground`로 명도를 낮춥니다.

## 4. 단일 헤더 · `1자` 수직선 정렬 · 패딩 분리 계약

1. **단일 헤더 우선 및 `1자` 수직선 정렬**: 화면당 헤더는 원칙적으로 **단 1개**만 둡니다. 상하 2개 바가 맞닿을 때는 좌측 `md:w-rail`(`256px`), 기본 셀 `xl:w-bar-cell`(`232px`), 우측 액션 `w-20`(`80px`) 열 트랙을 공유해 수직 `1px` 선이 뒤틀림 없이 일직선으로 이어지게 합니다.
2. **외곽 무패딩(`p-0`) + 영역별 내부 패딩**: 카드(`Card`, `article`), 우측 인스펙터 레일, 설정 섹션, `PopoverContent` 내부에 구분선(`border-t`, `border-b`, `Separator`, `TabsList`)이 들어갈 때는 외곽 컨테이너에 `p-4`를 주지 않고 하위 영역별로 패딩을 부여합니다.
3. **바(Bar) 무간격 통합(`gap-0`) · 활성 상하 보더 정합성**: 바 내부 버튼·토글은 `gap-0` 단일 스트립과 `h-full rounded-none border-0`(분할선은 한쪽 `border-s` 또는 `border-e`만 추가)으로 결합하고, 활성 셀이 돌출되지 않도록 부모 바 상하 `1px` `border-border` 안에 수납합니다.
4. **장소별 말단 줄 끝 쪽 선(`border-e`) 판별표**: 아래 '줄 끝 쪽'은 LTR 오른쪽 · RTL 왼쪽입니다. 새 코드는 논리 방향(`border-e`, `last:border-e-0`, `border-s`)으로 쓰고, `TabsTrigger`만 `border-r` · `last:border-r-0` + `rtl:border-l` · `rtl:last:border-l-0` 변형을 유지합니다(`docs/ai/RULES.md` 5절).

| 배치 장소                                                                 | 마지막 요소 줄 끝 쪽 선         | 이유                                                 |
| ------------------------------------------------------------------------- | ------------------------------- | ---------------------------------------------------- |
| 상단 헤더 내비게이션, `Menubar`, `NavigationMenu`, 섹션 오픈 탭 바(`bar`) | 유지                            | 줄 끝 쪽에 빈 바 트랙이 이어지므로 셀 끝을 닫아야 함 |
| 카드·인스펙터 내부 전폭 탭(`TabsList variant='fitted'`)                   | 제거                            | 컨테이너 줄 끝 쪽 보더와 겹쳐 `2px`가 됨             |
| 외곽 보더를 가진 `ToggleGroup` / `ButtonGroup`                            | 제거(`last:border-e-0`)         | 그룹 프레임 보더가 경계를 소유함                     |
| 바 줄 끝 액션 클러스터(헤더 끝 아이콘, 페이지네이션, 툴바 끝 버튼)        | 제거(시작 쪽 `border-s`만 사용) | 뷰포트·바 끝과 맞닿음                                |

5. **이중 보더 금지 (단일 경계 소유)**: 한 경계선 좌표는 반드시 한 요소만 소유합니다. 행 목록은 `last:border-b-0`, 카드 매트릭스는 컨테이너 `border-t border-s` + 셀 `border-e border-b`, 테두리 있는 컨테이너 내부의 `CodeBlock`·`Trace`·`Empty`는 `border-0`로 둡니다.

## 5. 목록 행과 상세 화면 계약 (`/examples/admin-console` 기준)

1. **행 높이와 개수**: 행 높이는 테두리를 포함한 값으로 고정하고, 좌우로 나란히 놓는 목록은 같은 종류의 행만 같은 개수로 둡니다(`docs/ai/RULES.md` 5절).

| 행                          | 높이           | 쓰는 곳                                     |
| --------------------------- | -------------- | ------------------------------------------- |
| 한 줄 행, 표 본문 행        | `36px`(`h-9`)  | 할 일 · 요청 · 세션 목록, 회원 · 문서 표    |
| 두 줄 행                    | `56px`(`h-14`) | 메시지 목록(보낸 사람 + 시각 / 제목)        |
| 속성 행, 표 머리            | `32px`(`h-8`)  | 회원 ID · 가입 경로처럼 이름과 값만 있는 행 |
| 구역 머리, 맺음 바, 필터 바 | `36px`(`h-9`)  | 목록 위의 제목 줄, 목록 아래의 전체 보기 줄 |

2. **상세를 보여 주는 방법**: 아래 표에서 위부터 맞는 것을 고릅니다.

| 필요한 것                                                     | 방법                                                           | 기준 화면                                        |
| ------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------ |
| 목록을 차례로 넘기며 이어서 읽음                              | 나누어 보기(`lg` 이상 두 칸, 미만은 한 칸씩, 본문도 자기 경로) | `/messages/[messageId]`                          |
| 관련 데이터, 여러 값의 수정, 공유할 주소 가운데 하나라도 필요 | 상세 페이지(자기 경로)                                         | `/members/[memberId]`, `/documents/[documentId]` |
| 목록을 떠나지 않고 핵심 속성만 확인                           | 빠른 보기 `Sheet` + 상세 페이지 링크                           | `/members`의 빠른 보기                           |

3. **상세 페이지의 머리**: 첫 칸은 목록으로 돌아가는 링크, 다음은 위치 표시(`Breadcrumb`)나 제목이고, 이전 · 다음 레코드 이동과 더보기는 줄 끝 쪽 셀에 둡니다. 화면의 `h1`은 하나입니다.
4. **편집 상세의 저장 바**: 하단 바 시작 쪽에 저장 상태, 줄 끝 쪽에 되돌리기 · 저장 셀을 둡니다. 저장 버튼은 화면에 하나뿐이고 변경이 있을 때만 활성입니다. 저장하지 않은 채 떠나면 확인합니다(`docs/ai/RULES.md` 7절).

## 6. 네 칸 작업 공간의 접힘 계약 (`/examples/memo-workspace` 기준)

본문은 언제나 `480px` 이상을 지킵니다. 모자라면 아래 차례로 한 칸씩 접고, 옆 칸을 닫으면 되돌아옵니다. 계산은 `entities/memo/memo-layout.ts` 한 곳에 있습니다.

| 옆 칸을 연 폭       | 옆 칸이 없는 폭    | 사이드바 | 목록               | 옆 칸                     |
| ------------------- | ------------------ | -------- | ------------------ | ------------------------- |
| `1376px` 이상       | `1056px` 이상      | `256px`  | 보임               | 칸 `320px`                |
| `1168px` ~ `1375px` | `848px` ~ `1055px` | `48px`   | 보임               | 칸 `320px`                |
| `848px` ~ `1167px`  | -                  | `48px`   | 본문과 번갈아 보임 | 칸 `320px`                |
| `768px` ~ `847px`   | `768px` ~ `847px`  | `48px`   | 본문과 번갈아 보임 | `Sheet`(덮음)             |
| `768px` 미만        | `768px` 미만       | 한 화면  | 한 화면씩 앞뒤로   | `Drawer`(아래에서 올라옴) |

- 옆 칸은 하나입니다. 두 번째 것을 열면 앞의 것을 바꿉니다.
- 편집 이력처럼 목록을 대신하는 화면은 옆 칸이 아니라 목록 칸에 엽니다.
- 네 칸 모두 머리와 하단 바가 `h-sub-bar`(`40px`)이고 같은 줄에 놓입니다. 검증은 `apps/showcase/e2e/geometry/memo-workspace-columns.e2e.ts`입니다.
