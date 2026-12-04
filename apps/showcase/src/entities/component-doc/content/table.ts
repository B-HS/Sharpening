import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '네이티브 표 요소를 같은 시각 언어로 감싼 구조 표로, 정적인 데이터를 행과 열로 보여 줍니다.',
    description: [
        '`Table` · `TableHeader` · `TableBody` · `TableRow` · `TableHead` · `TableCell` 여섯 조각을 `table` · `thead` · `tbody` · `tr` · `th` · `td`에 일대일로 맞춰 조립합니다. 모두 순수 서버 컴포넌트이고 각 조각은 해당 요소의 속성을 그대로 받습니다.',
        '`Table`은 표를 `relative overflow-x-auto overflow-y-hidden`인 전폭 래퍼(`data-slot="table-container"`)로 한 번 감쌉니다. 열이 많아 표가 넓어져도 페이지가 아니라 래퍼 안에서 가로로 스크롤됩니다. 래퍼가 `relative`라서 셀 안의 `sr-only` 같은 절대 위치 요소도 래퍼 안에서 잘립니다. 표는 `w-full border-collapse text-xs tabular-nums`입니다.',
        '`TableHead`는 높이 `32px`(`h-8`)에 `text-2xs`, `500` 굵기, 대문자, muted 색이며 줄바꿈하지 않습니다. `TableCell`은 `px-3 py-2`이고 줄바꿈하지 않습니다(`whitespace-nowrap`). 머리글 영역은 옅은 배경(`bg-muted/45`)과 아래 선을 가집니다.',
        '`TableRow`는 아래 선을 가지고 포인터를 올리면 배경이 옅게 바뀝니다. 마지막 본문 행의 선은 `TableBody`가 지웁니다(`[&_tr:last-child]:border-0`).',
    ],
    usageNotes: [
        '표 바깥 테두리와 배경은 `Table`이 그리지 않습니다. `border border-border bg-card` 같은 컨테이너로 감싸야 하며, 마지막 행의 선이 없으므로 컨테이너 테두리와 이중 보더가 생기지 않습니다.',
        '숫자 열은 `TableHead`와 `TableCell`에 `text-right`를 줍니다. 표 전체가 `tabular-nums`라 자릿수가 정렬되고, 값이 `0`인 셀은 `text-muted-foreground`로 낮춥니다.',
        '해시 · 커밋 ID 같은 값은 셀에 `font-mono`를 줍니다. 행 끝의 아이콘 전용 버튼에는 `aria-label`을 붙입니다.',
        '데이터가 없을 때는 본문에 `colSpan`을 열 수만큼 준 셀 하나로 빈 메시지를 보여 줍니다. 정렬이 필요한 표는 `DataTable`을 씁니다.',
        '데이터를 불러오는 중이나 오류 상태는 `Skeleton`과 `Alert`로 따로 구성합니다. `Table`에는 로딩 · 오류 상태가 없습니다.',
    ],
    accessibility: [
        '네이티브 표 요소를 그대로 쓰므로 `th`가 머리글 셀로, `td`가 데이터 셀로 전달되어 보조기기의 표 탐색을 지원합니다.',
        '머리글 텍스트가 없는 열(행 액션 열)은 `TableHead` 안에 `sr-only` 텍스트를 두어 열 이름을 제공합니다.',
    ],
    props: {},
}
