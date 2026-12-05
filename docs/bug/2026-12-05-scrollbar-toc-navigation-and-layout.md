# scrollbar-toc 라이브러리 — 낡은 클릭 목표, 정수 위치, DOM 계약 불일치, 동작 줄이기 무시, buttonHeight 0 무시, 긴 문서에서 묶음이 뷰포트 밖

## 대상 파일

- 수정 전: `vendor/scrollbar-toc/dist/index.js`(2026-12-05 삭제, 현재 `packages/scrollbar-toc`)(원본 `src/ui/button.ts`, `src/utils/calculate.ts`), `packages/shadcn/components/scrollbar-toc.tsx`(라이브러리 한계를 메우던 래퍼)
- 수정 후: `packages/scrollbar-toc/src/core/track-layout.ts`(`layoutTrack`), `src/core/scroll-target.ts`(`resolveScrollTarget`), `src/dom/render-groups.ts`(`renderGroups`), `src/dom/create-scrollbar-toc.ts`, `packages/shadcn/components/scrollbar-toc.tsx`
- 회귀 테스트: `packages/scrollbar-toc/tests/track-layout.test.ts`, `scroll-target.test.ts`, `render-groups.test.ts`, `create-scrollbar-toc.test.ts`(`클릭 이동`, `배치` 묶음), `apps/showcase/e2e/interaction/scrollbar-toc.e2e.ts`(`ScrollbarToc 이동과 헤딩 수집`)

## 증상

1. 항목 클릭 목표가 렌더 시점 헤딩 위치로 고정돼, 레이아웃이 바뀐 뒤 누르면 엉뚱한 곳으로 갔습니다. 래퍼는 묶음의 캡처 단계 리스너에서 `stopPropagation`으로 가로채 클릭 시점 목표를 다시 계산했는데, 그 때문에 `document`의 버블 단계 클릭 리스너가 인디케이터 클릭을 받지 못했습니다.
2. 헤딩 위치를 `offsetTop` 합(정수)으로 읽어 목표가 실제보다 최대 `1px` 아래가 되었습니다(래퍼가 `getBoundingClientRect`와 내림으로 다시 구현).
3. 라이브러리가 만드는 DOM이 Sharpening 계약과 달랐습니다: 버튼에 `type`이 없어 `submit`, `data-bscroll-toc`가 버튼이 아닌 묶음 `div`에 붙음, `data-heading-level` 없음. 래퍼가 속성을 옮겨 붙이고 버튼과 헤딩을 `textContent` 일치로 대응시켰기 때문에, 같은 제목의 헤딩이 있고 화면 순서와 문서 순서가 다르면 다른 헤딩으로 이동했습니다.
4. 라이브러리와 래퍼 모두 `scrollTo`에 `behavior: 'smooth'`를 명시해 `prefers-reduced-motion: reduce`에서도 부드럽게 스크롤했습니다(`reset.css`의 `scroll-behavior: auto !important`를 명시값이 덮음).
5. 기본값을 `||`로 처리해 `buttonHeight: 0`을 주면 `16`으로 바뀌었습니다.
6. 묶음을 아래로만 밀어내 하한이 없어, 헤딩이 많은 긴 문서에서 묶음이 뷰포트 밖으로 밀려 보이지도 누르지도 못했습니다.

## 재현

- 수정 전 코드(라이브러리 소스와 이전 래퍼)를 happy-dom 에서 실행한 단위 테스트:
    1. 헤딩을 `1200`에서 `800`으로 옮긴 뒤 클릭하면 `scrollTo` 목표가 `756`이 아니라 `1156`입니다. 이전 래퍼에서는 `document` 버블 클릭 리스너 호출 수가 `0`입니다.
    2. 헤딩 문서 위치 `1200.78`, 오프셋 `44`에서 목표가 `1156`이 아니라 `1157`입니다.
    3. 버튼의 `type` 속성이 `null`입니다. 이전 래퍼에 문서 위치 `3000`과 `300`의 `Same` 헤딩 둘을 주고 위쪽 항목을 누르면 목표가 `256`이 아니라 `2956`입니다.
    4. 동작 줄이기 설정에서 `scrollTo`의 `behavior`가 `'smooth'`입니다.
    5. `buttonHeight: 0`, 트랙 위치 `50`과 `58`이 한 묶음이 됩니다.
    6. 문서 높이 `60000px`, `h2` 200개, 뷰포트 높이 `900px`에서 묶음 40개 중 33개가 `top 900` 이상입니다.
