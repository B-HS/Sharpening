# Markdown — 헤딩 해시 이동 위치가 고정 헤더 아래 76px 더 내려가던 문제

## 대상 파일

- `packages/shadcn/components/markdown.tsx` (헤딩)
- `packages/css/components.css` (`.sp-prose h1`~`h6`의 `scroll-margin-top: 5.5rem`)
- 관련: `packages/css/reset.css`(`html { scroll-padding-block-start: calc(var(--sp-dim-rail-chrome-height) * 2) }`)

## 증상

- 목차 링크(`#id`)로 헤딩에 이동하면 헤딩 상단이 화면 `160px`에 놓여, 보조 헤더 아래(`84px`)에 `76px` 빈 공간이 생겼습니다.

## 재현

1. `/components/markdown`을 380 · 1280 · 1440 폭에서 열고 데모 목차의 `리전별 배포 시간`을 누릅니다.
2. 헤딩 `getBoundingClientRect().top`이 `159.5` ~ `160.1`입니다. 계산 스타일: `html` `scroll-padding-top: 80px`, 헤딩 `scroll-margin-top: 80px`.

## 원인

- 헤딩의 `scroll-mt-20`(`80px`)과 같은 패키지 계열이 제공하는 `reset.css`의 `html` 스크롤 패딩(`80px`)이 더해졌습니다. 해시 이동 위치는 두 값의 합으로 정해집니다.

## 첫 수정 뒤 재빌드 확인에서 드러난 두 번째 원인

- 헤딩의 `scroll-mt-20`만 지운 빌드에서 같은 링크를 누르면 헤딩 상단이 `168px`(380 · 1440 · `/examples/tech-blog` 모두)에 놓였습니다. `Markdown` 루트는 `sp-prose` 클래스를 쓰고, `components.css`의 `.sp-prose` 헤딩 규칙이 `scroll-margin-top: 5.5rem`(`88px`)을 줍니다. 이전에는 유틸리티 `scroll-mt-20`(`80px`)이 이 값을 덮어 `80 + 80 = 160`이었고, 유틸리티를 지우자 `80 + 88 = 168`이 됐습니다.
- `.sp-prose` 헤딩 규칙의 `scroll-margin-top`도 지웠습니다. `sp-prose`를 쓰는 곳은 `Markdown`(그리고 `Editor` 미리보기 안의 `Markdown`)뿐이고, 같은 패키지의 `reset.css`가 전역 스크롤 패딩을 주므로 두 값이 함께 있으면 항상 겹칩니다.

## 해결

- 헤딩에서 `scroll-mt-20`을 지웠고, `.sp-prose` 헤딩의 `scroll-margin-top: 5.5rem`도 지웠습니다. 이동 위치는 전역 스크롤 패딩 하나가 정합니다. 고정 헤더 높이가 다른 사용처는 `Markdown`의 `className`으로 헤딩 여백을 더해 보정합니다(내용 파일 사용 지침에 기록).
- 남은 차이: 데스크톱 2단 헤더 합은 `84px`(`44 + 40`)인데 전역 패딩은 `80px`이라 헤딩이 `4px` 보조 헤더 아래로 들어갑니다. 이는 `reset.css`의 값 문제이며 소유 범위 밖이라 보고만 했습니다.

## 적용 시점

- 컴포넌트 안에서 `scroll-mt-*`를 고정값으로 두지 않습니다. 해시 이동 오프셋은 전역 `scroll-padding` 한 곳에서 정합니다.
