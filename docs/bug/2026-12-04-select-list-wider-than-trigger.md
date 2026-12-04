# Select — 열린 목록이 트리거보다 2px 넓어 오른쪽 끝이 어긋나던 문제

## 대상 파일

- `packages/shadcn/components/select.tsx` (`SelectContent`, `SelectContent` 안 `RadixSelect.Viewport`)
- 회귀 방지: `apps/showcase/e2e/geometry/floating-overlays.e2e.ts`(목록 폭 · 정렬), `apps/showcase/e2e/visual/floating-overlays.e2e.ts`(`paas-console/environment-select`)

## 증상

- `/paas-console` 배포 필터 바의 `배포 환경 선택` Select(트리거 폭 `144px`)를 열면 목록 폭이 `146px`이었습니다. 왼쪽 끝은 트리거와 같고 오른쪽 끝이 `2px` 바깥으로 나와 이웃 `ToggleGroup` 위에 걸쳤습니다. 뷰포트 5종 모두 같았습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/floating-overlays.e2e.ts --grep "Select 트리거가 행 높이"`를 실행합니다.
2. 5건이 `Expected: 144`, `Received: 146`으로 실패합니다.

## 원인

- 트리거 폭을 최소 폭으로 주는 `min-w-(--radix-select-trigger-width)`가 표면(`SelectContent`)이 아니라 그 안의 뷰포트(`RadixSelect.Viewport`)에 있었습니다.
- 표면에는 `1px` 테두리가 있으므로 표면의 바깥 폭은 `트리거 폭 + 좌우 테두리 2px`이 됩니다.

## 해결

- `position='popper'`일 때 `min-w-(--radix-select-trigger-width)`를 표면에 둡니다(테두리 포함 `border-box`). 기본 `min-w-[8rem]`은 `tailwind-merge`로 대체됩니다. 뷰포트에는 `w-full`만 남깁니다.
- 내용이 트리거보다 넓으면 목록이 넓어지는 동작은 그대로입니다.
- Radix는 `--radix-select-trigger-width`를 표면 요소 자신에 정의하므로(`@radix-ui/react-select`의 `SelectPopperPosition` 스타일) 표면에서 바로 쓸 수 있습니다.

## 적용 시점

- 트리거 폭에 맞추는 떠 있는 목록은 최소 폭을 테두리를 가진 표면 요소에 줍니다. 안쪽 요소에 주면 테두리만큼 넓어집니다.
