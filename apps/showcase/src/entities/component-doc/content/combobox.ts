import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '검색어로 옵션을 좁혀 하나를 고르는 검색형 선택 컨트롤로, `Popover` 안에 검색 입력과 옵션 목록을 둡니다.',
    description: [
        '트리거는 `Button`의 `outline` 변형에 `role="combobox"`와 `data-slot="combobox"`를 준 버튼입니다. 선택된 옵션의 `label`(없으면 `text-muted-foreground`로 흐린 `placeholder`)과 `ChevronsUpDown` 아이콘을 양 끝에 두고, 기본 폭은 `w-48`입니다.',
        '누르면 `224px`(`w-56`) `PopoverContent`가 트리거 왼쪽 끝에 맞춰 열립니다. 표면은 바깥 패딩 없이(`p-0`) 맨 위에 아래 선만 가진 검색 `Input`을, 그 아래에 최대 `192px`(`max-h-48`)까지 `VirtualScroll`의 막대로 세로 스크롤되는 옵션 목록을 둡니다.',
        '옵션은 `28px`(`h-7`) 행이고, 검색어가 `label`에 대소문자 구분 없이 포함된 옵션만 남습니다. 강조된 행은 `bg-muted`, 선택된 행은 오른쪽에 시그널 색 `Check`가 붙습니다. 화살표 키로 강조를 옮기면 목록이 강조된 행까지 스크롤됩니다. 일치하는 옵션이 없으면 안내 문구(기본 `일치하는 항목이 없습니다.`)를 보여 줍니다.',
        '항상 제어 컴포넌트입니다. `value`와 `onChange`를 함께 주고, 옵션을 고르면 `onChange`가 호출된 뒤 목록이 닫히고 검색어와 강조 위치가 초기화됩니다. `disabled`이면 트리거가 `opacity-40`이 되고 목록이 열리지 않습니다. 선택 해제 기능은 없습니다.',
    ],
    usageNotes: [
        '같은 행에 놓이는 `Input` · `Select` · `DatePicker` · `Button`과는 기본 크기(`default`, `32px`)로 높이를 맞춥니다.',
        '헤더 · 필터 바 안에서는 `size="bar"`로 바 높이를 채우고, 이웃 셀과의 구분선은 `className`에 `border-s border-border` 또는 `border-e border-border` 한쪽만 더합니다.',
        '트리거의 보이는 문구는 선택에 따라 바뀌므로 `ariaLabel`로 접근성 이름을 고정합니다(예: `리전 필터`).',
        '`value`는 옵션 행의 `key`로도 쓰이므로 옵션마다 고유해야 합니다. 폭은 `className`으로 바꿉니다.',
    ],
    accessibility: [
        '트리거는 `role="combobox"`, `aria-expanded`, `useId()`로 만든 목록 id를 가리키는 `aria-controls`를 가집니다. 접근성 이름은 `ariaLabel`이고, 없으면 `placeholder`입니다.',
        '목록이 열리면 포커스가 검색 입력으로 옮겨집니다. 검색 입력은 `role="combobox"`, `aria-expanded`, `aria-controls`(목록 id), `aria-autocomplete="list"`를 가지며 접근성 이름은 `searchPlaceholder`입니다.',
        '검색 입력에서 `ArrowDown` · `ArrowUp`은 강조 행을 옮기며 끝에서 반대쪽 끝으로 돌아가고, `Enter`는 강조된 옵션을 선택하며, `Escape`는 목록을 닫습니다.',
        '목록은 `role="listbox"`, 옵션은 `role="option"`과 `aria-selected`를 가진 `<button>`입니다. 옵션마다 id가 있고 검색 입력의 `aria-activedescendant`가 강조된 옵션을 가리켜, 포커스가 입력에 머문 채로 스크린리더가 강조 이동을 읽습니다. 옵션은 `tabIndex={-1}`이라 `Tab` 순서에 들어가지 않습니다.',
    ],
    props: {
        Combobox: {
            options: '목록에 보여 줄 옵션 배열입니다. 각 옵션의 `value`는 선택 값, `label`은 화면 문구이자 검색 대상입니다.',
            value: '현재 선택된 옵션의 `value`입니다. 어떤 옵션과도 맞지 않으면 트리거에 `placeholder`가 보입니다.',
            onChange: '옵션을 고르면 그 옵션의 `value`로 호출됩니다. 호출 뒤 목록은 닫힙니다.',
            size: '트리거 버튼의 높이를 정합니다. `sm` `28px`, `default` `32px`, `lg` `36px`이고, `bar` · `bar-sm`은 테두리와 반경 없이 바 높이를 채우는 셀입니다.',
            placeholder:
                '선택 전 트리거에 보이는 문구입니다. 옵션 목록의 접근성 이름으로 쓰이고, `ariaLabel`이 없으면 트리거의 접근성 이름도 됩니다. 기본 문구는 `항목 선택`입니다.',
            searchPlaceholder: '검색 입력의 안내 문구이자 검색 입력의 접근성 이름입니다. 기본 문구는 `검색...`입니다.',
            ariaLabel: '트리거의 접근성 이름입니다. 선택에 따라 보이는 문구가 바뀌어도 스크린리더가 읽는 이름을 고정합니다.',
            disabled: '트리거를 비활성으로 만들어 목록을 열 수 없게 합니다.',
            labels: '선택 전 문구(`placeholder`), 검색 안내 문구(`searchPlaceholder`), 결과가 없을 때의 문구(`emptyMessage`)를 바꿉니다. 같은 이름의 속성을 함께 넘기면 그 속성을 씁니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '트리거 버튼에 더할 클래스입니다. 기본 폭 `w-48`을 바꾸거나 바 안에서 한쪽 구분선을 더할 때 씁니다.',
        },
    },
}
