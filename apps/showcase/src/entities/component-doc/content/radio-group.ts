import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '여러 선택지 중 하나만 고르게 하는 라디오 묶음으로, Radix `RadioGroup`을 `RadioGroup` · `RadioGroupItem` 두 컴포넌트로 감쌉니다.',
    description: [
        '`RadioGroup`이 선택 값을 갖는 루트이고, `RadioGroupItem`이 선택지 하나입니다. 루트는 기본으로 `grid gap-2` 세로 목록이며, `className`에 `grid-cols-*`나 `flex flex-wrap`을 주어 가로 배치나 카드 격자로 바꿉니다.',
        '`RadioGroupItem`은 `16px`(`size-4`) 정사각형 컨트롤로, 반경이 `var(--sp-radius-control)`이라 원형이 아닙니다. 선택되면 테두리가 `border-primary`로 바뀌고 가운데에 `8px` 정사각형 표시(`rounded-[var(--sp-radius-thumb)] bg-primary`)가 그려집니다. 비활성이면 `opacity-40`입니다.',
        '`defaultValue`만 주면 비제어로 동작하고, `value`와 `onValueChange`를 주면 선택 값을 직접 제어합니다. 루트의 `disabled`는 모든 항목을, `RadioGroupItem`의 `disabled`는 그 항목만 막습니다.',
        '`use client` 컴포넌트지만 사용처는 Server Component에서 `defaultValue`로 바로 렌더링할 수 있습니다. 루트와 항목에는 `data-slot="radio-group"` · `"radio-group-item"`이, 선택 표시에는 `"radio-group-indicator"`가 붙습니다.',
    ],
    usageNotes: [
        '`RadioGroupItem`을 원형으로 바꾸는 `rounded-full`을 `className`에 더하지 않습니다. 명세상 라디오도 체크박스와 같은 컨트롤 반경을 씁니다.',
        '카드형 선택지 묶음은 `380px` 모바일에서 세로로 쌓고 넓은 화면에서 나란히 둡니다(`grid-cols-1 sm:grid-cols-2`).',
        '카드형 선택지의 호버는 배경만 바꿉니다(`hover:bg-muted/40`). 테두리를 진하게 바꾸는 호버 스타일을 쓰지 않습니다.',
        '항목마다 `id`를 주고 `Label`의 `htmlFor`로 연결하거나 `<label>`로 항목과 문구를 함께 감싸 문구를 눌러도 선택되게 합니다. 비활성 항목의 라벨도 흐리게 하려면 항목에 `className="peer"`를 주고 그 뒤에 `Label`을 둡니다(`Label`의 `peer-disabled:opacity-40`).',
        '묶음 제목은 보이는 문구에 `id`를 주고 `RadioGroup`의 `aria-labelledby`로 연결합니다.',
        '`Label`은 `flex gap-1.5`라 자식 노드 사이가 `6px` 벌어집니다. `7일`처럼 숫자와 단위가 붙는 문구는 한 텍스트로 두고 `tabular-nums`는 `Label`에 줍니다.',
    ],
    accessibility: [
        '루트는 `role="radiogroup"`, 항목은 `role="radio"`와 `aria-checked`를 가집니다. `orientation`을 주면 루트에 `aria-orientation`이 붙습니다.',
        '`Tab`으로 묶음에 들어오면 선택된 항목(없으면 첫 항목)에 포커스가 가고, 화살표 키는 이웃 항목으로 포커스를 옮기면서 그 항목을 선택합니다. 끝에서는 반대쪽 끝으로 돌아갑니다. `Space`로 포커스된 항목을 선택하며, `Enter`는 선택하지 않습니다.',
        '포커스는 테두리 색만 `ring`으로 바뀌는 한 줄로 표시되고, 선택된 항목에서도 포커스 테두리가 선택 테두리보다 우선합니다(`data-[state=checked]:focus-visible:border-ring`).',
    ],
    props: {},
}
