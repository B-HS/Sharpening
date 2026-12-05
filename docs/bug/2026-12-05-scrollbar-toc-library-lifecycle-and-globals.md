# scrollbar-toc 라이브러리 — 전역 history 패치, 매 프레임 rAF, 재계산 없음, 저장소 코드 규칙 위반

## 대상 파일

- 수정 전: `vendor/scrollbar-toc/dist/index.js`(2026-12-05 삭제, 현재 `packages/scrollbar-toc`)(원본 `B-HS/scrollbar-toc` `dev` 브랜치 `package/src/core/toc.ts`, `src/ui/button.ts`, `test/setup.ts`, npm `scrollbar-toc@1.0.3`과 같은 코드)
- 수정 후: `packages/scrollbar-toc/src/dom/create-scrollbar-toc.ts`(`createScrollbarToc`), `packages/scrollbar-toc/tests/support/dom-environment.ts`
- 회귀 테스트: `packages/scrollbar-toc/tests/create-scrollbar-toc.test.ts`(`전역 history 를 바꾸지 않는다`, `변화가 없으면 requestAnimationFrame 을 예약하지 않는다`, `컨테이너에 헤딩이 추가되면 다음 프레임에 새 항목으로 다시 그린다`, `창 크기가 바뀌면 다음 프레임에 다시 그린다`, `body 를 컨테이너로 써도 자기 묶음을 붙이고 떼는 변화로는 다시 그리지 않는다`, `destroy 는 예약된 재계산을 취소한다`)

## 증상

1. `setScrollToc`를 처음 부르면 `history.pushState` · `replaceState`를 전역으로 감싸고 `popstate` 리스너를 붙이며, 정리 함수를 불러도 되돌리지 않았습니다. 같은 페이지의 라우터(Next.js 등)가 쓰는 전역 API가 라이브러리 코드를 거쳤습니다.
2. 마운트된 동안 컨테이너가 문서에 붙어 있는지 보려고 `requestAnimationFrame`을 매 프레임 다시 예약했습니다. 아무 변화가 없어도 프레임마다 콜백이 돌았습니다.
3. 헤딩 위치를 한 번만 계산해 크기 · 내용 · 창 크기 변화가 있어도 인디케이터 위치가 낡았습니다. `ScrollbarToc` 래퍼가 관찰자를 덧붙여 메웠습니다.
4. 원본 소스는 저장소 규칙과 맞지 않았습니다: `function` 키워드(이름 없는 `function (...args)`라 `verify`의 금지 패턴에 걸리지 않음), `as any` 6곳과 검증을 대신하는 `as`, 영어 테스트 설명, 저장소 Prettier 미통과(`src/core/toc.ts`), `bun:test` 타입이 없어 `tsc` 실패.

## 재현

- happy-dom 21.0.4 전역을 등록한 Bun 테스트에서 수정 전 소스를 import 해 확인했습니다.
    1. `setScrollToc(article)` 뒤 정리 함수를 불러도 `history.pushState`가 원래 함수와 다릅니다.
    2. `setScrollToc(article)` 뒤 아무 일도 하지 않고 `20ms` 기다리는 동안 `requestAnimationFrame` 호출이 `60094`회입니다(happy-dom 은 프레임 간격 제한이 없음).
    3. `setScrollToc(article)` 뒤 컨테이너에 `h2`를 추가하고 두 프레임을 기다려도 버튼은 1개 그대로입니다.

## 원인

- 컨테이너가 사라졌을 때 자동으로 정리하려고 라우터 이동(`pushState` · `replaceState` · `popstate`)과 rAF 폴링으로 분리를 감지했습니다. 수명을 호출하는 쪽이 정하는 API가 없었습니다.
- 위치 계산과 DOM 생성을 `setScrollToc` 한 번에 묶어 다시 계산하는 경로가 없었습니다.
- 원본 저장소의 도구(`tsdown`, `bunfig` preload)와 규칙으로 작성되어 이 저장소의 검사 대상에 들어 있지 않았습니다.

## 해결

- 새 DOM 계층 `createScrollbarToc(container, options)`가 `{ refresh, destroy }` 컨트롤러를 돌려주고 수명은 `destroy()`로 명시합니다. 전역 `history`와 `popstate`는 건드리지 않고 rAF 폴링을 없앴습니다. `ScrollbarToc` 래퍼는 효과 정리 함수에서 `destroy`를 부릅니다.
- `ResizeObserver`(컨테이너, `html`, `body`), `MutationObserver`(컨테이너), 창 `resize`가 생길 때만 `requestAnimationFrame` 한 번으로 묶어 다시 그립니다. 컨테이너가 `body`처럼 묶음을 품는 요소여도 자기 묶음을 붙이고 떼는 변이는 무시해 무한 재계산을 막습니다. `destroy`는 예약된 프레임, 리스너, 관찰자, 묶음을 모두 정리하고 여러 번 불러도 안전합니다.
- 소스를 `packages/scrollbar-toc`로 옮겨 arrow 함수, `any` · 검증용 `as` 제거, `??` 기본값, 한국어 테스트 설명으로 다시 썼습니다. `scripts/verify-system.ts` 검사 대상에 `packages/scrollbar-toc/{src,tests,scripts}`를, 루트 `typecheck`에 패키지 `tsconfig.json`을 넣었습니다.
- DOM 테스트는 `bunfig` preload 대신 파일마다 `@happy-dom/global-registrator`를 `beforeAll`에서 등록하고 `afterAll`에서 해제합니다. happy-dom 은 `fetch` · `Response` · `URL` · `setTimeout`까지 바꾸고 `bun test`는 파일 사이에 전역이 남으므로, 전역 등록은 `scripts/` 테스트를 깨뜨립니다.

## 적용 시점

- 라이브러리에 수명이 있는 기능을 둘 때는 전역 API를 감싸거나 폴링하지 말고 `destroy`를 돌려줘 호출하는 쪽이 정리하게 합니다.
- DOM 전역이 필요한 단위 테스트는 파일 단위로 등록 · 해제합니다.
