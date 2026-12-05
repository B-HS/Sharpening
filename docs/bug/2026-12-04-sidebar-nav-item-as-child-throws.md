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

- 아이콘 `span`과 라벨 `span`을 한 묶음으로 만들고, `asChild`이면 소비자가 넘긴 요소를 `cloneElement(요소, undefined, 묶음)`으로 복제해 그 요소의 자식 자리에 묶음을 넣습니다. 라벨 `span`에는 원래 요소의 자식이 들어갑니다. 복제한 요소 하나만 `Slot.Root`에 넘기므로 `Slot`이 그 요소에 루트 props(`data-slot`, `class`, `aria-*`, 이벤트, `ref`)를 합칩니다.
- `asChild`가 아니면 `<a>` 안에 같은 묶음을 그립니다(아이콘 `span`과 라벨 `span`).
- `asChild`인데 자식이 요소 하나가 아니면(문자열, 여러 요소) 자식을 그대로 `Slot.Root`에 넘깁니다. 다른 Radix `asChild`와 같은 계약이라 `Slot`이 버전과 자식 형태에 따라 오류를 내거나 아무것도 그리지 않습니다.
- 접힌 상태의 `aria-label` · `title` 자동 보존은 `asChild`일 때 넘겨받은 요소의 문자열 자식을 라벨로 읽습니다.
- 수정 후 같은 재현 코드의 출력: `<a href='/x' data-slot='sidebar-nav-item' data-active='true' aria-current='page' class='flex h-9 ...'><span class='truncate leading-normal'>Button</span></a>`

## 후속 수정 (2026-12-05) — 선언한 peer 범위에서 라벨이 사라지던 문제

- 처음 해결은 `Slot.Slottable`의 렌더 함수 형태(`child` prop + 함수 자식)를 썼습니다. 이 API는 `@radix-ui/react-slot` 1.2.5(`radix-ui` 1.5.0)부터 있는데, `@sharpening/shadcn`의 `peerDependencies`는 `radix-ui: ^1.0.0`입니다.
- 재현: npm 레지스트리의 `@radix-ui/react-slot` 1.1.1(`radix-ui` 1.1.0) · 1.2.3(`radix-ui` 1.4.3) 원본을 스크래치에 풀고, `radix-ui`의 `Slot`만 그 버전으로 바꾼 사본에서 `renderToStaticMarkup`으로 렌더링했습니다.
    - 일반 경로: 라벨 `span`이 빠진 `<a>`(아이콘만 남음)와 `Functions are not valid as a React child` 오류
    - `asChild` 경로: 빈 문자열(항목 전체가 그려지지 않음)
- 원인: 이전 `Slottable`은 `child` prop을 모르고 `children`(함수)을 그대로 돌려주며, 이전 `Slot`은 `Slottable`의 `children`이 요소가 아니면 `null`을 그립니다.
- 위 해결(`cloneElement` + 단일 자식 `Slot.Root`)로 바꿨습니다. `Slot.Root`의 단일 요소 자식 경로는 1.0대부터 있는 기본 계약입니다. peer 범위는 그대로 둡니다.
- 확인: 9개 경우(일반 · 아이콘 · 활성 · 접힘 · 요소 라벨, `asChild` · `asChild` + 아이콘 · 접힘 · 사용자 컴포넌트 + `className`)를 `react-slot` 1.1.1 · 1.2.3 · 1.5.0(설치본) 세 버전에서 렌더링한 마크업이 수정 전 1.5.0 출력과 모두 같고, React 오류는 `0`건입니다(스크립트 `/private/tmp/claude-501/s/266993026106/scratchpad/fix5-packages/render.tsx`, `setup-harness.sh`, `compare.ts`).
- 통합 확인(macOS Chromium, 프로덕션 빌드): `/components/button`의 사이드바 항목 `81`개가 `1440x900`과 `380x812`(목록 시트를 연 상태) 모두 `href`가 `/components/`로 시작하는 `<a>`이고, 각각 비어 있지 않은 `span.truncate.leading-normal` 라벨을 정확히 하나 갖습니다. 콘솔 오류 · 경고와 하이드레이션 경고는 `0`건입니다(`/private/tmp/claude-501/s/266993026106/scratchpad/fix5-integrate2/verify/checks.verify.ts`).

## 적용 시점

- 루트 안에 아이콘 · 라벨처럼 고정 자식을 함께 그리는 컴포넌트에 `asChild`를 둘 때는 `Slot.Root`에 여러 자식을 그대로 넘기지 않습니다. 소비자 요소를 복제해 고정 자식을 그 안에 넣고, 요소 하나만 `Slot.Root`에 넘깁니다.
- 의존 라이브러리의 새 API를 쓰기 전에 그 API가 `peerDependencies` 하한 버전에도 있는지 확인합니다. 없으면 하한을 올리고 `CHANGELOG.md`에 적거나, 하한에도 있는 API로 같은 동작을 만듭니다.
- `asChild` prop을 선언한 컴포넌트는 실제로 `asChild`로 렌더링하는 사용처나 테스트를 하나 이상 둡니다.
