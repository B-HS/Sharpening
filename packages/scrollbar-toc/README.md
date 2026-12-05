# @sharpening/scrollbar-toc

문서의 헤딩(`h1`~`h6`)을 뷰포트 가장자리의 짧은 막대로 그리는 목차 인디케이터입니다. 막대는 각 헤딩이 문서에서 놓인 위치에 대응하고, 누르면 그 헤딩으로 스크롤합니다. 런타임 의존성이 없는 DOM 컨트롤러라서 프레임워크와 관계없이 씁니다. [Sharpening](https://github.com/B-HS/Sharpening) 디자인 시스템의 `ScrollbarToc` 컴포넌트가 이 패키지를 감쌉니다.

## 설치

```bash
bun add @sharpening/scrollbar-toc
```

## 사용

```ts
import { createScrollbarToc } from '@sharpening/scrollbar-toc/dom'

const toc = createScrollbarToc(() => document.querySelector<HTMLElement>('article'), { inlineEndOffset: 8, buttonHeight: 22 })
```

- `createScrollbarToc(container, options?)`는 만들 때 바로 그리고 `{ refresh, destroy }`를 돌려줍니다. 화면을 떠날 때(SPA 라우트 전환, 컴포넌트 언마운트) `toc.destroy()`를 불러 인디케이터와 리스너를 정리합니다.
- `container`는 `HTMLElement` 또는 `() => HTMLElement | null` 함수입니다. 함수는 다시 그릴 때마다 불러, 교체되거나 나중에 생긴 컨테이너를 따릅니다.
- 컨테이너 · 문서의 크기와 컨테이너 내용이 바뀌거나 창 크기가 바뀌면 다음 프레임에 다시 그립니다.
- 현재 위치의 헤딩에 대응하는 막대는 `data-active='true'`와 `aria-current='location'`을 받습니다.
- 브라우저에서만 동작합니다. 모듈을 import 하는 것만으로는 부작용이 없어 서버 렌더링 환경에서 import 해도 됩니다.

### 옵션

| 옵션              | 타입                      | 기본                                                            | 내용                                                         |
| ----------------- | ------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------ |
| `exceptLevels`    | `readonly HeadingLevel[]` | 없음                                                            | 제외할 헤딩 수준(`1`~`6`)                                    |
| `scrollOffset`    | `number`                  | `html`의 `scroll-padding-top` 계산값                            | 이동한 뒤 헤딩 위에 남길 여백(px). 활성 판정의 기준선입니다  |
| `inlineEndOffset` | `number`                  | `0`                                                             | 인디케이터와 뷰포트 줄 끝(RTL 문서에서는 왼쪽) 사이 거리(px) |
| `buttonHeight`    | `number`                  | `16`                                                            | 펼친 항목의 높이(px). 이보다 가까운 항목은 한 묶음이 됩니다  |
| `scrollBehavior`  | `ScrollBehavior`          | `prefers-reduced-motion: reduce`이면 `instant`, 아니면 `smooth` | 항목을 눌렀을 때의 스크롤 방식                               |

## 스타일

이 패키지는 인디케이터 묶음의 위치(`position: fixed`와 좌표)만 정하고 항목의 모양은 정하지 않습니다. 항목 스타일은 `@sharpening/css`의 `components` 층에 있습니다(접힌 막대, 호버 · 키보드 포커스 때 펼쳐지는 라벨, 뷰포트 폭 `1023px` 이하와 터치 기기에서 숨김). 그 CSS를 쓰지 않으면 아래 선택자로 직접 스타일을 줍니다.

| 선택자                                                         | 대상                                                  |
| -------------------------------------------------------------- | ----------------------------------------------------- |
| `div[data-slot='scrollbar-toc-group']`                         | 가까운 항목을 쌓은 묶음. `document.body`에 추가됩니다 |
| `button[data-bscroll-toc='true'][data-heading-level='1'..'6']` | 항목. 텍스트는 헤딩 라벨입니다                        |
| `[data-active='true']`                                         | 현재 위치의 항목                                      |
| `[data-heading-count]`                                         | 트랙이 모자라 여러 헤딩을 포갠 항목(포갠 헤딩 수)     |

`@sharpening/css`는 펼친 항목을 높이 `22px`로 그리므로 함께 쓸 때는 `buttonHeight: 22`를 넘깁니다. `@sharpening/shadcn`의 `ScrollbarToc`는 `inlineEndOffset: 8`, `buttonHeight: 22`를 기본값으로 씁니다.

## 진입 경로

| 경로                                    | 내용                                                                                                 |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `@sharpening/scrollbar-toc/dom`         | `createScrollbarToc`와 타입 `ScrollbarTocContainer`, `ScrollbarTocOptions`, `ScrollbarTocController` |
| `@sharpening/scrollbar-toc/core/<이름>` | 브라우저 전역을 참조하지 않는 순수 계산 모듈                                                         |

`core` 모듈은 `heading-levels`(`HeadingLevel`, `isHeadingLevel`, `toHeadingSelector`), `track-layout`(`layoutTrack`), `scroll-target`(`resolveScrollTarget`, `resolveMaxScrollY`), `active-heading`(`resolveActiveHeading`, `pinNavigationTarget`)입니다.

## 의존성

`dependencies`와 `peerDependencies`가 없습니다.

## npm `scrollbar-toc`와의 관계

이 패키지는 npm 패키지 `scrollbar-toc`(`1.0.3`)의 소스를 옮겨 고친 것입니다. 원본의 공개 API(`setScrollToc`, `parseHeading`, `calculateHeadingPositions`, `renderButtons`)는 두지 않으므로 서로 바꿔 쓸 수 없습니다.

## 검증 범위

- 저장소의 테스트는 순수 계산, happy-dom 위의 DOM 동작, 빌드 산출물과 tarball 구성, DOM이 없는 Node에서의 import를 확인합니다.
- 브라우저 동작은 `@sharpening/shadcn`의 `ScrollbarToc`(React)를 거쳐 Next.js 앱에서 확인합니다. 다른 프레임워크에서 직접 쓰는 경우는 확인하지 않았습니다.

## 문서

- [`ScrollbarToc` 명세와 패키지 API](https://github.com/B-HS/Sharpening/blob/main/docs/components/editorial-and-scroll.md)

## 라이선스

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/scrollbar-toc/LICENSE)
