# GoToTop — 문서 끝에서 전역 버튼이 마지막 콘텐츠를 가리던 문제

## 대상 파일

- `packages/shadcn/components/go-to-top.tsx` (`GoToTopRail` 추가)
- 배치: `apps/showcase/src/app/page.tsx`, `app/examples/page.tsx`, `features/component-doc/component-doc-shell.client.tsx`, `features/paas-console/console-shell.client.tsx`, `features/ai-workbench/agent-session-panel.client.tsx`, `features/media-studio/scanner-studio.client.tsx`, `widgets/workspace-settings/workspace-settings.tsx`, `widgets/developer-portal/developer-portal.tsx`, `widgets/tech-blog/tech-blog.tsx`
- 규칙: `docs/ai/RULES.md` 7절("콘텐츠 위에 띄우는 불투명 컨트롤은 콘텐츠를 가리지 않게 영역 패딩을 잡는다")

## 증상

전역 `GoToTop`(`fixed right-4 bottom-4`, `32px`)은 문서를 `200px` 넘게 내리면 나타납니다. 문서 끝까지 내리면 마지막 콘텐츠가 버튼 밑에 깔려 더 올릴 수 없었습니다. 수정 전 `380x812`, 문서 끝에서 버튼 상자(`x 332~364`, `y 764~796`)와 겹친 것:

| 화면                                | 가려진 것                                                 |
| ----------------------------------- | --------------------------------------------------------- |
| `/`                                 | 마지막 예시 카드 링크                                     |
| `/examples`                         | `예시 열기` 버튼과 그 위 구분선                           |
| `/components`, `/components/[slug]` | 마지막 카드, 하단 이동 셀의 다음 컴포넌트 이름 · 카테고리 |
| `/examples/ai-workbench`            | 인스펙터 아코디언 트리거와 화살표                         |
| `/examples/workspace-settings`      | 감사 항목의 상태 배지                                     |
| `/examples/media-studio`            | 인스펙터 하단 버튼                                        |
| `/examples/developer-portal`        | 마지막 카드의 `문서` 버튼                                 |
| `/examples/tech-blog`               | 마지막 로그 본문                                          |

`1440x900`에서도 `/components`와 `/components/[slug]`에서 마지막 카드 · 이동 셀이 가려졌습니다.

## 재현

1. 수정 전 빌드에서 `380x812`로 `/components/button`을 열고 `window.scrollTo(0, document.documentElement.scrollHeight)`를 실행합니다.
2. `[data-slot='go-to-top'] button`의 상자와 겹치는 글자 · 컨트롤 · 선을 모으면 `Button Group`, `폼 · 입력 · 액션`, 이동 링크가 나옵니다.

## 원인

- 버튼이 놓이는 띠(아래 `48px`)만큼의 여유가 문서 끝에 없었습니다. `MessageScroller`(`pb-13`)와 `ImageLightbox`(`px-14`)는 컨트롤이 놓이는 영역에 패딩을 잡아 뒀지만, 창 스크롤에는 같은 조치가 없었습니다.

## 해결

- `GoToTopRail`을 추가했습니다. 문서 스크롤 내용의 맨 끝에 두는 높이 `60px`(`버튼 오프셋 16 + 버튼 32 + 간격 12`, `h-15`) 띠이고, `scrollbar-toc-rail`과 같은 모양(`border-t border-border bg-sidebar`, `aria-hidden`, `data-slot='go-to-top-rail'`)입니다. 문서를 끝까지 내리면 버튼이 이 띠 위에 놓입니다.
- 띠는 버튼이 나타날 수 있는 화면에서만 렌더링합니다. 문서의 스크롤 가능 거리(띠 자신의 높이 제외)가 `threshold`(기본 `200px`, `GoToTop`과 같은 상수)를 넘는지 마운트 · `body` 크기 변화 · 창 `resize` 때 확인합니다. 스크롤이 없거나 짧은 화면(`1440x900`의 `/`, `/examples`, `/examples/workspace-settings`, 높이가 고정된 워크벤치)에서는 빈 띠가 생기지 않습니다.
- 띠가 생기는 조건이 "문서가 뷰포트보다 `200px` 넘게 길다"이므로, 띠는 처음 화면 아래에서 생깁니다. 하이드레이션 뒤 눈에 보이는 배치 이동이 없습니다.
- 배치: 고정된 `Sidebar`가 있는 화면(`/components`, `/examples/paas-console`)은 본문 열 안 끝에 둡니다. 셸 바깥에 두면 문서 끝에서 고정 사이드바가 띠 높이만큼 위로 밀립니다. 데스크톱에서 높이가 고정되는 워크벤치(`/examples/ai-workbench`, `/examples/media-studio`)는 `lg:hidden`으로 `1024px` 미만에서만 둡니다.

수정 후 측정(`380x812` · `1440x900`, 12개 라우트): 버튼이 보이는 화면 17건 모두 문서 끝에서 버튼 상자와 겹치는 글자 · 컨트롤 · 선이 `0`개입니다. 버튼이 나타나지 않는 화면 7건은 최대 스크롤이 수정 전과 같습니다(띠 없음).

## 남은 한계

- 해시가 붙은 주소로 처음 열 때의 위치는 `docs/bug/2026-12-05-scroll-offset-mismatch-with-sticky-chrome.md`의 '남은 한계'를 참고합니다.
- `targetRef`로 쓰는 내부 스크롤 영역은 지금처럼 사용처가 `pb-15`를 둡니다.

## 적용 시점

- 문서가 스크롤되는 페이지를 새로 만들면 스크롤 내용의 끝에 `GoToTopRail`을 둡니다. 고정 사이드바가 있으면 본문 열 안에 둡니다.
- 문서 끝 확인은 `380`에서 `window.scrollTo(0, scrollHeight)` 뒤 버튼 상자와 겹치는 요소가 없는지로 합니다.
