# ScrollbarToc — 인디케이터가 고정 헤더 · 보조 헤더 셀 위에 놓이던 문제

## 대상 파일

- `packages/shadcn/components/scrollbar-toc.tsx` (`ScrollbarToc`의 `mountToc`)
- 드러난 화면: `apps/showcase/src/widgets/component-doc/component-doc-page.tsx`(`/components/[slug]`, `scrollOffset` `93`)
- 앞선 기록의 남은 한계: `docs/bug/2026-12-04-scrollbar-toc-indicator-overlaps-content.md`("인디케이터가 주 헤더 높이 안에 놓일 만큼 문서 맨 위에 헤딩이 있는 화면은 검증하지 않았습니다")

## 증상

1. 문서 위쪽에 헤딩이 있는 긴 화면: `/components/dialog` `1440x900`(문서 높이 `3777px`)에서 첫 헤딩 `설치와 import`의 인디케이터가 `top 50px`에 놓였습니다. 이 높이는 고정된 보조 헤더(`y 44~84`) 안이고, 인디케이터의 가로 위치(`x 1418~1432`)는 보조 헤더 오른쪽 끝의 `다음 컴포넌트` 셀(`x 1400~1440`)과 겹칩니다.
2. 스크롤이 생기지 않는 화면: `/components/button` `3840x2160`(문서 높이 = 뷰포트 높이)에서 인디케이터 9개가 모두 `top 0`부터 `6px` 간격으로 쌓여(`0, 6, …, 48px`) 최상단 헤더의 프리셋 버튼(`x 3800~3840`, `y 0~44`) 위에 놓였습니다. 클릭해도 이동할 곳이 없는 표시였습니다.

## 재현

1. 수정 전 빌드에서 `1440x900`으로 `/components/dialog`를 열고 `button[data-bscroll-toc]`의 `getBoundingClientRect().top`을 읽으면 첫 항목이 `50`입니다.
2. `3840x2160`으로 `/components/button`을 열면 같은 값이 `0, 6, 12, …, 48`입니다.

## 원인

- 라이브러리(`scrollbar-toc@1.0.3`)의 `calculateHeadingPositions`는 인디케이터 위치를 `(헤딩 offsetTop + scrollOffset) / 문서 높이 × 뷰포트 높이`로 계산합니다. 트랙이 뷰포트 `y 0`에서 시작하므로 문서 위쪽 헤딩의 인디케이터는 고정 헤더가 차지한 띠 안에 놓입니다. 래퍼는 음수가 되지 않게 `0` 이상으로만 제한했습니다.
- 최대 스크롤이 `0`이면 라이브러리가 모든 위치를 `0`으로 돌려주고, 래퍼는 이 경우에도 인디케이터를 그렸습니다.
- `/examples/tech-blog`는 첫 헤딩이 문서 중간 이후에 있어 두 경우 모두 나타나지 않았습니다.

## 해결

- 인디케이터 위치의 하한을 `0`에서 `scrollOffset`으로 올렸습니다. `scrollOffset`은 "고정 헤더 높이 + 여유"로 정의된 값이므로 인디케이터는 항상 고정 헤더 띠 아래에서 시작합니다. 하한에 걸린 항목들은 라이브러리의 묶음 규칙(`buttonHeight` 안이면 한 묶음)에 따라 한 묶음으로 쌓입니다.
- 문서가 스크롤되지 않으면(최대 스크롤 `0`) 인디케이터를 그리지 않습니다. `ResizeObserver`(문서 · `body`)와 창 `resize`가 다시 조립을 예약하므로 문서가 길어지면 나타납니다.
- 수정 후 측정: `/components/dialog` `1440x900` 첫 항목 `top 93`(보조 헤더 아래), `/components/button` `3840x2160` 인디케이터 `0`개.

## 적용 시점

- `ScrollbarToc`를 고정 헤더가 있는 화면에 쓸 때는 `scrollOffset`을 고정 헤더 높이 합 이상으로 줍니다(`/components/[slug]`: 주 헤더 `44` + 보조 헤더 `40` + 섹션 바 안 제목 위 여백 `9` = `93`). 이 값이 클릭 이동 위치, 활성 판정 기준선, 인디케이터 트랙의 시작 위치를 함께 정합니다.
- 뷰포트에 고정되는 표시는 문서가 스크롤되지 않는 큰 화면(`2560` · `3840`)에서도 확인합니다.
