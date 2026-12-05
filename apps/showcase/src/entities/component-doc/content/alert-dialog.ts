import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '되돌릴 수 없는 작업 직전에 취소와 실행 중 하나를 고르게 하는 모달 확인 대화상자입니다.',
    description: [
        'Radix `AlertDialog`를 감싼 합성 컴포넌트입니다. `AlertDialog`가 열림 상태를 갖고, `AlertDialogTrigger`가 열며, `AlertDialogContent`가 포털 · 배경(overlay) · 표면을 그립니다.',
        '표면에는 바깥 패딩이 없습니다. `AlertDialogHeader`(`p-4`, 아래 선)에 `AlertDialogTitle`과 `AlertDialogDescription`을, `AlertDialogFooter`(`p-3`, 위 선, 옅은 배경)에 `AlertDialogCancel`과 `AlertDialogAction`을 두므로 구분선이 표면 좌우 끝까지 닿습니다. 사이에 본문 영역을 넣을 때는 직접 `p-4`를 줍니다.',
        '`AlertDialogCancel`은 `ghost` `sm`, `AlertDialogAction`은 `destructive` `sm` 버튼 모양(`buttonVariants`)이 기본이고, 둘 다 누르면 대화상자를 닫습니다.',
        '`Dialog`와 달리 기본 닫기 버튼이 없고 배경을 눌러도 닫히지 않습니다. 표면 폭은 `max-w-md`이고 자동 여백(`fixed inset-0 m-auto h-fit`)으로 화면 가운데에 놓이며, 높이는 `100dvh - 2rem`을 넘지 않습니다.',
    ],
    usageNotes: [
        '파괴적 작업의 2차 확인에만 씁니다. 입력 폼이나 일반 대화상자는 `Dialog`를 씁니다.',
        '푸터에는 `AlertDialogCancel`을 먼저, `AlertDialogAction`을 나중에 씁니다. `640px` 미만에서는 세로로 쌓여 실행 버튼이 위에 오고, 그 이상에서는 오른쪽 정렬로 취소가 왼쪽, 실행이 오른쪽에 놓입니다.',
        '이름 입력 같은 추가 확인이 필요하면 `open` · `onOpenChange`로 열림 상태를 제어해 닫힐 때 입력을 비우고, 조건이 맞을 때까지 `AlertDialogAction`에 `disabled`를 줍니다.',
        '실행 결과로 트리거가 사라지거나 비활성이 되면(삭제 뒤 복구 버튼으로 바뀌는 경우) 닫힐 때 돌아갈 곳이 없어 포커스가 `body`로 떨어집니다. `AlertDialogContent`의 `onCloseAutoFocus`에서 `preventDefault`를 호출하고 대신 나타난 버튼에 포커스를 줍니다. 반대로 그 버튼이 트리거를 되살릴 때는 `flushSync`로 상태를 반영한 뒤 트리거에 포커스를 줍니다.',
        '바 안에서 여는 트리거는 `AlertDialogTrigger asChild`로 `Button size="bar"`를 감싸고, 이웃 셀과의 구분선은 한쪽(`border-s`)에만 둡니다.',
    ],
    accessibility: [
        '표면은 `role="alertdialog"`이고, 열리면 포커스가 실행 버튼이 아니라 `AlertDialogCancel`로 갑니다.',
        '`Tab` 이동은 표면 안에서만 돌고 `Escape`로 닫힙니다. 배경을 누르는 것으로는 닫히지 않습니다.',
        '닫히면 연 요소로 포커스가 돌아옵니다. `AlertDialogTrigger` 없이 `open` 상태만으로 연 경우에도 `useOpenerFocus`가 열기 직전에 포커스가 있던 요소로 돌려주며, `onCloseAutoFocus`에서 `preventDefault`를 호출하면 이 동작을 하지 않습니다.',
        '`AlertDialogTitle`과 `AlertDialogDescription`이 대화상자의 접근성 이름과 설명으로 연결되므로 둘 다 둡니다.',
    ],
    props: {},
}
