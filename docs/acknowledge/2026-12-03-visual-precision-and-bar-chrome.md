# 시각 정밀도 · 바(Bar) 크롬 · 정렬 · 패딩 9개 항목 표준화 기록

## 배경

1차 아키텍처·SSR/CSR 표준화 이후 실제 브라우저 시각 검수(스크린샷 11장)를 통해 Sharpening의 직각 헤어라인 정체성을 흐리는 9가지 디테일 결함(두꺼운 4px 리사이저, 동일 행 컨트롤 높이 불일치, 한글+SVG 수직 쏠림, 외곽 패딩으로 끊긴 구분선, 라이트 모드 토글 경계 소실, 토스트 아이콘 수직 적층, 바 내부 부유 버튼, 탭 리스트 좌측 여백)을 전수 교정했습니다.

## 핵심 반영 사항

1. **리사이저 정밀화**: `ResizableSplit`에 `handleWidth: 1 | 2`(기본 `1px` `w-px`)와 투명 드래그 히트 영역(`after:-inset-x-1.5`)을 도입하고 인접 패널 중복 보더를 제거했습니다.
2. **동일 행 높이 통일**: `Input`, `InputGroup`, `InputOtp`, `SelectTrigger`, `Combobox`, `DatePicker`, `Toggle`, `ToggleGroup`, `Button` 기본 높이를 `32px`(`h-8` / `size-8`)로 일치시키고 `/ai-workbench` 프롬프트 행과 `/workspace-settings` OTP 검증 행을 정렬했습니다.
3. **광학 중앙 및 수평 정렬**: 아이콘 동반 컴포넌트 전반에 `leading-none`과 `[&_svg]:block`을 부여하고 `Toaster`를 `flex-row items-center`로 교정했습니다.
4. **외곽 `p-0` 풀블리드 구분선**: 홈 허브 카드, 워크스페이스 보안 섹션·멤버 카드, 미디어 스튜디오 인스펙터, `Combobox` 팝오버, 커버리지 카드의 외곽 패딩을 제거해 모든 구분선이 양끝에 `100%` 맞닿도록 수정했습니다.
5. **바(Bar) 크롬 셀 일체화 및 경계 가시화**: `Button`(`bar`/`bar-sm`/`bar-icon`), `Toggle`(`bar`), `ToggleGroup`(`flush` 및 `border-foreground/25`), `ButtonGroup`(`flush`), `Pagination`(`flush`), `TabsList`(`px-0 gap-0` + 셀 `border-r`), `Menubar`, `NavigationMenu`를 바 전체 높이(`h-full`, `border-y-0`) 셀 구조로 통합했습니다.
