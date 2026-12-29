# Sharpening 의사결정 매트릭스 (DECISION-MATRIX)

UI 요구사항을 받았을 때 모호한 추측 없이 정확한 레이아웃, 컴포넌트, Server/Client 경계를 고르기 위한 결정 트리입니다.

## 1. 페이지 레이아웃 및 전 해상도(`380px ~ 3840px`) 밀도 선택 (`R-BMS` + `image-crop-scanner` 표준)

| 화면 성격                                    | 레이아웃 및 고해상도(QHD/UHD) 확장 패턴                                                                                                | 기준 시안                      |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| 운영 콘솔 · 대시보드 · 인프라 · 목록         | 단일 헤더 + `Sidebar`(`256px`) + KPI 격자 + `2xl:`(`>=1536px`) 본문 표(`8열`) · 실시간 리소스 레일(`4열`) 병렬 배치                    | `/examples/paas-console`       |
| AI 채팅 · IDE · Trace 디버거 · 멀티 인스펙터 | `1px` `ResizableSplit` 전폭·전고 분할 (`Questionnaire`는 모바일 1열 / `md:` 2열 좌우 배치)                                             | `/examples/ai-workbench`       |
| 설정 · 보안 · 결제 · 프로필 폼               | 단일 좌측 `max-w-xl` 방치 금지 -> `grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-px bg-border flex-1` 다단 구역화                     | `/examples/workspace-settings` |
| 이미지·문서 편집 · 캔버스 도구               | 상단 단일 `Menubar`(`256px` 수직선 정렬) + 반응형 캔버스(`max-w-2xl 3xl:max-w-4xl`) + 우측 `p-0` 인스펙터 레일                         | `/examples/media-studio`       |
| 문서 · 개발자 포털 · 가이드 · FAQ            | 수직선 정렬 `NavigationMenu`(`h-sub-bar`) + 상단 `xl:grid-cols-12`(문서·코드 `7열` + FAQ `5열`) + 하단 `3xl:grid-cols-6` 매트릭스      | `/examples/developer-portal`   |
| 기술 블로그 · 마크다운 에디터 · 로그 피드    | `h-sub-bar` 보조 바 + 좌측 프로필·메타 레일(`256px`) + 2D 물리 가로 `VirtualScroll` + `Editor`/`Markdown` + `ScrollbarToc` + 댓글·로그 | `/examples/tech-blog`          |
| 운영 관리 · 레코드 상세 · 메시지 · 문서 편집 | `Sidebar` + 고정 높이 셸 + 칸마다 머리 · 안쪽 스크롤 본문 · 하단 바(`h-sub-bar`), 나란한 목록은 행 높이와 개수 일치                    | `/examples/admin-console`      |
| 메모 · 노트 · 폴더와 목록이 있는 편집 앱     | `Sidebar`(폴더 트리) + 목록 `320px` + 본문(`480px` 이상) + 하나만 열리는 옆 칸 `320px`, 폭에 따라 차례로 접힘                          | `/examples/memo-workspace`     |

## 2. Next.js Server / Client 경계 선택

| 컴포넌트 역할                                                                | 배치 및 지시어                                              | 연결 패턴                                                                           |
| ---------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 라우트 엔트리, 섹션 골격, KPI 격자, 정적 표, 문서 본문                       | `app/`, `widgets/` (Server Component)                       | 직접 렌더링                                                                         |
| 코드 블록(`CodeBlock`), 페이지네이션(`Pagination`), 브레드크럼(`Breadcrumb`) | `@shared/ui/*` (Server Component)                           | 복사 버튼과 코드 본문의 `VirtualScroll`만 내부 리프 분리, 링크는 `asChild` + `Link` |
| 접이식 사이드바 셸, 하단 드로어 래퍼                                         | `features/*/*.client.tsx` (`'use client'`)                  | `{children}` 인터리빙으로 서버 본문 수용                                            |
| 필터 바, 폼(`useForm` + Zod), 모달 트리거+본문, 슬라이더 인스펙터            | `features/*/*.client.tsx` (`'use client'`, 1파일 1컴포넌트) | 필요한 직렬화 데이터만 props로 수신                                                 |

## 3. 데이터 표현 및 상태 선택

