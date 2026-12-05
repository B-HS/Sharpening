import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '라벨별 값을 가로 막대로 비교해 보여 주는 의존성 없는 막대 차트입니다.',
    description: [
        '`Chart`는 `data`의 항목마다 한 줄을 그리는 순수 서버 컴포넌트입니다. 한 줄은 `72px` 라벨 칸(말줄임), 가변 폭 막대 트랙(`h-3`, `bg-muted`), `56px` 값 칸의 3열 격자이며 숫자 글꼴은 `tabular-nums`입니다.',
        '막대 폭은 `data`에서 가장 큰 값을 `100%`로 둔 비율입니다. 기준 최댓값은 최소 `1`이고 음수 값은 `0`으로 취급하므로, 값이 모두 `0`이어도 계산이 깨지지 않고 빈 트랙만 보입니다. 폭이 바뀔 때는 `width` 전환이 적용됩니다.',
        '값 칸은 `ko-KR` 로케일 숫자(천 단위 쉼표) 뒤에 `unit`을 그대로 붙여 줄 끝 쪽 정렬(`text-end`)로 표시합니다. 값이 `0`이면 `text-muted-foreground`로 낮춥니다.',
        '막대 색은 항목의 `tone`으로 고르며 `chart-1`~`chart-5`와 `signal`을 쓸 수 있고 기본은 `chart-1`입니다. 루트는 `role="img"`와 `ariaLabel`을 가지며 `className`으로 바깥 여백이나 폭을 조정합니다.',
    ],
    usageNotes: [
        '항목 하나는 `{ label, value, tone? }`입니다. `label`은 `72px` 칸에서 말줄임되므로 짧게 쓰고, 값과 `unit`은 `56px` 칸에 들어갈 길이로 맞춥니다.',
        '`unit`에는 공백이 자동으로 들어가지 않습니다. `ms` · `%`처럼 붙여 쓸 단위는 그대로, 띄어 쓸 단위는 앞에 공백을 포함해 넘깁니다.',
        '`signal` 톤은 강조할 막대 하나에만 씁니다. 같은 차트의 나머지는 `chart-*` 톤을 쓰고, 색만으로 의미를 전달하지 않도록 값 텍스트를 함께 둡니다.',
        '카드 안에 놓을 때는 카드 외곽 패딩을 `p-0`으로 두고 차트를 감싼 영역에 `p-3` 같은 내부 패딩을 줍니다.',
        '`Chart`는 빈 `data`를 받으면 빈 컨테이너만 남깁니다. 데이터가 없을 때는 `Empty`로 대체하고, 로딩은 `Skeleton`, 오류는 `Alert`로 구성합니다.',
    ],
    accessibility: [
        '루트가 `role="img"`이고 `ariaLabel`이 접근성 이름이 됩니다. 스크린리더는 이 차트를 하나의 이미지로 읽으므로 `ariaLabel`에 무엇을 비교하는 차트인지 쓰고 핵심 수치는 주변 텍스트에도 둡니다.',
    ],
    props: {
        Chart: {
            data: '막대로 그릴 항목 배열입니다. 각 항목은 `label`, `value`, 선택 `tone`을 가지며 배열 순서대로 위에서 아래로 놓입니다.',
            unit: '값 숫자 바로 뒤에 붙는 단위 문자열입니다. 공백 없이 그대로 이어 붙으며 비우면 숫자만 표시됩니다.',
            ariaLabel: '차트의 접근성 이름으로 `role="img"` 루트의 `aria-label`이 됩니다. 필수입니다.',
            className: '루트 요소에 합쳐질 클래스입니다. 기본은 세로 `flex`에 `gap-2`입니다.',
        },
    },
}
