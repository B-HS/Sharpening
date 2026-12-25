import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '열 정의와 행 배열만 넘기면 열 머리글 정렬과 빈 상태까지 처리해 주는 클라이언트 데이터 표입니다.',
    description: [
        '`DataTable`은 `Table` 조각들로 표를 그리는 제네릭 클라이언트 컴포넌트입니다. 행 타입 `T`는 문자열 `id`를 가져야 하며, `columns`가 열 순서와 머리글 · 정렬 · 셀 렌더링을 정하고 `data`가 행을 채웁니다. 루트는 `bg-card`와 아래쪽 `1px` 선만 가진 래퍼입니다.',
        '열(`DataTableColumn`)은 `key`(행의 속성 이름), `header`(머리글 텍스트), `align`(`left` | `right`), `isSortable`(정렬 가능 여부), `render`(셀을 직접 그리는 함수)로 구성됩니다. `render`가 없으면 `row[key]`를 문자열로 바꿔 표시하고, 이전 이름인 `sortable`도 `isSortable`이 없을 때 대신 읽습니다.',
        '정렬 가능한 열의 머리글은 버튼이 됩니다. 처음 누르면 오름차순, 같은 열을 다시 누르면 내림차순과 오름차순을 번갈아 오가고, 다른 열을 누르면 그 열의 오름차순으로 바뀝니다. 숫자끼리는 값으로, 그 밖의 값은 한국어 로케일의 숫자 인식 문자열 비교(`localeCompare`)로 정렬하며, 정렬은 `data` 사본에 적용되므로 원본 배열은 바뀌지 않습니다. 활성 열에는 방향 화살표가 `signal` 색으로 표시됩니다.',
        '행이 하나도 없으면 `emptyMessage`를 열 전체를 가로지르는 한 셀로 보여 줍니다. `align="right"` 열은 머리글과 셀 모두 줄 끝 쪽(LTR 오른쪽 · RTL 왼쪽) 정렬에 `tabular-nums`가 적용됩니다.',
    ],
    usageNotes: [
        '`render`는 함수라서 서버 컴포넌트에서 `DataTable`로 넘길 수 없습니다. `columns`를 정의하는 파일은 `use client`로 두거나 이미 클라이언트인 부모 안에서 만듭니다.',
        '행의 `id`는 React 키로 쓰이므로 목록 안에서 고유해야 합니다.',
        '루트에는 아래쪽 선만 있습니다. 바깥 테두리가 필요하면 `border border-border` 컨테이너로 감싸고, 아래 선이 겹치면 `className="border-b-0"`을 줍니다.',
        '숫자 열은 `align="right"`로 두고, 값이 `0`이면 `render`에서 `text-muted-foreground`로 낮춥니다.',
        '필터링이나 검색은 `data`를 미리 걸러서 넘깁니다. 결과가 비면 `emptyMessage`를 상황에 맞는 문구로 바꿉니다. 로딩과 오류 상태는 `DataTable` 밖에서 `Skeleton`과 `Alert`로 처리합니다.',
        '정렬을 해제해 원래 순서로 돌아가는 동작은 없습니다. 원래 순서가 필요하면 별도 열을 정렬 기준으로 제공합니다.',
    ],
    accessibility: [
        '정렬 가능한 열의 `th`에는 `aria-sort`가 붙습니다. 정렬 중인 열은 `ascending` 또는 `descending`, 나머지 정렬 가능한 열은 `none`이며 정렬 불가 열에는 붙지 않습니다.',
        '정렬 가능한 열의 머리글은 `type="button"`인 네이티브 `button`이라 `Tab`으로 포커스하고 `Enter` · `Space`로 정렬할 수 있습니다.',
    ],
    props: {
        DataTable: {
            columns:
                '표의 열 정의 배열입니다. 항목 순서가 열 순서이며 `key`, `header`, `align`, `isSortable`, `render`로 머리글 · 정렬 · 셀 모양을 정합니다.',
            data: '표시할 행 배열입니다. 각 행은 고유한 문자열 `id`를 가져야 하며 `id`가 행의 React 키로 쓰입니다.',
            emptyMessage:
                '`data`가 빈 배열일 때 열 전체를 가로지르는 한 셀에 보여 줄 문구입니다. 기본 문구는 `표시할 데이터가 없습니다.`이고 `LocaleProvider`의 `dataTable.emptyMessage`로도 바꿀 수 있습니다.',
            className:
                '루트 래퍼(`border-b border-border bg-card`)에 합쳐질 클래스입니다. 바깥 테두리를 두는 컨테이너와 겹치는 아래 선을 지울 때 씁니다.',
        },
    },
}