- **행 목록(사용자, 로그, 멤버, 알림)**: `Card` 쌓기 금지 -> `border-b border-border` 풀폭 `Item` 또는 `Table` 행 사용.
- **나란히 놓는 두 목록**: 같은 종류의 행만 같은 개수로 배치. 한 줄 행 `36px`(`h-9`), 두 줄 행 `56px`(`h-14`), 속성 행 `32px`(`h-8`)이며 남는 항목은 맺음 바의 전체 보기로 보냄(`docs/ai/RULES.md` 5절).
- **목록에서 상세로**: 차례로 넘기며 읽으면 나누어 보기, 관련 데이터 · 여러 값의 수정 · 공유할 주소가 필요하면 상세 페이지, 핵심 속성만 확인하면 빠른 보기 `Sheet`(기준 화면은 `docs/patterns/layouts-and-states.md` 5절).
- **정렬이 필요한 표**: `DataTable` 사용(숫자·문자열 타입 자동 인식 정렬 + `aria-sort` + 우측 열 `tabular-nums`).
- **고밀도 KPI·패널 묶음**: 바깥 마진 없는 `grid gap-px bg-border` + 자식 `bg-card p-3`.
- **분포·처리량 시각화**: `Chart`(음수 방어 및 0값 `text-muted-foreground` 적용) 또는 `Progress`.
- **실행 계층·지연시간**: `Trace` 워터폴 컴포넌트 사용.

## 4. 오버레이, 바(Bar) 액션 및 입력 컨트롤 선택

- **헤더 `sticky` 및 모바일 높이**: 최상단 헤더는 `sticky top-0 z-30 h-header-mobile md:h-header`(모바일 `40px` / 데스크톱 `44px`)를 적용합니다. 모바일에서는 주 헤더 1개만 `sticky`로 고정하고 서브 바·필터 바는 `static`으로 흘려 콘텐츠 가시 영역을 보호하며, 데스크톱 2단 `sticky` 시 서브 바에 `md:sticky md:top-header`와 `data-sticky-chrome='sub-bar'`를 붙이고, 섹션 · 헤딩에는 `scroll-mt-*`를 두지 않습니다(해시 · 포커스 이동 오프셋은 `@sharpening/css/reset`의 `html` `scroll-padding-block-start` 하나가 정함, `docs/ai/RULES.md` 5절).
- **헤더 개수, 상하 바 정렬 및 2단 헤더==사이드바 헤더 높이**: 화면당 단일 헤더를 기본으로 설계하고, 상하 2개 바가 닿아야 하는 경우 좌측 `md:w-rail`(`256px`)·셀 `xl:w-bar-cell`(`232px`)·우측 `w-20`(`80px`) 열 폭을 맞춰 수직선이 `1자`로 뻗게 합니다. 좌측에 `Sidebar`가 있는 2단 헤더에서는 좌측 `Sidebar` 헤더와 우측 2단 헤더 높이를 모두 `h-sub-bar`(`40px`)로 통일해 수평 `border-b` 단차를 `0px`으로 유지합니다. 페이지 하단 바가 있으면 `Sidebar` 푸터와 하단 바도 `h-sub-bar`로 맞추고, `768px` 이상에서 셸 높이를 고정해 같은 줄에 놓습니다(`docs/ai/RULES.md` 5절).
- **가로·세로 스크롤 및 물리 스와이프(`VirtualScroll`)**: 전역 세로 인디케이터는 `VirtualScroll mode='window'`, 가로 카드 레일·시리즈 스트립은 `VirtualScroll orientation='horizontal'`(`enableWheelHorizontal`, `enableDragSwipe`, `alwaysVisible` 선택)을 사용합니다. 글자를 선택해야 하는 본문(`CodeBlock`, `Table`)은 `enableDragSwipe={false}`, 문서 흐름 안에 여러 번 놓이는 본문은 `enableWheelHorizontal={false}`로 둡니다. 긴 기술 문서는 `Markdown` + `ScrollbarToc` + `GoToTop` 조합을 사용합니다.
- **바(Bar) 내부 액션 통합, 이중 보더 방지 및 말단 `border-r` 판별**:
    - 같은 바 영역의 버튼·토글은 `gap-0` 단일 스트립으로 붙이고, 바 버튼(`size='bar*'`)은 기본 `border-0` 위 인접 분할 면(논리 방향 `border-s` 또는 `border-e`) 하나만 선언해 이중 보더를 차단합니다.
    - 줄 끝 쪽에 빈 바 트랙이 남는 오픈형 헤더·섹션 탭(`TabsList variant='bar'`, `Menubar`, `NavigationMenu`, `SiteNav`)은 마지막 요소도 줄 끝 쪽 선을 **유지**하고, 카드·인스펙터 내부 전폭 탭(`TabsList variant='fitted'`)·외곽 보더 그룹(`ToggleGroup`/`ButtonGroup`)·줄 끝 액션 클러스터는 마지막 요소의 줄 끝 쪽 선을 **제거(`last:border-e-0`)**합니다. `TabsTrigger`만 `border-r` · `last:border-r-0` + `rtl:` 변형을 유지합니다(`docs/ai/RULES.md` 5절).
    - Dark/Light 전환 등 보편 기능은 아이콘 클릭 순환 버튼(`size='bar-icon'`)으로, 다중 프리셋 설정은 `DropdownMenu`로 최소화합니다.
