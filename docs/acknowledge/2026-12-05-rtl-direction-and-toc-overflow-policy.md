# RTL 방향 정책과 ScrollbarToc 넘침 정책

## 배경

리뷰 지적 반영과 `scrollbar-toc` 통합 뒤 정책 미결 4건이 남았습니다(`docs/bug/2026-12-05-rtl-physical-direction-leftovers.md`, `docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md` 2절 1번). 2026-12-05 사용자의 지시로 4건을 아래와 같이 정했습니다.

## 사용자 결정

1. RTL 에서 한쪽으로 미는 여백 · 들여쓰기는 논리 방향으로 바꿔 쓰기 방향을 따라 뒤집습니다. 대상: `CardAction`, `DropdownMenuShortcut`, `MenubarShortcut`의 `ml-auto`, `DataTable` 오른쪽 정렬 열, `Markdown` 체크 목록의 `-ml-5`(목록 `pl-5`와 짝), `ArticleFilter`의 `mr-1` · `pr-1`, `Attachment` 제거 버튼의 `-mr-0.5` 등.
2. 상태색 강조선(`4px`)은 시작 쪽(inline-start)에 둡니다: LTR 은 왼쪽, RTL 은 오른쪽입니다. 대상: `Alert`, `Toaster`, `Markdown` 콜아웃과 인용, `.sp-alert`, `.sp-toast`. 닫기 버튼처럼 표면 안의 한쪽에 붙은 배치(`right-3` + `pr-11` 등)도 논리 방향으로 바꿔 RTL 에서 거울 배치합니다.
3. 쇼케이스에 남은 물리 방향 구분선과 한쪽 패딩(데모, 사이트 셸, 예시 화면)을 논리 방향으로 바꿉니다(`docs/ai/RULES.md` 4절).
4. `ScrollbarToc` 의 묶음이 트랙에 다 들어가지 않으면 이웃한 두 항목을 포개어 하나의 인디케이터로 나타냅니다. 다 들어갈 때까지 반복합니다.

## 메인 세션 결정

- 1~3 은 물리 → 논리 변환이므로 LTR 계산값은 바뀌지 않아야 합니다(LTR 기준 이미지 변경 없음). 소비자가 쪽을 직접 고르는 API(`Sheet`의 `side`, `Toaster`의 `position` 등)는 사용자가 정한 물리 방향 그대로 둡니다.
- 4 의 포갠 인디케이터
    - 트랙 위에서 서로 가장 가까운 이웃 두 항목부터 포갭니다. 거리가 같으면 문서 앞쪽을 먼저 포갭니다.
    - 포갠 인디케이터는 버튼 하나입니다. 라벨 · 접근성 이름 · 클릭 이동 대상은 포갠 항목 중 문서에서 가장 앞선 헤딩입니다.
    - 포갠 항목 중 하나가 현재 위치이면 활성(`data-active`, `aria-current`)으로 표시합니다.
    - 포갠 항목 수를 DOM 속성으로 노출합니다.
    - 다 들어가는 문서에서는 지금과 결과가 같아야 합니다.

## 후속 사용자 결정 (2026-12-05)

통합 검증에서 드러난 4건을 사용자의 지시로 정했습니다.

1. `toast.error` 의 `4px` 강조선이 `primary` 로 그려지는 기존 결함을 고쳐 `destructive` 로 그립니다(LTR 오류 토스트 색도 바뀝니다).
2. `600px` 이하 RTL 토스트의 좌우 여백(sonner 규칙으로 왼쪽 `8px` · 오른쪽 `24px`)을 패키지에서 양쪽 `16px` 로 맞춥니다(LTR 과 같은 값).
3. 포갠 `ScrollbarToc` 인디케이터는 일반 인디케이터와 같은 모양으로 둡니다. 포갠 수는 `data-heading-count` 속성에만 있습니다.
4. React Native `SpTabs` 구분선도 웹과 같은 기준으로 논리 방향(`borderEnd*`)을 씁니다.

## 적용 시점

- 방향이 있는 여백 · 선 · 배치를 새로 쓸 때는 논리 속성(`ms-*`, `me-*`, `ps-*`, `pe-*`, `border-s`, `border-e`, `inset-s-*`, `inset-e-*`, `text-start`, `text-end`)을 씁니다. Tailwind 4.2 부터 `start-*` · `end-*` 는 폐기 예정이라 위치에는 `inset-s-*` · `inset-e-*` 를 씁니다. 물리 방향은 소비자가 고른 쪽을 그대로 따르는 API 에만 씁니다.
