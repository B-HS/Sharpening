import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '긴 목록을 나눈 페이지 사이를 이동하는 페이지네이션으로, 단독 배치용 `default`와 바 일체형 `flush` 두 가지를 제공합니다.',
    description: [
        '`Pagination` · `PaginationContent` · `PaginationItem` · `PaginationLink` · `PaginationPrevious` · `PaginationNext` · `PaginationEllipsis`로 이뤄진 Server Component 합성입니다. `Pagination`은 `nav`, `PaginationContent`는 `ul`, `PaginationItem`은 `li`이고, 페이지 번호 계산과 이동 처리는 컴포넌트가 하지 않으므로 호출하는 쪽에서 합니다.',
        '`PaginationLink`는 `a`에 `buttonVariants`를 입힙니다. 현재 페이지(`isActive`)는 `default` 변형, 나머지는 `outline` 변형이며 숫자가 흔들리지 않도록 `tabular-nums`를 씁니다. 기본 크기는 `icon-sm`(`28px` 정사각)입니다.',
        '`PaginationPrevious` · `PaginationNext`는 `size="sm"` 링크에 `ChevronLeft` · `ChevronRight` 아이콘과 `이전` · `다음` 라벨을 놓습니다. 라벨은 `640px` 미만에서는 숨겨져 아이콘만 남고, `children`을 넘기면 라벨 대신 그 내용이 들어갑니다. `PaginationEllipsis`는 `size-7` 칸에 `MoreHorizontal` 아이콘을 놓아 생략된 구간을 나타내며, `flush`에서는 링크처럼 바 높이를 채우고 `min-w-9`와 왼쪽 선을 가집니다.',
        '`variant="flush"`는 테이블 하단 바처럼 높이가 정해진 바 안에 맞닿게 넣는 형태입니다. 목록 · 항목 · 링크가 `h-full`로 바 높이를 채우고 간격은 `0`이며, 링크는 반경 없이 왼쪽에만 `1px` `border-border` 선을 두고 `min-w-9`를 가집니다. 이 변형의 링크는 터치 영역 확장 요소를 끕니다.',
    ],
    usageNotes: [
        '`flush`는 부모 바에 `h-9`나 `h-10` 같은 고정 높이를 주고 그 안에서 씁니다. 바 자체가 테두리를 가지므로 맨 오른쪽 링크에는 오른쪽 선을 더하지 않습니다.',
        '맨 앞이나 맨 뒤에서 이전 · 다음을 막으려면 `aria-disabled`와 함께 `pointer-events-none opacity-40`을 `className`으로 줍니다. 컴포넌트가 자동으로 비활성 모양을 만들지는 않습니다.',
        '링크 이동에는 `asChild`로 `next/link`의 `Link` 같은 요소에 같은 모양을 입히거나, 제어형 화면에서는 `href`를 해시로 두고 `onClick`에서 `preventDefault` 후 상태를 바꿉니다.',
        '페이지가 많으면 처음과 끝, 현재 주변 번호만 보이고 사이는 `PaginationEllipsis`로 줄입니다. 전체 개수와 현재 페이지 같은 숫자 문구는 `tabular-nums`로 표시합니다.',
        '기본 변형은 굵은 포인터(터치)에서 링크마다 중앙 `44px` 터치 영역(`::after`)을 두고, 이웃 링크 중심이 `44px` 떨어지도록 간격을 `4px`에서 `16px`(`gap-4`)로 넓힙니다(`PaginationPrevious` · `PaginationNext` 포함). 그만큼 한 줄에 드는 링크 수가 줄어드므로 `380px` 화면에서는 현재 페이지의 이웃 번호를 생략해 이전 · 다음을 포함한 7칸 안으로 맞춥니다.',
    ],
    accessibility: [
        '`Pagination`은 `role="navigation"`과 `aria-label="페이지 이동"`을 기본으로 가집니다. 다른 이름이나 다른 언어는 `aria-label`로 넘깁니다.',
        '`isActive`인 링크는 `aria-current="page"`를 가지며 포인터 이벤트를 받지 않습니다.',
        '`PaginationPrevious`와 `PaginationNext`는 라벨이 숨겨진 폭에서도 읽히도록 접근성 이름(기본 `이전 페이지` · `다음 페이지`)을 가집니다.',
        '`PaginationEllipsis`는 `aria-hidden="true"`라 스크린리더에서 건너뜁니다.',
    ],
    props: {
        Pagination: {
            variant:
                '`default`는 단독 배치용 가로 정렬이고, `flush`는 `h-full`로 바 높이를 채우고 항목 간격 없이 왼쪽 선으로 셀을 나누는 바 일체형입니다.',
        },
        PaginationLink: {
            isActive: '`true`이면 현재 페이지 링크로 표시합니다. `default` 변형 색을 입히고 `aria-current="page"`를 붙이며 클릭을 받지 않습니다.',
            asChild: '`true`이면 `a` 대신 하나뿐인 자식 요소에 같은 클래스와 속성을 입혀, 라우터 링크 같은 요소를 페이지 링크로 씁니다.',
            size: '링크의 크기를 정하는 `Button` 크기 값입니다. 기본 `icon-sm`은 `28px` 정사각이고, 바 안에서는 `flush`가 높이를 채웁니다.',
        },
        PaginationPrevious: {
            isActive: '`true`이면 `default` 변형 색을 입히고 `aria-current="page"`를 붙입니다. 이전 링크에는 보통 쓰지 않습니다.',
            asChild: '`true`이면 `a` 대신 하나뿐인 자식 요소에 같은 클래스와 속성을 입힙니다.',
            size: '이전 링크의 `Button` 크기 값입니다. 기본값은 이 컴포넌트가 정한 `sm`이고 `PaginationLink`의 기본 `icon-sm`과 다릅니다.',
            labels: '접근성 이름(`previousPage`, 기본 `이전 페이지`)과 보이는 글자(`previous`, 기본 `이전`)를 바꿉니다. 서버 컴포넌트라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다.',
        },
        PaginationNext: {
            isActive: '`true`이면 `default` 변형 색을 입히고 `aria-current="page"`를 붙입니다. 다음 링크에는 보통 쓰지 않습니다.',
            asChild: '`true`이면 `a` 대신 하나뿐인 자식 요소에 같은 클래스와 속성을 입힙니다.',
            size: '다음 링크의 `Button` 크기 값입니다. 기본값은 이 컴포넌트가 정한 `sm`이고 `PaginationLink`의 기본 `icon-sm`과 다릅니다.',
            labels: '접근성 이름(`nextPage`, 기본 `다음 페이지`)과 보이는 글자(`next`, 기본 `다음`)를 바꿉니다. 서버 컴포넌트라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다.',
        },
    },
}
