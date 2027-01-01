import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '시간과 값의 구간으로 나눈 칸을 진하기로 보여 주는 분포 그림입니다.',
    description: [
        '`Heatmap`은 `columns`를 왼쪽부터, `rows`를 아래부터 놓고 `cells`의 값을 진하기로 칠합니다. 진하기는 가장 큰 값에 대한 비율의 제곱근이라 드문 값도 보입니다.',
        '칸 사이에는 `1px` 틈이 있습니다. 행과 열의 이름은 겹치지 않게 건너뛰며 적습니다. 폭을 잰 뒤에 그립니다.',
    ],
    usageNotes: [
        '값이 `0`인 칸은 넘기지 않아도 됩니다.',
        '행은 낮은 값부터 넘깁니다. 응답 시간이라면 `5ms`, `10ms`, `25ms` 순서입니다.',
        '한 색의 진하기로만 나타내므로 서로 다른 종류를 한 그림에 섞지 않습니다.',
    ],
    accessibility: ['`role="img"`와 `ariaLabel`을 가집니다. 칸은 키보드로 고를 수 없으므로 `onCellSelect`로만 갈 수 있는 화면을 만들지 않습니다.'],
    props: {
        Heatmap: {
            columns: '열의 이름입니다.',
            rows: '아래부터 놓을 행의 이름입니다.',
            cells: '칸의 값입니다. 각 항목은 `column`, `row`의 번호와 `value`를 가집니다.',
            ariaLabel: '그림의 접근성 이름입니다.',
            tone: '칠할 색의 이름입니다.',
            height: '그림의 높이(px)입니다.',
            formatValue: '도움말에 적을 값을 글자로 바꿉니다.',
            onCellSelect: '값이 있는 칸을 누르면 부릅니다.',
            labels: '값이 없을 때의 문구(`emptyMessage`, 기본 `이 시간에는 값이 없습니다`)를 바꿉니다. `LocaleProvider`의 문구보다 먼저 쓰입니다.',
            className: '루트에 합칠 클래스입니다.',
        },
    },
}
