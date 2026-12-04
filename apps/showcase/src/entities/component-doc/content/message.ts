import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '작성자와 시각 헤더 아래에 말풍선 본문과 선택적 하단 영역을 묶은 대화 메시지 한 건입니다.',
    description: [
        '`Message`는 세로로 쌓이는 `article`(간격 `gap-1`)이며 위에서부터 헤더, `Bubble`, 선택적 `footer` 순서입니다. 헤더는 왼쪽에 `author`(`500` 굵기, `foreground`), 오른쪽에 `timestamp`를 `font-mono tabular-nums`로 놓습니다.',
        '본문(`children`)은 `Bubble` 안에 들어가며 `roleVariant`가 그대로 `Bubble`에 전달됩니다. 기본값은 `assistant`이고, `user` · `system`이 있습니다.',
        '`footer`를 넘기면 본문 아래에 가로 정렬(`flex items-center gap-1.5`) 영역이 생겨 `Badge`, `Marker`, 링크 같은 보조 요소를 한 줄로 놓을 수 있습니다. Server Component입니다.',
    ],
    usageNotes: [
        '`timestamp`는 `02:01:15`처럼 모노스페이스에서 자리가 흔들리지 않는 문자열로 넘깁니다. 포맷팅은 호출하는 쪽에서 합니다.',
        '본문에 코드 블록이나 목록처럼 여러 요소를 넣을 때는 `children` 안에서 `flex flex-col gap-2`로 묶습니다.',
        '`Message`는 폭이나 정렬을 정하지 않습니다. 좌우 정렬과 최대 폭은 `className`이나 부모 레이아웃에서 줍니다.',
        '여러 메시지를 스크롤 영역에 담을 때는 `MessageScroller` 안에 `Message`를 나열합니다.',
    ],
    accessibility: [
        '루트가 `article` 요소라 메시지 한 건이 독립 콘텐츠 단위로 노출됩니다. 시각은 `time` 요소로 렌더링되지만 `datetime` 속성은 컴포넌트가 설정하지 않습니다.',
    ],
    props: {
        Message: {
            author: '헤더 왼쪽에 표시할 작성자 이름입니다.',
            timestamp: '헤더 오른쪽에 `font-mono tabular-nums`로 표시할 시각 문구입니다.',
            roleVariant:
                '안쪽 `Bubble`의 표면을 고릅니다. `user`는 `bg-muted`, `assistant`는 `bg-card`, `system`은 `signal` 왼쪽 선과 모노스페이스 보조 글자입니다.',
            children: '`Bubble` 안에 들어가는 메시지 본문입니다.',
            footer: '본문 아래에 가로로 놓을 보조 요소이며, 넘기지 않으면 영역 자체를 그리지 않습니다.',
            className: '`article` 루트에 병합할 클래스이며, 폭 제한이나 정렬을 줄 때 씁니다.',
        },
    },
}
