import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '켜짐과 꺼짐 두 상태를 누를 때마다 오가는 토글 버튼으로, 변형 2가지와 크기 4가지를 제공합니다.',
    description: [
        'Radix `Toggle`을 `toggleVariants`(cva)로 꾸민 컴포넌트입니다. 꺼진 상태는 투명 배경에 `muted` 글자색이고, 켜진 상태(`data-state="on"`)는 `foreground` 배경 · `background` 글자색에 `1px` `border-border` 테두리를 유지해 크기가 변하지 않습니다.',
        '`variant="outline"`(기본)은 꺼진 상태에서도 `border-border` 테두리를 그리고, `variant="default"`는 켜질 때만 테두리가 나타납니다. 둘 다 반경은 컨트롤 반경이며 그림자가 없습니다.',
        '`size`는 `sm`(`h-7`) · `default`(`h-8`) · `lg`(`h-9`)와 바 전용 `bar`가 있습니다. `bar`는 바 높이를 채우고(`h-full`) 반경과 4면 테두리가 없으므로, 이웃과 나누는 한쪽 선(`border-s` 또는 `border-e`)은 `className`으로 직접 줍니다.',
        '아이콘과 글자는 `gap-1.5`와 `leading-none`으로 세로 중앙을 맞추고 아이콘은 `size-3.5`로 고정됩니다. 비활성이면 불투명도가 낮아지고 포인터 이벤트를 받지 않습니다.',
        '`use client` 컴포넌트이며 `pressed` · `defaultPressed` · `onPressedChange` 같은 Radix `Toggle` props를 그대로 받습니다.',
    ],
    usageNotes: [
        '`pressed`와 `onPressedChange`를 주면 상태를 직접 제어하고, `defaultPressed`만 주면 비제어로 동작합니다.',
        '헤더나 툴바 같은 고정 높이 바 안에서는 `size="bar"`를 쓰고 `border-s border-border`처럼 한쪽 선만 줍니다. 이웃 셀과 선이 겹쳐 이중 보더가 되지 않게 하기 위해서입니다.',
        '아이콘 전용 토글에는 `aria-label`을 붙입니다.',
        '같은 행의 다른 컨트롤과는 기본 크기(`h-8`, `32px`)로 높이를 맞춥니다. 서로 배타적이거나 한 묶음인 선택지는 `Toggle`을 늘어놓지 않고 `ToggleGroup`을 씁니다.',
    ],
    accessibility: [
        '`button`으로 렌더링되며 `aria-pressed`로 켜짐 여부가, `data-state`(`on` · `off`)로 시각 상태가 전달됩니다. `Space`와 `Enter`로 켜고 끕니다.',
        '아이콘만 있는 토글은 글자 이름이 없으므로 `aria-label`로 이름을 줘야 합니다.',
        '`bar` 크기를 제외한 크기는 키보드 포커스를 `1px` 테두리 색 변화로, `bar`는 안쪽 `1px` 링으로 표시합니다.',
    ],
    props: {
        Toggle: {
            variant: '테두리 표현을 정합니다. `outline`(기본)은 꺼진 상태에도 테두리를 그리고, `default`는 켜진 상태에서만 테두리가 나타납니다.',
            size: '토글 높이와 안쪽 여백을 정합니다. `sm`은 `28px`, `default`는 `32px`, `lg`는 `36px`이며 `bar`는 바 높이를 채우고 반경과 테두리를 없앱니다.',
        },
    },
}
