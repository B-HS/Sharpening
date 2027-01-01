import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '표의 행이나 카드에 넣는 축 없는 작은 추이 그림입니다.',
    description: [
        '`Sparkline`은 `values`를 순서대로 같은 간격에 놓고 `1px` 선이나 막대로 그리는 Server Component입니다. 높이는 `24px`이고 폭은 부모를 채웁니다.',
        '가장 큰 값을 꼭대기에, `0`을 바닥에 둡니다. `null`은 선을 끊고 막대를 비웁니다. 음수는 `0`으로 봅니다.',
    ],
    usageNotes: [
        '모양만 보이므로 지금 값이나 합계를 글자로 옆에 둡니다.',
        '여러 행의 크기를 서로 견주게 하려면 모든 행에 같은 `max`를 넘깁니다. 넘기지 않으면 행마다 제 최댓값에 맞춥니다.',
        '값이 수백 개이면 미리 줄여 넘깁니다.',
    ],
    accessibility: ['`role="img"`와 `ariaLabel`을 가집니다. 정확한 값은 옆의 글자로 전합니다.'],
    props: {
        Sparkline: {
            values: '왼쪽부터 그릴 값입니다. 없는 값은 `null`입니다.',
            ariaLabel: '무엇의 추이인지 알리는 접근성 이름입니다.',
            variant: '`line`은 선, `bar`는 막대입니다.',
            tone: '색의 이름입니다.',
            max: '꼭대기에 놓을 값입니다. 더 큰 값이 있으면 그 값을 씁니다.',
            className: '루트 `svg`에 합칠 클래스입니다. 높이를 바꿀 때 씁니다.',
        },
    },
}
