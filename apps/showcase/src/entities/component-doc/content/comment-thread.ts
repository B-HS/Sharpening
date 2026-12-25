import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '댓글 작성 · 인라인 수정 · 삭제 확인 · 비밀글 마스킹을 갖춘 댓글 스레드입니다.',
    description: [
        '게시글 · 문서 · 배포 기록 아래에 의견을 주고받는 영역을 둘 때 씁니다. `use client` 컴포넌트이며, 외곽 `section`은 `border border-border bg-card p-0`이고 영역마다 자기 패딩과 아래 선을 가집니다.',
        '맨 위는 `40px`(`h-10`) 헤더로 `댓글` 제목과 `tabular-nums` 댓글 수를 보입니다. 그 아래 작성 영역은 `isAuthenticated`이면 3줄 `Textarea`와, 그 아래 따로 놓인 액션 행(`비밀글` `Checkbox`, `댓글 작성` 버튼)으로 이루어지고, 아니면 로그인 안내 문구와 `signInSlot` 또는 기본 `로그인` 버튼을 보입니다.',
        '댓글 행은 `32px` `Avatar`(이미지가 없으면 이름 이니셜), 이름, 모노 작성 시각, 비밀글이면 자물쇠 `Badge`, 본문으로 이루어집니다. 작성자 본인(`currentUserId`와 `userId`가 같은 댓글)에게만 `댓글 수정` · `댓글 삭제` `icon-xs` 버튼이 보입니다.',
        '수정을 누르면 본문 자리에 `Textarea`와 비밀글 체크박스, `취소` · `수정` 버튼이 나타나 그 자리에서 고칩니다. 삭제를 누르면 `AlertDialog`로 한 번 더 확인합니다. 작성자가 아닌 사용자에게는 비밀글 본문 대신 `비밀글입니다.`가 보입니다.',
        '댓글이 없으면 `Empty` 빈 상태를 보입니다. 빈 상태는 `flex-1`이라 루트에 높이를 주면 남는 높이를 채우고 문구가 가운데 놓입니다. `isLazy`이면 처음에는 `댓글 영역을 불러오는 중입니다...` 문구만 그리고, 섹션이 화면에 `10%` 이상 들어오면(`IntersectionObserver`) 목록을 그립니다.',
    ],
    usageNotes: [
        '댓글 목록 상태는 사용처가 가집니다. 컴포넌트는 `onCreateComment` · `onUpdateComment` · `onDeleteComment`로 앞뒤 공백을 지운 본문과 비밀글 여부, 대상 `id`만 알려 주므로, 사용처가 목록을 갱신해 `comments`로 다시 내려 줍니다.',
        '작성 콜백을 부른 직후 입력란과 비밀글 체크가 비워집니다. 서버 요청이 진행되는 동안 `isSubmitting`을 `true`로 두면 입력과 버튼이 비활성화되고 버튼 문구가 `작성 중...`으로 바뀝니다.',
        '본문이 공백뿐이면 `댓글 작성`과 `수정` 버튼이 비활성화됩니다.',
        '작성자의 수정 · 삭제 버튼 묶음은 굵은 포인터에서 `COARSE_POINTER_ICON_XS_ROW_GAP`(`gap-5`, `20px`)으로 벌어져 두 버튼의 `44px` 터치 영역이 겹치지 않습니다.',
        '비밀글 마스킹은 화면 표시만 바꿉니다. 작성자가 아닌 사용자에게 비밀글 본문을 보내지 않는 일은 서버가 맡아야 합니다.',
    ],
    accessibility: [
        '아이콘 전용 수정 · 삭제 버튼의 접근성 이름은 기본 `댓글 수정` · `댓글 삭제`입니다.',
        '`비밀글` 체크박스는 문구와 함께 `label`로 감싸져 있어 문구를 눌러도 선택이 바뀝니다.',
        '삭제 확인은 `AlertDialog`로 열립니다. 닫히면 열기 직전에 포커스가 있던 요소가 아직 화면에 있는 경우 그 요소로 포커스가 돌아옵니다.',
    ],
    props: {
        CommentThread: {
            comments: '표시할 댓글 목록이며, 헤더의 댓글 수도 이 길이입니다.',
            currentUserId: '현재 사용자 id입니다. 같은 `userId`를 가진 댓글에 수정 · 삭제 버튼이 보이고 비밀글 본문이 보입니다.',
            isAuthenticated: '`false`이면 작성 영역 대신 로그인 안내와 로그인 버튼을 보입니다.',
            isLazy: '`true`이면 섹션이 화면에 들어올 때까지 목록 대신 불러오는 중 문구를 그립니다.',
            isSubmitting: '`true`이면 작성 입력과 체크박스, 버튼을 비활성화하고 버튼 문구를 `작성 중...`으로 바꿉니다.',
            signInSlot: '비로그인 상태에서 기본 `로그인` 버튼 대신 그릴 요소입니다.',
            onCreateComment:
                '`댓글 작성`을 누르면 앞뒤 공백을 지운 `body`와 `isSecret`을 받아 호출됩니다. 없으면 작성해도 아무 일도 일어나지 않습니다.',
            onUpdateComment: '인라인 수정에서 `수정`을 누르면 댓글 `id`와 고친 `body` · `isSecret`을 받아 호출됩니다.',
            onDeleteComment: '삭제 확인 대화상자에서 `삭제`를 누르면 댓글 `id`를 받아 호출됩니다.',
            onRequestSignIn: '비로그인 상태의 기본 `로그인` 버튼을 누르면 호출됩니다. `signInSlot`을 주면 쓰이지 않습니다.',
            labels: "제목, 작성 폼, 빈 상태, 수정 · 삭제 버튼과 삭제 확인의 문구(`title` · `submit` · `deleteTitle` 등)를 바꿉니다. 이름 목록은 `SharpeningLabels['commentThread']`에 있습니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.",
            className: '외곽 `section`에 클래스를 더합니다. 패널 안에 넣을 때 테두리를 조정하는 데 씁니다.',
        },
    },
}
