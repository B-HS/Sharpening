import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '영역을 우클릭하거나 길게 누른 자리에 여는 동작 메뉴입니다.',
    description: [
        'Radix `ContextMenu`를 감싼 합성 컴포넌트입니다. `ContextMenu`가 열림 상태를 갖고, `ContextMenuTrigger`가 우클릭을 받을 영역이 되며, `ContextMenuContent`가 누른 위치에 포털 표면을 그립니다.',
        '`ContextMenuTrigger`는 기본으로 `span`을 그립니다. 표 행 · 카드 · 캔버스 같은 블록 영역에는 `asChild`로 그 요소 자체를 트리거로 쓰거나 `className`으로 표시 방식(`flex` 등)을 줍니다. 메뉴가 열려 있는 동안 트리거에는 `data-state="open"`이 붙습니다.',
        '`ContextMenuContent`는 최소 폭 `176px`(`min-w-44`), `p-1`, `1px` `border-border` 테두리, 구조 반경(`rounded-none`), 포털 오버레이용 그림자(`shadow-lg`)를 가집니다. 누른 위치가 화면 끝에 가까우면 표면을 뷰포트 안으로 밀어 넣는데, 기본 `collisionPadding` `8`로 화면 끝에서 `8px` 안쪽에 멈춰 테두리가 잘리지 않습니다. 행은 `ContextMenuItem`(`h-7` `28px`, 아이콘 `14px`, `disabled`이면 `opacity-40`), 묶음 제목은 `ContextMenuLabel`, 구분선은 `ContextMenuSeparator`이며 `DropdownMenu`와 같은 행 · 라벨 · 구분선 모양을 씁니다.',
        '이 패키지의 `ContextMenu`는 일반 항목 · 라벨 · 구분선만 제공합니다. 체크 · 라디오 선택이나 단축키 표시가 필요한 메뉴는 `DropdownMenu`로 만듭니다.',
    ],
    usageNotes: [
        '우클릭 메뉴는 눈에 보이지 않아 발견하기 어렵습니다. 같은 동작을 버튼이나 `DropdownMenu` 같은 보이는 경로로도 제공하고, 영역 근처에 우클릭으로 메뉴를 열 수 있다는 안내를 둡니다.',
        '행 높이는 `h-7`로 고정돼 있으므로 `className`에 `py-*`를 더해 높이를 바꾸지 않습니다.',
        '트리거 영역의 열린 상태는 `data-[state=open]:bg-muted/60`처럼 배경 미세 전환으로만 표시하고, 테두리 색을 진하게 바꾸지 않습니다.',
    ],
    accessibility: [
        '마우스 우클릭(`contextmenu` 이벤트)으로 열리고, 터치 · 펜은 `700ms` 동안 길게 누르면 열립니다.',
        '기본 트리거(`span`)는 포커스를 받지 않으므로 키보드 사용자를 위해 같은 동작을 다른 경로로도 제공합니다.',
        '열린 메뉴의 키보드 조작은 `DropdownMenu`와 같습니다. 위아래 화살표로 항목을 옮기고 `Home` · `End`로 처음과 끝으로 가며, 글자 입력으로 항목을 찾고 `Enter` · `Space`로 고릅니다. `Escape`로 닫힙니다.',
        '표면은 `role="menu"`, 행은 `menuitem` 역할을 가집니다.',
    ],
    props: {
        ContextMenuContent: {
            collisionPadding:
                '뷰포트 끝과 메뉴 표면 사이에 남길 최소 여백을 픽셀 단위로 정합니다. 화면 끝 근처를 우클릭해도 표면이 뷰포트 밖으로 넘치지 않게 합니다.',
        },
    },
}
