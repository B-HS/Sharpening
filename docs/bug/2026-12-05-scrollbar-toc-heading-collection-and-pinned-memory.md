# scrollbar-toc 라이브러리 — 모든 수준 제외 시 예외, 다듬지 않은 라벨 · 빈 헤딩 · 숨은 헤딩, 쓰이지 않는 옵션, 사용자 입력 뒤 남는 문서 끝 기억

## 대상 파일

- 수정 전: `vendor/scrollbar-toc/dist/index.js`(2026-12-05 삭제, 현재 `packages/scrollbar-toc`)(원본 `src/utils/parse.ts`, `src/ui/button.ts`, `src/types/position.ts`), `packages/shadcn/components/scrollbar-toc.tsx`(`resolveActiveButton`, 클릭 기억)
- 수정 후: `packages/scrollbar-toc/src/core/heading-levels.ts`, `src/dom/headings.ts`(`collectHeadings`), `src/core/active-heading.ts`(`resolveActiveHeading`, `pinNavigationTarget`), `src/dom/create-scrollbar-toc.ts`
- 회귀 테스트: `packages/scrollbar-toc/tests/heading-levels.test.ts`, `headings.test.ts`, `active-heading.test.ts`, `create-scrollbar-toc.test.ts`(`활성 항목` 묶음), `apps/showcase/e2e/interaction/scrollbar-toc.e2e.ts`(`숨은 헤딩과 텍스트가 없는 헤딩은 인디케이터를 만들지 않는다`)

## 증상

1. `exceptLevel`로 모든 수준을 빼면 빈 선택자로 `querySelectorAll`을 불러 `DOMException`이 났습니다. 원본 테스트가 이 예외를 정상 동작으로 고정했습니다. 수준 타입도 `number[]`라 `0`이나 `7`을 받았습니다.
2. 버튼 라벨이 헤딩의 `textContent` 그대로라 앞뒤 공백과 줄바꿈이 남았고, 텍스트가 없는 헤딩은 이름 없는 버튼이 되었으며, `display: none`이나 `hidden` 헤딩도 인디케이터가 되었습니다(위치 `0`으로 계산돼 트랙 맨 위에 놓임).
3. `ButtonOptions.buttonTopOffset`은 선언만 있고 어디에서도 읽지 않았습니다.
4. 최대 스크롤로 닿지 못하는 항목을 누른 뒤 부드러운 이동 도중 사용자가 휠 등으로 다른 곳으로 가면 기억이 남아, 나중에 문서 끝에 닿았을 때 그 항목이 활성이 될 수 있었습니다(`docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 11절 6번의 미결 항목).

## 재현

- 수정 전 코드를 happy-dom 에서 실행한 단위 테스트:
    1. `parseHeading(article, [1, 2, 3, 4, 5, 6])`이 `DOMException: The provided selector is empty.`를 던집니다.
    2. `<h2>  Install\n  </h2><h2>   </h2><h2 style="display:none">Hidden</h2>`에서 버튼 3개(`"  Install\n  "`, `"   "`, `"Hidden"`)가 생깁니다.
    3. 이전 래퍼에서 `Second`(닿지 못함)를 누르고 문서 끝에 닿은 뒤 휠 입력을 보내고 다시 문서 끝에서 판정하면 활성 항목이 마지막 헤딩 `Third`가 아니라 `Second`입니다.
- 브라우저: `/examples/tech-blog`의 본문에 숨은 헤딩 2개와 빈 헤딩 1개를 덧붙이면 이전 빌드는 인디케이터가 5개에서 8개가 됩니다.

## 원인

- 선택자를 남은 수준으로 이어 붙이기만 하고 빈 목록을 처리하지 않았습니다.
- 헤딩 수집 단계에 렌더 여부와 라벨 판정이 없었습니다.
- 문서 끝 기억을 지우는 조건이 "문서 끝에 닿은 뒤 벗어남"뿐이었습니다.

## 해결

- `HeadingLevel`을 `1 | 2 | 3 | 4 | 5 | 6` 유니온으로 두고 `toHeadingSelector`가 모든 수준을 빼면 빈 문자열을, `collectHeadings`가 빈 목록을 돌려줍니다. 래퍼의 `exceptLevel?: number[]` prop은 그대로 두고 `isHeadingLevel`로 `1`~`6`만 넘깁니다.
- `collectHeadings`는 라벨을 `trim`하고, 라벨이 비었거나 `getClientRects()`가 빈(상자를 그리지 않는) 헤딩을 뺍니다.
- 새 옵션 타입에는 `buttonTopOffset`, `className`, `onClick`을 두지 않습니다.
- 활성 판정을 순수 상태 전이 `resolveActiveHeading`으로 옮겼고, 컨트롤러는 사용자 입력(`wheel`, `touchstart`, 스크롤 키 `ArrowUp` · `ArrowDown` · `PageUp` · `PageDown` · `Home` · `End` · `Space`의 `keydown`)이 오면 기억을 지웁니다. `Tab`처럼 스크롤하지 않는 키는 지우지 않아, 키보드로 항목을 누른 뒤 다음 항목으로 포커스를 옮겨도 기억이 유지됩니다.

## 적용 시점

- 사용자 입력으로 목록을 만들 때 빈 결과는 예외가 아니라 빈 목록으로 돌려줍니다.
- 화면에 보이는 요소에서 만드는 내비게이션은 렌더되지 않는 요소와 이름 없는 요소를 뺍니다.
- 이동 의도를 기억하는 상태는 사용자가 직접 스크롤하기 시작하면 지웁니다.
