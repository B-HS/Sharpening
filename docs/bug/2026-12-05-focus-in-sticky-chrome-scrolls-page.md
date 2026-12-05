# 고정 헤더 안 컨트롤에 포커스가 가면 문서가 반 화면 위로 튀던 문제

## 대상 파일

- `packages/css/reset.css` (`[data-sticky-chrome] *` · `.sp-page-header *` · `.sp-sub-header *`의 `scroll-margin-block-end`, `:focus-visible`의 `scroll-margin-block`)
- `apps/showcase/src/widgets/theme-bar/theme-bar.tsx` 외 고정 크롬 3곳(`data-sticky-chrome`)

## 증상

1. 문서를 `600px` 내린 상태에서 주 헤더의 `페이지 예시` 메뉴나 프리셋 메뉴를 마우스로 열었다가 `Escape`나 바깥 클릭으로 닫으면 문서가 `600 -> 132`(`1440x900`), `600 -> 174`(`380x812`)로 튀었습니다. 모든 라우트에서 같았습니다.
2. 같은 상태에서 `Tab`으로 주 헤더의 브랜드 링크에 포커스가 가면 문서가 `426px`(`380`) · `468px`(`1440`) 위로 올라갔습니다.
3. 스크롤 오프셋을 크롬 높이에 정확히 맞춘 뒤에는, 전역 아웃라인(바깥 `2px` + `1px`)을 쓰는 요소가 `Shift+Tab`으로 크롬 바로 아래에 놓일 때 아웃라인 위쪽 선이 크롬 밑으로 `3px` 들어갔습니다(`/examples/tech-blog`의 표 스크롤 영역과 시리즈 레일).

## 재현

1. 수정 전 빌드에서 `/components/button`을 열고 `window.scrollTo(0, 600)`을 실행합니다.
2. 프리셋 버튼의 좌표를 `page.mouse.click(x, y)`로 눌러 메뉴를 엽니다(스크롤 `600` 유지). `Escape`를 누르면 `window.scrollY`가 `132`가 됩니다.
3. Playwright `locator.click()`은 클릭 전에 스스로 스크롤하므로 이 증상을 가립니다. 좌표 클릭을 씁니다.

## 원인

- 메뉴가 닫히면 Radix가 트리거에 `focus()`를 호출합니다. 브라우저는 포커스된 요소를 스크롤 컨테이너의 "보이는 영역" 안으로 옮기는데, 이 영역은 스크롤 패딩만큼 줄어든 상자입니다.
- 고정 헤더(`position: sticky`)는 스크롤 패딩이 가리는 띠(`y 0 ~ 80`) 안에 있습니다. 헤더 안의 컨트롤은 화면에 보이지만 계산상으로는 완전히 가려진 요소가 되고, Chromium은 완전히 가려진 요소를 줄어든 상자의 가운데로 옮깁니다. 이동량이 `(80 + (812 - 80) / 2) - 20 = 426`과 맞습니다.
- 헤더는 고정이라 따라 내려오고, 결과적으로 문서만 위로 움직입니다. 스크롤 패딩을 쓰는 한 값이 얼마든 생기는 문제입니다.

## 해결

- 고정 크롬과 그 안의 모든 요소에 `scroll-margin-block-end: 100vh`를 줍니다. 요소의 스크롤 대상 상자가 보이는 영역 전체를 덮게 되어, 규격(CSSOM View의 `nearest`: 양쪽 끝이 모두 바깥이면 이동하지 않음)과 Chromium 구현 모두에서 스크롤이 일어나지 않습니다.
    - `[data-sticky-chrome='header']`와 그 자손: 모든 폭
    - `[data-sticky-chrome='sub-bar']`와 그 자손: `768px` 이상에서만. 모바일에서는 보조 헤더가 고정이 아니라 일반 콘텐츠이므로, 화면 밖에 있는 보조 헤더 컨트롤은 포커스될 때 정상적으로 스크롤되어야 합니다.
    - 바 자신도 포함합니다. `Menubar`는 루트가 포커스를 받는 요소라, 자손만 지정하면 `/examples/media-studio`(`900px`)에서 `90 -> 0`으로 튀었습니다.
- 전역 아웃라인을 그리는 요소에만 `scroll-margin-block: 3px`를 줍니다(`:where(:focus-visible:not([class*='outline-none']))`). 아웃라인이 차지하는 바깥 `3px`(`outline-offset` `2px` + 굵기 `1px`)까지가 보여야 할 상자입니다.
    - 스스로 포커스 표시를 그리는 컨트롤은 규칙(`docs/ai/RULES.md` 4절)대로 `outline-none`을 갖고 있으므로 클래스 이름으로 제외합니다. 모든 포커스 요소에 주면, 고정 사이드바 안에서 줄어든 상자의 위쪽 끝에 정확히 놓인 컨트롤(`/components`의 검색 입력, `y 84`)에 포커스가 갈 때 문서가 `3px` 움직였습니다(`400 -> 397`).
    - `:where()`로 명시도를 `0`으로 둬서 크롬 예외(`100vh`)가 항상 이깁니다.

