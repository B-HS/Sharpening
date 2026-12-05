import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '버튼으로 여는 동작 · 선택 메뉴로, 일반 항목 · 체크 항목 · 라디오 항목 · 라벨 · 구분선 · 단축키 표시를 지원합니다.',
    description: [
        'Radix `DropdownMenu`를 감싼 합성 컴포넌트입니다. `DropdownMenu`가 열림 상태를 갖고, `DropdownMenuTrigger`가 메뉴를 열며, `DropdownMenuContent`가 포털 안에 표면을 그립니다. 표면은 최소 폭 `176px`(`min-w-44`), `p-1`, `1px` `border-border` 테두리, 구조 반경(`rounded-none`), 포털 오버레이용 그림자(`shadow-lg`)를 가지고 트리거에서 `4px` 떨어져 놓입니다.',
        '행은 `DropdownMenuItem`(일반 동작), `DropdownMenuCheckboxItem`(켜고 끄는 선택, `Check` 표시), `DropdownMenuRadioGroup` 안의 `DropdownMenuRadioItem`(하나만 고르는 선택, 채운 사각 표시)입니다. 모든 행은 `h-7`(`28px`) `items-center leading-none`으로 높이가 같고, 체크 · 라디오 행은 시작 쪽(LTR 왼쪽 · RTL 오른쪽) `28px`(`ps-7`)에 선택 표시 자리(`inset-s-2`)를 둡니다.',
        '`DropdownMenuLabel`은 `text-2xs` 대문자 보조 글자색 묶음 제목, `DropdownMenuSeparator`는 표면 좌우 끝까지 닿는 `1px` 선, `DropdownMenuGroup`은 항목 묶음입니다. `DropdownMenuShortcut`은 행 끝(`ms-auto`)에 고정폭 글꼴로 단축키를 표시합니다.',
        '`DropdownMenuItem` 안의 아이콘은 `14px`로 맞춰집니다. `disabled` 행은 `opacity-40`으로 흐려지고 포인터를 받지 않습니다.',
    ],
    usageNotes: [
        '헤더의 설정처럼 옵션이 많을 때는 모든 버튼을 펼치지 않고 아이콘 트리거 하나와 `DropdownMenu`로 최소 노출합니다.',
        '화면 오른쪽 끝이나 바 끝에 놓인 트리거에서는 `DropdownMenuContent`에 `align="end"`를 줘서 메뉴 끝을 트리거 끝에 맞춥니다.',
        '행 높이는 `h-7`로 고정돼 있으므로 `className`에 `py-*`를 더해 높이를 바꾸지 않습니다. 아이콘 · 단축키 · 선택 표시가 섞여도 같은 메뉴의 모든 행 높이가 같아야 합니다.',
        '`DropdownMenuShortcut`은 단축키를 표시만 합니다. 실제 키 입력 처리는 따로 구현합니다.',
        '여러 체크 항목을 연달아 바꾸게 하려면 `DropdownMenuCheckboxItem`의 `onSelect`에서 `preventDefault`를 호출해 고른 뒤에도 메뉴가 닫히지 않게 합니다.',
        '아이콘 트리거에 툴팁을 함께 달 때는 `TooltipTrigger asChild` 안에 `DropdownMenuTrigger asChild`를 겹쳐 하나의 버튼에 둘을 연결합니다.',
    ],
    accessibility: [
        '트리거에 `aria-haspopup="menu"`와 `aria-expanded`가 붙고, `Enter` · `Space` · `ArrowDown`으로 메뉴를 엽니다.',
        '열린 메뉴에서는 위아래 화살표로 항목을 옮기고 `Home` · `End`로 처음과 끝으로 가며, 글자를 입력하면 그 글자로 시작하는 항목으로 이동합니다. `Enter` · `Space`로 항목을 고릅니다.',
        '표면은 `role="menu"`, 행은 `menuitem` · `menuitemcheckbox` · `menuitemradio` 역할을 가지며, 체크 · 라디오 행에는 `aria-checked`가 붙습니다.',
        '`Escape`나 바깥 클릭으로 닫히고, 닫히면 포커스가 트리거로 돌아옵니다.',
        '아이콘 전용 트리거에는 `aria-label`을 붙입니다.',
    ],
    props: {
        DropdownMenuContent: {
            sideOffset: '트리거와 메뉴 표면 사이 간격을 픽셀 단위로 정합니다.',
            collisionPadding:
                '뷰포트 끝과 메뉴 표면 사이에 남길 최소 여백을 픽셀 단위로 정합니다. 화면 끝에 놓인 트리거에서 열어도 표면이 뷰포트 끝에 붙지 않게 합니다.',
        },
    },
}
