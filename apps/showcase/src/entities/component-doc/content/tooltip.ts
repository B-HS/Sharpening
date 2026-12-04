import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '포인터를 올리거나 포커스한 요소 옆에 짧은 이름이나 설명을 한 줄로 띄우는 말풍선입니다.',
    description: [
        'Radix `Tooltip`을 감싼 합성 컴포넌트입니다. `TooltipProvider`가 열림 지연 시간을 여러 툴팁에 공유하고, `Tooltip`이 열림 상태를 갖고, `TooltipTrigger`가 대상 요소가 되며, `TooltipContent`가 포털 안에 말풍선을 그립니다.',
        '`TooltipContent`는 `inline-flex items-center gap-1.5 leading-none` 한 줄 배치에 `text-2xs font-medium`, `px-2.5 py-1.5` 패딩, `1px` `border-border` 테두리, 컨트롤 반경(`var(--sp-radius-control)`), 포털 오버레이용 그림자(`shadow-md`)를 가집니다. 안에 둔 아이콘은 `14px`로 맞춰져 글자와 수평 중앙에 놓입니다.',
        '`TooltipContent`는 트리거에서 `4px` 떨어져 놓이고, `collisionPadding` 기본값 `8`로 화면 끝 트리거에서도 뷰포트 끝에서 `8px` 안쪽에 머뭅니다. 데이터 슬롯은 `TooltipContent`에만 있습니다(`data-slot="tooltip-content"`).',
    ],
    usageNotes: [
        '`TooltipProvider`는 앱 루트 프로바이더에 한 번 마운트합니다. 이 쇼케이스는 `@shared/providers/app-providers.client.tsx`에서 `delayDuration={200}`으로 감싸므로 화면이나 컴포넌트마다 다시 감싸지 않습니다.',
        '아이콘 전용 버튼에는 툴팁과 별도로 `aria-label`을 붙입니다. 툴팁 문구는 접근성 이름을 대신하지 않습니다.',
        '`Dialog` · `Sheet` · `DropdownMenu` 트리거에 툴팁을 함께 달 때는 `TooltipTrigger asChild` 안에 각 `*Trigger asChild`를 겹쳐 하나의 버튼에 둘을 연결합니다.',
        '비활성 버튼은 포인터 이벤트를 받지 않으므로(`disabled:pointer-events-none`) 버튼 자체를 트리거로 두면 툴팁이 열리지 않습니다.',
    ],
    accessibility: [
        '트리거가 키보드로 포커스를 받으면 열리고, 포커스를 잃거나 트리거를 누르면 닫힙니다. `Escape`로도 닫힙니다.',
        '열려 있는 동안 트리거의 `aria-describedby`가 `role="tooltip"` 내용을 가리켜, 스크린리더가 툴팁 문구를 트리거의 설명으로 읽습니다.',
        '터치 포인터의 움직임으로는 열리지 않습니다.',
        '표면이 열려도 포커스는 트리거에 그대로 있습니다.',
    ],
    props: {
        TooltipContent: {
            sideOffset: '트리거와 말풍선 사이 간격을 픽셀 단위로 정합니다.',
            collisionPadding:
                '뷰포트 끝과 말풍선 사이에 남길 최소 여백을 픽셀 단위로 정합니다. 화면 끝 트리거에서 말풍선이 뷰포트 밖으로 넘치지 않게 합니다.',
        },
    },
}
