# MediaImage — 하이드레이션 전에 로드되거나 실패한 이미지가 스켈레톤에 머무는 문제

## 대상 파일

- `packages/shadcn/components/media-image.tsx` (`MediaImage`)
- 회귀 방지: `apps/showcase/e2e/hydration/media-image.e2e.ts`

## 증상

- `/tech-blog`의 서버 렌더링된 `MediaImage` 3개(FEATURED DIAGRAM 1개, 마이크로 로그 피드 썸네일 2개)가 페이지를 연 뒤에도 계속 `Skeleton`만 보이고 이미지는 `opacity: 0`으로 남았습니다.
- 브라우저에서 `img.complete === true`, `naturalWidth === 800`으로 로드는 이미 끝난 상태였습니다.
- 스냅샷 기준 이미지에 회색 빈 상자로 찍혔고, 이미지 로드와 하이드레이션의 순서에 따라 결과가 달라질 수 있어 스냅샷 비결정 요인이기도 했습니다.

## 재현

1. `apps/showcase`에서 `bunx playwright test e2e/hydration`을 실행합니다.
2. 수정 전 빌드에서는 `toHaveCSS('opacity', '1')`이 `Received: "0"`으로 15초 타임아웃 실패합니다.

## 원인

- `MediaImage`는 `<img onLoad>`가 호출돼야 `isLoaded`를 `true`로 바꿉니다.
- 서버가 `<img src=...>`를 HTML 로 내려보내면 브라우저는 React 하이드레이션보다 먼저 이미지를 로드하고 `load` 이벤트를 발생시킵니다. React 는 하이드레이션 시점에 리스너를 붙이므로 그 전에 지나간 `load` 이벤트를 받지 못합니다. data URI 나 캐시된 이미지는 항상 이 순서가 됩니다.
- 그 결과 `isLoaded`가 영원히 `false`로 남아 스켈레톤이 유지됐습니다.

## 해결

- `img`에 `ref`를 연결하고, 마운트 직후와 `activeSrc`가 바뀐 뒤에 `image.complete && image.naturalWidth > 0`이면 `isLoaded`를 `true`로 맞추는 `useEffect`를 추가했습니다. 이미 끝난 로드 상태(외부 시스템인 DOM)를 컴포넌트 상태와 동기화하는 용도입니다.
- 하이드레이션 이후에 로드되는 이미지는 기존대로 `onLoad`가 처리합니다.

## 추가 수정 — 하이드레이션 전에 실패한 이미지

### 증상

- 서버 렌더링된 이미지가 하이드레이션 전에 `error`로 끝나면(`complete === true`, `naturalWidth === 0`) 스켈레톤이 계속 남고 `subSrc` 폴백, 실패 표시, `onError`가 모두 동작하지 않았습니다. `Markdown`이 본문 이미지를 `MediaImage`로 그리므로 깨진 이미지 URL 이 든 문서가 이 경로에 해당합니다.
- 처음에는 `naturalWidth === 0`이 고유 크기가 없는 정상 SVG 와 구분되지 않는다는 이유로 이 경우를 다루지 않았습니다. 구분할 필요가 없는 방식으로 다시 고쳤습니다.

### 재현

1. 수정 전 빌드로 `bunx playwright test e2e/hydration`을 실행합니다.
2. `서버 렌더링 이미지가 스켈레톤에 머물지 않고 실패 표시로 바뀐다`가 스켈레톤 `2`개가 남아 실패합니다. 테스트는 문서 응답의 첫 `MediaImage` 주소를 `404` 주소로 바꾸고, 그 응답이 도착할 때까지 스크립트 로드를 붙잡아 `error`가 하이드레이션보다 먼저 나게 만듭니다.

### 해결

- 마운트와 `activeSrc` 변경 직후, 이미지가 `complete`인데 `naturalWidth`가 `0`이고 이 주소의 `load` · `error`를 React 가 받은 적이 없으면 `image.src`에 같은 주소를 다시 넣습니다. 브라우저가 요청을 다시 수행해 `load` 또는 `error`를 리스너가 붙은 상태에서 다시 발생시키므로, 깨진 이미지는 기존 `handleError`(`subSrc` 전환, 실패 표시, `onError`)를, 고유 크기가 없는 정상 이미지는 `handleLoad`를 그대로 탑니다. `next/image`가 같은 문제에 쓰는 방식입니다.
- `load` · `error`를 처리한 주소는 `ref`에 기록해, 하이드레이션 직후 이벤트가 정상 전달된 이미지를 다시 요청하지 않게 했습니다.
- `image.decode()`로 깨짐을 판별해 합성 `error`를 보내는 방법도 검토했습니다. 네트워크 재요청이 없는 대신 고유 크기 없는 SVG 에 대한 `decode()` 동작이 엔진마다 같은지 확인하지 못했고 `onError`에 브라우저가 발생시킨 이벤트를 넘길 수 없어 택하지 않았습니다.

## 남은 한계

- 소비자가 `ref` prop 을 직접 넘기면 내부 `ref`보다 우선하므로(기존 동작 유지) 이 보정이 적용되지 않습니다. 현재 저장소 안에는 `ref`를 넘기는 사용처가 없습니다.
- 하이드레이션 전에 실패한 이미지는 한 번 더 요청됩니다. 느리게 실패하는 주소라면 그 시간만큼 스켈레톤이 더 보입니다.
- 하이드레이션 전에 로드가 끝난 이미지는 표시만 맞추고 `onLoad`는 호출하지 않습니다(기존 동작).
- `subSrc` 폴백이 하이드레이션 전 실패에서 동작하는지는 서버 렌더링되는 `subSrc` 사용처가 없어 E2E 로 확인하지 못했습니다. 실패 표시와 같은 `handleError` 분기입니다. `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 테스트 부채에 기록했습니다.

## 적용 시점

- 서버 렌더링되는 요소에서 `load`, `error` 같은 일회성 DOM 이벤트로 상태를 바꿀 때는 하이드레이션 전에 이벤트가 지나갔을 가능성을 마운트 시점에 한 번 확인합니다.
