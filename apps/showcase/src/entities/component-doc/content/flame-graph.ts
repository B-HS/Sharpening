import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '프로파일의 함수가 차지한 몫을 폭으로 보여 주는 그림입니다.',
    description: [
        '`FlameGraph`는 뿌리를 맨 위에 두고 부른 함수를 한 줄씩 아래에 놓습니다. 폭은 지금 보는 조각에 대한 비율이고 한 줄은 `20px`입니다.',
        '조각을 누르면 그 조각이 폭을 가득 채우고 위쪽 조상은 흐린 줄로 남습니다. 조상을 누르거나 `처음으로`를 누르면 돌아옵니다. 위의 막대에는 가리키는 조각의 이름, 위치, 값과 전체에 대한 비율이 나옵니다.',
        '색은 이름에서 정해지는 네 단계의 진하기라 같은 함수는 늘 같은 색입니다. `highlight`에 맞는 조각은 강조색이 되고 나머지는 흐려집니다. `1.5px`보다 좁은 조각은 그리지 않습니다.',
    ],
    usageNotes: [
        '부모의 `value`에는 자식의 값이 들어 있어야 합니다. 자식의 합이 부모보다 크면 조각이 겹칩니다.',
        '조각이 아주 많으면 전체의 0.05% 에 못 미치는 것을 미리 덜어 냅니다.',
        '높이는 깊이만큼 늘어나므로 감싸는 곳에서 스크롤합니다.',
    ],
    accessibility: [
        '조각은 모두 단추이고 이름, 값, 비율을 접근성 이름으로 가집니다. 탭으로는 한 조각에만 들어가고, 좌우 방향키로 같은 줄, 위아래로 부모와 자식으로 옮깁니다.',
    ],
    props: {
        FlameGraph: {
            root: '뿌리 조각입니다. `name`, `value`, `children`과 선택 `self`, `detail`을 가집니다.',
            ariaLabel: '그림의 접근성 이름입니다.',
            formatValue: '값을 글자로 바꿉니다.',
            highlight: '이름에 이 글자가 든 조각을 강조합니다. 대소문자를 가리지 않습니다.',
            labels: '표본이 없을 때의 문구(`emptyMessage`, 기본 `표본이 없습니다`), 돌아가는 단추(`reset`, 기본 `처음으로`), 조각의 접근성 이름(`frameDescription`, 기본 `{name}, {value}, 전체의 {percent}%`)을 바꿉니다. `LocaleProvider`의 문구보다 먼저 쓰입니다.',
            className: '루트에 합칠 클래스입니다.',
        },
    },
}
