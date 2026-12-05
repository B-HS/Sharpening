# ScrollbarToc — 인디케이터를 클릭할 수 없고, 클릭해도 헤딩이 sticky 헤더 위로 사라지는 문제

## 대상 파일

- `packages/shadcn/components/scrollbar-toc.tsx` (`ScrollbarToc`)
- 관련 스타일(수정하지 않음): `packages/css/components.css`의 `[data-bscroll-toc='true']` 규칙
- 라이브러리(수정하지 않음): `vendor/scrollbar-toc`(2026-12-05 삭제, 현재 `packages/scrollbar-toc`) (`scrollbar-toc@1.0.3`)
- 회귀 방지: `apps/showcase/e2e/interaction/scrollbar-toc.e2e.ts`

## 증상

- `/tech-blog` `1440x900`에서 우측 인디케이터 항목을 Playwright 로 클릭하면 `<a href="#markdown-article"> intercepts pointer events`로 클릭이 끝나지 않았습니다. 항목은 `12x2px` 회색 막대 안에 잘린 브라우저 기본 버튼이었고, 헤딩 수준별 폭(`h1` `18px`, `h2` `14px`, `h3` `10px`)과 색이 전혀 적용되지 않았습니다.
- 막대 2px 위로 호버해 펼친 뒤 클릭하면 이동은 일어나지만, 헤딩이 화면 상단보다 `88px` 위로 지나가 sticky ThemeBar 뒤와 화면 밖으로 사라졌습니다.

## 재현

1. `apps/showcase`에서 수정 전 빌드로 `bunx playwright test e2e/interaction/scrollbar-toc.e2e.ts`를 실행합니다.
2. `1024px` 이상 뷰포트 3종에서 6건이 실패합니다. 구조 단언은 항목이 `BUTTON`이 아니라 그룹 `DIV`이고 `data-heading-level`이 비어 있어 실패하고, 클릭 단언은 `scrollY`가 `offsetTop - 88`이 아니어서 실패합니다.

## 원인

1. 스타일 대상 불일치: `scrollbar-toc@1.0.3`의 `renderButtons`는 `data-bscroll-toc='true'`를 버튼이 아니라 버튼들을 묶는 고정 위치 그룹 `div`에 붙입니다. 반면 Sharpening 스타일은 `[data-bscroll-toc='true']`를 항목 하나(폭 `12px`, 높이 `2px !important`, `overflow: hidden`, `data-heading-level`별 폭)로 정의했습니다. 그 결과 그룹이 `12x2px`로 잘리고 버튼은 스타일 없이 그 안에 갇혔으며, 라이브러리는 `data-heading-level`을 붙이지 않아 수준별 규칙이 한 번도 적용되지 않았습니다.
2. 오프셋 부호: 라이브러리는 클릭 시 `window.scrollTo({ top: 헤딩 offsetTop + scrollOffset })`로 이동하므로 헤더 높이만큼 띄우려면 음수를 넘겨야 합니다(라이브러리 README 예시 `scrollOffset: -100`, 원본 `bblog`의 `scrollOffset: -60`). 래퍼는 "헤더 오프셋" 의미의 양수 기본값 `88`을 그대로 넘겨 헤딩보다 `88px` 아래로 스크롤했습니다.

## 해결

- 래퍼가 `setScrollToc` 대신 같은 라이브러리의 하위 API(`parseHeading`, `calculateHeadingPositions`, `renderButtons`)로 인디케이터를 직접 조립합니다. 그룹에서는 `data-bscroll-toc`를 떼고 `data-slot='scrollbar-toc-group'`과 기존 스타일이 그룹에 주던 `z-index`(`var(--sp-z-scroll-indicator)`)를 인라인으로 옮기며, 각 버튼에 `type='button'`, `data-bscroll-toc='true'`, 헤딩 텍스트로 대응시킨 `data-heading-level`을 붙인 뒤 `body`에 추가합니다. 정리는 래퍼가 만든 그룹을 제거하는 것으로 합니다.
- `scrollOffset` prop 은 "sticky 헤더 위로 띄울 양수 px" 의미를 유지하고, 라이브러리에는 `-scrollOffset`을 넘깁니다. 음수 오프셋 때문에 문서 맨 위 헤딩의 인디케이터 위치가 음수가 되지 않도록 `fixedTop`을 0 이상으로 제한합니다.
- 스타일 파일과 라이브러리는 바꾸지 않았습니다. 명세(`docs/components/editorial-and-scroll.md`)의 "스타일은 `[data-bscroll-toc='true']`에서 정의" 계약을 항목 단위로 실제로 충족시키는 방향입니다.

## 남은 한계

- 활성(현재 위치) 항목 표시는 이 수정 시점에는 라이브러리와 명세 모두에 없어 구현하지 않았고, 이후 래퍼에 구현했습니다(`docs/components/editorial-and-scroll.md`의 `ScrollbarToc` 절, `docs/bug/2026-12-04-scrollbar-toc-active-unreachable-headings.md`).
- 이 수정 시점에 `buttonTopOffset` prop 은 라이브러리가 읽지 않는 옵션이라 효과가 없었고, 이후 결함 수정 단계에서 래퍼 props 에서 제거했습니다(`CHANGELOG.md` `[Unreleased]` 제거 절). 현재 `ScrollbarTocProps`에는 없습니다.
- `/tech-blog` `1440` · `2560` · `3840` 기준 이미지 12개를 인디케이터 변경에 맞춰 갱신했습니다.
- 클릭 이동 위치는 인디케이터를 그린 시점의 값이라, 본문 위쪽 레이아웃이 바뀌면 같은 증상이 다시 나타났습니다. `docs/bug/2026-12-04-scrollbar-toc-stale-position-after-layout-shift.md`에서 클릭 시점 계산으로 고쳤습니다.
- 인디케이터가 본문 우측 끝 컨트롤 위에 겹치던 문제는 `docs/bug/2026-12-04-scrollbar-toc-indicator-overlaps-content.md`에서 우측 레일 예약으로 고쳤습니다.

## 적용 시점

- 서드파티 DOM 을 Sharpening 스타일로 꾸밀 때는 라이브러리가 실제로 어떤 요소에 속성을 붙이는지 렌더링 결과로 확인합니다. 라이브러리 옵션의 부호와 단위는 README 예시와 원본 사용처로 확인합니다.
