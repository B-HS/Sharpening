import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '문서 편집기처럼 여러 명령 메뉴를 한 줄 바에 모아 두는 메뉴바입니다.',
    description: [
        'Radix `Menubar`를 감싼 합성입니다. `Menubar`가 바, `MenubarMenu`가 메뉴 하나, `MenubarTrigger`가 바의 셀, `MenubarContent`가 포털로 뜨는 메뉴 표면이고, `MenubarItem` · `MenubarSeparator` · `MenubarShortcut`이 메뉴 안을 채웁니다.',
        '`Menubar`는 `36px`(`h-9`) `bg-card` 바로, 좌우 패딩과 간격 없이 아래 `1px` 선(`border-b`)만 가집니다. `MenubarTrigger`는 바 높이를 채우는 셀이고 줄 끝 쪽 `1px` 선(`border-e`)으로 이웃과 나뉘며, 메뉴가 열린 동안 `bg-muted`로 표시됩니다.',
        '`MenubarContent`는 트리거 아래 `4px`(`sideOffset`)에 뜨는 최소 `176px` 폭의 표면입니다. 반경은 `0`이고 포털 오버레이라 `shadow-lg`를 가집니다. `MenubarItem`은 `28px`(`h-7`) 고정 행이며 `disabled`이면 `40%` 불투명도로 흐려집니다.',
        '`MenubarShortcut`은 행 오른쪽 끝(`ml-auto`)에 단축키를 `font-mono`로 표시하는 문구입니다. 키 입력을 처리하지 않으므로 실제 단축키 동작은 사용처가 따로 연결합니다.',
    ],
    usageNotes: [
        '`Menubar`는 줄 끝 쪽에 빈 트랙이 이어지는 오픈형 바라 마지막 트리거도 `border-e`를 유지해 셀 끝을 닫습니다.',
        '테두리가 있는 카드 맨 위에 둘 때는 카드에 바깥 패딩을 주지 않아 `Menubar`의 아래 선이 카드 좌우 끝까지 닿게 합니다.',
        '데스크톱에서 2단 보조 바로 고정할 때는 `md:sticky md:top-header`를 주고, 상위 바와 열 폭(`md:w-rail` 등)을 맞춰 세로선이 한 줄로 이어지게 합니다(`/examples/media-studio`).',
        '메뉴 행 높이는 `h-7`로 고정돼 있으므로 `py-*`로 행 높이를 바꾸지 않습니다. 항목 동작은 `onSelect`로 연결합니다.',
    ],
    accessibility: [
        'Radix 메뉴바 패턴을 따릅니다. 바는 `role="menubar"`이고 트리거 사이는 `ArrowLeft` · `ArrowRight`로 옮깁니다. `Enter` · `Space` · `ArrowDown`으로 메뉴를 열고, 메뉴 안에서는 `ArrowUp` · `ArrowDown`으로 행을 옮기며 `Escape`로 닫습니다.',
        '`disabled` 항목은 키보드로 옮길 때 건너뛰고 선택되지 않습니다.',
        '트리거는 안쪽 `1px` 링, 메뉴 행은 `bg-muted` 배경으로 포커스를 표시합니다.',
    ],
    props: {
        MenubarContent: {
            sideOffset: '트리거와 메뉴 표면 사이의 간격을 픽셀 단위로 정합니다.',
            collisionPadding:
                '뷰포트 끝과 메뉴 표면 사이에 남길 최소 여백을 픽셀 단위로 정합니다. 화면 끝에 놓인 트리거에서 열어도 표면이 뷰포트 끝에 붙지 않게 합니다.',
        },
    },
}
