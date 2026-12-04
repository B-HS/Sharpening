# Dialog · AlertDialog 가운데 정렬 — 반 픽셀 위치에서 1px 선과 글자가 번지던 문제

## 대상 파일

- `packages/shadcn/components/dialog.tsx` (`DialogContent`), `alert-dialog.tsx` (`AlertDialogContent`)
- 같은 표면을 쓰는 `image-lightbox.tsx`
- 회귀 방지: `apps/showcase/e2e/geometry/modal-overlays.e2e.ts`, `apps/showcase/e2e/visual/modal-overlays.e2e.ts`

## 증상

- `/workspace-settings` `워크스페이스 삭제` `AlertDialog`의 위아래 `1px` 테두리가 한 줄이 아니라 **두 줄에 걸쳐 흐리게** 그려졌습니다. `380x812` 캡처에서 위쪽 테두리는 `y 312`행 밝기 `33`, `y 313`행 `40`이었습니다(선명할 때는 한 행 `58`). 표면 안의 글자도 세로로 반 픽셀 어긋나 번졌습니다.
- 표면의 `getBoundingClientRect().top`이 `312.5`(`380x812`), `384.25`(`1440x900`)였습니다. `/tech-blog`의 `댓글 삭제` · `로그 삭제`, `ImageLightbox`(`top 40.6`)도 같았습니다.
- 초대 `Dialog`는 높이가 짝수 정수(`332`, `296`)라 우연히 선명했습니다. 검증 오류 문구가 한 줄 추가되면 같은 문제가 생깁니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/modal-overlays.e2e.ts --grep "변환 없이"`를 실행합니다.
2. 가운데 정렬 대상 6개 x 뷰포트 5종 30건이 실패합니다(`translate` 계산값이 `none`이 아니라 `-50% -50%`).

## 원인

- 표면을 `top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2`로 가운데에 놓았습니다. 높이가 홀수이거나 소수(`leading-relaxed`의 `19.5px` 줄 높이 때문에 `131.5px`)이면 이동량이 반 픽셀이 됩니다.
- 브라우저는 변환이 없는 상자는 테두리를 물리 픽셀에 맞춰 그리지만, `translate`나 `transform`이 걸린 상자는 맞추지 않고 소수 위치 그대로 래스터화합니다.

## 해결

- 두 표면을 `fixed inset-0 m-auto h-fit`으로 바꿨습니다. 자동 여백이 가운데에 놓으므로 변환이 없고, 소수 위치여도 브라우저가 픽셀에 맞춰 그립니다. 같은 `380x812` 캡처에서 위아래 테두리가 각각 한 행 `58`로 선명합니다.
- 열림 · 닫힘 애니메이션(`sp-overlay-in/out`)은 `transform`을 쓰지만 끝나면 `none`으로 돌아갑니다.
- `AlertDialogContent`에 `Dialog`와 같은 `max-h-[calc(100dvh-2rem)]`을 추가했습니다. 이전에는 상한이 없어 내용이 길면 표면이 뷰포트 위아래로 나갈 수 있었습니다.
- `ImageLightbox`는 `h-[90dvh]`를 넘기므로 `h-fit`이 덮이고 같은 방식으로 가운데에 놓입니다.

## 남은 한계

- 세로 가운데 정렬의 정확한 값은 기하 단언에 넣지 않았습니다. 자동 여백은 레이아웃 단위(`1/64px`)로 나뉘어 위아래 여백이 `1/64px` 다를 수 있어 허용 오차 0 으로 단언할 수 없습니다. 좌우 여백 일치, 위아래 `16px` 이상 여백, 변환 없음은 단언하고, 세로 위치는 `@visual` 스냅샷이 잡습니다.

## 적용 시점

- 테두리나 글자가 있는 표면을 가운데에 놓을 때는 `translate` 백분율을 쓰지 않고 자동 여백(`inset-0 m-auto h-fit`)이나 정렬 래퍼(`grid place-items-center`)를 씁니다.
- 변환은 애니메이션과 보이지 않는 히트 영역(`COARSE_POINTER_TOUCH_TARGET`의 `::after`)에만 씁니다.