수정 후 측정:

- 증상 1의 두 경로 모두 `600 -> 600`(`/`, `/components/button`, `/examples/developer-portal`, `380` · `1440`).
- 문서를 `400px` 내린 상태에서 고정 · 스티키 영역 안의 포커스 가능한 요소 전부(`/components/button` `1440` 39개 · `768` 29개, `/examples/developer-portal` `1440` 9개, `/examples/media-studio` `900` 10개)에 `focus()`를 호출해도 `window.scrollY`가 바뀌지 않습니다.
- 6개 라우트 × 2개 폭에서 `Tab`으로 헤더에 들어갈 때 이동량 `0`, 문서 끝에서 `Shift+Tab` 70회 동안 크롬에 가려진 포커스 요소 `0`건(뷰포트보다 큰 `TabsContent` 제외), 아웃라인이 크롬 밑으로 들어간 요소 `0`건입니다.

## 후속 수정 (2026-12-05) — 순수 CSS 고정 헤더

- 증상: `@sharpening/css/layout`의 `.sp-page-header`(`position: sticky; top: 0`, 높이 `--sp-dim-header-height-mobile` · `768px` 이상 `--sp-dim-header-height`)는 스크롤 패딩 띠와 정확히 같은 자리에 있는데 예외 선택자가 `[data-sticky-chrome=...]`뿐이었습니다. `768px` 미만에서 `.sp-shell`은 문서를 스크롤하므로, 순수 CSS 소비자의 헤더 안 컨트롤에 포커스가 돌아오면 위 원인 그대로 문서가 반 화면가량 튑니다. `.sp-sub-header`도 `768px` 이상에서 `top: var(--sp-dim-header-height)`에 고정되므로 문서를 스크롤하는 배치에서는 같은 띠 문제를 갖습니다.
- 해결: 예외 선택자에 `.sp-page-header`와 그 자손(모든 폭), `.sp-sub-header`와 그 자손(`768px` 이상, `[data-sticky-chrome='sub-bar']`와 같은 조건)을 더했습니다. `.sp-sub-header`의 스크롤 패딩 가산은 `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`의 후속 수정에 적었습니다.
- `.sp-shell`은 `768px` 이상에서 문서를 스크롤하지 않고 `.sp-page`(`overflow: hidden`)도 넘치는 내용이 없어, 그 폭에서는 예외가 스크롤을 일으키거나 막을 대상이 없습니다(최대 스크롤 `0`).
- 쇼케이스에는 `.sp-page-header` · `.sp-sub-header`를 쓰는 화면이 없어 쇼케이스 화면은 바뀌지 않습니다.
- 통합 확인(macOS Chromium, 고정 HTML `.sp-shell > .sp-main > .sp-page > .sp-page-header` + 긴 본문, `380x812`): `scrollTo(0, 600)` 뒤 헤더 버튼 `focus()`, 헤더 안 `Tab`, 본문 입력에서 `Shift+Tab`으로 헤더 진입 모두 `window.scrollY`가 `600` 그대로입니다. 같은 절차를 `7560c24` CSS로 하면 `190`으로 튑니다. 계산 `scroll-padding-top`은 `380` `40px`, `1440` `44px`, `.sp-sub-header`가 있으면 `68px`, `[data-sticky-chrome='sub-bar']`도 있으면 `84px`입니다(`/private/tmp/claude-501/s/266993026106/scratchpad/fix5-integrate2/verify/checks.verify.ts`).

## 남은 한계

- 뷰포트보다 큰 포커스 요소(`/examples/tech-blog`의 `TabsContent`)는 브라우저가 스크롤하지 않으므로 상단이 크롬 밑에 남을 수 있습니다. 브라우저 동작입니다.
- 고정된 `Sidebar`의 헤더 줄(`y 44 ~ 84`)은 보조 헤더와 같은 띠에 있지만 표시가 없습니다. 지금 문서 페이지의 사이드바 헤더에는 포커스 가능한 요소가 없습니다. 고정 사이드바 헤더에 접기 버튼 같은 컨트롤을 두면 같은 증상이 납니다.
- Chromium에서만 확인했습니다.

## 적용 시점

- 고정되는 크롬(주 헤더, 고정 보조 헤더)에는 반드시 `data-sticky-chrome`을 붙입니다. 스크롤 패딩과 이 예외는 한 쌍입니다.
- `@sharpening/css`에 고정 크롬 클래스를 새로 만들면 `reset.css`의 예외 선택자와 스크롤 패딩 규칙에 함께 넣습니다(`.sp-page-header`, `.sp-sub-header`와 같은 방식).
- 포커스 복귀를 검증할 때는 문서를 내린 상태(`scrollY > 0`)에서 `window.scrollY`가 그대로인지도 함께 봅니다.
