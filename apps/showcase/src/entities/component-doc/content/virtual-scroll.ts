import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '네이티브 스크롤 위에 자동 숨김 오버레이 스크롤바와 마우스 드래그 스와이프 · 관성 · 휠 가로 변환을 얹는 스크롤 컨테이너입니다.',
    description: [
        '`children`을 감싸면 `container` 모드로 자체 뷰포트(`data-slot="virtual-scroll-viewport"`)를 만들고, `children` 없이 두면 `window` 모드로 문서 전체 스크롤에 고정 위치 트랙만 붙입니다. 실제 스크롤은 브라우저 네이티브 스크롤이고, 네이티브 스크롤바는 숨긴 채(`[scrollbar-width:none]`) 오버레이 트랙(`virtual-scroll-track-x` · `virtual-scroll-track-y`)과 썸(`virtual-scroll-thumb-x` · `virtual-scroll-thumb-y`)을 그립니다.',
        '`orientation`은 `vertical` · `horizontal` · `both` 중 하나로 스크롤 축과 트랙을 정합니다. 썸은 끌어서 스크롤하고, 트랙의 빈 곳을 누르면 그 비율 위치로 부드럽게 이동합니다. 썸의 최소 길이는 `28px`이고 트랙 양 끝 `4px` 안쪽을 움직입니다. `window` 모드의 세로 트랙은 `html`의 `scroll-padding-top` 계산값(`@sharpening/css/reset`이 두는 고정 헤더 · 고정 서브 바 높이)에서 시작해, 썸이 고정 크롬을 덮지 않고 `ScrollbarToc` 막대와 같은 트랙을 씁니다. `both`에서는 세로 트랙이 아래쪽 `10px`, 가로 트랙이 오른쪽 `10px`을 비워 두 썸이 오른쪽 아래 모서리에서 겹치지 않습니다.',
        '가로 축이 있는 `container` 모드에서는 마우스로 뷰포트를 끌어 스크롤할 수 있습니다. `4px` 데드존을 넘으면 포인터를 캡처하고 `data-dragging="true"`가 되며, 손을 떼면 `requestAnimationFrame` 기반 지수 마찰 감쇠로 관성 이동합니다. 드래그 직후의 클릭 한 번은 억제됩니다. 터치 포인터와 `input` · `textarea` · `select` · `[contenteditable="true"]` 안에서 시작한 포인터는 이 경로에 들어가지 않고 네이티브 스크롤로 통과합니다.',
        '가로 스크롤 영역 위의 세로 휠 입력은 가로 이동으로 바뀌고, 좌우 끝에 닿은 뒤에는 문서 세로 스크롤로 넘어갑니다. 스크롤 · 드래그 · 관성 중에는 React 상태를 바꾸지 않고 썸의 `transform`과 트랙의 `data-visible`만 직접 갱신합니다.',
    ],
    usageNotes: [
        '`window` 모드 인스턴스는 앱에 한 벌만 둡니다. 이 쇼케이스는 `AppProviders`에서 이미 `<VirtualScroll mode="window" orientation="vertical" />`를 마운트하고 있으므로 화면 코드에서 다시 마운트하지 않습니다.',
        '세로 · 양방향 컨테이너는 넘침이 생기도록 `viewportClassName`에 고정 높이(예: `h-48`)를 줍니다. 루트(`className`)는 `relative min-w-0`이라 트랙이 루트 기준으로 놓입니다.',
        '가로 레일 안의 카드처럼 드래그 대상이 되는 항목에는 `select-none`을 주어 끄는 동안 글자가 선택되지 않게 합니다.',
        '`alwaysVisible`이면 내용이 넘치지 않아도 뷰포트에 스크롤바 자리(가로 `pb-3`, 세로 `pr-3`, `12px`)를 예약하므로, 레이아웃이 그만큼 줄어드는 것을 감안합니다. 넘치지 않으면 트랙 자체는 표시되지 않습니다.',
        '컨테이너 모드의 가로 스크롤은 뷰포트의 쓰기 방향을 따릅니다. `dir="rtl"`에서는 `scrollLeft`가 `-max ~ 0`이고 썸이 오른쪽 끝에서 시작합니다. 방향을 고정해야 하는 내용(코드)은 `VirtualScroll`을 감싼 요소에 `dir="ltr"`을 줍니다.',
        '`prefers-reduced-motion: reduce`에서는 관성 이동을 시작하지 않고, 휠 변환은 가속 없이 `scrollLeft`에 `deltaY`를 그대로 더합니다.',
    ],
    accessibility: [
        '스크롤은 브라우저 네이티브 스크롤이라 키보드 · 보조 기술의 기본 스크롤 동작을 막지 않습니다. 오버레이 트랙과 썸은 포인터 전용 장식으로, 포커스를 받거나 역할(`role`)을 갖지 않습니다.',
        '컨테이너 뷰포트에는 `tabIndex`가 없으므로, 포커스 가능한 요소가 없는 내용을 키보드로 스크롤하게 하려면 사용처가 내용에 포커스 경로를 마련해야 합니다.',
    ],
    props: {
        VirtualScroll: {
            mode: '스크롤 대상을 정합니다. `container`는 자체 뷰포트를 만들어 `children`을 스크롤하고, `window`는 문서 전체 스크롤에 고정 위치 트랙만 붙이며, 생략하면 `children` 유무로 정해집니다.',
            orientation:
                '스크롤 축을 정합니다. `vertical`은 세로, `horizontal`은 가로 축만 트랙을 두고, `both`는 두 축 모두 스크롤하며 드래그 스와이프도 세로 이동을 따라갑니다.',
            alwaysVisible:
                '`true`이면 넘치는 축의 트랙을 자동 숨김 없이 항상 표시하고 뷰포트에 스크롤바 자리를 예약하며, `isAlwaysVisible`보다 우선합니다.',
            isAlwaysVisible: '`alwaysVisible`의 별칭으로, `alwaysVisible`을 주지 않았을 때만 쓰입니다.',
            hideDelayMs:
                '마지막 스크롤 · 드래그 · 휠 입력 뒤 트랙이 숨기까지 기다리는 시간(ms)이며, 포인터가 컨테이너나 트랙 위에 있는 동안에는 숨지 않습니다.',
            enableWheelHorizontal:
                '`true`이면 가로 축이 있는 컨테이너 위의 세로 휠 입력을 가로 스크롤로 바꾸고, 좌우 끝에 닿으면 문서 스크롤로 넘깁니다.',
            enableDragSwipe: '`true`이면 가로 축이 있는 컨테이너에서 마우스 드래그 스와이프와 관성 이동을 켜고 뷰포트 커서를 `grab`으로 바꿉니다.',
            friction: '관성 이동의 프레임당 속도 감쇠 계수로, `1`에 가까울수록 더 멀리 미끄러집니다.',
            targetRef:
                '`container` 모드에서 내부 뷰포트 대신 스크롤을 읽고 움직일 외부 요소를 가리킵니다. 크기가 그대로인 채 글만 바뀌는 요소(`textarea`)도 입력할 때와 포인터가 들어올 때 다시 잽니다.',
            viewportClassName: '`container` 모드의 뷰포트 요소에 더할 클래스로, 고정 높이나 내부 배치(`flex` 등)를 여기서 정합니다.',
            className: '루트 요소(`relative min-w-0`)에 더할 클래스로, 테두리 · 배경 · 바깥 배치를 정합니다.',
            children: '`container` 모드 뷰포트 안에서 스크롤될 내용이며, 넘기면 `mode`를 생략해도 `container` 모드가 됩니다.',
        },
    },
}
