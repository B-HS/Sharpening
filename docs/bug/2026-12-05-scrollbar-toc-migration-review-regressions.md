# scrollbar-toc 이전 리뷰 — 뷰포트 안 배치를 바꾸던 상한 클램프, 컨테이너 고정, body 컨테이너 두 인스턴스의 상호 재계산

`packages/scrollbar-toc` 이전(같은 날 작업, 배포 전) 직후 리뷰에서 찾은 결함 3건입니다. 모두 이번 이전에서 새로 생겼고 배포된 적은 없습니다.

## 대상 파일

- `packages/scrollbar-toc/src/core/track-layout.ts`(`layoutTrack`의 `pullGroupsUp`)
- `packages/scrollbar-toc/src/dom/create-scrollbar-toc.ts`(`createScrollbarToc`의 컨테이너 해석 · 관찰 대상 교체 · 묶음 변이 판정), `packages/scrollbar-toc/src/dom/render-groups.ts`(`GROUP_SLOT` 공개)
- `packages/shadcn/components/scrollbar-toc.tsx`(`ScrollbarToc` 래퍼)
- 회귀 테스트: `packages/scrollbar-toc/tests/track-layout.test.ts`(`마지막 묶음이 펼친 높이로 뷰포트 아래 끝 8px 안쪽에 걸쳐도 뷰포트 안에서 끝나면 당기지 않는다`, `뷰포트 안에 들어오는 배치는 원래 알고리즘과 같은 값을 낸다`), `packages/scrollbar-toc/tests/create-scrollbar-toc.test.ts`(`body 를 컨테이너로 쓰는 인스턴스 둘이 서로의 묶음 변화로 다시 그리지 않는다`, `컨테이너 함수` 3건), `apps/showcase/e2e/interaction/scrollbar-toc.e2e.ts`(`containerSelector 로 찾은 본문 요소가 교체되면 새 요소의 헤딩으로 다시 그리고 새 요소의 변화를 따른다`)

## 증상

1. 긴 문서용 상한 클램프가 이미 뷰포트 안에 보이던 배치까지 위로 당겼습니다. 당기는 조건이 "마지막 묶음의 펼친 아래 끝이 `뷰포트 높이 - 8px`를 넘는가"여서, 펼친 아래 끝이 `vh - 8`과 `vh` 사이인 배치가 바뀌었습니다. 결정은 "뷰포트 안에 들어오는 경우에는 결과가 같아야 한다"입니다.
2. 래퍼가 효과 시점에 컨테이너를 한 번만 찾아 그 요소로 컨트롤러를 고정했습니다. 효과의 의존 값(`contentKey` 등)이 그대로인 채 본문 요소가 교체되면 다음 재계산에서 컨테이너가 문서에서 떨어져 인디케이터가 통째로 사라지고, 효과 시점에 컨테이너가 없으면 나중에 나타나도 인디케이터가 생기지 않았습니다. 이전 래퍼는 다시 그릴 때마다 `containerRef.current ?? querySelector(containerSelector)`로 컨테이너를 다시 찾았습니다.
3. 자기 묶음을 붙이고 떼는 변이를 무시하는 판정이 인스턴스마다 따로 있어, 컨테이너가 `body`인 인스턴스가 둘이면 서로 상대 묶음의 변이를 외부 변화로 보고 번갈아 다시 그렸습니다. 이 순환이 매 프레임 끝없이 이어져 버튼이 매 프레임 새 요소로 바뀌었습니다.

## 재현

1. `layoutTrack({ documentTops: [400, 19500], documentHeight: 20000, viewportHeight: 900, scrollOffset: 44, buttonHeight: 22 })`: 예전 계산의 마지막 묶음 top은 `875.52`(펼친 아래 끝 `897.52`, 뷰포트 안)인데 `870`이 나왔습니다. 무작위 배치 가운데 펼친 묶음이 모두 뷰포트 안에서 끝나는 `16912`건 중 `887`건이 달랐습니다.
2. happy-dom 21.0.4 와 react-dom 19.3 으로 `<main><ScrollbarToc /><Page key={slug} /></main>`를 렌더하고 `slug`를 바꿔 `article`을 교체한 뒤 `resize`를 보내면 이전 래퍼는 `B0, B1, B2`, 수정 전 래퍼는 빈 목록이었습니다. 컨테이너가 나중에 마운트되는 경우도 이전 래퍼 `B0, B1, B2`, 수정 전 래퍼 빈 목록이었습니다.
3. happy-dom 에서 `createScrollbarToc(document.body)`를 두 번 만들면 `200ms` 동안 `requestAnimationFrame` 요청이 `5312`회였습니다(인스턴스 하나일 때 `0`회).

## 원인

1. 넘침 판정과 당길 목표를 같은 값(`trackBottom = viewportHeight - TRACK_INSET_PX`)으로 썼습니다. 무작위 동치 테스트도 비교 대상을 `<= viewportHeight - TRACK_INSET_PX`로 걸러, 바뀌는 구간을 처음부터 빼고 비교했습니다.
2. `createScrollbarToc`가 `HTMLElement`만 받아, 래퍼가 하던 "재계산마다 컨테이너 다시 찾기"를 옮길 자리가 없었습니다.
3. 무시할 노드를 인스턴스 지역 `WeakSet`으로 판정했습니다.

## 해결

1. 넘침 판정은 마지막 묶음의 펼친 아래 끝이 `viewportHeight`를 넘을 때로 좁히고, 당길 목표만 `viewportHeight - TRACK_INSET_PX`로 둡니다. 펼친 묶음이 뷰포트 안에서 끝나는 배치는 비트 단위로 예전 값과 같습니다(무작위 `16802`건 차이 `0`, 단위 테스트 2000건). 동치 테스트의 비교 대상 필터를 `<= viewportHeight`로 바꿨고, 수정 전 코드에서 실패함을 확인했습니다.
2. `createScrollbarToc`가 `HTMLElement | (() => HTMLElement | null)`(`ScrollbarTocContainer`)을 받습니다. 함수면 `refresh`마다 불러 컨테이너를 해석하고, 컨테이너가 바뀌면 `ResizeObserver`(문서 · `body` · 컨테이너)와 `MutationObserver`(컨테이너) 대상을 새 요소로 옮깁니다. `null`이면 문서 · `body`만 관찰하며 그리지 않습니다. 래퍼는 `() => containerRef?.current ?? document.querySelector(containerSelector)`를 넘기고 컨테이너가 없어도 컨트롤러를 만듭니다. 문서 · `body` 관찰은 처음부터 하므로, 이전 래퍼(컨테이너가 없으면 관찰자를 만들지 않음)와 달리 나중에 나타난 본문이 문서 높이를 바꾸면 `resize` 없이도 그립니다.
3. 변이 노드가 모두 인디케이터 묶음(`data-slot='scrollbar-toc-group'`인 요소)이면 소유 인스턴스와 상관없이 무시합니다. 같은 패키지가 두 벌 번들돼도 판정이 같습니다.

## 적용 시점

- "기존 결과와 같아야 한다"는 결정을 구현할 때는 판정 조건과 보정 목표를 따로 두고, 동치 테스트의 비교 대상을 결정 문구 그대로의 범위로 거릅니다.
- 래퍼의 동작을 라이브러리로 옮길 때는 래퍼가 언제 무엇을 다시 읽었는지(재계산마다 다시 찾던 값)를 목록으로 만들어 옮깁니다.
- 공용 DOM 위치(`body`)에 붙이는 요소의 변이를 무시할 때는 인스턴스 상태가 아니라 DOM 계약 속성으로 판정합니다.
