import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '링크나 이름에 포인터를 올리거나 포커스하면 그 대상의 미리보기를 띄우는 표면입니다.',
    description: [
        'Radix `HoverCard`를 감싼 합성 컴포넌트입니다. `HoverCard`가 열림 상태와 지연 시간을 갖고, `HoverCardTrigger`가 미리볼 대상이 되며, `HoverCardContent`가 포털 안에 표면을 그립니다.',
        '`HoverCardTrigger`는 기본으로 `a` 요소를 그립니다. 링크가 아닌 대상에는 `asChild`로 `button` 같은 요소를 트리거로 씁니다.',
        '`HoverCardContent`는 폭 `256px`(`w-64`), `1px` `border-border` 테두리, 구조 반경(`rounded-none`), `text-xs` 글자에 포털 오버레이용 그림자(`shadow-lg`)를 가지며 바깥 패딩이 없습니다(`p-0`). 기본으로 트리거 가운데에 맞추고(`align="center"`) 트리거에서 `4px` 떨어져 놓이며, `collisionPadding` 기본값 `8`로 화면 끝 트리거에서도 뷰포트 끝에서 `8px` 안쪽에 머뭅니다.',
        '`HoverCard`는 포인터가 들어온 뒤 `700ms`에 열고 나간 뒤 `300ms`에 닫는 것이 기본이며, `openDelay` · `closeDelay`로 바꿉니다.',
    ],
    usageNotes: [
        '구성원 · 커밋 · 파일처럼 이름 뒤의 보조 정보를 미리 보여 줄 때만 씁니다. 터치 포인터로는 열리지 않으므로 꼭 필요한 정보나 동작을 이 표면에만 두지 않습니다.',
        '구분선으로 영역을 나눌 때는 표면에 패딩을 더하지 않고 영역마다 패딩을 줘서 구분선이 표면 좌우 끝까지 닿게 합니다. 영역 구분이 없는 짧은 내용은 `className="p-3"`으로 패딩을 줍니다.',
        '문장 안의 트리거는 밑줄 텍스트(`underline underline-offset-4`)로 미리보기가 있다는 것을 드러냅니다. 화면 끝에 놓인 트리거에는 `align="end"`를 줍니다.',
    ],
    accessibility: [
        '트리거가 포커스를 받으면 열리고 포커스를 잃으면 닫히므로 키보드로도 내용을 볼 수 있습니다. 표면이 열려도 포커스는 트리거에 그대로 있습니다.',
        '`Escape`로 닫힙니다.',
        '트리거에 터치 포인터가 들어오는 것으로는 열리지 않습니다.',
    ],
    props: {
        HoverCardContent: {
            align: '트리거와 맞출 기준을 정합니다. `start`는 시작 끝, `center`는 가운데, `end`는 끝을 트리거의 같은 쪽에 맞춥니다.',
            sideOffset: '트리거와 표면 사이 간격을 픽셀 단위로 정합니다.',
            collisionPadding:
                '뷰포트 끝과 표면 사이에 남길 최소 여백을 픽셀 단위로 정합니다. 화면 끝에 놓인 트리거에서 열어도 표면이 뷰포트 끝에 붙지 않게 합니다.',
        },
    },
}
