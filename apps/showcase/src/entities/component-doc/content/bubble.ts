import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '대화 한 턴의 본문을 발화 주체별 표면으로 감싸는 말풍선입니다.',
    description: [
        '`Bubble`은 `1px` 테두리, 컨트롤 반경(`2px`), `px-3 py-2` 안쪽 여백, `text-xs leading-relaxed` 본문을 가진 `div` 하나입니다. 말풍선 꼬리와 큰 반경, 장식 그라데이션, 그림자는 없습니다.',
        '`roleVariant`가 표면을 정합니다. `user`는 `bg-muted`, `assistant`(기본)는 `bg-card`, `system`은 시작 쪽에 `2px` `signal` 선을 두고 `bg-sidebar`에 `font-mono text-2xs` 보조 색 글자를 씁니다.',
        '`div`의 나머지 속성은 그대로 전달되고, 루트에는 `data-slot="bubble"`과 `data-role`(값은 `roleVariant`)이 붙습니다. Server Component라 훅이나 이벤트 없이 쓸 수 있습니다.',
    ],
    usageNotes: [
        '작성자와 시간 표시가 필요한 대화 항목은 `Bubble`을 직접 쓰기보다 `Message`를 씁니다. `Message`가 헤더를 그리고 안쪽에서 `Bubble`을 사용합니다.',
        '말풍선 안에 `Questionnaire`처럼 자체 테두리를 가진 컴포넌트를 넣을 때는 안쪽 컴포넌트에 `border-0 p-0`을 주어 테두리가 겹치지 않게 합니다.',
        '말풍선을 한쪽으로 붙이거나 폭을 제한하는 배치는 `className`으로 부모 맥락에 맞게 줍니다. 컴포넌트는 정렬을 정하지 않습니다.',
    ],
    accessibility: [],
    props: {
        Bubble: {
            roleVariant:
                '발화 주체에 따라 표면을 고릅니다. `user`는 `bg-muted`, `assistant`는 `bg-card`, `system`은 `signal` 시작 쪽 선과 `bg-sidebar`의 모노스페이스 보조 글자입니다.',
        },
    },
}