- **모바일 상하 / 태블릿·PC 좌우 배치**: `Questionnaire`, `RadioGroup` 카드, 폼·모달 푸터 버튼은 모바일에서 상하 스택(`grid-cols-1` / `flex-col`), 태블릿·PC에서 좌우 배치(`md:grid-cols-2` / `sm:flex-row`)를 사용합니다.
- **동일 행 복합 입력 + 실행 조합**: `[Input / InputGroup / InputOtp / Select / Combobox / DatePicker] + [Button]`은 전부 기본 `32px`(`h-8` / `size-8`)로 높이를 일치시키고, 포커스 아웃라인은 외부 `ring` 없이 `focus-visible:border-ring` `1px`만 사용합니다.
- **분할 워크스페이스 핸들(`ResizableSplit`)**: 전 시스템 선 일관성을 위해 항상 `1px`(`w-px`) 단일 두께만 사용합니다.
- 파괴적 작업 2차 확인: `AlertDialog` (모바일 상하 역순 스택 / `sm:` 좌측 `ghost` 취소 + 우측 `destructive` 실행).
- 짧은 생성·초대 폼: `Dialog` (`max-w-md` + `react-hook-form` + `zodResolver`, 제출 성공 시 닫힘).
- 핵심 속성만 보는 빠른 보기 패널 / 모바일 내비게이션: `Sheet` (`left` / `right` / `top` / `bottom`). 관련 표나 폼이 필요하면 `Sheet` 대신 상세 페이지를 사용합니다.
- 편집 상세의 되돌리기 · 저장: 폼 안이 아니라 페이지 하단 바(`h-sub-bar`)의 줄 끝 쪽 셀. 저장만 `signal`, 변경이 있을 때만 활성, 시작 쪽에 저장 상태.
- 드래그 닫기 지원 하단 이력 시트: `Drawer`.
- 2~4개 즉시 전환 옵션: 본문 배치는 `ToggleGroup variant='default'`(`1px` `border-border`), 바 내부 배치는 `ToggleGroup variant='flush'`(`gap-0`, 묶음의 시작 쪽 선 `border-s` 하나, 항목 사이 `border-e` · `last:border-e-0`). 헤더 유틸리티에서는 나열 대신 아이콘 순환 또는 `DropdownMenu`를 우선합니다.
- 탭 전환(`Tabs`): 오픈형 섹션 바에서는 `TabsList variant='bar'`(기본값, 마지막 탭 `border-r` 유지)를, 보더로 감싸진 카드·인스펙터 내부에서는 `TabsList variant='fitted'`(`flex-1` 균등 분할 + 마지막 탭 `last:border-r-0`, RTL 은 `rtl:last:border-l-0`)를 선택합니다.
- 단순 선택(모바일 친화): `NativeSelect` / 커스텀 옵션 선택: `Select` / 검색 포함 선택: `Combobox` (`PopoverContent p-0` + 풀블리드 검색창 하단 구분선).
- 정밀 수치: `Slider` (`1px` 트랙 + `1px` 반경 시그널 썸, 무손실 `PNG` 등 불필요 조건에서는 컨트롤 자체를 조건부 생략).
- 6자리 인증 코드: `InputOtp` (기본 `size='default'` `32px` 슬롯 + 인접 검증 `Button` `32px` 높이 일치 + `1px` 포커스 보더).
