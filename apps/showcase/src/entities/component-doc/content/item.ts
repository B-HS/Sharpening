import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '제목과 설명 한 줄, 앞뒤 슬롯을 가진 목록 행으로, 멤버 · 이벤트 · 설정 항목을 세로로 쌓아 보여 줍니다.',
    description: [
        '`Item`은 `div` 하나로 이루어진 목록 행입니다. 카드 배경(`bg-card`)에 `px-3 py-2` 패딩과 아래쪽 `1px` 선(`border-b border-border`)을 가지며, 포인터를 올리면 배경만 옅게 바뀝니다(`hover:bg-muted/45`).',
        '행 안은 왼쪽 묶음과 오른쪽 묶음으로 나뉩니다. 왼쪽에는 `leading`(`shrink-0`)과 텍스트 영역이 놓이고, 텍스트 영역은 `title`(`text-xs`, `500` 굵기)과 선택 `description`(`text-2xs`, muted)을 각각 한 줄로 말줄임합니다. 오른쪽 `trailing`은 줄어들지 않는 가로 묶음(`gap-1.5`)입니다.',
        '`Item`은 순수 서버 컴포넌트이고 나머지 `div` 속성(`onClick`, `data-*` 등)은 그대로 루트에 전달됩니다.',
    ],
    usageNotes: [
        '`Item`은 마지막 행의 아래 선을 스스로 지웁니다(`last:border-b-0`). 그래서 `Item`을 쌓는 부모가 `border border-border` 같은 외곽선을 가져야 하며, 그러면 마지막 행 선과 부모 선이 겹쳐 이중 보더가 생기지 않습니다.',
        '행 목록은 `Item`을 쓰고, 격자로 카드를 늘어놓을 때는 `Card`를 씁니다.',
        '`leading`에는 `Avatar`나 아이콘, `trailing`에는 `Badge` · 개수 · 아이콘 버튼을 넣습니다. 아이콘 전용 버튼에는 `aria-label`을 붙입니다.',
        '`trailing`에 개수를 넣을 때는 `tabular-nums`를 적용하고 값이 `0`이면 `text-muted-foreground`로 낮춥니다.',
        '`title`과 `description`은 문자열만 받고 한 줄에서 잘립니다. 긴 문구도 행 높이가 늘어나지 않으므로 전체 내용이 필요하면 다른 곳에서 보여 줍니다.',
    ],
    accessibility: [],
    props: {
        Item: {
            leading: '제목 텍스트 왼쪽에 놓일 노드입니다. `Avatar`나 아이콘을 넣으며, 값이 없으면 영역 자체를 그리지 않습니다.',
            trailing: '행 오른쪽 끝에 놓일 노드입니다. `Badge` · 개수 · 아이콘 버튼을 넣으며, 여러 개를 넣으면 `6px` 간격으로 가로로 놓입니다.',
            title: '행의 주 텍스트입니다. 한 줄로 표시되고 넘치면 말줄임(`truncate`)됩니다.',
            description:
                '`title` 아래에 muted 색 보조 텍스트로 표시됩니다. 한 줄로 말줄임되며, 값이 없으면 줄을 그리지 않아 행이 제목만으로 낮아집니다.',
        },
    },
}
