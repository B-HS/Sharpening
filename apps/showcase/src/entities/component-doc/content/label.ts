import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '입력 · 체크박스 같은 폼 컨트롤에 이름을 붙이는 라벨로, Radix `Label`을 감싼 `<label>`입니다.',
    description: [
        '`Label`은 Radix `Label.Root`에 `data-slot="label"`과 디자인 시스템 스타일을 더한 컴포넌트이고, 네이티브 `<label>`로 렌더링됩니다. `htmlFor`로 컨트롤의 `id`를 가리키거나 컨트롤을 자식으로 감싸 연결합니다.',
        '글자는 `text-xs` `font-medium` `text-foreground`이고 `leading-none`입니다. 라벨 자체가 `flex items-center gap-1.5`라 아이콘이나 보조 문구를 함께 넣어도 세로 중앙이 맞습니다.',
        '앞쪽 형제 중 `peer` 클래스를 가진 컨트롤이 비활성이면 라벨도 흐려지고(`peer-disabled:opacity-40`) 비활성 커서를 보입니다. `Checkbox`는 `peer` 클래스를 가지고 있어 `Checkbox` 다음에 `Label`을 두면 이 연동이 바로 동작합니다.',
        '`FieldLabel`은 이 `Label`에 `data-invalid` 오류 색을 더한 것이므로, `Field` 합성 안에서는 `FieldLabel`을 씁니다.',
    ],
    usageNotes: [
        '`Input` · `Textarea` · `Checkbox`에는 `id`를 주고 `Label htmlFor`로 연결합니다. 보이는 라벨을 둘 수 없는 자리에서만 컨트롤에 `aria-label`을 씁니다.',
        '라벨 안 아이콘은 크기를 직접 지정합니다(예: `size-3.5`). 라벨은 SVG 크기를 정리하지 않으므로 지정하지 않으면 아이콘 기본 크기로 그려집니다.',
        '비활성 연동(`peer-disabled`)을 쓰려면 컨트롤을 `Label`과 같은 부모 아래 `Label`보다 앞에 둡니다. 컨트롤을 라벨 안에 감싸면 연동되지 않습니다.',
    ],
    accessibility: [
        '네이티브 `<label>`이라 `htmlFor`로 연결된 컨트롤의 접근성 이름이 되고, 라벨을 누르면 연결된 컨트롤이 포커스를 받거나(입력) 눌립니다(체크박스).',
        'Radix `Label`은 라벨을 두 번 이상 연속으로 누를 때 글자가 선택되지 않게 막습니다. 라벨 안의 버튼 · 입력 · 선택 상자 · 텍스트 영역을 누를 때는 이 처리를 하지 않습니다.',
    ],
    props: {},
}
