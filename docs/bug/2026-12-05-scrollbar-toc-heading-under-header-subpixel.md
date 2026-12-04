# ScrollbarToc — 항목을 눌러 이동한 헤딩이 고정 헤더 밑으로 1px 미만 들어가던 문제

## 대상 파일

- `packages/shadcn/components/scrollbar-toc.tsx` (`readDocumentTop`, `readScrollTarget`)
- 회귀 테스트: `apps/showcase/e2e/interaction/scrollbar-toc.e2e.ts` (`항목을 클릭하면 문서 스크롤 패딩인 sticky 헤더 높이만큼 띄운 헤딩 위치로 이동한다`, `항목을 클릭해 이동하면 그 항목이 활성이 된다`, 레이아웃 변경 후 클릭 2건)

## 증상

- `/examples/tech-blog`(`1440x900` · `2560x1440` · `3840x2160`)에서 인디케이터 항목을 누르면 헤딩의 위쪽 끝이 헤더 아래 선(`y 44`)보다 `0.05 ~ 0.22px` 위(`43.78 ~ 43.95`)에 멈췄습니다. 헤딩 상자 위쪽이 헤더 밑에 들어가 있습니다.
- 예전 기본 오프셋 `88px`일 때는 여유가 `44px` 있어 드러나지 않았고, 이동 위치를 `html`의 `scroll-padding-block-start`(`44px`) 하나로 맞춘 뒤(`docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`) 드러났습니다.

## 재현

1. 수정 전 빌드에서 `1440x900`으로 `/examples/tech-blog`를 엽니다.
2. 오른쪽 인디케이터의 아무 항목이나 누르고 이동이 끝나기를 기다립니다.
3. 해당 헤딩의 `getBoundingClientRect().top`이 `44`보다 작습니다(`43.95`).

## 원인

- 이동 목표를 `offsetTop`을 부모 체인으로 더해 계산했습니다. `offsetTop`은 정수로 반올림된 값이라, 헤딩의 실제 문서 위치가 `N + 0.78`이면 `N + 1`로 읽혀 목표가 실제보다 `0.22px` 아래가 되고, 스크롤 뒤 헤딩이 헤더 밑으로 그만큼 올라갑니다.

## 해결

- 헤딩의 문서 위치를 `getBoundingClientRect().top + window.scrollY`(소수 그대로)로 읽고, 목표를 `Math.floor(문서 위치 - 오프셋)`으로 내림합니다. 스크롤 위치는 정수이므로 내림하면 헤딩이 헤더 아래 `0 ~ 1px` 안에 놓이고 헤더 밑으로 들어가지 않습니다.
- 활성 항목 판정도 같은 목표 값을 쓰므로 클릭 이동 뒤 그 항목이 활성이 되는 동작은 그대로입니다.
- E2E 의 기대 목표(`readHeadingScrollTargets`)도 같은 계산으로 바꾸고, 헤딩 위쪽이 헤더 아래 이상이라는 단언은 그대로 둡니다.

## 적용 시점

- 스크롤 목표를 요소 위치로 계산할 때는 `offsetTop` 대신 `getBoundingClientRect()`의 소수 위치를 쓰고, 고정 크롬 아래에 놓여야 하는 목표는 내림합니다.
