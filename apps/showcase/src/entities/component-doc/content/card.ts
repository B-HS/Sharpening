import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '관련 내용을 테두리 있는 한 덩어리로 묶는 카드 컨테이너로, 머리글 · 본문 · 푸터 영역을 합성해 씁니다.',
    description: [
        '`Card` · `CardHeader` · `CardTitle` · `CardDescription` · `CardAction` · `CardContent` · `CardFooter` 일곱 가지를 조합합니다. 모두 `div`, `h3`, `p` 요소를 감싼 얇은 래퍼이고 `className`과 나머지 요소 props를 그대로 받습니다.',
        '`Card`는 `flex flex-col`에 `1px` 테두리(`border-border`), `bg-card`, 반경 `0`(`rounded-none`), 그림자 없음(`shadow-none`)이고 바깥 패딩이 없습니다. 패딩은 안쪽 영역이 각자 가집니다.',
        '`CardHeader`는 `p-3`에 아래 선(`border-b`), `CardContent`는 `p-3`, `CardFooter`는 `p-3`에 위쪽 선과 옅은 배경(`bg-muted/35`)을 가집니다. `CardTitle`은 `text-sm` `600` 굵기의 `h3`, `CardDescription`은 `text-xs` 보조 색입니다.',
        '`CardAction`은 `ms-auto flex items-center gap-1`인 줄 끝 쪽(LTR 오른쪽 · RTL 왼쪽) 정렬 슬롯입니다. 제목과 같은 행에 놓으려면 `CardHeader`를 `flex-row`로 바꿔 씁니다.',
        '`use client` 지시어가 없어 Server Component에서 바로 렌더링할 수 있습니다.',
    ],
    usageNotes: [
        '외곽 `Card`에는 바깥 패딩을 주지 않고(`p-0`) 내부 영역마다 패딩을 줍니다. 그래야 `CardHeader` · `CardFooter`의 가로 구분선이 좌우 끝까지 닿습니다.',
        '목록이나 표를 카드 본문에 풀블리드로 넣을 때는 `CardContent`에 `className="p-0"`을 주고 행마다 `border-b border-border last:border-b-0`을 둡니다.',
        '높이가 고정된 바 머리글 · 푸터가 필요하면 `h-10`(머리글) · `h-9`(푸터)에 `items-stretch py-0 ps-3 pe-0`을 주고 줄 끝 쪽 셀은 `Button`의 `bar` 계열 크기와 `border-s border-border`로 둡니다.',
        '카드를 격자로 놓을 때는 부모에 `grid gap-px border border-border bg-border`를 주고 자식 `Card`에 `className="border-0"`을 주어 이웃 카드끼리 선이 겹치지 않게 합니다.',
        '숫자는 `tabular-nums`로 표시하고 값이 `0`이면 `text-muted-foreground`로 낮춥니다.',
    ],
    accessibility: [
        '`CardTitle`은 `h3` 요소입니다. 카드가 놓인 문서의 제목 단계와 어긋나지 않는지 확인합니다.',
        '`Card`는 별도의 `role`이나 `aria-*`를 부여하지 않는 일반 `div`입니다. 카드 전체가 링크나 버튼 역할을 하면 그 요소를 안쪽에 두거나 사용하는 쪽에서 의미를 지정합니다.',
    ],
    props: {},
}
