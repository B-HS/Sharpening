import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '두 패널 사이의 구분선을 끌거나 방향키로 움직여 좌우 비율을 바꾸는 분할 컴포넌트입니다.',
    description: [
        '`ResizableSplit`은 `left`와 `right` 두 패널을 `defaultRatio`(기본 `50`)로 나누는 단일 컴포넌트입니다. 비율은 컴포넌트 안의 상태로만 유지되며 `defaultRatio`는 처음 값에만 쓰입니다. 비율은 항상 `20`에서 `80` 사이로 제한됩니다.',
        '구분선은 `1px`(`w-px`) 단일 두께의 `bg-border` 막대이고, 눈에 보이지 않는 `after:-inset-x-1.5` 가상 요소로 포인터 판정 폭만 넓힙니다. 포인터 캡처(`setPointerCapture`)를 써서 드래그 중 포인터가 구분선을 벗어나도 계속 따라갑니다. 호버 때는 `bg-ring`, 키보드 포커스 때는 `bg-signal`로 바뀝니다.',
        '`lg` 미만에서는 두 패널이 위아래(`flex-col`)로 쌓이고 구분선은 숨겨집니다. `lg` 이상에서만 좌우 분할(`lg:flex-row`)이 되며 왼쪽 패널 너비가 CSS 변수 `--sp-split-ratio`(`lg:basis-(--sp-split-ratio)`)로 정해집니다. 두 패널은 `min-w-0 overflow-hidden`이라 내용이 넘쳐도 분할선이 밀리지 않습니다.',
        '외곽 컨테이너에는 높이와 테두리가 없습니다. 높이와 외곽선은 `className`으로 지정하고, 내부 패널의 배경과 구분선도 사용하는 쪽이 정합니다. `use client` 컴포넌트입니다.',
    ],
    usageNotes: [
        '분할 핸들은 항상 `1px`(`w-px`) 단일 두께를 씁니다. `2px` · `4px` 같은 굵은 핸들로 바꾸지 않습니다.',
        '`lg` 미만에서는 구분선이 사라지고 패널이 위아래로 쌓이므로, 왼쪽 패널에 `border-b border-border lg:border-b-0`처럼 쌓였을 때만 아래 선이 생기게 해 이중 보더를 피합니다.',
        '분할 패널 안에 자체 스크롤(`MessageScroller`, `ScrollArea`)이 있는 워크벤치 화면에서는 데스크톱에서 외곽 높이를 `lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden`으로 묶어 화면 전체 스크롤이 이중으로 생기지 않게 합니다.',
        '`className`에 `min-h-0 flex-1`을 주어 부모 높이를 채우게 하는 구성이 `/examples/ai-workbench` 화면의 사용 방식입니다.',
    ],
    accessibility: [
        '구분선은 `role="separator"`, `aria-orientation="vertical"`, 접근성 이름(기본 `패널 크기 조절`)을 가지며 `tabIndex={0}`이라 `Tab`으로 포커스할 수 있습니다.',
        '`aria-valuenow`(반올림한 현재 비율), `aria-valuemin`(`20`), `aria-valuemax`(`80`)로 현재 비율을 스크린리더에 알립니다.',
        '구분선에 포커스가 있을 때 `ArrowLeft`와 `ArrowRight`가 비율을 `5`씩 줄이고 늘리며, `Home`은 최소(`20`), `End`는 최대(`80`)로 보냅니다. 이 키들은 기본 동작이 막혀 페이지 스크롤로 이어지지 않습니다.',
        '`lg` 미만에서는 구분선이 숨겨지므로(`hidden`) 포커스와 키보드 조작도 할 수 없고 패널은 위아래로 쌓입니다.',
    ],
    props: {
        ResizableSplit: {
            left: '구분선 왼쪽(`lg` 미만에서는 위쪽)에 렌더링할 패널 내용입니다.',
            right: '구분선 오른쪽(`lg` 미만에서는 아래쪽)에 렌더링할 패널 내용입니다.',
            defaultRatio: '처음 렌더링할 때 왼쪽 패널이 차지하는 비율(%)입니다. 이후 드래그와 키 조작으로 바뀌고 `20`에서 `80` 사이로 제한됩니다.',
            labels: '구분선의 접근성 이름(`handle`, 기본 `패널 크기 조절`)을 바꿉니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '분할 컨테이너에 더할 클래스입니다. 높이, 외곽선, 배경처럼 컨테이너 수준의 스타일을 여기서 지정합니다.',
        },
    },
}
