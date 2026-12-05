# 포커스 표시 — 테두리와 아웃라인 · 링이 겹쳐 두 줄이 되거나 표시가 아예 없던 문제

## 대상 파일

- `packages/shadcn/components/button.tsx` (`size='bar' | 'bar-sm' | 'bar-icon'`, 테두리 포커스를 바 밖 크기로 옮김)
- `packages/shadcn/components/toggle.tsx` (`size='bar'`, 켜진 상태)
- `packages/shadcn/components/button-group.tsx` (묶음 안 `Button`)
- `packages/shadcn/components/calendar.tsx` (`이전 달` · `다음 달`)
- `packages/shadcn/components/carousel.tsx` (`이전 슬라이드` · `다음 슬라이드`)
- `packages/shadcn/components/message-scroller.tsx` (`최신 메시지로 이동`)
- `packages/shadcn/components/log-feed.tsx` (첨부 썸네일 버튼)
- `packages/shadcn/components/slider.tsx` (`SliderThumb`)
- `packages/shadcn/components/navigation-menu.tsx` (`NavigationMenuLink`)
- `packages/shadcn/components/link-group.tsx` (링크 셀)
- `packages/shadcn/components/tabs.tsx` (`TabsContent`)
- `packages/shadcn/components/checkbox.tsx`, `radio-group.tsx`, `switch.tsx` (선택된 상태)
- `packages/shadcn/components/input.tsx`, `textarea.tsx` (`aria-invalid` 상태)
- `packages/shadcn/components/command.tsx` (검색창 행)
- `apps/showcase/src/features/showcase-nav/showcase-nav.client.tsx`(2026-12-05 사이트 개편 뒤 `apps/showcase/src/features/site-nav/site-nav.client.tsx`) (ThemeBar 라우트 링크)
- `packages/css/components.css` (`.sp-btn` 바 크기 · 묶음, `.sp-segmented-item`, `.sp-tab`, `.sp-range`, `aria-invalid` 입력)
- 회귀 방지: `apps/showcase/e2e/geometry/focus-indicator.e2e.ts`, 지원 모듈 `apps/showcase/e2e/support/focus.ts`

## 증상

AGENTS.md 는 포커스 표시를 `1px` 한 줄로 두고(`focus-visible:border-ring`, 바깥 링 중첩 금지) 이중 보더를 금지합니다. 키보드로 포커스를 옮기며 계산 스타일을 재 보니 세 갈래로 어긋나 있었습니다.

| 갈래                              | 요소                                                                                                            | 포커스 때 더해지는 것                                 |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| 네 변 테두리 + 바깥 아웃라인 · 링 | `Calendar` 달 이동, `Carousel` 이전/다음, `MessageScroller` 최신 메시지, `LogFeed` 첨부 썸네일, `SliderThumb`   | 자기 테두리 + 전역 아웃라인(바깥 `2px`) 또는 `ring-1` |
| 바 셀의 한쪽 테두리 + 안쪽 링     | `Button size='bar*'`(ThemeBar 테마 · 프리셋, `시안 열기`, `보기`, 라이트박스 닫기, 모바일 Sidebar 시트 닫기 등) | `border-l`/`border-r` 색이 `ring`으로 바뀜 + 안쪽 링  |
| 안쪽 링 + 전역 아웃라인           | ThemeBar 라우트 링크, `NavigationMenuLink`, `LinkGroup` 링크                                                    | 안쪽 링 + 바깥 아웃라인                               |
| 포커스 표시 없음                  | 선택된 `Checkbox` · `RadioGroupItem` · `Switch`, `TabsContent`, `Command` 검색창                                | 없음                                                  |

