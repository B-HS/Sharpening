import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '단축키와 키 이름을 작은 키캡 모양으로 표기하는 인라인 컴포넌트입니다.',
    description: [
        '`Kbd`는 네이티브 `<kbd>` 요소 하나입니다. 높이 `20px`(`h-5`), 최소 너비 `20px`(`min-w-5`)로 한 글자 키도 정사각에 가깝게 보이고, 가운데 정렬된 `font-mono text-3xs` 글자를 `bg-muted` 배경 위에 `1px` 테두리로 감쌉니다.',
        '반경은 컨트롤 반경(`var(--sp-radius-control)`)이고 텍스트는 선택되지 않습니다(`select-none`). 나머지 `kbd` 속성은 그대로 전달되므로 `title`로 축약 표기의 전체 이름을 줄 수 있습니다.',
        '조합 키는 `Kbd` 하나에 `Ctrl+K`처럼 한 번에 적거나, 키마다 `Kbd`를 하나씩 놓고 사이에 `+` 텍스트를 둡니다.',
    ],
    usageNotes: [
        '화면에 `Kbd`로 단축키를 표기할 때는 실제 `keydown` 리스너도 함께 연결합니다. 표기만 있고 동작하지 않는 단축키를 두지 않습니다.',
        '고정폭 글꼴(`font-mono`)은 단축키 표기에 쓰는 용도로 허용돼 있고, `Kbd`가 이미 적용하므로 따로 지정하지 않습니다.',
        '메뉴 행이나 버튼 안에서는 라벨 뒤 오른쪽 끝에 둡니다. 행 높이는 `Kbd`가 있어도 달라지지 않도록 고정 높이로 정합니다.',
    ],
    accessibility: ['네이티브 `<kbd>` 요소라 보조기기가 키보드 입력을 나타내는 텍스트로 인식합니다.'],
    props: {},
}
