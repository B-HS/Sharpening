import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '목록이나 검색 결과가 비었을 때 이유를 알리고 다음 동작을 안내하는 빈 상태 표면입니다.',
    description: [
        '`Empty`는 가운데 정렬된 세로 스택에 아이콘 · 제목 · 설명 · 동작을 차례로 놓는 Server Component입니다. 배경은 `bg-card`, 안쪽 패딩은 `p-6`, 최소 높이는 `min-h-44`이며 테두리와 그림자는 없습니다.',
        '`title`은 필수이고 `text-sm` `600` 굵기로 그려집니다. `description`은 `text-xs` 보조 문구로 최대 폭 `max-w-xs`에서 줄바꿈되며, `@sharpening/css/reset`이 한국어 `lang` 요소에 주는 어절 단위 줄바꿈(`word-break: keep-all`)으로 한글 단어 중간에서 끊기지 않습니다. `icon`은 `size-14` 칸 안에 `muted` 색으로 놓이고, `action`은 설명 아래 `mt-1` 간격으로 놓입니다. 넘기지 않은 부분은 그리지 않습니다.',
        '`hasReticle`을 켜면 아이콘 칸이 `size-20`으로 커지고 `signal` 색의 4코너 프레임(`sp-reticle`)이 둘러집니다. 프레임은 `icon`이 있을 때만 나타납니다. `reticle`은 같은 동작의 이전 이름이며 `hasReticle`이 주어지면 `hasReticle`이 우선합니다.',
        '나머지 `div` 속성과 `className`은 루트에 그대로 전달됩니다.',
    ],
    usageNotes: [
        '데이터 화면은 로딩(`Skeleton`), 오류(`Alert` + 재시도), 빈 상태(`Empty`), 결과의 순서로 모두 구현하고, 빈 상태에는 단일 동작만 둡니다.',
        '`Empty`에는 테두리가 없으므로 놓일 자리에 맞춰 `className`으로 선을 한쪽만 줍니다. 단독 카드처럼 쓰면 `border border-border`, 위 영역과 맞닿는 표 아래라면 `border-b border-border`처럼 이웃과 이중 보더가 생기지 않게 합니다.',
        '`action`에는 `Button`을 `variant="outline" size="sm"`처럼 담아 필터 초기화 · 새로 만들기 같은 한 가지 다음 단계를 제공합니다.',
        '`icon`에는 `lucide-react` 아이콘을 `size-6` 정도로 넘깁니다. `hasReticle`은 `icon`과 함께 쓸 때만 효과가 있습니다.',
    ],
    accessibility: [],
    props: {
        Empty: {
            title: '빈 상태의 핵심 문구입니다. 가장 먼저 읽히는 굵은 한 줄로 그려지며 반드시 넘겨야 합니다.',
            description: '제목 아래에 놓는 보조 설명입니다. 비었을 때 그 이유나 해결 방법을 한두 줄로 알리며, 넘기지 않으면 그리지 않습니다.',
            icon: '제목 위에 놓는 아이콘 요소입니다. 넘기면 `size-14` 칸 안에 `muted` 색으로 가운데 놓이고, 넘기지 않으면 칸 자체를 그리지 않습니다.',
            action: '설명 아래에 놓는 동작 요소입니다. 보통 `Button` 하나를 넘기며, 넘기지 않으면 그리지 않습니다.',
            hasReticle:
                '`true`이면 아이콘 칸을 `size-20`으로 키우고 `signal` 색 4코너 프레임을 입힙니다. `icon`이 있을 때만 보이며 `reticle`보다 우선합니다.',
            reticle: '`hasReticle`의 이전 이름으로 같은 프레임을 켭니다. `hasReticle`이 주어지면 무시되므로 새 코드에서는 `hasReticle`을 씁니다.',
        },
    },
}
