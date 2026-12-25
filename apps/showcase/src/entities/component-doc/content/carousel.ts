import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '여러 프레임 중 하나만 보여 주고 이전 · 다음 버튼과 좌우 방향키로 넘기는 캐러셀입니다.',
    description: [
        '`Carousel`은 `slides` 배열에서 현재 인덱스의 슬라이드 하나만 렌더링하는 클라이언트 컴포넌트입니다. 슬라이드는 `{ id, label, content }`이고 `content`는 어떤 노드든 넣을 수 있습니다.',
        '구조는 위쪽 슬라이드 영역과 아래쪽 `36px`(`h-9`) 푸터입니다. 바깥은 `1px` 테두리와 `bg-card`를 가진 컨테이너이고, 푸터는 위쪽 선을 가지며 왼쪽에 `01 / 03 · 라벨` 형식의 위치 표시(`font-mono tabular-nums`), 오른쪽에 `24px` 이전 · 다음 아이콘 버튼을 둡니다.',
        '이동은 순환합니다. 마지막 슬라이드에서 다음을 누르면 첫 슬라이드로, 첫 슬라이드에서 이전을 누르면 마지막 슬라이드로 갑니다. `slides`가 줄어 현재 인덱스가 범위를 넘으면 마지막 슬라이드로 보정하고, `slides`가 비어 있으면 아무것도 렌더링하지 않습니다.',
        '굵은 포인터(터치) 환경에서는 두 버튼이 `44px` 터치 영역을 가지도록 넓어지고 버튼 사이 간격이 `20px`로 벌어져 히트 영역이 겹치지 않습니다.',
    ],
    usageNotes: [
        '`Carousel`은 현재 슬라이드의 높이대로 늘어나므로 슬라이드마다 높이가 다르면 넘길 때 컨테이너 높이가 달라집니다. 슬라이드 안쪽에 같은 고정 높이를 주면 위치가 흔들리지 않습니다.',
        '`label`은 푸터의 위치 표시와 슬라이드 그룹의 접근성 이름에 함께 쓰입니다. 짧고 슬라이드끼리 구분되는 이름으로 씁니다.',
        '슬라이드 영역에는 안쪽 패딩이 없습니다. 슬라이드 `content` 안에서 `p-3` 같은 패딩을 직접 줍니다.',
        '한 화면에 `Carousel`을 여러 개 둘 때는 `ariaLabel`을 서로 다르게 줍니다.',
    ],
    accessibility: [
        '루트는 `role="region"`에 `aria-roledescription`(기본 `carousel`)을 가지고 `ariaLabel`(기본 `프레임 캐러셀`)이 이름이 됩니다. 현재 슬라이드는 `role="group"`, `aria-roledescription`(기본 `slide`), `aria-label`을 슬라이드 `label`로 가집니다.',
        '루트가 `tabIndex={0}`이라 `Tab`으로 포커스할 수 있고, 포커스된 상태에서 `ArrowLeft`는 이전, `ArrowRight`는 다음 슬라이드로 넘깁니다. 포커스는 `1px` 테두리 색 전환(`focus-visible:border-ring`)으로 표시됩니다.',
        '이전 · 다음 버튼은 접근성 이름이 기본 `이전 슬라이드` · `다음 슬라이드`인 네이티브 버튼입니다.',
    ],
    props: {
        Carousel: {
            slides: '순서대로 넘겨 볼 슬라이드 배열입니다. 각 항목은 고유한 `id`, 위치 표시와 접근성 이름에 쓰는 `label`, 화면에 그릴 `content`를 가지며 비어 있으면 컴포넌트가 아무것도 그리지 않습니다.',
            ariaLabel:
                '캐러셀 영역(`role="region"`)의 접근성 이름입니다. 같은 화면에 여러 개를 둘 때 서로 구분되도록 바꿉니다. 기본 이름은 `프레임 캐러셀`입니다.',
            labels: '영역 이름(`ariaLabel`), 역할 설명(`roleDescription` · `slideRoleDescription`), 이동 버튼 이름(`previousSlide` · `nextSlide`)을 바꿉니다. `ariaLabel` 속성을 함께 넘기면 그 속성을 씁니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '루트 컨테이너에 합쳐질 클래스입니다. 기본은 세로 `flex`에 `1px` 테두리와 `bg-card`입니다.',
        },
    },
}
