# ArticleFilter — 선택 태그 제거 버튼에 굵은 포인터 터치 영역이 없던 문제

## 대상 파일

- `packages/shadcn/components/article-filter.tsx` (`ACTIVE TAGS` 줄과 배지 안 제거 버튼)

## 증상

- 선택한 태그 배지 안의 제거 버튼이 `14px`(`size-3.5`)인데 `COARSE_POINTER_TOUCH_TARGET` 이 없어, 터치 기기에서 `14px` 안을 정확히 눌러야 했습니다(`docs/ai/RULES.md` 7절: `28px` 이하 아이콘 버튼은 굵은 포인터에서 `44px` 터치 영역).

## 원인

- 같은 패키지의 `Attachment` 제거 버튼은 `relative` + `COARSE_POINTER_TOUCH_TARGET` 을 쓰지만, 이 버튼에는 적용되지 않았습니다. 배지 줄은 `flex-wrap gap-1.5` 라 줄 사이 거리(`20 + 6 = 26px`)도 `44px` 보다 작습니다.

## 해결

- 제거 버튼에 `relative` 와 `COARSE_POINTER_TOUCH_TARGET` 을 주었습니다.
- 배지 줄에 `pointer-coarse:gap-y-6` 을 주어 굵은 포인터에서 줄 중심 거리가 `44px`(`20 + 24`)가 되게 했습니다. 같은 줄의 이웃 버튼 사이 거리는 배지 폭이 정합니다.

## 남은 위험

- 태그 이름이 한두 글자라 배지 폭이 `44px` 보다 좁으면 같은 줄 이웃 버튼의 터치 영역이 겹칠 수 있습니다. 쇼케이스 태그는 모두 그보다 깁니다. `touch-viewport.e2e.ts` 를 개편할 때 태그를 고른 상태를 대상에 넣어 확인합니다.
