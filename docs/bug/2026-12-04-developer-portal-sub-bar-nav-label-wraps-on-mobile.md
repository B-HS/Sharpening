# /developer-portal — 모바일 보조 바의 내비게이션 라벨이 두 줄로 접히는 문제

## 대상 파일

- `packages/shadcn/components/navigation-menu.tsx` (`NavigationMenuTrigger`, `NavigationMenuLink`)
- `apps/showcase/src/widgets/developer-portal/developer-portal.tsx` (보조 바의 커버리지 카운트 셀)
- 회귀 방지: `apps/showcase/e2e/geometry/bar-label-line.e2e.ts`의 `/developer-portal 보조 바 내비게이션 라벨이 모두 한 줄이고 바 높이를 넘지 않는다`

## 증상

- `380x812`에서 높이 `40px` 보조 바(`h-sub-bar`)의 링크 `컴포넌트 인덱스`와 `AI 확장 FAQ`가 각각 두 줄로 접혔습니다.
- 넘침은 없어서 문서 가로 오버플로 단언에는 잡히지 않았고, 접힌 상태가 `/developer-portal` `380` 기준 이미지 4개에 그대로 들어 있었습니다.

## 원인

- `NavigationMenuTrigger`와 `NavigationMenuLink`의 기본 클래스에 `whitespace-nowrap`이 없었습니다. 같은 바 셀인 `TabsTrigger`와 `Button`은 한 줄을 유지하는데 내비게이션 셀만 줄바꿈을 허용했습니다.
- 보조 바의 고정 폭 합(`시작하기` 트리거 `144px` + 커버리지 카운트 셀 `80px`)이 `380px`에서 링크 두 개에 남기는 폭이 라벨 폭보다 좁았습니다.

## 해결

- `NavigationMenuTrigger`와 `NavigationMenuLink` 기본 클래스에 `whitespace-nowrap`을 추가했습니다.
- 커버리지 카운트 셀(`81/81`)을 `640px` 미만에서 숨겼습니다(`hidden sm:flex`). 같은 수치는 본문의 커버리지 영역에 그대로 있습니다. 숨기지 않으면 한 줄로 편 라벨이 `380px` 바 폭을 넘깁니다.
- `NavigationMenuContent`가 바 아래로 펼쳐지는 절대 배치라, 바에 가로 스크롤 래퍼(`overflow-y-hidden`)를 씌우는 방식은 드롭다운을 잘라 쓰지 않았습니다.
- `/developer-portal` `380` 기준 이미지 4개가 바뀌었습니다. 바뀐 범위는 보조 바 한 줄입니다.

## 적용 시점

- 바 높이를 채우는 셀(탭, 내비게이션 트리거·링크, 바 버튼)의 라벨은 항상 `whitespace-nowrap`으로 한 줄을 유지합니다.
- 드롭다운이 달린 바는 가로 스크롤 래퍼로 감싸지 않고, 좁은 폭에서는 보조 표시를 숨겨 폭을 확보합니다.
