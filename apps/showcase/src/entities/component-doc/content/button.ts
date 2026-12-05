import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '동작을 실행하는 기본 액션 컨트롤로, 7가지 변형과 폼 · 바 · 아이콘용 11가지 크기를 제공합니다.',
    description: [
        '`buttonVariants`(cva)로 `variant`와 `size`를 조합합니다. 모든 크기는 `leading-none`과 `[&_svg]:block [&_svg]:shrink-0`으로 글자와 아이콘의 세로 중앙을 맞추고, 표면에 그림자를 두지 않습니다(`shadow-none`).',
        '`size`가 `bar` · `bar-sm` · `bar-icon`이면 헤더 · 툴바 · 카드 푸터처럼 높이가 고정된 바 안에서 바 높이를 그대로 채우는(`h-full`) 셀이 됩니다. 네 변 테두리가 `0`이고 반경이 없으며, 눌러도 아래로 밀리지 않아 바의 선 정렬을 유지합니다.',
        '`asChild`를 주면 `<button>` 대신 하나뿐인 자식 요소(예: `next/link`의 `Link`)에 같은 클래스와 `data-slot`을 입혀, 이동은 링크로 하면서 모양은 버튼으로 맞춥니다.',
        '`use client` 없이 작성된 컴포넌트라 Server Component에서 바로 렌더링할 수 있습니다. `variant`와 `size`를 넘기면 같은 값이 `data-variant` · `data-size` 속성으로도 붙습니다.',
    ],
    usageNotes: [
        '같은 행에 놓이는 `Input` · `Select` · `Combobox` 등과는 기본 크기(`default`, `32px`)로 높이를 맞추고, 바 안에서는 `bar` 계열 크기만 씁니다.',
        '바 크기 버튼은 테두리가 없으므로 이웃 셀과의 구분선은 `className`에 `border-s border-border`(시작 쪽) 또는 `border-e border-border`(줄 끝 쪽) 중 한쪽만 더합니다. 양쪽에 주면 이웃 셀의 선과 겹쳐 `2px` 이중 선이 됩니다.',
        '아이콘만 있는 `icon` 계열 버튼에는 반드시 `aria-label`로 이름을 붙입니다.',
        '`icon-xs` · `icon-sm` · `icon`은 굵은 포인터(터치)에서 버튼 중앙에 `44px` 터치 영역을 둡니다. `24px` 아이콘 버튼을 나란히 둘 때는 묶음에 `pointer-coarse:gap-5`를 주어 이웃 버튼의 터치 영역이 겹치지 않게 합니다.',
        '호버는 배경만 살짝 바뀝니다(`hover:bg-muted/60` 등). 테두리를 진하게 바꾸는 호버 스타일을 `className`으로 더하지 않습니다.',
    ],
    accessibility: [
        '기본 요소가 네이티브 `<button>`이라 `Enter`와 `Space`로 실행되고, `disabled`이면 포커스와 클릭을 받지 않습니다.',
        '포커스 표시는 한 줄입니다. 바 밖 크기는 테두리 색이 `ring`으로 바뀌고(`focus-visible:border-ring`), 바 크기는 안쪽 `1px` 링(`focus-visible:ring-1 focus-visible:ring-inset`)을 그립니다.',
        '`aria-invalid`를 주면 오류 테두리(`border-destructive`)가 보이고, 포커스 동안에는 포커스 테두리가 우선합니다.',
        '아이콘 전용 버튼은 `aria-label`이 없으면 스크린리더가 이름을 읽지 못합니다.',
    ],
    props: {
        Button: {
            variant:
                '색과 테두리 표현을 정합니다. `default`는 주 색 채움, `outline`은 테두리만, `secondary`는 보조 채움, `ghost`는 배경 없음, `destructive`는 파괴적 동작, `signal`은 시그널 강조 색 채움, `link`는 밑줄 텍스트입니다.',
            size: '높이와 안쪽 여백을 정합니다. `xs` `24px`, `sm` `28px`, `default` `32px`, `lg` `36px`이고, `bar` · `bar-sm` · `bar-icon`은 바 높이를 채우는 셀, `icon-xs` · `icon-sm` · `icon` · `icon-lg`는 `24` · `28` · `32` · `36px` 정사각 아이콘 버튼입니다.',
            asChild: '`true`이면 `<button>`을 만들지 않고 하나뿐인 자식 요소에 버튼 클래스와 props를 합쳐 렌더링합니다.',
        },
    },
}
