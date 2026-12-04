# ImageLightbox — 이전/다음 버튼이 누르는 순간 아래로 튀어 위쪽 절반 클릭이 무시되는 문제

## 대상 파일

- `packages/shadcn/components/image-lightbox.tsx` (`ImageLightbox` 이전/다음 버튼)
- 관련 컴포넌트(수정하지 않음): `packages/shadcn/components/button.tsx`의 기본 클래스 `active:translate-y-px`
- 회귀 방지: `apps/showcase/e2e/interaction/image-lightbox.e2e.ts`

## 증상

- `/tech-blog`의 `아키텍처 갤러리` 라이트박스에서 `다음 이미지` 버튼(`32x32px`)을 누르는 동안 버튼이 `17px` 아래로 이동했습니다(`top 454px -> 471px`).
- 버튼 상단에서 `2 ~ 16px` 지점을 클릭하면 `mouseup`과 `click`이 버튼이 아니라 뒤의 영역으로 가서 이미지가 넘어가지 않았습니다. 정중앙 클릭도 동작하지 않고 아래쪽 절반과 키보드 화살표만 동작했습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/interaction/image-lightbox.e2e.ts`를 실행합니다.
2. 뷰포트 5종에서 10건이 모두 실패합니다. 클릭 테스트는 버튼 정중앙 클릭이 끝나지 않아 시간 초과로, 눌림 테스트는 누르는 동안의 세로 이동량이 `1px`을 넘어 실패합니다.

## 원인

- 두 버튼은 `absolute top-1/2 -translate-y-1/2`로 세로 중앙에 놓였습니다. `Button`의 누름 피드백 `active:translate-y-px`는 같은 `--tw-translate-y` 변수를 `1px`로 덮어쓰므로, 누르는 동안 `-50%`(`-16px`)가 `+1px`로 바뀌어 `17px` 내려갔습니다. 포인터가 버튼 위쪽 절반에 있으면 놓는 시점에 버튼 밖이 되어 `click`이 발생하지 않았습니다.

## 해결

- 세로 중앙 정렬을 변형이 아니라 `absolute inset-y-0 my-auto`(위아래 `0` + 자동 여백)로 바꿨습니다. 버튼이 `translate`를 정렬에 쓰지 않으므로 누름 피드백은 다른 버튼과 같은 `1px` 이동으로 남고, 누르는 동안에도 중앙에서 벗어나지 않습니다.
- 초기 렌더링 위치는 그대로라 기준 이미지 변화가 없습니다.

## 적용 시점

- `Button`을 절대 위치로 가운데 놓을 때는 `-translate-y-1/2`, `-translate-x-1/2`를 쓰지 않습니다. 누름 피드백과 같은 변수를 공유합니다. 자동 여백이나 정렬 래퍼를 씁니다.
