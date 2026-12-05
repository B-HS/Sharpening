import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '관련된 선택지를 한 줄로 묶어 하나 또는 여러 개를 고르게 하는 토글 그룹입니다.',
    description: [
        'Radix `ToggleGroup`을 감싼 `ToggleGroup` · `ToggleGroupItem` 합성입니다. `type="single"`은 하나만, `type="multiple"`은 여러 항목을 켤 수 있고 `value` · `defaultValue` · `onValueChange`로 선택값을 다룹니다.',
        '`variant="default"`는 `1px` `border-border` 테두리와 `bg-card` 배경의 독립 프레임이고 높이는 `size`로 정합니다(`sm` `28px`, `default` `32px`). 항목 사이는 줄 끝 쪽 `1px` 세로선(`border-e`)으로만 나뉘고 마지막 항목은 선을 지워(`last:border-e-0`) 프레임 테두리와 겹치지 않습니다. 논리 방향이라 `dir="rtl"`에서도 선이 이웃 쪽에 남습니다.',
        '`variant="flush"`는 바 안에 넣는 형태로, 높이를 부모 바에서 받고(`h-full`) 반경 없이 시작 쪽(`border-s`, LTR에서 왼쪽)에만 `1px` 선을 둡니다. 나머지 면은 바 쪽 선과 맞닿게 비워 둡니다.',
        '`ToggleGroupItem`은 그룹 높이를 채우고(`h-full`) 꺼진 상태는 `muted` 글자색, 켜진 상태는 `foreground` 배경 · `background` 글자색으로 표시합니다. 활성과 비활성 항목의 높이가 같아 줄이 흔들리지 않습니다.',
    ],
    usageNotes: [
        '`flush` 그룹은 높이가 정해진 바 안에서 씁니다. 그룹 자체는 높이를 갖지 않고 부모 높이를 채웁니다.',
        '`type="single"`에서 켜진 항목을 다시 누르면 선택이 해제되어 `onValueChange`가 빈 문자열(`""`)로 호출됩니다. 항상 하나가 선택돼 있어야 하면 핸들러에서 빈 값을 무시합니다.',
        '아이콘 전용 항목에는 `aria-label`을 붙입니다.',
        '헤더 유틸리티처럼 옵션이 많을 때는 모든 버튼을 펼치지 않고 아이콘 순환 버튼이나 `DropdownMenu`로 대체합니다.',
        '같은 행의 `Input` · `Select` · `Button`과는 기본 크기(`32px`)로 높이를 맞춥니다.',
    ],
    accessibility: [
        '`type="single"`은 `role="radiogroup"`에 항목이 `role="radio"` · `aria-checked`를 가지고, `type="multiple"`은 `role="toolbar"`에 항목이 `aria-pressed`를 가집니다.',
        '항목은 Radix 로빙 포커스를 따라 그룹 전체가 `Tab` 정지점 하나이고, 방향키로 항목 사이를 이동하며 끝에서 처음으로 순환(`loop`)합니다.',
        '그룹에 `aria-label`을 줘서 무엇을 고르는지 알리고, 아이콘 전용 항목에는 항목마다 `aria-label`을 줍니다.',
        '항목은 안쪽 `1px` 링으로 키보드 포커스를 표시합니다.',
    ],
    props: {
        ToggleGroup: {
            variant: '`default`는 테두리와 카드 배경을 가진 독립 프레임이고, `flush`는 부모 바 높이를 채우며 시작 쪽 선만 가지는 바 일체형입니다.',
            size: '`default` 변형에서 프레임 높이를 정합니다. `sm`은 `28px`, `default`는 `32px`이며 `flush`에서는 부모 바 높이가 우선합니다.',
        },
    },
}
