import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: 'Radix `Select` 기반 선택 목록으로, 트리거 아래에 트리거 폭에 맞춘 떠 있는 목록을 열어 값 하나를 고릅니다.',
    description: [
        '`Select`가 선택 값과 열림 상태를 갖는 루트이고, `SelectTrigger`가 `32px`(`h-8`) 트리거 버튼, `SelectValue`가 트리거 안의 선택 문구(선택 전에는 `placeholder`)입니다. 선택 전에는 Radix가 트리거에 `data-placeholder`를 붙여 문구가 `text-muted-foreground`로 흐려지고, 트리거 오른쪽에는 `ChevronDown` 아이콘이 붙습니다.',
        '`SelectContent`는 포털에 그려지는 목록 표면입니다. 구조 반경 `0`, `1px` 테두리, `shadow-lg`, 최대 높이 `max-h-72`를 갖고, 기본 `position="popper"`에서는 표면 자체가 트리거 폭을 최소 폭으로 가져 열린 목록의 좌우 끝이 트리거와 맞습니다.',
        '`SelectItem`은 `28px`(`h-7`) 높이의 `leading-none` 행이고, 선택된 항목 끝 쪽(LTR 오른쪽 · RTL 왼쪽, `inset-e-2`)에 `Check` 표시가 붙습니다. `SelectGroup`으로 항목을 묶고 `SelectLabel`(`text-2xs` 대문자 보조 문구)로 묶음 제목을, `SelectSeparator`(`1px` 선, 목록 좌우 끝까지)로 묶음 사이를 나눕니다.',
        '`defaultValue`만 주면 비제어로 동작하고, `value`와 `onValueChange`를 주면 값을 직접 제어합니다. 루트의 `disabled`는 트리거를, `SelectItem`의 `disabled`는 그 항목을 막습니다(`opacity-40`). 루트에 `name`을 주면 폼 값으로 제출됩니다. `SelectTrigger`에 `aria-invalid`를 주면 테두리가 `border-destructive`로 바뀌고, 포커스되면 `ring` 색 테두리가 우선합니다.',
    ],
    usageNotes: [
        '같은 행에 놓이는 `Input` · `Combobox` · `DatePicker` · `Button`과는 기본 높이 `32px`로 맞춥니다.',
        '헤더 · 툴바 같은 바 안에서는 `SelectTrigger`에 `h-full rounded-none border-0`을 주고 이웃 셀과의 구분선은 `border-s` 또는 `border-e` 한쪽만 더합니다. 양쪽에 주면 이웃 셀의 선과 겹쳐 `2px` 이중 선이 됩니다.',
        '보이는 라벨이 없으면 `SelectTrigger`에 `aria-label`을 줍니다. 선택 값이 바뀌어도 접근성 이름은 라벨로 고정됩니다. 폼에서는 `FieldLabel`의 `htmlFor`와 `SelectTrigger`의 `id`를 연결합니다.',
        '목록 행 높이는 `h-7`로 고정돼 있으므로 `SelectItem`에 세로 패딩을 더해 높이를 바꾸지 않습니다.',
        '필수 선택 오류는 `SelectTrigger`의 `aria-invalid`, `FieldLabel`의 `data-invalid`, `FieldError` 문구로 함께 알립니다.',
    ],
    accessibility: [
        '트리거는 `role="combobox"`와 `aria-expanded`를, 목록은 `role="listbox"`, 항목은 `role="option"`을 가집니다.',
        '트리거에서 `Space` · `Enter` · `ArrowUp` · `ArrowDown`으로 목록을 엽니다. 닫힌 트리거에서 글자를 입력하면 그 글자로 시작하는 항목이 선택됩니다.',
        '열린 목록에서는 `ArrowUp` · `ArrowDown` · `Home` · `End`로 항목을 옮기고, `Enter` · `Space`로 선택하며, 글자 입력으로 항목을 찾습니다. `Tab`은 목록 안에서 막히고 `Escape`로 닫습니다.',
        '트리거 포커스는 테두리 색만 `ring`으로 바뀌는 한 줄로 표시되고 바깥 링은 없습니다.',
    ],
    props: {
        SelectContent: {
            position:
                '목록 배치 방식을 정합니다. `popper`는 트리거 바깥에 `sideOffset`만큼 띄워 놓고 표면 최소 폭을 트리거 폭에 맞추며, `item-aligned`는 선택된 항목이 트리거 위에 겹치도록 목록을 놓고 트리거 폭 최소 폭을 적용하지 않습니다.',
            sideOffset: '`popper` 배치에서 트리거와 목록 표면 사이의 간격을 픽셀 단위로 정합니다.',
            collisionPadding:
                '`popper` 배치에서 뷰포트 끝과 목록 표면 사이에 남길 최소 여백을 픽셀 단위로 정합니다. 화면 끝에 놓인 트리거에서 열어도 표면이 뷰포트 끝에 붙지 않게 합니다.',
        },
    },
}
