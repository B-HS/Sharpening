# Editor · LogFeed · CommentThread — 2열 예시에서 옆 열보다 짧은 패널 아래가 비던 문제

## 대상 파일

- `packages/shadcn/components/editor.tsx` (편집 · 미리보기 영역 `grid`)
- `packages/shadcn/components/log-feed.tsx`, `packages/shadcn/components/comment-thread.tsx` (빈 상태 `Empty`)
- 예시: `apps/showcase/src/features/component-demo/editor-demo.client.tsx`, `log-feed-demo.client.tsx`, `comment-thread-demo.client.tsx`

## 증상

- `/components/editor` 1440 의 2열 예시에서 `write` 편집기가 `preview` 편집기보다 약 `95px` 짧아 왼쪽 아래가 비었습니다.
- `/components/log-feed` · `/components/comment-thread` 1440 에서 오른쪽 빈 상태 패널이 왼쪽 목록의 절반 이하 높이로 끝나 오른쪽 아래 사분면이 비었습니다(`items-start`).

## 원인

- 예시 격자가 `items-start` 이거나, 열이 늘어나도 패널 안쪽이 남는 높이를 채울 수단이 없었습니다. `Editor` 루트에 높이를 주어도 가운데 영역이 자라지 않아 푸터 아래에 빈 띠가 생겼고, `Empty` 는 내용 높이로만 그려졌습니다.

## 해결

- `Editor` 의 편집 · 미리보기 `grid` 에 `flex-1` 을 주었습니다. 루트에 높이가 없으면 결과가 같고, 루트에 `flex-1` · 고정 높이를 주면 편집 · 미리보기 영역이 남는 높이를 채우고 푸터는 맨 아래에 붙습니다.
- `LogFeed` · `CommentThread` 의 빈 상태 `Empty` 에 `flex-1` 을 주었습니다. 루트에 높이를 주면 빈 상태가 남는 높이를 채우고 문구가 가운데 놓입니다.
- 예시는 `items-start` 와 폭 상한(`max-w-5xl`)을 지우고 짧은 쪽 패널에 `className='flex-1'` 을 주었습니다. 재빌드 후 1440 캡처에서 같은 행의 두 패널 아래 끝이 맞는 것을 확인했습니다.

## 적용 시점

- 같은 행에 높이가 다른 패널을 나란히 둘 때는 격자를 늘이고(`items-stretch`, 기본값) 짧은 패널이 높이를 채우게 합니다.
