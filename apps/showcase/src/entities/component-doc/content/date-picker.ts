import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '`outline` 버튼 트리거를 누르면 `Popover` 안에 `Calendar`를 열어 날짜 하나를 고르는 컨트롤입니다.',
    description: [
        '트리거는 `Button`의 `outline` 변형에 `data-slot="date-picker"`를 준 버튼입니다. 왼쪽에 달력 아이콘을, 오른쪽에 선택한 날짜를 `YYYY-MM-DD`(로컬 시간) 형식의 `font-mono tabular-nums`로 보여 주며, 선택 전에는 `placeholder`를 본문 글꼴의 `text-muted-foreground`로 보여 줍니다.',
        '누르면 `PopoverContent`(바깥 패딩 없음, 폭은 내용에 맞춤)가 트리거 왼쪽 끝에 맞춰 열리고, 그 안에 테두리를 지운 `Calendar`가 들어갑니다. 날짜를 누르면 `onChange`가 호출되고 팝오버가 닫힙니다.',
        '열림 상태는 컴포넌트 안에서 관리하고, 날짜는 사용처가 `value`와 `onChange`로 제어합니다. `value`가 없으면 달력은 `Calendar`의 기본 표시 월인 이번 달로 열립니다. `disabled`이면 트리거가 `opacity-40`이 되고 열리지 않습니다.',
    ],
    usageNotes: [
        '같은 행에 놓이는 `Input` · `Select` · `Combobox` · `Button`과는 기본 크기(`default`, `32px`)로 높이를 맞춥니다.',
        '헤더 · 필터 바 안에서는 `size="bar"`로 바 높이를 채우고, 이웃 셀과의 구분선은 `className`에 `border-s border-border` 또는 `border-e border-border` 한쪽만 더합니다.',
        '트리거 폭은 날짜 문구에 맞춰 정해집니다. 같은 열의 다른 컨트롤과 폭을 맞춰야 하면 `className`으로 폭을 줍니다.',
        '날짜 형식은 `YYYY-MM-DD`로 고정돼 있고 바꾸는 prop이 없습니다.',
        '보이는 문구가 날짜뿐이라 어떤 날짜 필드인지 알 수 없으므로 `ariaLabel`로 필드 이름(예: `배포 예정일`)을 줍니다.',
        '팝오버 안 `Calendar`의 요일과 버튼 이름은 `LocaleProvider`의 `locale`과 `calendar` 문구를 따릅니다. 달력 문구를 대신 받는 prop은 없습니다.',
    ],
    accessibility: [
        '트리거는 `Popover` 트리거라 `aria-haspopup="dialog"`와 `aria-expanded`를 가집니다. `ariaLabel`을 주면 접근성 이름이 `배포 예정일, 2026-12-18`처럼 필드 이름과 현재 문구를 함께 읽고, 없으면 보이는 문구(선택한 날짜 또는 `placeholder`)입니다. `id`는 트리거 버튼에 붙습니다.',
        '팝오버가 열리면 포커스가 안의 첫 버튼(기본 이름 `이전 달`)으로 옮겨지고, `Escape`나 바깥 클릭으로 닫힙니다. 달력 안의 조작과 이름은 `Calendar`와 같습니다.',
    ],
    props: {
        DatePicker: {
            value: '선택된 날짜입니다. 트리거에 `YYYY-MM-DD`로 표시되고 달력이 이 날짜의 달로 열립니다. 없으면 `placeholder`가 보입니다.',
            onChange: '달력에서 날짜를 누르면 그 날 `00:00`(로컬 시간)의 `Date`로 호출됩니다. 호출 뒤 팝오버는 닫힙니다.',
            size: '트리거 버튼의 높이를 정합니다. `sm` `28px`, `default` `32px`, `lg` `36px`이고, `bar` · `bar-sm`은 테두리와 반경 없이 바 높이를 채우는 셀입니다.',
            placeholder:
                '`value`가 없을 때 트리거에 흐리게 보이는 문구입니다. `ariaLabel`이 없으면 트리거의 접근성 이름도 됩니다. 기본 문구는 `날짜 선택`이고 `LocaleProvider`의 `datePicker.placeholder`로도 바꿀 수 있습니다.',
            id: '트리거 버튼의 `id`입니다. `FieldLabel`의 `htmlFor`로 연결하면 라벨을 눌러도 달력이 열립니다. 라벨만 연결하면 접근성 이름이 라벨 문구로 바뀌어 날짜를 읽지 않으므로 `ariaLabel`을 함께 줍니다.',
            ariaLabel: '트리거의 필드 이름입니다. 접근성 이름은 이 값과 현재 문구(날짜 또는 `placeholder`)를 쉼표로 이은 문자열이 됩니다.',
            disabled: '트리거를 비활성으로 만들어 달력을 열 수 없게 합니다.',
            className: '트리거 버튼에 더할 클래스입니다. 폭을 정하거나 바 안에서 한쪽 구분선을 더할 때 씁니다.',
        },
    },
}
