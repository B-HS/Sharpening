import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '본문 헤딩의 문서 위치를 뷰포트 오른쪽 가장자리에 짧은 막대로 표시하고, 누르면 그 헤딩으로 이동하는 스크롤바 목차입니다.',
    description: [
        '`@sharpening/scrollbar-toc`의 `createScrollbarToc`(`@sharpening/scrollbar-toc/dom`)로 인디케이터를 만들고, 효과 정리 때 `destroy`로 지우는 래퍼입니다. 컴포넌트 자체는 `null`을 렌더링하고, 항목을 모두 담은 인디케이터 요소(`div[data-slot="scrollbar-toc"]`, `position: fixed`) 하나를 `document.body`에 직접 붙입니다.',
        '항목은 `button[type="button"][data-bscroll-toc="true"][data-heading-level="1".."6"]`이고 텍스트는 앞뒤 공백을 다듬은 헤딩 텍스트입니다. 텍스트가 없거나 상자를 그리지 않는(`display: none`, `hidden`) 헤딩은 항목을 만들지 않습니다. 접힌 상태에서는 높이 `2px` 막대(폭 `h1` `18px`, `h2` `14px`, `h3` `10px`, 그 외 `12px`)이고, 레일(`data-slot="scrollbar-toc-rail"`)이나 전역 스크롤바 트랙, 어느 항목에든 포인터를 올리거나 항목에 키보드 포커스가 오면 모든 항목이 `168x22px` 라벨로 펼쳐집니다. 막대에 정확히 닿지 않아도 레일 위에 포인터를 올리면 목차가 보입니다.',
        '접힌 막대의 위쪽 끝은 그 헤딩으로 이동했을 때 전역 스크롤바(`VirtualScroll mode="window"`) 썸의 위쪽 끝이 놓이는 자리입니다. 막대와 썸은 같은 트랙(`scrollOffset + 4px`부터 뷰포트 아래 끝 `4px` 위까지, 썸 최소 길이 `28px`)을 쓰므로, 스크롤하다 썸의 위쪽 끝이 막대를 지나는 순간 그 막대가 활성이 됩니다. 위쪽 끝이 `6px`보다 가까운 막대는 위 막대를 그대로 두고 아래 막대를 `6px` 아래로 밉니다. 끝까지 스크롤해도 닿지 못하는 헤딩의 막대는 같은 비율로 이어진 자리, 곧 문서 끝에 멈춘 썸의 안쪽에 놓입니다.',
        '펼친 라벨은 막대와 따로 배치합니다. 라벨은 자기 막대의 세로 가운데에 맞고, 겹칠 라벨은 `4px` 간격으로 쌓아 막대들에서 가장 덜 움직이는 자리에 두며 트랙 밖으로 나가지 않습니다. 항목은 막대 자리에 고정되고, 펼칠 때 `--scrollbar-toc-label-offset`만큼 `translate`로 옮겨집니다.',
        '펼친 라벨이 트랙에 다 들어가지 않으면 트랙 위에서 서로 가장 가까운 이웃 둘을 인디케이터 하나로 포개기를 다 들어갈 때까지 반복합니다(거리가 같으면 문서 앞쪽부터). 포갠 인디케이터는 포갠 헤딩 중 문서에서 가장 앞선 헤딩의 라벨을 쓰고 누르면 그 헤딩으로 이동하며, 포갠 헤딩 수를 `data-heading-count`로 노출하고 그중 하나가 현재 위치이면 활성입니다. 다 들어가는 문서는 포개지 않습니다.',
        '항목을 누르면 그 시점의 헤딩 위치에서 `scrollOffset`을 뺀 곳(최대 스크롤로 제한)으로 `window.scrollTo` 합니다. `prefers-reduced-motion: reduce`이면 즉시(`instant`), 아니면 부드럽게(`smooth`) 이동합니다. 기준선(`scrollOffset`)을 지난 마지막 헤딩이 활성 항목이 되어 `data-active="true"`와 `aria-current="location"`을 받고, 스크롤 중에는 React 상태 없이 DOM 속성만 바꿉니다.',
        '컨테이너 · 문서 · `body` 크기 변화(`ResizeObserver`), 컨테이너 내용 변화(`MutationObserver`), 창 `resize`가 있으면 다음 프레임에 인디케이터를 다시 그립니다. 다시 그릴 때마다 `containerRef`와 `containerSelector`로 컨테이너를 새로 찾으므로, 본문 요소가 교체되거나 나중에 나타나도 새 요소의 헤딩을 그립니다. 문서가 스크롤되지 않으면(최대 스크롤 `0`) 인디케이터를 그리지 않습니다.',
    ],
    usageNotes: [
        '`scrollOffset`은 넘기지 않는 것이 기본입니다. 넘기지 않으면 `html`의 `scroll-padding-block-start` 계산값을 읽어 쓰므로, 클릭 이동 위치가 해시 이동 · 키보드 포커스 이동과 같은 기준(고정 헤더 바로 아래)에 놓입니다. `@sharpening/css/reset`은 이 값을 주 헤더 높이(모바일 `40px`, `md` 이상 `44px`)로 두고, `md` 이상에서 `data-sticky-chrome="sub-bar"`인 고정 보조 헤더가 문서에 있으면 보조 헤더 높이(`40px`)를 더합니다.',
        '`scrollOffset`을 직접 넘길 때는 양수로, 고정 헤더 높이 합을 줍니다. 이 값이 클릭 이동 위치와 활성 판정 기준선을 정하고, 인디케이터 트랙은 그보다 `4px` 아래에서 시작합니다. 전역 스크롤바의 트랙은 `html`의 `scroll-padding-block-start`에서 시작하므로, 다른 값을 넘기면 막대와 썸의 위치가 어긋납니다. 클릭하면 헤딩 요소의 상단이 기준선에 오므로, 바 안에 놓인 헤딩은 헤딩 요소가 바 높이를 채우게 합니다.',
        '인디케이터는 뷰포트 오른쪽 `rightOffset` + 최대 폭 `18px` 띠를 화면 전체 높이로 차지합니다. 문서(`html`)가 오른쪽에서 왼쪽으로 쓰는 방향(`dir="rtl"`)이면 같은 띠가 왼쪽에 놓입니다. 풀블리드 화면에서는 `lg` 이상에서 본문 행의 마지막 열로 전체 높이의 레일(`data-slot="scrollbar-toc-rail"`, `w-10 border-s border-border bg-sidebar`, `aria-hidden`)을 두어 본문 컨트롤과 겹치지 않게 합니다. 이 레일이 라벨을 펼치는 포인터 영역이므로 `data-slot`을 빠뜨리지 않습니다.',
        '한 화면에 인스턴스를 둘 이상 두면 인디케이터가 같은 오른쪽 띠에 섞이고, 레일이나 한 항목에 포인터를 올리면 모든 인스턴스의 라벨이 함께 펼쳐집니다. 두 번째 인스턴스가 필요하면 `rightOffset`을 달리하고 필요할 때만 마운트합니다.',
        '인디케이터는 헤딩의 문서 위치로 계산하므로, 헤딩을 내부 스크롤 영역(`overflow-auto`) 안에 두지 않고 문서 흐름 안에 둡니다.',
        '본문을 바꾸었는데 문서 높이가 그대로라 관찰자가 감지하지 못하는 경우에는 `contentKey`를 바꾸어 다시 조립하게 합니다.',
    ],
    accessibility: [
        '항목은 네이티브 `<button type="button">`이고 접근성 이름은 헤딩 텍스트입니다. 포갠 인디케이터의 이름은 포갠 헤딩 중 문서에서 가장 앞선 헤딩의 텍스트입니다. 활성 항목에는 `aria-current="location"`이 붙습니다.',
        '인디케이터 요소는 `document.body` 끝에 붙으므로 키보드 포커스 순서에서 페이지 내용 뒤에 오고, 항목은 트랙 위에서 아래 순서입니다. 항목에 키보드 포커스가 오면 모든 라벨이 펼쳐지고, 포커스 항목은 테두리 색(`--sp-ring`) 한 줄로 표시됩니다.',
        '뷰포트 폭 `1023px` 이하와 굵은 포인터(`pointer: coarse`, 터치) 기기에서는 CSS(`display: none`)로 숨어 포커스를 받지 않습니다. `2px` 막대는 `44px` 터치 영역을 둘 수 없기 때문입니다.',
    ],
    props: {
        ScrollbarToc: {
            containerSelector: '헤딩을 찾을 컨테이너의 CSS 선택자로, `containerRef`가 비어 있을 때 `document.querySelector`로 찾습니다.',
            containerRef: '헤딩을 찾을 컨테이너 요소를 직접 가리키며, 값이 있으면 `containerSelector`보다 우선합니다.',
            scrollOffset:
                '클릭 이동 뒤 헤딩 상단이 놓일 뷰포트 위쪽 거리(px)로 활성 판정 기준선도 함께 정하며, 넘기지 않으면 `html`의 `scroll-padding-block-start` 계산값을 씁니다.',
            rightOffset: '인디케이터 항목을 뷰포트 오른쪽 끝(문서가 `dir="rtl"`이면 왼쪽 끝)에서 띄우는 거리(px)입니다.',
            buttonHeight: '펼친 라벨의 높이(px)로, 라벨이 서로 겹치지 않게 배치하는 기준이며 라벨이 트랙에 다 들어가지 않으면 이웃 항목을 포갭니다.',
            exceptLevel: '인디케이터에서 뺄 헤딩 수준 목록으로, 예를 들어 `[4, 5, 6]`이면 `h4`~`h6`을 건너뜁니다. `1`~`6` 밖의 값은 무시합니다.',
            contentKey: '값이 바뀌면 관찰자 감지와 상관없이 인디케이터를 강제로 다시 조립합니다.',
        },
    },
}
