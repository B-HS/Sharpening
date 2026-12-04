import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '상태나 개수를 짧게 알리는 `20px` 높이의 인라인 라벨로, 7가지 변형을 제공합니다.',
    description: [
        '`badgeVariants`(cva)로 `variant`를 조합하는 `span` 기반 컴포넌트입니다. 높이 `20px`(`h-5`), `text-2xs` `500` 굵기, `tabular-nums`, `whitespace-nowrap`이며 `1px` 테두리와 컨트롤 반경(`--sp-radius-control`)을 가집니다.',
        '`variant`는 `default`, `secondary`(기본), `outline`, `signal`, `destructive`, `warning`, `success`입니다. 상태 색 변형(`signal` · `destructive` · `warning` · `success`)은 같은 색의 옅은 배경(`/15`)과 테두리(`/40`)로 표현합니다.',
        '안쪽 아이콘은 `size-3`(`12px`)으로 정렬되고(`[&_svg]:size-3`), 아이콘과 텍스트는 `leading-none`과 `gap-1`로 세로 중앙에 맞춰집니다.',
        '`use client` 없이 작성돼 Server Component에서 바로 쓸 수 있습니다. 나머지 `span` props는 그대로 전달됩니다.',
    ],
    usageNotes: [
        '`variant`는 의미로 고릅니다. 진행 중이나 강조는 `signal`, 오류와 실패는 `destructive`, 주의는 `warning`, 정상과 완료는 `success`, 중립 라벨은 `secondary`나 `outline`입니다.',
        '목록 행의 오른쪽 상태 표시처럼 같은 행 안의 다른 컨트롤과 나란히 둘 때는 행에서 `items-center`로 세로 중앙을 맞춥니다.',
        '개수를 표시할 때는 `tabular-nums`가 이미 적용돼 있으므로 값이 `0`일 때만 `text-muted-foreground`로 낮춥니다.',
        '배지는 동작하지 않는 표시용 요소입니다. 누르면 동작하는 요소가 필요하면 `Button`을 씁니다.',
    ],
    accessibility: [
        '일반 `span`이라 포커스를 받지 않고 별도 역할이 없습니다. 색만으로 상태를 전달하지 않도록 `정상`, `실패` 같은 텍스트나 아이콘을 함께 둡니다.',
    ],
    props: {
        Badge: {
            variant:
                '색과 테두리 표현을 정합니다. `default`는 주 색 채움, `secondary`는 보조 채움(기본), `outline`은 투명 배경에 테두리만, `signal` · `destructive` · `warning` · `success`는 각 의미 색의 옅은 배경과 테두리입니다.',
        },
    },
}
