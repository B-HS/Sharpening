# /ai-workbench — 모바일 보조 헤더에서 제목이 두 줄로 접히고 명령 팔레트 버튼이 잘리는 문제

## 대상 파일

- `apps/showcase/src/widgets/ai-workbench/ai-workbench.tsx` (`headerTitleSlot`)
- `apps/showcase/src/features/ai-workbench/workbench-toolbar.client.tsx` (`WorkbenchToolbar`)
- 회귀 방지: `apps/showcase/e2e/geometry/bar-label-line.e2e.ts`의 `/ai-workbench 보조 헤더 제목이 한 줄이고 도구 버튼이 잘리지 않는다`

## 증상

- `380x812`에서 높이 `40px` 보조 헤더의 제목 `AI Agent 워크벤치 & Trace 디버거`와 `TRACE-8841` 마커가 각각 두 줄로 접혔습니다.
- 오른쪽 도구 묶음이 줄어들면서 명령 팔레트 버튼이 `27px`, 그 안의 `Ctrl+K` 표시가 `19px` 잘렸습니다. 묶음이 `overflow-hidden`이라 문서 가로 오버플로 단언에는 잡히지 않았습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/geometry/bar-label-line.e2e.ts --grep "ai-workbench"`를 실행합니다.
2. `mobile-380x812` 1건이 제목 줄 수 `2`로 실패합니다.

## 원인

- 제목 묶음에 `min-w-0`과 줄임 처리가 없어 좁은 폭에서 줄바꿈으로 높이를 늘렸고, `ButtonGroup`에 `shrink-0`이 없어 남는 폭 부족분을 도구 묶음이 떠안았습니다. 고정 높이 바에서 줄바꿈과 컨트롤 축소가 함께 일어난 것입니다.

## 해결

- 제목 묶음에 `min-w-0`, 제목에 `truncate`, 도구 `ButtonGroup`에 `shrink-0`을 주었습니다.
- 마커는 `640px` 미만에서 숨기고(`hidden sm:inline-flex`) 그 이상에서는 `shrink-0 whitespace-nowrap`으로 한 줄을 유지합니다. `380px`에서 제목에 남는 폭은 약 `212px`이고 제목은 `204px`이라, 마커를 두면 제목이 `워크벤…`에서 잘리기 때문입니다. `/tech-blog` 보조 헤더가 모바일에서 보조 항목을 숨기는 것과 같은 방식입니다.
- `/ai-workbench` `380` 기준 이미지 4개가 바뀌었습니다.

## 적용 시점

- 고정 높이 바(`h-9`, `h-sub-bar`)에서 제목은 `min-w-0` + `truncate`, 컨트롤 묶음은 `shrink-0`으로 둡니다. 둘 다 들어가지 않는 폭에서는 보조 표시를 숨깁니다.
