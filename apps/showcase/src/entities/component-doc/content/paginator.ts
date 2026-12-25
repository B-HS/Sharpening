import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '현재 페이지 주변만 보여 주는 스마트 윈도우 페이지 이동 컴포넌트로, 클라이언트 전환과 URL 링크 방식을 모두 지원합니다.',
    description: [
        '`Pagination` 합성(`Pagination` · `PaginationContent` · `PaginationItem` · `PaginationLink` · `PaginationPrevious` · `PaginationNext` · `PaginationEllipsis`)을 페이지 수에 맞게 조립한 컴포넌트입니다. 루트는 `nav`(접근성 이름은 기본 `페이지 이동`)이고 `data-slot="paginator"`를 가집니다.',
        '페이지 수가 `windowSize + 2` 이하이면 모든 페이지를 보여 주고, 그보다 많으면 `1 … p-2 p-1 p p+1 p+2 … N`처럼 첫 · 끝 페이지와 현재 페이지 주변 `windowSize`개만 남기고 나머지를 `PaginationEllipsis`로 줄입니다. 현재 페이지가 앞쪽이나 뒤쪽 끝에 가까우면 창을 끝에 붙여 개수를 유지합니다.',
        '`hasEdgeButtons`이면 양끝에 첫 페이지 · 마지막 페이지 이동 아이콘 링크를 더합니다. 이전 · 다음 링크의 `이전` · `다음` 문구는 `sm` 이상에서만 보이고, 그 아래에서는 아이콘만 남습니다. 페이지 번호는 `tabular-nums`로 표시하고 현재 페이지는 채움(`default`) 스타일입니다.',
        '`variant="flush"`는 바 높이를 채우는 셀 모드입니다. 링크가 `h-full` · `min-w-9`가 되고 테두리 대신 시작 쪽 `1px` 선(`border-s`, LTR에서 왼쪽)만 가지며, 반경과 터치 영역 확장(`::after`)을 끕니다. 생략 표시도 같은 셀 모양(`h-full` · `min-w-9` · `border-s`)이라 바 높이를 채웁니다.',
    ],
    usageNotes: [
        '`onPageChange`를 주면 링크 기본 이동을 막고 콜백만 호출하는 클라이언트 전환이 됩니다. 같은 페이지를 다시 누르면 호출하지 않습니다. 서버 라우팅만 쓸 때는 `onPageChange` 없이 `getHref`로 실제 주소를 만듭니다.',
        '`getHref`와 `onPageChange`를 함께 주면 화면 전환은 콜백으로 하면서 링크에는 실제 주소가 남아, 새 탭 열기와 주소 복사가 그대로 동작합니다.',
        '카드 푸터 · 툴바처럼 높이가 고정된 바 안에서는 `variant="flush"`를 쓰고 바에 바 높이를 줍니다. 첫 링크가 `border-s`를 가지므로 시작 쪽 이웃 셀에는 줄 끝 쪽 선을 더하지 않습니다.',
        '기본 변형은 `windowSize` `5`와 양끝 버튼을 모두 켜면 `380px` 화면 폭보다 넓어질 수 있습니다. 좁은 영역에서는 `windowSize`를 줄이거나 `hasEdgeButtons={false}`를 주거나, 가로 스크롤 래퍼(`overflow-x-auto`) 안에 둡니다.',
        '한 화면에 여러 개를 두면 `labels`의 `navigation`으로 어떤 목록의 페이지 이동인지 이름을 서로 다르게 줍니다.',
    ],
    accessibility: [
        '루트는 `role="navigation"`과 접근성 이름(기본 `페이지 이동`)을 가진 `nav`이고, 현재 페이지 링크에는 `aria-current="page"`가 붙습니다.',
        '아이콘 링크에는 접근성 이름(기본 `첫 페이지` · `이전 페이지` · `다음 페이지` · `마지막 페이지`)이 있습니다. 생략 표시(`PaginationEllipsis`)는 `aria-hidden`입니다.',
        '첫 페이지나 마지막 페이지에서 이동할 수 없는 링크는 `aria-disabled`와 `pointer-events-none`을 받지만 `href`가 남아 있어 키보드 포커스는 받습니다. `onPageChange`가 있으면 이 링크를 실행해도 같은 페이지라 콜백이 호출되지 않습니다.',
    ],
    props: {
        Paginator: {
            currentPage: '현재 페이지 번호(1부터)로, `1`과 `totalPages` 사이로 보정해 강조와 이동 가능 여부를 정합니다.',
            totalPages: '전체 페이지 수로, `1`보다 작으면 `1`로 봅니다.',
            windowSize: '생략 표시를 쓸 때 현재 페이지 주변에 보여 줄 페이지 번호 개수입니다.',
            variant: '배치 방식을 정합니다. `default`는 간격을 둔 `28px` 테두리 링크, `flush`는 바 높이를 채우고 시작 쪽 선만 가진 셀입니다.',
            hasEdgeButtons: '`true`이면 양끝에 첫 페이지 · 마지막 페이지로 가는 아이콘 링크를 더합니다.',
            onPageChange: '페이지 링크를 누르면 링크 이동 대신 대상 페이지 번호로 호출되는 콜백으로, 현재 페이지를 다시 누르면 호출하지 않습니다.',
            getHref: '페이지 번호로 각 링크의 `href`를 만드는 함수로, 없으면 `#page-<번호>`를 씁니다.',
            labels: '루트의 접근성 이름(`navigation`), 이동 링크의 접근성 이름(`firstPage` · `previousPage` · `nextPage` · `lastPage`), 보이는 글자(`previous` · `next`)를 바꿉니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '루트 `nav`에 더할 클래스로, 바 안에서 높이나 정렬(`ms-auto` 등)을 맞출 때 씁니다.',
        },
    },
}
