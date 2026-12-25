import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '요청이나 에이전트 실행의 스팬을 시작 위치와 길이로 보여 주는 워터폴 표입니다.',
    description: [
        '`Trace`는 헤더 행과 스팬 행으로 이루어진 `div` 격자이며, 모든 행이 `Span | Timeline | Duration` 3열(`minmax(140px,1.2fr) 1fr 64px`)을 공유합니다. 헤더는 높이 `28px`(`h-7`)에 `bg-muted/45`의 `text-2xs uppercase` 보조 색 글자이고 `Timeline` 옆에 전체 길이를 `ms` 단위 그대로(대문자로 바뀌지 않게) 표시합니다.',
        '각 스팬 행은 높이 `32px`(`h-8`)로 고정되고, 이름 앞에 `6px` 상태 점(`size-1.5`), 이름(`500` 굵기, 길면 말줄임), 이름 오른쪽에 `font-mono text-3xs` 서비스 이름을 놓고, 가운데 열의 `h-2.5` 트랙에서 `startMs`부터 `durationMs`만큼 막대를 그립니다. 막대 위치와 폭은 `totalDurationMs` 대비 백분율이며, 폭은 최소 `2%`입니다. 마지막 열에는 `<durationMs>ms`가 `font-mono tabular-nums`로 줄 끝 쪽 정렬(`text-end`)됩니다.',
        '`status`는 점과 막대 색을 정합니다. `ok`는 `success` 점과 `bg-foreground` 막대, `warn`은 `warning` 점과 `bg-warning` 막대, `error`는 `destructive` 점과 `bg-destructive` 막대입니다. `depth`는 이름 영역을 단계마다 `12px`씩 시작 쪽(`paddingInlineStart`)으로 들여씁니다.',
        '표면은 `bg-card`에 `1px` 테두리이고 행 사이는 `border-b`이며 마지막 행 아래에는 선이 없습니다. 스팬 행은 호버 시 `bg-muted/40`으로 바뀝니다. Server Component입니다.',
    ],
    usageNotes: [
        '`totalDurationMs`는 전체 트레이스 길이로 넘깁니다. `0` 이하이면 `1`로 보정되고, 스팬의 시작 위치는 `100%`를 넘지 않게 잘립니다.',
        '숫자는 모두 `ms` 단위의 정수로 넘기고, 스팬 `id`는 목록 안에서 유일해야 합니다.',
        '세 열의 최소 폭 합이 좁은 화면 폭을 넘을 수 있으므로 좁은 곳에서는 `Trace`를 `overflow-x-auto overflow-y-hidden` 래퍼에 넣고 `min-w-*`를 줍니다. `overflow-y-hidden`이 없으면 세로 스크롤 트랩이 생깁니다.',
        '다른 카드나 패널 안에서 쓸 때는 `className`으로 바깥 테두리를 없애(`border-0`, `border-x-0 border-b-0` 등) 이중 보더를 막습니다.',
    ],
    accessibility: [
        '표 역할(`table`, `row`) 없이 `div` 격자로 그려지므로 보조 기술은 행을 표 구조가 아니라 일반 텍스트 순서로 읽습니다.',
        '스팬 상태는 점과 막대의 색으로만 전달되고 텍스트로는 노출되지 않습니다. 상태를 말로 알려야 하면 스팬 `name`이나 주변 문구에 함께 적습니다.',
    ],
    props: {
        Trace: {
            spans: '표에 그릴 스팬 배열이며 각 항목은 `id`, `name`, `service`, `startMs`, `durationMs`, `status`와 선택 `depth`를 가집니다.',
            totalDurationMs: '타임라인 전체 길이(`ms`)로, 헤더에 표시하고 각 막대의 위치와 폭을 백분율로 환산하는 기준입니다.',
            labels: '머리 행의 열 이름(`span` · `timeline` · `duration`, 기본 `Span` · `Timeline` · `Duration`)을 바꿉니다. 서버 컴포넌트라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다.',
            className: '루트 요소에 병합할 클래스이며, 최소 폭을 주거나 다른 표면 안에서 바깥 테두리를 없애는 데 씁니다.',
        },
    },
}
