# 메뉴 · 목록 행 — 항목 종류와 내용에 따라 높이가 24 · 26 · 28 · 32px로 달라지던 문제

## 대상 파일

- `packages/shadcn/components/dropdown-menu.tsx` (`DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioItem`)
- `packages/shadcn/components/context-menu.tsx` (`ContextMenuItem`)
- `packages/shadcn/components/menubar.tsx` (`MenubarItem`)
- `packages/shadcn/components/select.tsx` (`SelectItem`)
- `packages/shadcn/components/combobox.tsx` (옵션 행)
- `packages/shadcn/components/article-filter.tsx` (태그 옵션 행, 태그 추가 행)
- 회귀 방지: `apps/showcase/e2e/geometry/floating-overlays.e2e.ts`(행 높이 · 세로 중앙)

## 증상

행 높이가 높이 토큰이 아니라 `py-1.5`(위아래 `6px`)와 내용 높이의 합으로 정해져, 같은 메뉴 안에서도 줄마다 높이가 달랐습니다.

| 표면                                   | 행                                                   | 높이            |
| -------------------------------------- | ---------------------------------------------------- | --------------- |
| `/paas-console` 상태 점검 DropdownMenu | `DropdownMenuRadioItem` 4개 / `DropdownMenuItem` 1개 | `28px` / `24px` |
| `/media-studio` 파일 Menubar 메뉴      | `Kbd`가 있는 행 2개 / 글자만 있는 행 1개             | `32px` / `24px` |
| `/media-studio` 캔버스 ContextMenu     | 아이콘 + 글자                                        | `26px`          |
| `/paas-console` 배포 표 ContextMenu    | 글자                                                 | `24px`          |
| `/paas-console` 배포 환경 Select       | `SelectItem`                                         | `28px`          |
| `/paas-console` 리전 필터 Combobox     | 옵션                                                 | `24px`          |
| `/tech-blog` 태그 필터 Popover         | 태그 옵션(체크 아이콘)                               | `26px`          |

- `DropdownMenuRadioItem` · `DropdownMenuCheckboxItem` · `SelectItem`에는 `leading-none`이 없어 글자 줄 높이가 `16px`였습니다(AGENTS.md의 `inline-flex items-center leading-none` 규칙 위반).

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/floating-overlays.e2e.ts --grep "행 높이"`를 실행합니다.
2. 행이 있는 대상 9개 중 8개 x 뷰포트 5종 40건이 실패합니다(높이 `24` · `26` · `32` 또는 줄 높이 `16px`, 기대 `28` · `12px`). `NavigationMenu` 드롭다운 링크(`h-8`)만 통과합니다.

## 원인

- 행 컴포넌트가 높이를 고정하지 않고 위아래 패딩에 맡겼습니다. `Kbd`(`20px`), 아이콘(`14px`), 글자 줄 높이(`12px` 또는 `16px`)가 섞이면 행마다 높이가 달라집니다.
- 항목 종류별 클래스가 따로 작성되면서 `leading-none`이 일부에만 들어갔습니다.

## 해결

- 위 행 컴포넌트 모두 `py-1.5`를 빼고 `h-7`(`28px`, 컴팩트 컨트롤 높이)로 고정하고, 빠져 있던 `leading-none`을 더했습니다. `items-center`가 아이콘 · 글자 · `Kbd` · 선택 표시를 행 세로 중앙에 놓습니다.
- `28px`은 `Kbd`(`20px`)가 들어가도 위아래 `4px`이 남는 가장 작은 컴팩트 토큰이고, 이미 `SelectItem` · 라디오 항목이 쓰던 높이입니다.
- `NavigationMenu` 드롭다운 링크는 내비게이션 셀이라 `h-8`(`32px`)을 유지합니다. `Command` 팔레트 항목은 모달 단계 범위라 바꾸지 않았습니다(아래 적용 시점).

## 적용 시점

- 메뉴 · 리스트박스 행을 새로 만들면 높이를 `h-7`로 고정하고 `leading-none`, `items-center`, `[&_svg]:block`을 함께 둡니다.
- `Command` 항목(`py-1.5`, `leading-none` 없음, `Kbd`가 있으면 `32px`)도 같은 규칙으로 맞출지는 `Command`를 고칠 때 정합니다. 모달 영역 기준 이미지 4장(`ai-workbench/command-palette`)이 함께 바뀝니다.
