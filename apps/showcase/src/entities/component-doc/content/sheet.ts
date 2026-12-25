import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '화면 네 가장자리 중 한쪽에서 밀려 나오는 모달 보조 패널입니다.',
    description: [
        'Radix `Dialog`를 기반으로 한 슬라이드 패널입니다. `Sheet`가 열림 상태를 갖고, `SheetTrigger`가 열며, `SheetContent`가 포털 · 배경(overlay) · 표면을 그립니다. `SheetClose`로 감싼 요소는 누르면 닫습니다.',
        '`side`가 나오는 방향을 정합니다. `right` · `left`는 화면 전체 높이에 폭 `320px`(`w-80`, 최대 `90vw`), `top` · `bottom`은 화면 전폭에 높이 최대 `85dvh`이며, 화면 안쪽을 향한 한 변에만 선을 그립니다. 방향은 `data-side` 속성으로도 붙습니다.',
        '`SheetHeader`(`p-4`, 아래 선)에 `SheetTitle` · `SheetDescription`을 두고, `SheetFooter`(`p-3`, 위 선, 옅은 배경)에 버튼을 오른쪽 정렬로 둡니다. 푸터는 `mt-auto`라 좌우 시트에서 표면 맨 아래에 붙습니다.',
        '기본으로 표면 끝 쪽(LTR 오른쪽 · RTL 왼쪽) 위에 `24px` 닫기 버튼(접근성 이름은 기본 `닫기`)을 그리고, 굵은 포인터에서는 이 버튼의 터치 영역이 `44px`로 넓어집니다. 이때 `SheetHeader`는 끝 쪽 패딩을 `44px`(`pe-11`)로 늘려 긴 제목이 버튼 밑으로 들어가지 않게 합니다. `hasCloseButton={false}`이면 버튼을 그리지 않고 헤더 끝 쪽 패딩도 `16px`로 돌아갑니다(표면의 `data-has-close-button`).',
    ],
    usageNotes: [
        '목록에서 고른 항목의 상세 · 설정 같은 보조 패널과 모바일 사이드바 드로어에 씁니다. 화면 가운데에 띄우는 입력 폼은 `Dialog`, 끌어내려 닫는 하단 패널은 `Drawer`를 씁니다.',
        '고정 높이 바 헤더를 쓰는 시트는 `hasCloseButton={false}`로 기본 버튼을 끄고, 헤더에 `SheetClose asChild` + `Button size="bar-icon"` 닫기 셀을 둡니다(`Sidebar`의 모바일 시트).',
        '본문이 길면 헤더와 푸터 사이 영역에 `overflow-y-auto`나 `ScrollArea`(`flex-1`)를 줘서 본문만 스크롤되게 합니다.',
        '아이콘 버튼 트리거에 툴팁을 함께 달 때는 `TooltipTrigger asChild` 안에 `SheetTrigger asChild`를 겹쳐 하나의 버튼에 둘을 연결합니다.',
    ],
    accessibility: [
        '열리면 포커스가 표면 안으로 옮겨지고 `Tab` 이동이 표면 안에서만 돕니다. `Escape`나 배경 클릭으로 닫힙니다.',
        '닫히면 연 요소로 포커스가 돌아옵니다. `SheetTrigger` 없이 `open` 상태만으로 연 경우에도 `useOpenerFocus`가 열기 직전에 포커스가 있던 요소로 돌려줍니다.',
        '`SheetTitle`과 `SheetDescription`이 대화상자의 접근성 이름과 설명으로 연결되므로 둘 다 둡니다. 바 헤더를 직접 만들 때도 `SheetTitle`을 헤더 안에 둡니다.',
        '기본 닫기 버튼을 끄고 직접 만든 아이콘 닫기 버튼에는 `aria-label`을 붙입니다.',
    ],
    props: {
        SheetContent: {
            side: '표면이 나오는 화면 가장자리를 정합니다. `right` · `left`는 전체 높이의 세로 패널, `top` · `bottom`은 전폭의 가로 패널입니다.',
            hasCloseButton: '`false`이면 표면 끝 쪽 위의 기본 닫기 버튼을 그리지 않습니다. 헤더에 바 높이 닫기 셀을 직접 둘 때 끕니다.',
            labels: '닫기 버튼의 접근성 이름(`close`, 기본 `닫기`)을 바꿉니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
        },
    },
}
