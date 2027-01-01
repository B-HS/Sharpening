import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '부모와 자식으로 이어진 작업을 접고 고를 수 있는 시간 표입니다.',
    description: [
        '`TraceWaterfall`은 `parentId`로 이어진 작업을 나무로 놓고, 작업마다 시작한 때와 걸린 시간을 막대로 그립니다. 형제는 시작한 순서입니다. 부모가 목록에 없는 작업은 맨 위에 놓입니다.',
        '열은 작업, 시간, 걸린 시간의 셋이고 한 행은 `28px`입니다. 왼쪽의 좁은 막대와 시간 막대는 같은 `tone`이라 서비스를 색으로 구별할 수 있습니다. 실패한 작업은 이름과 막대가 `destructive`입니다.',
        '보이는 행과 그 위아래 몇 줄만 그립니다. 그래서 높이를 부모나 `className`으로 정해야 하고, 넘치는 행은 안에서 스크롤합니다.',
    ],
    usageNotes: [
        '고른 작업의 자세한 내용은 `onSelect`로 받아 옆이나 아래 패널에 보입니다.',
        '`highlightedIds`를 넘기면 나머지 행이 흐려집니다. 찾은 작업을 보일 때 씁니다.',
        '짧고 바뀌지 않는 목록에는 Server Component인 `Trace`를 씁니다.',
        '바깥 테두리는 없습니다. 감싸는 패널이 선을 소유합니다.',
    ],
    accessibility: [
        '`treegrid`이며 행마다 깊이, 순서, 고름, 펼침을 알립니다.',
        '위아래 방향키로 행을 고르고, 왼쪽은 접기나 부모로 가기, 오른쪽은 펴기나 첫 자식으로 가기입니다. `Home`과 `End`는 처음과 끝입니다.',
        '실패는 색으로만 보이므로 고른 작업의 패널에 글자로도 적습니다.',
    ],
    props: {
        TraceWaterfall: {
            spans: '작업입니다. `id`, `parentId`, `name`, `service`, `startMs`, `durationMs`와 선택 `tone`, `isError`, `markers`를 가집니다.',
            totalDurationMs: '시간 열 전체의 길이(ms)입니다.',
            ariaLabel: '표의 접근성 이름입니다.',
            selectedId: '고른 작업의 `id`입니다.',
            onSelect: '행을 누르거나 방향키로 옮기면 그 작업의 `id`로 부릅니다.',
            highlightedIds: '또렷하게 남길 작업의 `id`입니다. 없으면 모두 또렷합니다.',
            formatDuration: '걸린 시간(ms)을 글자로 바꿉니다.',
            labels: '열 이름(`span` · `duration`, 기본 `작업` · `걸린 시간`), 접는 단추(`expand` · `collapse`, 기본 `펼치기` · `접기`), 작업이 없을 때(`emptyMessage`, 기본 `작업이 없습니다`), 접힌 수(`hiddenCount`, 기본 `{count}개 접힘`)를 바꿉니다. `LocaleProvider`의 문구보다 먼저 쓰입니다.',
            className: '루트에 합칠 클래스입니다. 높이를 정할 때 씁니다.',
        },
    },
}
