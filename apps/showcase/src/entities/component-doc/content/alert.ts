import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '시작 쪽(LTR 왼쪽 · RTL 오른쪽) `4px` 의미 색 막대로 상태를 구분하는, 그림자 없는 인라인 알림 상자입니다.',
    description: [
        '`Alert`는 `role="alert"`를 가진 `div`입니다. `1px` `border-border` 테두리에 시작 쪽 변만 `4px`(`border-s-4`, LTR 왼쪽 · RTL 오른쪽) 막대로 두껍게 그리고, 막대 색을 `variant`가 정합니다. 표면은 `bg-popover`, 반경은 컨트롤 반경(`var(--sp-radius-control)`)이며 그림자가 없습니다(`shadow-none`).',
        '`AlertTitle`(`h5`)은 `text-xs font-semibold leading-none` 제목으로, 안에 둔 아이콘을 `14px`로 맞추고 `gap-1.5` 간격으로 글자와 세로 중앙을 맞춥니다. `AlertDescription`(`p`)은 `text-2xs` 보조 글자색 본문입니다. 둘은 `gap-1` 세로 배치로 쌓이며, 재시도 버튼 같은 동작도 그 아래에 이어 둘 수 있습니다.',
        '`use client` 없이 작성된 컴포넌트라 Server Component에서 바로 렌더링할 수 있습니다. 변형 클래스는 `alertVariants`(cva)로도 export됩니다.',
    ],
    usageNotes: [
        '데이터 화면의 오류 단계는 `variant="destructive"` `Alert`에 재시도 버튼을 더해 표시합니다. 로딩(`Skeleton`) -> 오류 -> 빈 상태(`Empty`) -> 결과의 네 단계 중 하나입니다.',
        '상태는 시작 쪽 막대 색으로 전달하고, 나머지 세 변은 `1px` `border-border` 그대로 둡니다. 테두리 전체를 의미 색으로 바꾸거나 그림자를 더하지 않습니다.',
        '`Alert`는 문서 흐름 안에 자리를 차지하는 표면입니다. 화면 위에 잠시 떠올랐다 사라지는 알림은 `Toast`(`sonner`)를 씁니다.',
        '제목에 아이콘을 넣을 때는 `AlertTitle` 안에서 글자 앞에 두면 크기(`14px`)와 정렬이 자동으로 맞습니다.',
    ],
    accessibility: [
        '`Alert`는 `role="alert"`(즉시 알리는 라이브 영역)를 가지므로 화면에 새로 나타나거나 내용이 바뀌면 스크린리더가 바로 읽습니다. `role`은 props로 덮어쓸 수 있어, 급하지 않은 안내에는 `role="status"`를 줄 수 있습니다.',
        '색 막대만으로는 상태가 전달되지 않으므로 제목 문구(필요하면 아이콘)로도 상태를 드러냅니다.',
        '`AlertTitle`은 `h5` 제목 요소라 스크린리더의 제목 탐색 목록에 포함됩니다.',
    ],
    props: {
        Alert: {
            variant:
                '시작 쪽 막대 색을 정합니다. `default`는 `primary`, `destructive`는 오류 · 파괴, `warning`은 경고, `success`는 성공, `info`는 `ring` 색 안내입니다.',
        },
    },
}
