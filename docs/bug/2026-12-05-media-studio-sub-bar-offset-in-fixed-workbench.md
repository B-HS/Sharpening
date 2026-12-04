# 미디어 스튜디오 — 데스크톱에서 Menubar 보조 바가 44px 내려와 인스펙터 머리를 덮던 문제

## 대상 파일

- `apps/showcase/src/features/media-studio/scanner-studio.client.tsx` (`Menubar` 클래스)
- 회귀 테스트: `apps/showcase/e2e/geometry/workbench-sub-bar.e2e.ts`(뷰포트 5종 + `768x600` 고정 확인)

## 증상

- `1024px` 이상에서 `/examples/media-studio`의 `파일` · `보정` Menubar 보조 바가 헤더 바로 아래(`y 44`)가 아니라 `y 88`에 그려졌습니다. 헤더 아래에 `44px` 빈 띠가 생기고, 보조 바가 오른쪽 인스펙터의 머리(`INSPECTOR · 정밀 보정 파라미터`)를 덮었습니다.
- 커밋 `715ba60`의 기준 이미지(`media-studio/desktop-1440x900--*.png` 등)에도 같은 모습이 담겨 있었습니다. 전체 페이지 기준 이미지를 다시 만들며 직접 열어 확인하다 발견했습니다.

## 재현

1. 수정 전 빌드에서 `1440x900`으로 `/examples/media-studio`를 엽니다.
2. `[data-slot='menubar']`의 `getBoundingClientRect().top`이 `88`이고, 다음 형제(캔버스 · 인스펙터 행)의 `top`은 `84`입니다.

## 원인

- 보조 바는 `md:sticky md:top-header`(`top: 44px`)입니다. `lg` 이상에서는 워크벤치 외곽이 `lg:h-[calc(100dvh-헤더)] lg:overflow-hidden`이라 이 외곽이 sticky 의 스크롤 기준이 됩니다. 외곽의 위쪽은 이미 헤더 아래(`y 44`)인데, sticky 가 그 기준에서 다시 `44px` 띄워 보조 바를 `y 88`로 밀었습니다. sticky 이동은 흐름에 자리를 남기지 않아 아래 행을 덮습니다.

## 해결

- 보조 바에 `lg:static`을 더했습니다. `lg` 이상에서는 문서가 스크롤되지 않는 고정 높이 워크벤치라 고정이 필요 없고, `768 ~ 1023px`에서는 문서가 스크롤되므로 `md:sticky md:top-header`가 그대로 동작합니다.
- 수정 뒤 쇼케이스 10개 경로 x 폭 5종에서 sticky 요소를 `static`으로 바꿔 위치를 비교해 어긋난 곳이 없음을 확인했습니다(스크롤 `0` 기준).

## 적용 시점

- `overflow`가 `visible`이 아닌 고정 높이 영역 안에 놓이는 바에는 문서 기준 `top` 오프셋(`top-header`)을 주지 않습니다. 그 영역이 스크롤 기준이 됩니다.
