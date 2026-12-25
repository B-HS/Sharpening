import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '카테고리 셀 스트립, 다중 태그 콤보박스, 검색 입력을 한 바에 묶은 아티클 목록 필터입니다.',
    description: [
        '왼쪽은 가로 `VirtualScroll` 안의 카테고리 셀 스트립(`nav`, 높이 `36px`)으로, 맨 앞 `전체` 셀과 `categories` 셀이 줄 끝 쪽 `1px` 선(`border-e`)으로만 나뉘어 이어집니다. 선택된 셀은 반전 채움(`bg-foreground text-background`)이고, `count`가 있으면 라벨 옆에 `tabular-nums` 숫자로 표시되고, 선택되지 않은 셀의 `0`은 `text-muted-foreground`로 흐리게 고정됩니다. 셀이 넘치면 드래그 스와이프와 휠로 가로 스크롤됩니다.',
        '오른쪽은 태그 필터와 검색 폼입니다. `tags`가 있으면 `Popover` 콤보박스 트리거가 나타나고, 안에서 태그를 검색해 여러 개 고르거나, 일치하는 태그가 없을 때 `onCreateTag`로 새 태그를 만들 수 있습니다. 검색 폼은 `Input`과 `검색` 버튼을 같은 `32px` 높이로 맞추고, 제출하면 `onSearch`를 호출합니다.',
        '선택된 태그가 있으면 바 아래에 `ACTIVE TAGS` 줄이 생기고, 태그마다 제거 버튼이 붙은 `Badge`로 표시됩니다.',
        '`lg` 이상에서는 카테고리 스트립과 태그 · 검색 영역이 한 행에 놓이고 사이를 시작 쪽 선(`border-s`) 하나로 나눕니다. 그 아래에서는 두 영역이 간격 없이 위아래로 쌓이고 태그 · 검색 영역의 위쪽 선이 카테고리 스트립 바로 아래에 붙습니다. 태그 팝오버는 오른쪽 끝 정렬(`align="end"`, 폭 `256px`)이고 화면 가장자리에서 `8px` 안쪽으로 밀려 들어옵니다.',
        '선택 상태와 검색어는 모두 상위가 소유하는 제어 컴포넌트입니다. 태그 팝오버의 열림 상태와 태그 검색어만 내부 상태입니다.',
    ],
    usageNotes: [
        '루트는 아래쪽 `1px` 선(`border-b`)만 가지므로, 테두리가 있는 목록 카드의 맨 위에 두고 결과 목록이 그 아래로 이어지게 배치합니다. 카드 바깥에는 패딩을 두지 않습니다.',
        '카테고리를 다시 누르면 선택이 풀려 `null`(전체)로 돌아갑니다. 필터 · 검색어가 바뀌면 상위에서 현재 페이지를 첫 페이지로 되돌립니다.',
        '조건에 맞는 결과가 없으면 결과 자리에 `Empty`와 필터 초기화 버튼을 둡니다.',
        '`onCreateTag`는 라벨만 넘겨 주므로, 태그 목록에 추가하고 선택 목록에 넣는 일은 상위에서 합니다.',
        '태그 트리거의 표시 문구는 선택 개수에 따라 `태그 (N)`으로 바뀌지만, 접근성 이름은 항상 `tagFilterLabel`입니다. 필터의 의미가 다르면 `tagFilterLabel`로 이름을 바꿉니다.',
    ],
    accessibility: [
        '카테고리 셀은 접근성 이름이 기본 `카테고리 필터`인 `nav` 안의 네이티브 버튼이고, 바 셀 규칙대로 안쪽 `1px` 링으로 포커스를 표시합니다.',
        '태그 필터 트리거는 `role="combobox"`, `aria-expanded`, `aria-label`(`tagFilterLabel`)을 가집니다. 팝오버 안 검색 입력의 이름은 기본 `태그 검색`이고, 태그 항목은 네이티브 버튼입니다.',
        '검색 폼은 `role="search"`이고 입력의 접근성 이름은 기본 `게시글 검색`입니다. 입력에서 `Enter`를 누르면 제출됩니다.',
        '선택된 태그의 제거 버튼의 접근성 이름은 기본 `<태그> 태그 제거`입니다.',
    ],
    props: {
        ArticleFilter: {
            categories: '카테고리 셀 목록으로, 각 항목의 `id`로 선택을 구분하고 `label`과 선택적 `count`를 표시합니다.',
            selectedCategoryId: '선택된 카테고리의 `id`로, `null`이면 `전체` 셀이 선택된 것으로 표시합니다.',
            onCategoryChange: '카테고리 셀을 누르면 새 선택 `id`로 호출되며, 이미 선택된 셀이나 `전체`를 누르면 `null`로 호출됩니다.',
            tags: '태그 콤보박스에서 고를 수 있는 태그 목록으로, 비어 있으면 태그 필터 트리거를 그리지 않습니다.',
            selectedTagIds: '선택된 태그 `id` 목록으로, 트리거 문구 `태그 (N)`, 체크 표시, `ACTIVE TAGS` 줄에 반영됩니다.',
            onTagsChange: '태그를 선택하거나 해제할 때 바뀐 전체 선택 `id` 목록으로 호출됩니다.',
            onCreateTag:
                '태그 검색어와 정확히 같은 태그가 없을 때 나타나는 추가 항목을 누르면 입력한 라벨로 호출되며, 없으면 추가 항목을 보이지 않습니다.',
            keyword: '검색 입력에 표시할 현재 검색어입니다.',
            onKeywordChange: '검색 입력 값이 바뀔 때마다 새 검색어로 호출됩니다.',
            onSearch: '검색 폼을 제출하면 앞뒤 공백을 지운 검색어로 호출됩니다.',
            tagFilterLabel: '태그 필터 트리거의 접근성 이름이자 태그를 고르기 전 표시 문구입니다. 기본 문구는 `태그 필터`입니다.',
            labels: "필터 안의 문구와 접근성 이름(`allCategories` · `keyword` · `search` 등)을 바꿉니다. 이름 목록은 `SharpeningLabels['articleFilter']`에 있습니다. `selectedTags`는 `{count}`, `createTag` · `removeTag`는 `{tag}` 자리를 쓸 수 있습니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.",
            className: '루트에 더할 클래스로, 바깥 배치나 테두리를 조정할 때 씁니다.',
        },
    },
}
