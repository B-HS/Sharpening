# 스크롤 오프셋 — 해시 · 인디케이터 · 포커스 이동 위치가 고정 크롬 높이와 어긋나던 문제

## 대상 파일

- `packages/css/reset.css` (`html`의 `scroll-padding-block-start`)
- `packages/shadcn/components/scrollbar-toc.tsx` (`scrollOffset` 기본값, 인디케이터 위치 하한)
- `apps/showcase/src/widgets/theme-bar/theme-bar.tsx`, `apps/showcase/src/features/component-doc/component-doc-shell.client.tsx`, `apps/showcase/src/widgets/developer-portal/developer-portal.tsx`, `apps/showcase/src/features/media-studio/scanner-studio.client.tsx` (`data-sticky-chrome` 표시)
- `apps/showcase/src/widgets/component-doc/component-doc-section.tsx`, `component-doc-overview.tsx`, `component-doc-page.tsx`, `apps/showcase/src/widgets/paas-console/paas-console.tsx`, `apps/showcase/src/features/coverage-matrix/coverage-matrix.client.tsx`, `apps/showcase/src/features/component-demo/markdown-demo.tsx`, `scrollbar-toc-demo.client.tsx` (페이지별 `scroll-mt-*` · `scrollOffset` 제거)

## 증상

`html`의 스크롤 패딩이 `80px` 하나였고, 실제 고정 크롬 높이는 화면마다 달랐습니다(모바일 주 헤더 `40px`, 데스크톱 주 헤더 `44px`, 데스크톱 주 헤더 + 고정 보조 헤더 `84px`). 그 차이를 페이지마다 다른 `scroll-mt-*`로 메우고 있었습니다.

수정 전 측정(대상 상단과 고정 크롬 하단의 차이, `px`):

| 화면                                                                                                               | 380             | 1440                                   |
| ------------------------------------------------------------------------------------------------------------------ | --------------- | -------------------------------------- |
| `/` `#home-components` (보조 헤더 없음)                                                                            | `+40`           | 문서 끝이라 도달 못 함                 |
| `/components/markdown` 데모 헤딩 (고정 보조 헤더)                                                                  | `+40`           | `+12` (`md:*:scroll-mt-4`로 보정한 값) |
| `/examples/developer-portal` `#quickstart` · `#faq` · `#coverage` (고정 보조 헤더, `scroll-mt-12 md:scroll-mt-24`) | `+88`           | `+92`                                  |
| `/examples/tech-blog` `#markdown-article`과 본문 헤딩 (보조 헤더가 고정 아님)                                      | `+40`           | `+36`                                  |
| `/examples/tech-blog` `ScrollbarToc` 클릭 (`scrollOffset` 기본 `88`)                                               | 인디케이터 숨김 | `+44`                                  |
| `/components/*` 키보드 포커스 이동(`Shift+Tab`)                                                                    | `+40`           | `-4` (보조 헤더 아래로 `4px` 들어감)   |

문서 페이지의 섹션(`-scroll-mt-10 md:scroll-mt-1`)만 `80 - 40 = 40`, `80 + 4 = 84`로 맞춰져 있었고, 같은 페이지 안의 다른 대상(데모 헤딩, 포커스된 링크)은 맞지 않았습니다.

## 재현

1. 수정 전 빌드에서 `380x812`로 `/examples/developer-portal#faq`를 엽니다. `#faq`의 `getBoundingClientRect().top`이 `127.5`입니다(헤더 하단 `40`).
2. `1440x900`으로 `/components`를 열고 문서 끝에서 `Shift+Tab`을 누르면 포커스된 카드의 `top`이 `80.1`이고 보조 헤더 하단은 `84`입니다.

## 원인

- 스크롤 패딩이 토큰 `--sp-dim-rail-chrome-height`의 두 배(`80px`)로 고정돼 있어 어떤 화면의 크롬 높이와도 같지 않았습니다.
- 그 위에 사용처가 `scroll-mt-*`를 더해, 해시 이동 위치가 "전역 패딩 + 요소 여백"의 합으로 정해졌습니다. 값의 출처가 두 곳이고 페이지마다 달랐습니다.
- `ScrollbarToc`는 같은 값을 숫자 prop(`scrollOffset`, 기본 `88`)으로 따로 받아 세 번째 출처가 됐습니다.

## 해결

이동 위치는 `html`의 스크롤 패딩 한 곳에서 정하고, 값은 토큰에서 계산합니다.

- `reset.css`
    - 기본: `scroll-padding-block-start: var(--sp-dim-header-height-mobile)` (`40px`)
    - `768px` 이상: `var(--sp-dim-header-height)` (`44px`)
    - `768px` 이상이고 문서에 `data-sticky-chrome='sub-bar'` 요소가 있으면(`html:has(...)`): `calc(var(--sp-dim-header-height) + var(--sp-dim-sub-bar-height))` (`84px`)
