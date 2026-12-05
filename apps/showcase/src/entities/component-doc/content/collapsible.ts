import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '트리거 하나로 영역 하나를 펼치고 접는 펼침 컴포넌트입니다.',
    description: [
        'Radix `Collapsible`을 감싼 `Collapsible` · `CollapsibleTrigger` · `CollapsibleContent` 합성입니다. `Accordion`과 달리 항목 묶음 없이 한 영역만 다루며, 트리거와 내용의 모양은 사용처가 정합니다.',
        '`CollapsibleTrigger`는 열린 상태에서 바로 아래 자식 SVG를 `180`도 돌리고(`[&[data-state=open]>svg]:rotate-180`), 안의 SVG에 `150ms` 회전 전환을 줍니다. 보통 `asChild`로 `Button`이나 직접 만든 `button`을 트리거로 씁니다.',
        '`CollapsibleContent`는 `overflow-hidden`이고 열고 닫을 때 높이 애니메이션(`animate-sp-collapsible-down` · `animate-sp-collapsible-up`)을 씁니다.',
        '`defaultOpen`을 주면 비제어로 처음부터 펼치고, `open` · `onOpenChange`를 주면 열림 상태를 직접 제어합니다. `disabled`이면 트리거가 비활성화됩니다.',
        '명시적 `FC` 래퍼라 Server Component에서도 import할 수 있습니다.',
    ],
    usageNotes: [
        '카드 안에 펼침 섹션을 쌓을 때는 각 `Collapsible`에 `border-b border-border last:border-b-0`을 주어 섹션 사이만 `1px`로 나누고 카드 테두리와 겹치지 않게 합니다(`/examples/ai-workbench` 인스펙터).',
        '직접 만든 트리거 `button`은 `outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring`으로 포커스를 안쪽 한 줄로 표시하고, 호버는 `hover:bg-muted/40` 같은 배경 변화만 씁니다.',
        '회전할 아이콘은 트리거의 바로 아래 자식으로 둡니다. 다른 요소로 감싸면 열림 회전이 적용되지 않습니다.',
        '트리거 문구를 열림 상태에 따라 바꾸거나(`5건 더 보기` · `접기`) 다른 화면 상태와 묶으려면 `open` · `onOpenChange`로 제어합니다.',
    ],
    accessibility: [
        '트리거는 `aria-expanded`와 `aria-controls`로 내용과 연결되며, `button`이라 `Enter` · `Space`로 펼치고 접습니다.',
        '`disabled`이면 트리거에 `disabled`가 붙어 포커스와 클릭을 받지 않습니다.',
        '접힌 내용은 DOM에서 빠지므로 `Tab` 순서에 들어가지 않습니다.',
    ],
    props: {},
}
