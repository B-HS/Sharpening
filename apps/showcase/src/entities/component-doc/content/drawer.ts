import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '화면 아래에서 올라오고 위쪽 손잡이를 끌어내려 닫을 수 있는 모달 하단 패널입니다.',
    description: [
        'Radix `Dialog`를 기반으로 한 하단 시트입니다. `Drawer`가 열림 상태를 갖고, `DrawerTrigger`가 열며, `DrawerContent`가 포털 · 배경(overlay) · 표면을 그립니다. `DrawerClose`로 감싼 요소는 누르면 닫습니다.',
        '`DrawerContent`는 화면 아래 전폭에 붙고(`fixed inset-x-0 bottom-0`) 높이는 `85dvh`를 넘지 않습니다. 위 선(`border-t`) 하나만 가지며, 맨 위에 `40px` × `4px` 손잡이 막대를, 끝 쪽(LTR 오른쪽 · RTL 왼쪽) 위에 `24px` 기본 닫기 버튼(접근성 이름은 기본 `닫기`)을 그립니다.',
        '손잡이 영역을 아래로 끌면 표면이 포인터를 따라 내려가고(`setPointerCapture`), 놓았을 때 `64px` 이상 내려갔으면 닫히며 그보다 짧으면 제자리로 돌아갑니다.',
        '`DrawerHeader`(`ps-4 pe-11 pb-3`, 아래 선)는 손잡이 영역 바로 아래에 이어지고 `DrawerTitle` · `DrawerDescription`을 담습니다. 끝 쪽 `44px`은 기본 닫기 버튼 자리라 긴 제목도 버튼 밑으로 들어가지 않고 줄바꿈됩니다. `DrawerFooter`(`p-3`, 위 선, 옅은 배경)는 버튼을 오른쪽에 모읍니다. 그 사이 본문 영역에는 직접 패딩을 줍니다.',
    ],
    usageNotes: [
        '아래에서 올라오는 패널에 씁니다. 왼쪽 · 오른쪽 · 위에서 여는 패널이나 끌어서 닫을 필요가 없는 패널은 `Sheet`를 씁니다.',
        '본문이 길 수 있으면 본문 영역에 `overflow-y-auto`를 줘서 표면이 `85dvh`에 닿았을 때 본문만 스크롤되게 합니다.',
        '`DrawerFooter` 버튼은 `size="sm"`으로 높이를 맞추고, 닫기만 하는 버튼은 `DrawerClose asChild`로 감쌉니다. 작업을 마친 뒤 닫으려면 `open` · `onOpenChange`로 열림 상태를 직접 제어합니다.',
        '바 안에서 여는 트리거는 `DrawerTrigger asChild`로 `Button size="bar"`를 감싸고, 이웃 셀과의 구분선은 한쪽에만 둡니다.',
    ],
    accessibility: [
        '열리면 포커스가 표면 안으로 옮겨지고 `Tab` 이동이 표면 안에서만 돕니다. `Escape`나 배경 클릭으로 닫힙니다.',
        '손잡이는 포인터 드래그 전용(막대는 `aria-hidden`)이므로 키보드와 스크린리더 사용자는 기본 닫기 버튼이나 `Escape`로 닫습니다.',
        '닫히면 연 요소로 포커스가 돌아옵니다. `DrawerTrigger` 없이 `open` 상태만으로 연 경우에도 `useOpenerFocus`가 열기 직전에 포커스가 있던 요소로 돌려줍니다.',
        '`DrawerTitle`과 `DrawerDescription`이 대화상자의 접근성 이름과 설명으로 연결되므로 둘 다 둡니다.',
    ],
    props: {
        DrawerContent: {
            labels: '닫기 버튼의 접근성 이름(`close`, 기본 `닫기`)을 바꿉니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
        },
    },
}
