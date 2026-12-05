import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '하위 트리의 글자 방향을 `ltr` 또는 `rtl`로 정하고 Radix 컴포넌트에도 같은 방향을 알리는 공급자입니다.',
    description: [
        '`DirectionProvider`는 Radix `Direction.Provider`와 `dir` 속성이 있는 `div`를 함께 렌더링합니다. `dir`을 하나만 받으므로 HTML 방향 속성과 Radix 내부의 방향 컨텍스트가 항상 같은 값을 갖습니다.',
        '내부 `div`(`data-slot="direction"`)가 `dir`을 실제 DOM에 적용해 글자 흐름과 `flex` 행의 순서가 뒤집히고, Radix 프리미티브(예: `Tabs`)는 컨텍스트에서 방향을 읽어 씁니다.',
        '`Tabs` · `ToggleGroup` · `ButtonGroup` · `InputGroup`의 셀 구분선은 방향을 따라 줄 끝 쪽에 놓이므로, `rtl`에서도 묶음 외곽선과 겹쳐 두 줄이 되지 않습니다.',
        '`ai-workbench` 화면은 `direction` 상태를 두고 툴바에서 `ltr`과 `rtl`을 바꿔 가며 화면 전체를 이 공급자로 감쌉니다. `use client` 컴포넌트입니다.',
    ],
    usageNotes: [
        '전체 화면이 아니라 일부 영역만 다른 방향으로 보여 주려면 그 영역만 공급자로 감쌉니다. 가장 가까운 공급자의 방향이 적용됩니다.',
        '`DirectionProvider`는 `div` 래퍼를 하나 더 만들므로, `flex` 부모의 직접 자식 배치가 필요하면 래퍼가 대신 자식이 되는 점을 고려합니다.',
    ],
    accessibility: [
        '`dir` 속성이 DOM에 설정돼 브라우저와 스크린리더가 글자 흐름을 올바르게 인식합니다.',
        '하위 Radix 컴포넌트는 같은 방향 컨텍스트를 읽으므로 `dir` 속성과 컴포넌트 내부 동작의 방향이 어긋나지 않습니다.',
    ],
    props: {
        DirectionProvider: {
            dir: '하위 트리의 글자 방향입니다. `ltr`은 왼쪽에서 오른쪽, `rtl`은 오른쪽에서 왼쪽이며 DOM `dir` 속성과 Radix 방향 컨텍스트에 함께 적용됩니다.',
            children: '이 방향을 적용할 하위 요소입니다.',
        },
    },
}
