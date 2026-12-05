import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '상단 바에 최상위 링크와 드롭다운 링크 묶음을 함께 두는 사이트 내비게이션입니다.',
    description: [
        'Radix `NavigationMenu`를 감싼 합성입니다. `NavigationMenu`(`nav`) > `NavigationMenuList` > `NavigationMenuItem` 안에 바로 이동하는 `NavigationMenuLink`를 두거나, `NavigationMenuTrigger`와 `NavigationMenuContent`로 드롭다운을 둡니다.',
        '바에 놓인 트리거와 최상위 링크는 부모 높이를 채우는(`h-full`) `12px` `500` 굵기 셀이고, 간격 없이 줄 끝 쪽 `1px` 선(`border-e`)으로만 나뉩니다. 라벨은 `whitespace-nowrap`으로 한 줄을 유지합니다. 트리거의 `ChevronDown`은 열리면 `180`도 돌아가고, 열린 트리거와 `active` 링크는 `bg-muted`로 표시됩니다.',
        '`NavigationMenuContent`는 포털이 아니라 항목 바로 아래 시작 쪽(`absolute inset-s-0 top-full`, `4px` 간격)에 뜨는 최소 `256px` 폭의 표면이고 `shadow-lg`를 가집니다. 항목이 화면 끝에 붙어 있으면 표면을 옆으로 밀어 뷰포트 좌우 끝에서 `8px` 안쪽에 둡니다. 그 안의 `NavigationMenuLink`는 다른 메뉴와 같은 `28px`(`h-7`) 시작 쪽 정렬 메뉴 행으로 자동 전환됩니다.',
        '루트는 `relative z-20 flex h-full max-w-max flex-1`이라 높이가 정해진 바(`h-sub-bar` 등) 안에 두어야 셀이 바 높이를 채웁니다.',
    ],
    usageNotes: [
        '줄 끝 쪽에 빈 트랙이 이어지는 오픈형 바라 마지막 항목도 `border-e`를 유지합니다.',
        '드롭다운이 잘리지 않도록 바를 가로 스크롤 래퍼로 감싸지 않습니다. 좁은 폭에서는 보조 항목의 `NavigationMenuItem`에 `hidden sm:flex`처럼 숨김 클래스를 주어 폭을 확보합니다.',
        'Next.js 경로로 이동하는 링크는 `NavigationMenuLink asChild` 안에 `Link`를 두고, 현재 구역의 링크에 `active`를 줍니다.',
        '상위 바와 세로선을 맞출 때는 트리거와 링크에 열 폭 클래스(`md:w-rail`, `xl:w-bar-cell`)를 줍니다(`/examples/developer-portal`).',
    ],
    accessibility: [
        '루트는 `nav` 랜드마크이고 기본 접근성 이름은 `Main`입니다. 화면에 내비게이션이 여럿이면 `aria-label`로 구분되는 이름을 붙입니다.',
        '트리거는 `aria-expanded`로 열림 상태를 알리고 `Enter` · `Space`로 드롭다운을 엽니다. 드롭다운이 열린 상태에서 `ArrowDown`을 누르면 포커스가 드롭다운 안으로 들어가고, 화살표와 `Home` · `End`로 링크 사이를 옮기며 `Escape`로 닫습니다.',
        '`active` 링크에는 `aria-current="page"`가 붙습니다.',
        '트리거와 링크는 안쪽 `1px` 링(`focus-visible:ring-1 focus-visible:ring-inset`) 한 줄로 포커스를 표시합니다. 포인터를 트리거에 올려도 드롭다운이 열립니다.',
    ],
    props: {},
}
