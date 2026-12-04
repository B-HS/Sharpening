import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '트리거 옆에 떠서 짧은 정보나 작은 폼을 보여 주는 비모달 표면입니다.',
    description: [
        'Radix `Popover`를 감싼 합성 컴포넌트입니다. `Popover`가 열림 상태를 갖고, `PopoverTrigger`가 누르면 열고 닫으며, `PopoverContent`가 포털 안에 표면을 그립니다.',
        '`PopoverContent`는 폭 `288px`(`w-72`), `1px` `border-border` 테두리, 구조 반경(`rounded-none`), `text-xs` 글자에 포털 오버레이용 그림자(`shadow-lg`)를 가집니다. 기본으로 트리거 가운데에 맞추고(`align="center"`) 트리거에서 `4px` 떨어져 놓입니다.',
        '표면에는 바깥 패딩이 없습니다(`p-0`). 헤더 · 본문 · 푸터처럼 영역을 나누면 각 영역에 패딩을 줘서 구분선이 표면 좌우 끝까지 닿고, 영역 구분이 없는 짧은 내용은 `className="p-3"`으로 패딩을 줍니다.',
        '열고 닫힐 때 `sp-overlay-in` · `sp-overlay-out` 애니메이션이 붙습니다. 패키지는 별도의 닫기 컴포넌트를 export하지 않으므로, 표면 안 버튼으로 닫으려면 `open` · `onOpenChange`로 열림 상태를 제어합니다.',
    ],
    usageNotes: [
        '구분선이 있는 내용은 표면에 패딩을 더하지 않고 영역마다 `px-3 py-2.5` · `p-3`처럼 패딩을 줍니다. 표면에 `p-3`을 준 채 구분선을 넣으면 선이 좌우 끝에서 `12px`씩 떨어집니다.',
        '화면 끝에 놓인 트리거에서는 `align="end"`로 표면 끝을 트리거 끝에 맞춥니다.',
        '폭은 `className`(예: `w-80`)으로 바꿉니다. `380px` 화면에서도 표면이 뷰포트 안에 들어오는 폭을 씁니다.',
        '`Command`를 담을 때는 `PopoverContent`의 `onEscapeKeyDown`에서 검색어가 있는 동안 `preventDefault`해 `Escape`가 먼저 검색어를 지우게 합니다.',
    ],
    accessibility: [
        '`PopoverTrigger`에는 `aria-haspopup="dialog"`와 `aria-expanded`가 붙고, 열려 있는 동안 `aria-controls`로 표면을 가리킵니다.',
        '열리면 포커스가 표면 안으로 옮겨지고, `Escape`로 닫으면 트리거로 돌아옵니다.',
        '비모달 표면이라 바깥을 누르면 닫히면서 누른 곳으로 포커스가 넘어갑니다(빈 곳이면 `body`).',
    ],
    props: {
        PopoverContent: {
            align: '트리거와 맞출 기준을 정합니다. `start`는 시작 끝, `center`는 가운데, `end`는 끝을 트리거의 같은 쪽에 맞춥니다.',
            sideOffset: '트리거와 표면 사이 간격을 픽셀 단위로 정합니다.',
            collisionPadding:
                '뷰포트 끝과 표면 사이에 남길 최소 여백을 픽셀 단위로 정합니다. 화면 끝에 놓인 트리거에서 열어도 표면이 뷰포트 끝에 붙지 않게 합니다.',
        },
    },
}
