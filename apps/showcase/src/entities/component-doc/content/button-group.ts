import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary:
        '관련된 `Button` 여러 개를 하나의 테두리 안에 붙여 묶는 컨테이너로, 테두리를 두른 `default`와 바 안에 들어가는 `flush` 두 변형을 제공합니다.',
    description: [
        '`ButtonGroup`은 `role="group"`을 가진 `div`이고, 바로 아래 자식 `Button`(`data-slot="button"`)의 반경과 테두리를 묶음 기준으로 다시 정리합니다. 묶음 안 버튼은 반경이 `0`이 되고, 버튼 사이는 `1px` 선 하나로만 나뉩니다.',
        '`variant="default"`는 묶음 바깥에 `1px` 테두리와 컨트롤 반경(`var(--sp-radius-control)`)을 둡니다. 가로(`orientation="horizontal"`)에서는 버튼마다 줄 끝 쪽 선(`border-e`, ltr 에서는 오른쪽), 세로(`orientation="vertical"`)에서는 `border-b`를 주고, 마지막 버튼의 선은 지워 묶음 테두리와 겹치지 않게 합니다. 논리 방향 선이라 `dir="rtl"`에서도 선이 이웃 버튼 쪽에 놓입니다.',
        '가로 `default` 묶음은 테두리를 포함한 바깥 높이가 안 버튼 크기의 단독 `Button`과 같습니다. 기본은 `32px`(`h-8`)이고, 바로 아래 자식 `Button`의 `size`가 `sm` · `icon-sm`이면 `28px`, `xs` · `icon-xs`이면 `24px`, `lg` · `icon-lg`이면 `36px`로 바뀌며, 버튼은 묶음 높이를 채웁니다(`h-full`). 그래서 같은 행의 `Input` · `Button`과 높이가 맞습니다.',
        '`variant="flush"`는 헤더 · 툴바처럼 높이가 고정된 바 안에서 쓰는 일체형 셀 묶음입니다. 묶음 자체는 반경 없이 시작 쪽 선(`border-s`, ltr 에서는 왼쪽)만 가지고 바 높이를 채우며(`h-full`), 안의 버튼도 높이를 채운 채 줄 끝 쪽 선으로만 나뉩니다. 이때 `orientation`과 관계없이 가로로 놓입니다.',
        '`use client` 없이 작성된 컴포넌트라 Server Component에서 바로 렌더링할 수 있습니다. `orientation`과 `variant` 값은 `data-orientation` · `data-variant` 속성으로도 붙습니다.',
    ],
    usageNotes: [
        '헤더 · 툴바 안에서는 `variant="flush"`와 `Button size="bar"`(아이콘만이면 `bar-icon`)를 조합해 상하 여백과 상하 테두리가 없는 일체형 셀을 만듭니다.',
        '외곽 테두리를 가진 `default` 묶음은 마지막 버튼의 줄 끝 쪽 선을 스스로 지우므로, 버튼 `className`에 테두리를 더하지 않습니다.',
        '묶음 정리는 바로 아래 자식 `Button`에만 적용됩니다. `TooltipTrigger asChild`처럼 `Button`을 그대로 렌더링하는 래퍼는 괜찮지만, `Button`을 다른 요소로 한 번 더 감싸면 반경과 선이 정리되지 않습니다.',
        '고정 높이 바 안에서는 묶음에 `shrink-0`을 주어 좁은 폭에서 버튼 라벨이 줄어들거나 줄바꿈되지 않게 하고, 남는 폭은 제목 쪽(`min-w-0` + `truncate`)이 줄입니다.',
        '한 `default` 묶음 안의 버튼은 같은 `size`로 맞춥니다. 묶음 높이는 자식 크기 하나로 정해지므로 크기를 섞으면 작은 버튼이 큰 높이로 늘어납니다.',
        '선택 상태를 유지하는 전환 묶음은 `ButtonGroup` 대신 `ToggleGroup`을 씁니다.',
    ],
    accessibility: [
        '묶음은 `role="group"`으로 렌더링되므로 `aria-label`로 묶음의 용도를 알려 주면 스크린리더가 그룹 이름을 함께 읽습니다.',
        '묶음 안 버튼은 각각 네이티브 `<button>`이라 `Tab`으로 하나씩 이동하고 `Enter` · `Space`로 실행됩니다.',
        '묶음 안 버튼은 이웃과 선을 나누므로 포커스 때 테두리 색을 바꾸지 않고 안쪽 `1px` 링(`focus-visible:ring-1 focus-visible:ring-inset`)으로 포커스를 표시합니다.',
    ],
    props: {
        ButtonGroup: {
            orientation:
                '`variant="default"`에서 버튼을 놓는 방향을 정합니다. `horizontal`은 가로로 늘어놓고 오른쪽 선으로, `vertical`은 세로로 쌓고 아래쪽 선으로 버튼을 나눕니다.',
            variant:
                '묶음 표현을 정합니다. `default`는 바깥 테두리와 컨트롤 반경을 가진 독립 묶음, `flush`는 반경 없이 왼쪽 선만 두고 바 높이를 채우는 바 안 일체형 묶음입니다.',
        },
    },
}