- 선택된 `Checkbox` · `RadioGroupItem` · `Switch`는 `data-[state=checked]:border-primary`가 `focus-visible:border-ring`보다 뒤에 생성되어 포커스해도 테두리 색이 그대로였습니다. 켜진 `Toggle`(`data-[state=on]:border-border`)과 `aria-invalid`인 `Input` · `Textarea` · `Button`도 같은 구조입니다.
- `TabsContent`는 Radix 가 `tabIndex=0`을 주는데 `outline-none`만 있어 패널에 포커스가 와도 보이지 않았습니다.
- `Command` 검색창은 `outline-none`이고 테두리도 없어 표시가 없었습니다.
- 프레임워크 무관 CSS 의 `.sp-btn[data-variant='outline' | 'destructive']`는 변형 규칙의 `border-color`가 같은 명시도의 `.sp-btn:focus-visible`보다 뒤에 있어 포커스해도 테두리가 그대로였고, `.sp-btn[data-size='bar' | 'bar-icon']`은 `border-width: 0`이라 `.sp-btn:focus-visible`의 `border-color`가 보이지 않고, `.sp-segmented-item` · `.sp-tab`은 전역 아웃라인이 `overflow: hidden` · 가로 스크롤 부모에 잘리며 `.sp-tab`은 `border-right`와 겹치고, `.sp-range`는 `outline: none`만 있어 표시가 없었습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/focus-indicator.e2e.ts`를 실행합니다.
2. 131건 중 66건이 실패합니다(스크롤 가능해 키보드로 닿는 `pre` · 표 · `VirtualScroll` 뷰포트의 쉬는 상태 기록을 보강하기 직전 판으로 잰 값). 실패 목록의 대괄호 안이 포커스 때 더해진 선입니다(예: `a 01PaaS 배포·관측 콘솔 [self outline, self ring]`, `button button 라이트 모드로 전환 [self ring, self border]`, `button 이전 달 [self outline]`, `button checkbox []`).

## 원인

- `Button`은 `outline-none focus-visible:border-ring`으로 테두리 한 줄만 쓰지만, 테두리를 직접 그리는 원시 `button`과 `a`에는 `outline-none`이 빠져 `packages/css/reset.css`의 전역 `:focus-visible` 아웃라인이 함께 그려졌습니다.
- `Button`의 바 크기는 안쪽 링을 쓰면서 기본 클래스의 `focus-visible:border-ring`도 그대로 받아, 사용처가 붙인 한쪽 테두리까지 `ring` 색으로 바뀌었습니다.
- `data-*` · `aria-*` 변형이 `focus-visible`보다 뒤에 생성되는 Tailwind v4 의 변형 순서 때문에 같은 명시도에서 상태 색이 포커스 색을 이겼습니다.

## 해결

- 원칙: 네 변 테두리가 있는 컨트롤은 `outline-none focus-visible:border-ring`(테두리 색만 전환), 테두리를 이웃과 나누는 바 셀은 `outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring`(테두리 색은 그대로), 둘 다 아닌 요소는 전역 아웃라인 한 줄입니다.
- `Button`: `focus-visible:border-ring`(그리고 `aria-invalid:focus-visible:border-ring`)을 기본 클래스와 `ghost`에서 빼고 바 밖 크기(`xs` · `sm` · `default` · `lg` · `icon*`)에만 둡니다. 바 크기는 안쪽 링 한 줄만 남습니다. `Toggle`도 같은 방식이고 켜진 상태에 `data-[state=on]:focus-visible:border-ring`을 둡니다.
- `ButtonGroup`: 묶음 안 `Button`은 이웃과 테두리를 나누므로 포커스 때 테두리 색을 `border-border`로 두고 안쪽 링을 씁니다. 마지막 버튼(`border-r-0`)에 표시가 없던 문제도 함께 없어집니다.
- 원시 `button`(`Calendar` · `Carousel` · `MessageScroller` · `LogFeed`)에 `outline-none`과 `focus-visible:border-ring`을 둡니다. `SliderThumb`은 `ring-1` 대신 `focus-visible:border-ring`입니다.
- ThemeBar 라우트 링크, `NavigationMenuLink`, `LinkGroup` 링크에 `outline-none`을 더해 안쪽 링 한 줄만 남깁니다.
- 선택된 `Checkbox` · `RadioGroupItem` · `Switch`에 `data-[state=checked]:focus-visible:border-ring`, `Input` · `Textarea`에 `aria-invalid:focus-visible:border-ring`을 둡니다. 두 변형을 겹친 선택자가 명시도로 상태 색을 이깁니다. 포커스가 머무는 동안 오류 테두리 대신 포커스 테두리가 보이고, 오류는 `aria-invalid`와 오류 문구로 전달됩니다.
- `TabsContent`는 `outline-none` 대신 `focus-visible:-outline-offset-1`로 전역 아웃라인을 패널 안쪽 `1px`에 그립니다. 패널 자식 배경에 가려지지 않도록 `box-shadow` 링이 아니라 아웃라인을 씁니다.
- `Command` 검색창 행에 `focus-within:border-ring`을 두어 아래 선이 포커스 표시가 됩니다(`Combobox` 검색창의 아래 선과 같은 방식).
- `packages/css/components.css`: 변형이 있는 `.sp-btn`은 `.sp-btn[data-variant]:focus-visible`(명시도 `0,3,0`)로 변형 테두리 색을 이기고, 바 크기 `.sp-btn`은 포커스 때 `border-color: var(--sp-border)`와 안쪽 `1px` 링, `.sp-btn-group` 안 포커스 버튼은 `z-index: 1`(겹친 `-1px` 이웃 테두리에 가려지지 않게), `.sp-segmented-item` · `.sp-tab`은 `outline: none`과 안쪽 링(활성 탭은 아래 `1px` 선 유지), `.sp-range` 썸은 바깥 `1px` 링, `aria-invalid` 입력은 포커스 때 `--sp-ring` 테두리입니다.

## 적용 시점

- 포커스 가능한 요소를 새로 만들면 위 세 가지 중 하나만 고릅니다. 테두리가 있는 원시 요소에는 `outline-none`을 반드시 함께 둡니다.
- 상태(`data-[state=*]`, `aria-*`)로 테두리 색을 바꾸는 컨트롤은 `상태:focus-visible:border-ring`을 함께 둡니다.
- 쇼케이스에 포커스 가능한 요소나 키보드로 여는 오버레이를 추가하면 `focus-indicator.e2e.ts`가 라우트 순회와 `FLOATING_TARGET` · `MODAL_TARGET` 목록으로 자동 검사합니다. 프레임워크 무관 CSS(`packages/css`)는 이 스펙이 덮지 않습니다. 이번 수정은 저장소 밖 스크래치 페이지(`dist/sharpening.css`, `reducedMotion: 'reduce'`)에서 `.sp-btn`(기본 · `outline` 묶음 · `destructive` · 바 · 바 아이콘), `.sp-input`(일반 · `aria-invalid`), `.sp-segmented-item`, `.sp-tab`(일반 · 활성), `.sp-range`를 `:focus-visible`로 만들고 계산 스타일과 썸 영역 픽셀 차이로 확인했습니다. 자동 검사는 `docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절 테스트 부채입니다.
- 이 수정으로 열릴 때 포커스를 받는 요소가 담긴 기준 이미지 22장이 바뀌었습니다: `paas-console/incident-sheet` 4장 · `paas-console/deploy-date-picker` 4장(`Calendar` `이전 달`의 바깥 아웃라인이 사라지고 테두리만 `ring` 색), `paas-console/mobile-sidebar-sheet` 2장 · `tech-blog/gallery-lightbox` 4장 · `tech-blog/log-feed-lightbox` 4장(바 아이콘 닫기 셀의 `border-l`이 `ring` 색에서 `border` 색으로, 폭 `1px` x 높이 `39px`), `workspace-settings/invite-dialog-invalid` 4장(오류로 포커스를 받은 이메일 입력의 테두리가 `destructive`에서 `ring` 색으로). `ai-workbench/command-palette` 4장의 검색창 아래 선 색은 행 높이 변경과 함께 바뀌었습니다.
