import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '영역 사이에 `1px` 선 하나를 긋는 가로 · 세로 구분선입니다.',
    description: [
        'Radix `Separator`를 감싼 단일 컴포넌트로, `bg-border` 배경에 `shrink-0`을 두고 방향에 따라 크기를 정합니다. `horizontal`은 `h-px w-full`, `vertical`은 `h-full w-px`입니다.',
        '선 두께는 항상 `1px`이고 색은 `--sp-border` 톤 하나로 통일돼 있습니다. 렌더링된 요소에는 `data-orientation` 속성이 붙습니다.',
        '`decorative`의 기본값은 `true`입니다. `true`이면 `role="none"`이라 스크린리더에서 숨겨지고, `false`이면 `role="separator"`로 노출됩니다.',
        '`use client` 컴포넌트입니다. `Card` 안의 영역 구분처럼 선 한 줄이 필요한 곳에서 `border-t`나 `border-b` 대신 쓸 수 있습니다.',
    ],
    usageNotes: [
        '`Card`나 패널 같은 외곽 컨테이너에는 바깥 패딩(`p-0`)을 두고, 내부 영역마다 따로 패딩을 주어 `Separator`가 좌우 끝까지 닿게 합니다.',
        '세로 구분선(`h-full`)은 높이가 정해진 부모(예: `h-5` 행) 안에 두어야 보입니다. 부모 높이가 정해지지 않으면 `0`이 됩니다.',
        '가로 구분선은 `w-full`이므로 `flex` 행에서 양옆으로 늘리려면 `data-[orientation=horizontal]:w-auto data-[orientation=horizontal]:flex-1`처럼 같은 방향 조건 변형으로 덮어씁니다.',
        '이미 `border-b border-border`를 가진 요소 옆에 `Separator`를 더하면 `2px` 이중 선이 되므로, 맞닿는 경계는 한쪽만 선을 갖게 합니다.',
    ],
    accessibility: [
        '`decorative`가 `true`(기본)면 `role="none"`이라 보조 기술이 구분선을 읽지 않습니다. 시각적 장식일 때 알맞습니다.',
        '내용을 의미상 나누는 경계라면 `decorative={false}`로 `role="separator"`를 노출합니다. 이때 세로 방향이면 `aria-orientation="vertical"`이 함께 붙고, 가로 방향에는 붙지 않습니다.',
    ],
    props: {
        Separator: {
            orientation: '선의 방향입니다. `horizontal`은 가로선, `vertical`은 세로선이며 세로선은 부모 높이를 채웁니다.',
            decorative:
                '`true`이면 장식용으로 보고 접근성 트리에서 숨기고(`role="none"`), `false`이면 `role="separator"`로 의미 있는 구분선으로 노출합니다.',
        },
    },
}
