import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '하나의 설정을 켜고 끄거나 목록에서 여러 항목을 고르는 체크박스로, Radix `Checkbox`를 감싼 `16px` 직각 컨트롤입니다.',
    description: [
        '`Checkbox`는 Radix `Checkbox.Root`에 `data-slot="checkbox"`와 디자인 시스템 스타일을 더한 컴포넌트입니다. `16px`(`size-4`) 정사각에 `1px` `border-input` 테두리와 컨트롤 반경(`var(--sp-radius-control)`)을 가지며, 원형으로 그리지 않습니다.',
        '선택되면 테두리와 배경이 `primary`로 채워지고, 안쪽 `Checkbox.Indicator`(`data-slot="checkbox-indicator"`)가 `12px` 체크 아이콘(`Check`)을 `primary-foreground` 색으로 그립니다. `checked="indeterminate"`(부분 선택)이면 같은 `primary` 면에 체크 대신 `12px` 가로줄 아이콘(`Minus`)을 그려, 선택과 부분 선택을 모양으로 구분합니다. 현재 상태는 Radix가 붙이는 `data-state`(`checked` · `unchecked` · `indeterminate`)로도 읽을 수 있습니다.',
        '`defaultChecked`만 주면 스스로 상태를 가지는 비제어로, `checked`와 `onCheckedChange`를 주면 제어로 동작합니다. `onCheckedChange`가 받는 값은 `true` · `false` · `"indeterminate"` 중 하나입니다.',
        '루트에 `peer` 클래스가 있어 뒤에 놓인 `Label`이 `peer-disabled`로 비활성 상태를 따라 흐려집니다.',
    ],
    usageNotes: [
        '`Checkbox`에 `id`를 주고 바로 뒤에 `Label htmlFor`를 두는 것이 기본 배치입니다. 목록 행 전체를 누를 수 있게 하려면 행을 `Label`로 만들고 그 안에 `Checkbox`를 둡니다.',
        '반경은 다른 컨트롤과 같은 `var(--sp-radius-control)` 직각이며, 원형 반경을 `className`으로 더하지 않습니다.',
        '목록 머리의 전체 선택 체크박스는 일부만 골랐을 때 `checked="indeterminate"`로 둡니다. 부분 선택 상태에서 누르면 Radix가 `true`를 넘기므로 전체 선택으로, 전체 선택 상태에서 누르면 `false`로 전체 해제가 됩니다.',
        '제어로 쓸 때 `onCheckedChange` 값은 `checked === true`로 좁혀 boolean 상태에 담습니다.',
        '선택 개수는 `tabular-nums`로 표시하고, 아무것도 고르지 않아 `0`이면 `text-muted-foreground`로 낮춥니다.',
    ],
    accessibility: [
        '`role="checkbox"`인 `<button>`으로 렌더링되고 `aria-checked`가 상태(`true` · `false` · `"indeterminate"`이면 `mixed`)를 알립니다.',
        '`Space`로 상태를 바꿉니다. Radix가 `Enter` 키 동작을 막으므로 `Enter`로는 바뀌지 않습니다.',
        '포커스는 테두리 색이 `ring`으로 바뀌는 한 줄로 표시되고, 선택된 상태에서도 포커스 동안에는 포커스 테두리가 `primary` 테두리를 이깁니다(`data-[state=checked]:focus-visible:border-ring`).',
        '`<form>` 안에 있으면 숨은 네이티브 체크박스 입력을 함께 렌더링해 `name` · `value`로 폼 제출에 참여하고, 폼을 `reset`하면 처음 렌더링될 때의 선택 상태로 돌아갑니다.',
    ],
    props: {},
}
