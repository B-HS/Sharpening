import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '검색어로 명령과 화면을 걸러 키보드만으로 실행하는 명령 팔레트입니다.',
    description: [
        '`Command`는 위쪽 입력 줄(`h-9`)과 아래쪽 목록으로 이루어진 하나의 컴포넌트입니다. 입력 줄에는 검색 아이콘, 검색 입력창, `ESC` `Kbd`가 있고, 목록은 `max-h-64`(`256px`)를 넘으면 안쪽에서 `VirtualScroll`의 막대로 세로 스크롤됩니다.',
        '`items`의 각 항목은 `id`, `group`, `label`, `onSelect`와 선택 항목 `shortcut`을 가집니다. 검색어는 `label`과 `group`에 대소문자 구분 없이 부분 일치로 적용되며, 결과는 `group`별로 묶여 처음 나타난 순서대로 그려집니다. 일치하는 항목이 없으면 안내 문구(기본 `검색 결과가 없습니다.`)를 보여 줍니다.',
        '항목 행은 `h-7`(`28px`) 고정 높이이고 `shortcut`이 있으면 오른쪽에 `Kbd`로 표시됩니다. 활성 항목은 `bg-muted`로 강조되며, 마우스를 올리면 그 항목이 활성 항목이 됩니다.',
        "표면은 `bg-popover`에 `1px` 테두리와 직각(`rounded-none`)이고, 입력창에는 자체 테두리가 없어 포커스는 입력 줄의 아래 선이 `border-ring`으로 바뀌어 표시합니다. 검색어와 활성 항목 위치는 컴포넌트 안에서 관리하며 `'use client'` 모듈입니다.",
    ],
    usageNotes: [
        '화면 위에 띄우는 팔레트는 `Popover`나 `Dialog` 안에 `Command`를 두고 `className="border-0"`으로 바깥 테두리를 없애 호스트 표면의 선과 겹치지 않게 합니다. 열림 상태와 열기 단축키는 호스트가 가집니다.',
        '`Escape`는 검색어가 있으면 검색어만 지우고, 비어 있을 때 `onEscape`를 호출합니다. `Popover`나 `Dialog` 안에서는 Radix가 먼저 닫아 버리므로 호스트의 `onEscapeKeyDown`에서 이벤트 대상이 값이 있는 `input`이면 `preventDefault`합니다.',
        '항목을 실행한 뒤 팔레트를 닫는 일은 `onSelect`에서 호스트가 직접 처리합니다. `Command`는 실행 후 상태를 바꾸지 않습니다.',
        '`items`의 `id`는 목록 안에서 유일해야 합니다. 활성 항목 판별과 `aria-activedescendant` 연결에 쓰입니다.',
    ],
    accessibility: [
        '검색 입력창은 `role="combobox"`이고 `aria-controls`로 `role="listbox"` 목록을, `aria-activedescendant`로 현재 활성 항목(`role="option"`)을 가리킵니다. 목록의 접근성 이름은 기본 `명령 목록`, 각 묶음은 `role="group"`에 그룹 이름이 `aria-label`로 붙습니다.',
        '입력창의 접근성 이름은 `placeholder` 값과 같습니다. 포커스는 항상 입력창에 머물고 활성 항목은 `aria-selected`로 표시됩니다.',
        '`ArrowDown` · `ArrowUp`은 활성 항목을 옮기며 처음과 끝에서 반대편으로 순환합니다. `Enter`는 활성 항목의 `onSelect`를 실행하고 `Escape`는 검색어를 지우거나 `onEscape`를 호출합니다.',
    ],
    props: {
        Command: {
            items: '팔레트에 나열할 명령 배열이며 각 항목은 `id`, `group`, `label`, `onSelect`와 선택 `shortcut`을 가지고 `group`별로 묶여 표시됩니다.',
            placeholder: '검색 입력창의 안내 문구이자 접근성 이름입니다. 기본 문구는 `명령어 또는 화면 검색...`입니다.',
            onEscape: '검색어가 비어 있는 상태에서 `Escape`를 누를 때 호출되며, 호스트가 팔레트를 닫는 데 씁니다.',
            labels: '검색 안내 문구(`placeholder`), 목록의 접근성 이름(`list`), 결과가 없을 때의 문구(`emptyMessage`)를 바꿉니다. `placeholder` 속성을 함께 넘기면 그 속성을 씁니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '루트 요소에 병합할 클래스이며, 다른 표면 안에 넣을 때 `border-0`으로 바깥 테두리를 없애는 데 씁니다.',
        },
    },
}
