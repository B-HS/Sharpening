import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '여러 섹션의 제목을 쌓아 두고 고른 섹션의 본문만 펼쳐 보여 주는 아코디언입니다.',
    description: [
        'Radix `Accordion`을 감싼 `Accordion` · `AccordionItem` · `AccordionTrigger` · `AccordionContent` 합성입니다. `type="single"`이면 한 번에 한 섹션만, `type="multiple"`이면 여러 섹션을 함께 펼칩니다.',
        '`AccordionItem`은 아래 `1px` 선(`border-b`)으로 나뉘고, 마지막 항목은 선을 지워(`last:border-b-0`) 감싸는 컨테이너의 테두리와 겹치지 않습니다.',
        '`AccordionTrigger`는 `12px` `500` 굵기 제목과 오른쪽 `ChevronDown`을 가진 전폭 버튼으로, 펼치면 아이콘이 `180`도 돌아가고 호버 시 배경만 옅게 바뀝니다(`hover:bg-muted/40`). 좌우 패딩이 없어 사용처가 정합니다. `AccordionItem`에 `disabled`를 주면 트리거가 `40%` 불투명도로 흐려지고 포인터 반응(호버 배경 포함)을 받지 않습니다.',
        '`AccordionContent`는 `12px` 보조 색 본문을 `pb-3`으로 감싸고, 열고 닫을 때 높이 애니메이션(`animate-sp-accordion-down` · `animate-sp-accordion-up`)을 씁니다. `className`은 바깥 Radix 요소가 아니라 안쪽 본문 래퍼에 붙습니다.',
        '명시적 `FC` 래퍼라 Server Component에서 import해 정적 본문을 그대로 넘길 수 있습니다(`/examples/developer-portal`, `/examples/ai-workbench`).',
    ],
    usageNotes: [
        '테두리가 있는 카드 안에 둘 때는 카드에 바깥 패딩을 주지 않고 `AccordionTrigger`와 `AccordionContent`에 `className="px-3"`처럼 좌우 패딩을 줍니다. 그래야 항목 구분선이 카드 좌우 끝까지 닿습니다.',
        '`type="single"`에서 펼친 섹션을 다시 눌러 닫을 수 있게 하려면 `collapsible`을 줍니다. 처음 펼칠 섹션은 `defaultValue`로 정합니다(`multiple`이면 값 배열).',
        '제목 옆 개수는 `tabular-nums`로 표시하고 값이 `0`이면 `text-muted-foreground`로 낮춥니다.',
        '항목 하나만 펼치고 접는 영역에는 `Collapsible`을 씁니다.',
    ],
    accessibility: [
        'Radix 아코디언 패턴을 따릅니다. 트리거는 `button`이라 `Enter` · `Space`로 펼치고 접으며, `ArrowDown` · `ArrowUp`으로 이웃 트리거로, `Home` · `End`로 처음과 마지막 트리거로 이동합니다.',
        '트리거는 `h3` 제목 안에 놓이고 `aria-expanded` · `aria-controls`로 본문과 연결됩니다. 본문은 트리거를 이름으로 삼는 `role="region"`입니다.',
        '`type="single"`에서 `collapsible`이 없으면 펼친 섹션의 트리거에 `aria-disabled`가 붙어 다시 눌러도 닫히지 않음을 알립니다.',
        '`disabled` 항목의 트리거는 `disabled` 버튼이라 `Tab`과 화살표 이동에서 빠지고 펼쳐지지 않습니다.',
        '트리거의 포커스는 안쪽 `1px` 링(`focus-visible:ring-1 focus-visible:ring-inset`)으로 표시합니다.',
    ],
    props: {},
}