- 브라우저: `/examples/tech-blog` `1440x900`에 `h2` 200개를 덧붙이면 묶음이 뷰포트 아래로 밀립니다. 이전 빌드에서 새 E2E 7건이 모두 실패합니다.

## 원인

- 위치 계산 · DOM 생성 · 클릭 핸들러가 한 번에 묶여 있고, 클릭 핸들러가 렌더 시점 값을 클로저로 잡았습니다.
- 버튼과 헤딩의 대응 정보를 라이브러리가 돌려주지 않아 래퍼가 텍스트로 다시 찾았습니다.
- 트랙 배치가 위로 밀기 한 방향뿐이었습니다.

## 해결

- 순수 계산으로 나눴습니다. `resolveScrollTarget`은 클릭 시점의 `getBoundingClientRect().top + scrollY`(소수)에서 오프셋을 빼 내림하고 `0..최대 스크롤`로 제한합니다. 항목마다 그 헤딩 요소를 참조로 잡은 `click` 리스너가 이 값으로 이동하며 전파를 막지 않습니다.
- `renderGroups`가 현행 DOM 계약을 직접 만듭니다: `div[data-slot='scrollbar-toc-group']` 안의 `button[type='button'][data-bscroll-toc='true'][data-heading-level]`. 쌓임 순서는 `packages/css/components.css`의 `[data-slot='scrollbar-toc-group']` 규칙으로 옮겼습니다.
- 이동 방식 기본값은 클릭할 때마다 `matchMedia('(prefers-reduced-motion: reduce)')`가 맞으면 `'instant'`, 아니면 `'smooth'`입니다(옵션 `scrollBehavior`로 고정 가능).
- 모든 기본값을 `??`로 바꿔 `buttonHeight: 0`을 그대로 씁니다.
- `layoutTrack`이 아래로 민 뒤, 마지막 묶음의 펼친 아래 끝이 뷰포트 아래 끝을 넘으면 뷰포트 아래 끝 `8px` 위에서 끝나도록 당기고 앞 묶음은 간격이 모자랄 때만 따라 올립니다. 마지막으로 `scrollOffset + 8px` 하한을 다시 적용해 모든 묶음이 트랙 안에서 시작합니다. 펼친 묶음이 이미 뷰포트 안에서 끝나는 배치는 예전 계산과 같은 값이라(무작위 입력 2000건 단위 테스트로 비교) 시각 기준 이미지가 바뀌지 않았습니다. 처음에는 당기는 조건을 `뷰포트 높이 - 8px`로 잡아 뷰포트 안에서 끝나던 배치 일부(아래 끝이 `vh - 8` ~ `vh`)까지 바꿨고, 리뷰에서 고쳤습니다(`docs/bug/2026-12-05-scrollbar-toc-migration-review-regressions.md`). 펼친 묶음이 트랙에 다 들어가지 않으면 위 끝이 이겨 앞 묶음들이 겹쳤습니다(정책 미결). 2026-12-05 넘침 포개기로 해결했습니다(`docs/bug/2026-12-05-scrollbar-toc-overflow-overlapping-groups.md`).
- 트랙 위치 계산의 헤딩 위치는 기준 이미지를 지키려고 예전과 같은 레이아웃 위치(`offsetTop` 합)를 씁니다. 소수 위치는 이동 목표와 활성 판정에 씁니다.

## 적용 시점

- 이동 목표처럼 시간이 지나면 바뀌는 값은 렌더 시점에 잡지 말고 동작 시점에 계산합니다.
- `scrollTo`에 `behavior`를 명시할 때는 동작 줄이기 설정을 함께 판정합니다.
- 화면 가장자리에 쌓는 요소는 한쪽 하한만 두지 말고 상하한을 함께 둡니다.