- 고정되는 크롬에 표시를 붙입니다. 주 헤더는 `data-sticky-chrome='header'`, 데스크톱에서 고정되는 보조 헤더(`md:sticky md:top-header`)는 `data-sticky-chrome='sub-bar'`입니다. 고정되지 않는 보조 헤더(`/examples/paas-console`, `/examples/tech-blog`, `/examples/ai-workbench`)에는 붙이지 않습니다.
- 쇼케이스의 `scroll-mt-*`를 모두 지웠습니다.
- `ScrollbarToc`의 `scrollOffset`은 넘기지 않으면 `html`의 `scroll-padding-block-start` 계산값을 읽습니다(인디케이터를 다시 조립할 때마다 읽으므로 폭이 바뀌어도 따라갑니다). 쇼케이스의 두 사용처(`/components/[slug]`, `ScrollbarToc` 데모)에서 `scrollOffset={93}`을 지웠습니다.
- `ScrollbarToc`는 헤딩 요소의 상단을 기준선에 맞춥니다. 문서 페이지의 섹션 제목(`h2`)은 `36px` 바 안에서 세로 가운데에 놓여 섹션 상단보다 `9px` 아래에 있었고, 그래서 `93 = 84 + 9`라는 값이 필요했습니다. `h2`가 바 높이를 채우게(`flex items-center self-stretch`, 글자는 안쪽 `span`) 바꿔 헤딩 상단과 섹션 상단을 같게 했습니다.
- 인디케이터 위치의 하한은 `scrollOffset + 8px`입니다. 하한이 크롬 높이와 같으면 첫 막대(`2px`)가 보조 헤더 아래 선에 붙어 `3px` 선처럼 보입니다.

수정 후 측정(`380x812`, `1440x900`, 대상 상단과 고정 크롬 하단의 차이): 해시 이동 52건 중 문서 끝이라 도달할 수 없는 11건과 아래 '남은 한계'의 1건을 뺀 40건이 모두 `±0.5px` 안입니다(최대 `0.48px`. `/`, `/components`, `/components/button`, `/components/markdown`, `/examples/developer-portal`, `/examples/paas-console`, `/examples/tech-blog`). `ScrollbarToc` 클릭 22건 중 문서 끝에 걸리는 4건을 뺀 18건도 `±0.5px` 안이고(최대 `0.42px`) 첫 인디케이터는 `top 92`입니다. 계산된 스크롤 패딩은 `380`에서 `40px`, `1440`에서 `44px`(보조 헤더가 없거나 고정이 아닌 화면) · `84px`(고정 보조 헤더 화면)입니다.

## 남은 한계

- 해시가 붙은 주소로 처음 열 때 대상이 문서 끝 한 화면 안에 있으면, 하이드레이션 뒤 `GoToTopRail`(`60px`)이 생기기 전의 최대 스크롤 위치에 멈춥니다. 대상이 크롬 아래까지 올라올 수 없는 구간이라 화면 안에는 보이지만 `60px` 더 올라갈 수 있는 위치입니다(`/components/markdown#doc-props` `1440`).
- 순수 CSS 계층(`.sp-page-header`, `.sp-sub-header`)에는 `data-sticky-chrome` 표시가 없습니다. `.sp-page-header` 높이는 기본값(`40` · `44px`)과 같고, `.sp-sub-header`는 아래 후속 수정으로 가산합니다.

## 후속 수정 (2026-12-05) — `.sp-sub-header` 가산

- `.sp-sub-header`는 `768px` 이상에서 `position: sticky; top: var(--sp-dim-header-height)`(높이 `--sp-dim-sub-header-height` `24px`)라, 문서를 스크롤하는 배치에서는 주 헤더 아래 `24px` 띠를 덮습니다. `.sp-shell` 밖에서 쓰면 해시 이동 대상이 그 띠 밑으로 들어갑니다.
- `reset.css`의 `768px` 이상 규칙에 `html:has(.sp-sub-header)`를 더해 스크롤 패딩을 `calc(var(--sp-dim-header-height) + var(--sp-dim-sub-header-height))`(`68px`)로 둡니다. `[data-sticky-chrome='sub-bar']` 규칙을 뒤에 둬 두 표시가 함께 있으면 `84px`이 이깁니다.
- `.sp-shell` 화면은 `768px` 이상에서 문서가 스크롤되지 않으므로 이 값이 이동 위치에 영향을 주지 않습니다. 쇼케이스에는 `.sp-sub-header`를 쓰는 화면이 없어 계산된 스크롤 패딩은 그대로입니다.

## 적용 시점

- 고정되는 보조 헤더를 새로 만들면 `data-sticky-chrome='sub-bar'`를 붙입니다. 빠지면 해시 이동 대상이 보조 헤더 아래로 `40px` 들어갑니다.
- 사용처와 컴포넌트에 `scroll-mt-*`를 고정값으로 두지 않습니다. 바 안에 놓인 헤딩을 `ScrollbarToc` 대상으로 쓸 때는 헤딩 요소가 바 높이를 채우게 합니다.
