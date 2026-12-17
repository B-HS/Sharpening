import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '네이티브 표 요소를 같은 시각 언어로 감싼 구조 표로, 정적인 데이터를 행과 열로 보여 줍니다.',
    description: [
        '`Table` · `TableHeader` · `TableBody` · `TableRow` · `TableHead` · `TableCell` 여섯 조각을 `table` · `thead` · `tbody` · `tr` · `th` · `td`에 일대일로 맞춰 조립합니다. 모두 서버 컴포넌트이고 각 조각은 해당 요소의 속성을 그대로 받습니다. `Table` 안의 클라이언트 리프는 표를 감싸는 `VirtualScroll` 하나이며, 표를 `children`으로 받으므로 표 글자는 첫 HTML 에 들어 있습니다.',
        '`Table`은 표를 `isolate w-full`인 전폭 래퍼(`data-slot="table-container"`)와 그 안의 `VirtualScroll orientation="horizontal"`로 감쌉니다. 열이 많아 표가 넓어져도 페이지가 아니라 `VirtualScroll`의 뷰포트(`data-slot="virtual-scroll-viewport"`, `overflow-x-auto overflow-y-hidden`) 안에서 가로로 스크롤되고, 브라우저 스크롤바 대신 가로 막대가 호버와 스크롤 중에만 표 아래쪽 안에 나타납니다. 뷰포트가 `relative`라서 셀 안의 `sr-only` 같은 절대 위치 요소도 뷰포트 안에서 잘리고, 래퍼의 `isolate`가 막대의 층을 표 안에 가둬 고정 헤더 위로 올라오지 않습니다. 표는 `w-full border-collapse text-xs tabular-nums`입니다.',
        '`TableHead`는 높이 `32px`(`h-8`)에 `text-2xs`, `500` 굵기, 대문자, muted 색이며 줄바꿈하지 않습니다. `TableCell`은 `px-3 py-2`이고 줄바꿈하지 않습니다(`whitespace-nowrap`). 머리글 영역은 옅은 배경(`bg-muted/45`)과 아래 선을 가집니다.',
        '`TableRow`는 아래 선을 가지고 포인터를 올리면 배경이 옅게 바뀝니다. 마지막 본문 행의 선은 `TableBody`가 지웁니다(`[&_tr:last-child]:border-0`).',
    ],
    usageNotes: [
        '표 바깥 테두리와 배경은 `Table`이 그리지 않습니다. `border border-border bg-card` 같은 컨테이너로 감싸야 하며, 마지막 행의 선이 없으므로 컨테이너 테두리와 이중 보더가 생기지 않습니다.',
        '숫자 열은 `TableHead`와 `TableCell`에 `text-end`를 줍니다. 표 전체가 `tabular-nums`라 자릿수가 정렬되고, 값이 `0`인 셀은 `text-muted-foreground`로 낮춥니다.',
        '해시 · 커밋 ID 같은 값은 셀에 `font-mono`를 줍니다. 행 끝의 아이콘 전용 버튼에는 `aria-label`을 붙입니다.',
        '표 위에서 마우스로 끌면 스크롤이 아니라 글자가 선택되고, 세로 휠은 문서를 스크롤합니다. 가로로 움직이려면 막대를 끌거나 트랙패드 · `Shift` + 휠을 씁니다.',
        '막대(높이 `6px`, 아래 끝에서 `2px`)는 마지막 행 셀의 아래 패딩(`py-2`, `8px`) 안에 놓여 글자를 덮지 않습니다. 셀의 세로 패딩을 `8px`보다 줄이는 표는 넘칠 때 막대가 마지막 행 글자 아래쪽에 겹칠 수 있습니다.',
        '래퍼를 감싸 쓰는 곳에서 포커스 표시 등을 맞출 때 스크롤되는 요소는 `table-container`가 아니라 그 안의 `virtual-scroll-viewport`입니다.',
        '데이터가 없을 때는 본문에 `colSpan`을 열 수만큼 준 셀 하나로 빈 메시지를 보여 줍니다. 정렬이 필요한 표는 `DataTable`을 씁니다.',
        '데이터를 불러오는 중이나 오류 상태는 `Skeleton`과 `Alert`로 따로 구성합니다. `Table`에는 로딩 · 오류 상태가 없습니다.',
    ],
    accessibility: [
        '가로 스크롤 영역은 브라우저 네이티브 스크롤이라 트랙패드 가로 스크롤, `Shift` + 휠, 터치 스와이프, 키보드 스크롤이 그대로 동작합니다. 표는 문서 방향을 따르므로 `dir="rtl"`에서는 오른쪽에서 시작하고 막대도 오른쪽 끝에서 시작합니다.',
        '네이티브 표 요소를 그대로 쓰므로 `th`가 머리글 셀로, `td`가 데이터 셀로 전달되어 보조기기의 표 탐색을 지원합니다.',
        '머리글 텍스트가 없는 열(행 액션 열)은 `TableHead` 안에 `sr-only` 텍스트를 두어 열 이름을 제공합니다.',
    ],
    props: {},
}
