import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '네이티브 스크롤을 유지하면서 `1px` 직각 스크롤바로 바꿔 그리는 스크롤 영역 컴포넌트입니다.',
    description: [
        'Radix `ScrollArea`를 감싼 `ScrollArea`와 `ScrollBar` 두 가지가 있습니다. `ScrollArea`는 `relative overflow-hidden` 루트 안에 `size-full` 뷰포트를 두고, 세로 `ScrollBar`와 모서리(`Corner`)를 항상 함께 렌더링합니다.',
        '`ScrollBar`는 `orientation`이 `vertical`(기본)이면 `w-1.5`, `horizontal`이면 `h-1.5`인 얇은 트랙이고, 썸(`thumb`)은 반경이 없는(`rounded-none`) `bg-border` 막대입니다.',
        '가로 스크롤이 필요하면 `ScrollArea`의 자식으로 `<ScrollBar orientation="horizontal" />`을 하나 더 넣습니다. 이때 내용 요소는 `w-max`처럼 부모보다 넓어지게 만들어야 가로 스크롤이 생깁니다.',
        '스크롤바 표시 방식은 Radix 기본값(`type="hover"`, 숨김 지연 `600ms`)을 그대로 따르고, `ScrollArea`는 나머지 Radix 루트 props를 그대로 넘깁니다. `use client` 컴포넌트입니다.',
    ],
    usageNotes: [
        '`ScrollArea`는 높이를 스스로 정하지 않습니다. `className`에 `h-48`처럼 고정 높이나 `min-h-0 flex-1`처럼 부모가 정한 높이를 주어야 스크롤이 생깁니다.',
        '스크롤 영역 안의 항목 구분선은 `border-b border-border last:border-b-0`처럼 마지막 줄만 선을 빼서 바깥 테두리와 겹치지 않게 합니다.',
        '분할 워크벤치처럼 패널 안에 자체 스크롤이 있을 때는 데스크톱에서 외곽 높이를 `lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden`으로 묶어 화면 전체 스크롤이 이중으로 생기지 않게 합니다.',
        '뷰포트 안 내용은 `min-width: 100%`인 `display: table` 래퍼 안에 렌더링됩니다. 가로로 넘치게 하려는 내용은 `w-max`로 자기 폭을 가지게 합니다.',
        '자식으로 넣은 가로 `ScrollBar`는 DOM 상으로는 뷰포트 안에 있지만 `position: absolute`라 `relative`인 루트의 아래쪽에 붙고, 내용이 스크롤돼도 제자리에 있습니다. 스크롤바는 내용 위에 겹쳐 그려지므로 마지막 줄 아래에 여백(`p-3` 등)을 두어 가리지 않게 합니다.',
    ],
    accessibility: [
        '뷰포트는 네이티브 스크롤 요소(`overflow: scroll`)라 마우스 휠, 터치, 트랙패드 스크롤이 그대로 동작합니다. 스크롤바 트랙과 썸은 시각용 보조 장치입니다.',
    ],
    props: {
        ScrollBar: {
            orientation: '스크롤바 방향입니다. `vertical`은 오른쪽 세로 막대, `horizontal`은 아래쪽 가로 막대를 그립니다.',
        },
    },
}
