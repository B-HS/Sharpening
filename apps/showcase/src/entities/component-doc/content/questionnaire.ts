import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '질문 하나에 대한 답을 선택 카드 목록에서 하나 고르게 하는 제어형 컴포넌트입니다.',
    description: [
        '`Questionnaire`는 `fieldset` 안에 질문(`legend`)과 선택지 버튼 격자를 둔 컴포넌트입니다. 표면은 `bg-card`에 `1px` 테두리, 바깥 직각, `p-3` 안쪽 여백이고, 질문은 카드 안쪽 위에 `text-2xs font-medium uppercase` 보조 색 글자 한 줄로 놓이고(`float-left` 로 테두리를 끊지 않는 일반 블록이 됩니다), 선택지 격자와는 `gap-2` 간격입니다.',
        '선택지는 `options`의 `value`, `label`과 선택 `hint`로 만듭니다. 각 카드는 최소 높이 `32px`(`min-h-8`)에 라벨을 왼쪽에, `hint`를 오른쪽 `font-mono text-2xs`로 놓고 컨트롤 반경 `2px`를 가집니다. 선택된 카드는 `bg-foreground text-background`로 반전되고, 선택되지 않은 카드는 호버 시 `bg-muted/60` 배경만 바뀝니다.',
        "배치는 `768px` 미만에서 `1`열, `md` 이상에서 `2`열 격자입니다. 선택 상태는 컴포넌트가 갖지 않으므로 `value`와 `onChange`로 호출하는 쪽이 관리합니다. `'use client'` 모듈입니다.",
    ],
    usageNotes: [
        '`value`에는 선택지 중 하나의 `value`를 넘깁니다. 어느 것과도 일치하지 않으면 선택된 카드가 없는 상태로 그려집니다.',
        '대화 흐름 안에서 `Bubble`로 감쌀 때는 `className="border-0 p-0"`으로 안쪽 테두리와 여백을 없애 이중 보더를 막습니다.',
        '선택지 라벨은 짧게 쓰고 부가 정보는 `hint`로 뺍니다. `hint`는 `권장`, `비차단`처럼 한두 단어가 알맞습니다.',
        '모바일에서는 상하 스택, 태블릿 이상에서는 좌우 병렬이라는 선택지 묶음 배치 원칙을 따릅니다.',
    ],
    accessibility: [
        '`fieldset`과 `legend` 구조라 질문이 선택지 묶음의 이름으로 연결됩니다.',
        '각 선택지는 `<button type="button">`이며 선택 여부가 `aria-pressed`로 전달됩니다. 라디오 그룹이 아니므로 방향키 이동은 없고 각 버튼을 `Tab`으로 이동하며 `Enter` · `Space`로 선택합니다.',
        '포커스는 `focus-visible:border-ring`으로 표시합니다.',
    ],
    props: {
        Questionnaire: {
            question: '선택지 묶음 위에 `legend`로 표시하는 질문 문구입니다.',
            options: '선택 카드 목록이며 각 항목은 고유한 `value`, 표시할 `label`, 카드 오른쪽에 모노스페이스로 보일 선택 `hint`를 가집니다.',
            value: '현재 선택된 선택지의 `value`이며, 일치하는 카드가 반전 표면과 `aria-pressed="true"`로 표시됩니다.',
            onChange: '카드를 누를 때 그 선택지의 `value`를 인자로 호출되는 콜백입니다.',
            className: '`fieldset` 루트에 병합할 클래스이며, 다른 표면 안에 넣을 때 `border-0 p-0`으로 테두리와 여백을 없애는 데 씁니다.',
        },
    },
}
