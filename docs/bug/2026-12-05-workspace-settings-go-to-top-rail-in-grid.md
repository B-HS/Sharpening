# 워크스페이스 설정 — `GoToTopRail`이 헤어라인 격자 안에 들어가 이중 선과 반쪽 칸을 만들던 문제

## 대상 파일

- `apps/showcase/src/widgets/workspace-settings/workspace-settings.tsx`
- 회귀 테스트: `apps/showcase/e2e/geometry/go-to-top-rail.e2e.ts`(8개 라우트 x 폭 10종)

## 증상

- `380x812` · `640x900` · `768x1024`에서 `/examples/workspace-settings` 문서 끝의 레일 위에 `1px` 선이 두 줄(격자 틈 `bg-border` + 레일 `border-t`) 겹쳤습니다. 기준 이미지 생성 중 문서 끝 픽셀 행이 `rgb(50,50,50)`, `rgb(38,38,38)` 두 줄로 읽혀 발견했습니다.
- `1024px`(`lg:grid-cols-2`)에서 문서가 레일 조건을 넘으면 레일이 격자의 한 칸(`511.5px`)을 차지해 나머지 반 칸이 비게 됩니다.

## 재현

1. 수정 전 빌드에서 `380x812`로 `/examples/workspace-settings`를 열고 문서 끝까지 내립니다.
2. `[data-slot='go-to-top-rail']`의 부모가 `display: grid`, `row-gap: 1px`이고 레일 위쪽과 앞 형제 아래쪽 사이가 `1px`입니다.

## 원인

- 레일을 위젯 최상위 `div`의 마지막 자식으로 넣었는데, 그 `div`가 `grid gap-px bg-border lg:grid-cols-2 2xl:grid-cols-3` 격자입니다. 레일이 격자 항목이 되어 틈 선을 하나 더 얻고, 여러 열에서는 한 칸 폭만 차지합니다.

## 해결

- 위젯 최상위를 `flex flex-1 flex-col`로 감싸고 격자는 그 안의 첫 자식, 레일은 격자 다음 형제로 옮겼습니다. 다른 화면(`/`, `/examples`, `/examples/tech-blog` 등)과 같은 배치입니다.
- `go-to-top-rail.e2e.ts`가 라우트마다 레일이 생겨야 하는 길이에서만 1개 있고, 부모가 `flex`(`row-gap: normal`)이며 부모 폭을 채우고, 앞 형제와 틈이 `0`이며 바로 위에 아래쪽 테두리가 붙은 요소가 없는지 잽니다.

## 적용 시점

- 문서 끝 띠(`GoToTopRail`, `scrollbar-toc-rail` 등)는 `gap-px` 격자 밖, 세로 `flex` 열의 마지막 자식으로 둡니다.
