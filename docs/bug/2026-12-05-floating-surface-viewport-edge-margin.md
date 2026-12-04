# 떠 있는 표면 — 화면 끝 트리거에서 팝오버 · 메뉴가 뷰포트 끝에 붙던 문제

## 대상 파일

- `packages/shadcn/components/popover.tsx`, `hover-card.tsx`, `dropdown-menu.tsx`, `menubar.tsx`, `select.tsx` (`collisionPadding` 기본값 `8`)
- `packages/shadcn/components/navigation-menu.tsx` (`NavigationMenuContent` 좌우 위치 보정)
- `packages/shadcn/components/article-filter.tsx`, `apps/showcase/src/features/site-nav/site-nav.client.tsx` (사용처의 개별 `collisionPadding` 제거)
- 기존: `tooltip.tsx`, `context-menu.tsx` (이미 `8`)

## 증상

`380x812`에서 화면 오른쪽에 놓인 트리거의 표면이 뷰포트 오른쪽 끝에 여백 없이 붙었습니다.

| 화면 · 트리거                                                                          | 수정 전 오른쪽 여백 | 수정 후    |
| -------------------------------------------------------------------------------------- | ------------------- | ---------- |
| `/components/combobox` `담당 팀 · default`, `리전 필터`                                | `0px`               | `8px`      |
| `/components/date-picker` `마감일 · default`                                           | `5px`               | `8px`      |
| `/components/date-picker` `마감일 · lg`, `감사 로그 기준일`                            | `0px`               | `8px`      |
| `/examples/media-studio` `Menubar` 첫 메뉴 `파일`(트리거 `x 0`)                        | 왼쪽 `0px`          | 왼쪽 `8px` |
| `/examples/developer-portal` `NavigationMenu` `시작하기`(트리거 `x 0`, `380` · `1440`) | 왼쪽 `0px`          | 왼쪽 `8px` |

## 재현

1. 수정 전 빌드에서 `380x812`로 `/components/combobox`를 열고 `리전 필터`를 누릅니다.
2. `[data-slot='popover-content']`의 `getBoundingClientRect().right`가 `380`입니다.

## 원인

- Radix의 Popper 기반 표면은 `collisionPadding` 기본값이 `0`이라, 넘치는 표면을 뷰포트 끝까지만 밀어 넣습니다. `TooltipContent`와 `ContextMenuContent`만 `8`을 기본으로 갖고 있었고, `ArticleFilter`와 사이트 헤더 메뉴는 사용처에서 따로 `8`을 넘기고 있었습니다.
- `SelectContent`(`position='popper'`)는 Radix 기본값이 `10`이라 다른 표면과 값이 달랐습니다.
- `NavigationMenuContent`는 Popper가 아니라 항목 기준 `absolute left-0`이라 충돌 처리가 없었습니다.

## 해결

- `PopoverContent`, `HoverCardContent`, `DropdownMenuContent`, `MenubarContent`, `SelectContent`에 `collisionPadding` 기본값 `8`을 줬습니다. `Combobox`, `DatePicker`, `ArticleFilter`는 `PopoverContent`를 쓰므로 함께 바뀝니다. 사용처가 값을 넘기면 그 값이 우선합니다.
- 상수는 기존 `Tooltip` · `ContextMenu`와 같은 방식으로 파일마다 둡니다(`POPOVER_COLLISION_PADDING_PX` 등). 문서 생성기(`scripts/lib/component-api-extractor.ts`)가 같은 파일의 상수만 리터럴로 풀고, `scripts/build-component-docs.test.ts`가 `Tooltip`의 기본값 표기 `8`을 고정하고 있어 공용 모듈 상수로 묶지 않았습니다.
- `NavigationMenuContent`는 마운트될 때 기준 항목의 뷰포트 위치와 자기 폭으로 `left`를 계산해, 왼쪽 끝과 오른쪽 끝에서 `8px` 안쪽에 놓입니다. 넘치지 않으면 `left`는 `0`이라 기존 위치 그대로입니다.
- 사용처의 중복 값(`ArticleFilter`의 `POPOVER_COLLISION_PADDING_PX`, 사이트 헤더 메뉴의 `MENU_COLLISION_PADDING`)을 지웠습니다.

수정 후 측정: 문서 데모 17종(`380`)에서 연 표면 32개와 예시 6종(`380` · `1440`)에서 연 표면 48개 가운데 네 변 여백이 `7.5px`보다 작은 것이 없습니다. `TooltipContent`는 폭이 소수(`154.34px`)라 정수 위치로 반올림되어 여백이 `7.66px`로 읽힙니다.

## 회귀 테스트

- `apps/showcase/e2e/geometry/floating-overlays.e2e.ts`의 뷰포트 안 배치(플로팅 대상 20개 x 뷰포트 5종, 네 변 여백 `8px` 이상).
- `apps/showcase/e2e/interaction/component-defect-regressions.e2e.ts`(`380`): `ContextMenu` 화면 아래 오른쪽 끝, `ArticleFilter` 태그 팝오버, 2026-12-05 공통 다듬기에서 더한 `/components/combobox` `리전 필터` · `/components/date-picker` `감사 로그 기준일`. 화면 끝 트리거 두 건은 정렬 기준 위치(`data-align`)대로 놓으면 뷰포트 끝 `8px` 안으로 들어가는 트리거임을 먼저 단언한 뒤 좌우 여백을 잽니다. 수정 뒤에 만든 단언이라 수정 전 빌드로 실패를 확인하지는 않았습니다.

## 남은 한계

- `NavigationMenuContent`의 위치는 열릴 때 한 번 계산합니다. 열린 채로 창 폭이 바뀌면 다시 계산하지 않습니다.
- `320px`(지원 폭 `380px` 미만)에서는 `w-80` 팝오버(`320px`)와 포인터 오른쪽으로 여는 `ContextMenu`가 뷰포트를 넘습니다.
- `Toaster`의 화면 끝 여백은 이번 범위가 아닙니다.

## 적용 시점

- Popper 기반 표면을 새로 감싸면 `collisionPadding` 기본값 `8`을 둡니다. `absolute`로 직접 놓는 표면은 화면 끝 트리거에서 여백을 따로 확인합니다.
