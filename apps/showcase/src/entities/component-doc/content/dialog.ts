import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '현재 화면 위에 모달 표면을 띄워 입력이나 확인을 받는 대화상자입니다.',
    description: [
        'Radix `Dialog`를 감싼 합성 컴포넌트입니다. `Dialog`가 열림 상태를 갖고, `DialogTrigger`가 열며, `DialogContent`가 포털 · 배경(overlay) · 표면을 그립니다.',
        '표면에는 바깥 패딩이 없습니다. `DialogHeader`(`p-4`, 아래 선, 기본 닫기 버튼이 있으면 줄 끝 쪽 `pe-11`로 `44px`를 비워 긴 제목이 버튼 아래로 들어가지 않음)와 `DialogFooter`(`p-3`, 위 선, 옅은 배경)가 각자 패딩을 가지므로 구분선이 표면 좌우 끝까지 닿습니다. 본문 영역에는 직접 `p-4`를 줍니다.',
        '표면 폭은 `max-w-md`이고 자동 여백(`fixed inset-0 m-auto h-fit`)으로 화면 가운데에 놓여 `1px` 테두리와 글자가 반 픽셀 위치에서 번지지 않습니다. 높이는 `100dvh - 2rem`을 넘지 않고, 좌우에 `16px` 이상 여백이 남습니다.',
        '`DialogContent`는 표면 끝 쪽(LTR 오른쪽 · RTL 왼쪽) 위에 `24px` 기본 닫기 버튼(접근성 이름은 기본 `닫기`)을 그립니다. 굵은 포인터에서는 이 버튼의 터치 영역이 `44px`로 넓어집니다.',
    ],
    usageNotes: [
        '폼을 담을 때는 `DialogContent` 바로 안에 `<form>`을 두고 그 안에 `DialogHeader`, 본문, `DialogFooter`를 차례로 놓습니다. 실행 버튼은 `type="submit"`으로 둡니다.',
        '`DialogFooter`는 `640px` 미만에서 세로로 쌓이고(나중에 쓴 실행 버튼이 위), 그 이상에서는 오른쪽 정렬 가로 배치(취소 왼쪽, 실행 오른쪽)가 됩니다. 푸터 버튼은 `size="sm"`으로 높이를 맞춥니다.',
        '제출한 뒤 닫으려면 `open` · `onOpenChange`로 열림 상태를 직접 제어합니다. 취소 버튼은 `DialogClose asChild`로 감싸면 상태 코드 없이 닫힙니다.',
        '되돌릴 수 없는 삭제의 2차 확인에는 `Dialog` 대신 `AlertDialog`를 씁니다.',
    ],
    accessibility: [
        '열리면 포커스가 표면 안으로 옮겨지고 `Tab` 이동이 표면 안에서만 돕니다. `Escape`나 배경 클릭으로 닫힙니다.',
        '닫히면 연 요소로 포커스가 돌아옵니다. `DialogTrigger` 없이 `open` 상태만으로 연 경우에도 열기 직전에 포커스가 있던 요소로 돌려주며, `onCloseAutoFocus`에서 `preventDefault`를 호출하면 이 동작을 하지 않습니다.',
        '`DialogTitle`과 `DialogDescription`이 대화상자의 접근성 이름과 설명으로 연결되므로 둘 다 둡니다.',
    ],
    props: {
        DialogContent: {
            hasCloseButton: '`false`이면 표면 끝 쪽 위의 기본 닫기 버튼을 그리지 않습니다. 헤더에 직접 닫기 셀을 둘 때 끕니다.',
            labels: '닫기 버튼의 접근성 이름(`close`, 기본 `닫기`)을 바꿉니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
        },
    },
}
