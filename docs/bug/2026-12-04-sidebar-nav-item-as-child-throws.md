# SidebarNavItem — `asChild`를 주면 렌더링이 예외로 끝나던 문제

## 대상 파일

- `packages/shadcn/components/sidebar.tsx` (`SidebarNavItem`)
- 사용처: `apps/showcase/src/features/component-doc/component-doc-nav.client.tsx`(`/components` 사이드바의 81개 항목이 `asChild` + `next/link`의 `Link`)

## 증상

- `<SidebarNavItem asChild><Link href='/components/button'>Button</Link></SidebarNavItem>`를 렌더링하면 `Slot failed to slot onto its children. Expected a single React element child or Slottable.` 예외가 납니다.
- `docs/components/layout-and-navigation.md`는 `SidebarNavItem`이 `asChild`를 지원한다고 적고 있었지만, 저장소 안에 `asChild`로 쓰는 곳이 없어 드러나지 않았습니다(`/examples/paas-console`은 `href`만 넘겨 `<a>`로 렌더링).

## 재현

1. 수정 전 소스에서 `react-dom/server`의 `renderToStaticMarkup`으로 아래 두 요소를 렌더링합니다.
    - `<SidebarNavItem href='/x'>Button</SidebarNavItem>`: 정상(`<a ...><span class='truncate leading-none'>Button</span></a>`)
    - `<SidebarNavItem asChild><a href='/x'>Button</a></SidebarNavItem>`: 위 예외
2. `icon`을 함께 줘도 같은 예외가 납니다.

## 원인

- `asChild`일 때 루트가 Radix `Slot.Root`가 되는데, 자식으로 `[아이콘 span 또는 false, 라벨 span]` 두 노드를 넘겼습니다. `Slot.Root`는 자식이 요소 하나이거나 `Slottable`로 대상을 지정했을 때만 그 요소에 props를 합칩니다.
- 소비자가 넘긴 요소(`Link`)는 라벨 `span` 안에 들어가 있어 `Slot`의 대상이 될 수 없었습니다.

## 해결

- 라벨 자리를 `Slot.Slottable`의 렌더 함수 형태(`child` + 함수 자식, `@radix-ui/react-slot` 1.5.0)로 바꿨습니다. `asChild`이면 소비자가 넘긴 요소가 루트가 되고, 그 요소의 자식이 `truncate leading-none` 라벨 `span`으로 감싸집니다. 아이콘 `span`은 라벨 앞 형제로 들어갑니다.
- `asChild`가 아니면 `Slottable`은 함수 자식을 그대로 호출하므로 출력이 이전과 같습니다(`<a>` 안에 아이콘 `span`과 라벨 `span`).
- 접힌 상태의 `aria-label` · `title` 자동 보존은 `asChild`일 때 넘겨받은 요소의 문자열 자식을 라벨로 읽도록 맞췄습니다.
- 수정 후 같은 재현 코드의 출력: `<a href='/x' data-slot='sidebar-nav-item' data-active='true' aria-current='page' class='flex h-9 ...'><span class='truncate leading-none'>Button</span></a>`

## 적용 시점

- 루트 안에 아이콘 · 라벨처럼 고정 자식을 함께 그리는 컴포넌트에 `asChild`를 둘 때는 `Slot.Root`에 여러 자식을 그대로 넘기지 않고, 소비자 요소가 들어갈 자리를 `Slot.Slottable`로 지정합니다.
- `asChild` prop을 선언한 컴포넌트는 실제로 `asChild`로 렌더링하는 사용처나 테스트를 하나 이상 둡니다.
