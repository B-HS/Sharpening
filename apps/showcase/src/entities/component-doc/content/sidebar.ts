import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '데스크톱에서는 접을 수 있는 왼쪽 레일로, 모바일에서는 왼쪽 시트로 열리는 주 내비게이션 사이드바입니다.',
    description: [
        '`Sidebar`는 `768px` 이상에서 `aside`(`data-slot="sidebar"`)를 그리고 그 미만에서는 숨깁니다(`hidden md:flex`). 펼친 폭은 `256px`(`w-64`), 접힌 폭은 `48px`(`w-12`)이고 폭은 `180ms`로 전환됩니다. 그동안 아이콘은 제자리에 있고 글자만 줄어드는 폭에 잘립니다. 배경은 가장 깊은 면인 `bg-sidebar`이며 줄 끝 쪽 `1px` 선(`border-e`)만 가집니다.',
        '위에서부터 `h-sub-bar`(`40px`) 헤더, `children`이 들어가는 세로 스크롤 `nav`, `footer`를 넘겼을 때만 그리는 `40px` 푸터로 구성됩니다. 헤더에는 `onToggle`이 있을 때 `32px` 접기 · 펼치기 버튼이 놓이고, 펼친 상태에서만 `brand`가 보입니다.',
        '`onMobileOpenChange`를 넘기면 같은 `children` · `brand` · `footer`를 왼쪽 `Sheet`(`288px`, `w-72`)에도 그립니다. 시트에는 기본 닫기 버튼 대신 헤더 오른쪽 끝에 바 높이 닫기 셀(`Button size="bar-icon"`)이 있고, 시트를 여는 버튼은 사용처가 둡니다.',
        '`SidebarNavItem`은 `36px`(`h-9`) 높이의 항목 링크입니다. `icon`을 라벨 앞에 `16px`로 두고, 활성 항목은 `bg-sidebar-accent` 배경과 `600` 굵기로 표시합니다. `asChild`를 주면 `next/link`의 `Link` 같은 자식 요소가 루트가 되고 그 자식 문구가 라벨로 감싸집니다.',
        '`trailing`을 넘기면 라벨 뒤 줄 끝에 개수나 상태 같은 값이 놓입니다. 숫자와 문자열은 `font-mono text-2xs tabular-nums`로 그리고 숫자 `0`은 `text-muted-foreground`로 흐려집니다. 요소로 넘긴 값(`Badge` 등)에는 글꼴을 더하지 않습니다. 폭이 모자라면 라벨이 먼저 말줄임됩니다.',
        '`isCollapsed`와 `collapsed`, `isActive`와 `active`는 같은 뜻의 두 이름이며 `is`로 시작하는 쪽이 주어지면 우선합니다. 키보드 단축키를 위해 `useEffect`를 쓰는 클라이언트 컴포넌트입니다.',
    ],
    usageNotes: [
        '2단 헤더 화면에서는 `Sidebar` 헤더와 오른쪽 보조 헤더가 같은 `h-sub-bar`(`40px`)를 써서 두 `border-b`가 한 높이에서 이어지게 합니다. `sidebar-header`의 높이 토큰은 바꾸지 않습니다.',
        '접을 때는 `SidebarNavItem`에도 같은 `isCollapsed`를 넘겨 라벨을 가리고 아이콘만 남깁니다. 아이콘이 움직이지 않도록 접힘 상태에 따라 항목의 시작 여백이나 정렬을 바꾸지 않습니다. `footer`는 접힌 상태에서도 그려지므로 `48px` 폭에 들어가는 형태를 호출부가 따로 줍니다(예: `Ctrl+B` 대신 `^B`).',
        '`768px` 미만에서는 레일이 숨으므로 보조 헤더 시작 쪽에 `md:hidden` 열기 버튼(`Button size="bar-icon"` + `aria-label`, `border-e`)을 두고 `isMobileOpen` · `onMobileOpenChange`로 시트를 제어합니다. 항목을 누르면 시트를 닫습니다.',
        'Next.js 경로로 이동하는 항목은 `SidebarNavItem asChild` 안에 `Link`를 두고, 현재 경로의 항목에만 `isActive`를 줍니다.',
        '`trailing`은 링크 안에 놓이므로 버튼이나 다른 링크를 넣지 않습니다. `12건`처럼 한글이 섞인 값은 문자열 대신 요소(`<span>`)로 넘겨 본문 글꼴로 둡니다. 접으면 가려집니다.',
        '페이지 전체 높이를 차지하는 사이드바는 `className`에 `md:sticky md:top-header md:h-[calc(100dvh-var(--sp-dim-header-height))] md:self-start`를 주어 주 헤더 아래에 고정합니다.',
    ],
    accessibility: [
        '데스크톱 목록과 모바일 시트 목록은 접근성 이름이 기본 `주 메뉴`와 `모바일 주 메뉴`인 `nav` 랜드마크입니다. 활성 항목에는 `aria-current="page"`가 붙습니다.',
        '헤더 버튼의 접근성 이름은 상태에 따라 기본 `사이드바 접기` · `사이드바 펼치기`로 바뀝니다. `hasKeyboardShortcut`과 `onToggle`이 함께 있으면 창 전체에서 `Ctrl+B`(macOS `Cmd+B`)로 접고 펼칩니다.',
        '접힌 상태의 `SidebarNavItem`은 문자열 라벨을 `aria-label`과 `title`로 옮겨, 라벨이 보이지 않아도 이름이 읽히고 포인터를 올리면 보입니다. `asChild`일 때는 자식 요소의 문자열 자식을 라벨로 읽습니다. 숫자나 문자열 `trailing`이 있으면 `문서, 12`처럼 라벨과 값을 쉼표로 이어 옮깁니다.',
        '모바일 시트는 `Sheet` 기반 모달이라 `Escape`로 닫히고, 닫히면 시트를 연 버튼으로 포커스가 돌아옵니다. 시트 제목은 `brand`(없으면 기본 `메뉴`), 숨긴 설명은 기본 `모바일 내비게이션 메뉴`이고 닫기 셀의 이름은 기본 `닫기`입니다.',
        '`SidebarNavItem`의 키보드 포커스는 전역 `1px` 아웃라인을 안쪽(`focus-visible:-outline-offset-1`)에 그려, 세로로 스크롤되는 목록 `nav`에 좌우가 잘리지 않습니다. 사용처가 따로 클래스를 더할 필요가 없습니다.',
        '헤더 버튼은 `32px`이지만 굵은 포인터에서는 가운데에 `44px` 터치 영역을 둡니다.',
    ],
    props: {
        Sidebar: {
            isCollapsed: '`true`이면 레일을 `48px`로 접고 헤더의 `brand`를 숨깁니다. 주어지면 `collapsed`보다 우선합니다.',
            collapsed: '`isCollapsed`와 같은 뜻의 다른 이름으로, `isCollapsed`가 없을 때만 쓰입니다.',
            onToggle: '헤더의 접기 · 펼치기 버튼과 키보드 단축키가 호출하는 함수이며, 넘기지 않으면 헤더 버튼을 그리지 않습니다.',
            isMobileOpen: '모바일 시트의 열림 상태입니다. `onMobileOpenChange`와 함께 씁니다.',
            onMobileOpenChange: '모바일 시트의 열림 상태가 바뀔 때 호출되는 함수이며, 넘겨야 모바일 시트를 렌더링합니다.',
            hasKeyboardShortcut: '`true`이고 `onToggle`이 있으면 창에서 `Ctrl+B` · `Cmd+B`를 받아 `onToggle`을 호출합니다.',
            brand: '펼친 헤더와 모바일 시트 제목에 표시할 내용입니다.',
            footer: '목록 아래 `40px` 푸터에 표시할 내용이며, 넘기지 않으면 푸터를 그리지 않습니다.',
            labels: '접기 · 펼치기 버튼(`collapse` · `expand`), 데스크톱 목록(`navigation`), 모바일 시트(`mobileTitle` · `mobileDescription` · `mobileClose` · `mobileNavigation`)의 문구를 바꿉니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
        },
        SidebarNavItem: {
            isActive: '`true`이면 활성 배경과 `600` 굵기, `aria-current="page"`를 적용합니다. 주어지면 `active`보다 우선합니다.',
            active: '`isActive`와 같은 뜻의 다른 이름으로, `isActive`가 없을 때만 쓰입니다.',
            isCollapsed:
                '`true`이면 라벨을 가리고 아이콘만 남기며, 문자열 라벨을 `aria-label`과 `title`로 옮깁니다. 주어지면 `collapsed`보다 우선합니다.',
            collapsed: '`isCollapsed`와 같은 뜻의 다른 이름으로, `isCollapsed`가 없을 때만 쓰입니다.',
            icon: '라벨 앞에 `16px`로 표시할 아이콘입니다. 접힌 상태에서는 이 아이콘만 남습니다.',
            trailing:
                '라벨 뒤 줄 끝에 둘 값입니다. 숫자와 문자열은 고정폭 숫자로, 요소는 넘긴 그대로 그립니다. 빈 문자열과 `null` · `undefined` · `true` · `false`이면 자리를 만들지 않고, 접힌 상태에서는 가려집니다.',
            asChild: '`true`이면 `<a>`를 만들지 않고 하나뿐인 자식 요소(예: `Link`)를 루트로 써서 항목 클래스와 props를 합칩니다.',
        },
    },
}
