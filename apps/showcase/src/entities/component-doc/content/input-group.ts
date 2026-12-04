import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '`Input` 앞뒤에 아이콘 · 고정 문구 · 개수 같은 보조 표시를 붙여 한 칸의 입력 컨트롤로 묶는 컨테이너입니다.',
    description: [
        '`InputGroup`이 테두리 · 반경 · 높이를 가진 바깥 상자이고, 안의 `Input`은 테두리가 지워진 채(`border-0`) 높이를 채웁니다(`h-full`). 그래서 입력 칸과 애드온이 `32px`(`h-8`) 한 칸으로 보입니다.',
        '`InputGroupAddon`은 입력 앞이나 뒤에 놓는 보조 칸입니다. 옅은 배경(`bg-muted/50`)에 `text-2xs` `font-medium` `leading-none` 문구로 그려지고, 안의 SVG 아이콘은 `14px`(`size-3.5`) 블록으로 세로 중앙에 맞춰집니다.',
        '구분선은 애드온이 가집니다. 묶음의 첫 자식인 애드온은 줄 끝 쪽(`first:border-e`, ltr 에서는 오른쪽), 마지막 자식인 애드온은 시작 쪽(`last:border-s`, ltr 에서는 왼쪽)에 `1px` 선을 그어 입력 칸과 나뉘고, 바깥 테두리와는 겹치지 않습니다. 논리 방향 선이라 `dir="rtl"`에서도 선이 입력 칸 쪽에 놓입니다.',
        '포커스와 오류 표시도 묶음 전체가 맡습니다. 안의 요소가 포커스를 받으면 묶음 테두리 색이 `ring`으로 바뀌고(`focus-within:border-ring`), 안의 `Input`에 `aria-invalid`가 있으면 묶음 테두리가 `border-destructive`로 바뀝니다. 오류 상태에서도 포커스 동안에는 포커스 테두리가 우선합니다.',
        '`use client` 없이 작성된 컴포넌트라 Server Component에서 바로 렌더링할 수 있습니다.',
    ],
    usageNotes: [
        '애드온은 `InputGroup`의 첫 자식이나 마지막 자식으로 둡니다. 중간에 두면 구분선이 생기지 않습니다.',
        '묶음 높이는 `32px`라 같은 행의 `Button`(기본 크기) · `Input`과 맞습니다. flex 행에서 남는 폭을 채울 때는 묶음에 `min-w-0 flex-1`을 줍니다.',
        '개수를 보여 주는 애드온에는 `tabular-nums`를 주고, 값이 `0`이면 기본 색(`text-muted-foreground`)을 그대로 두며 `0`이 아닌 값만 `text-foreground`로 올립니다.',
        '오류는 안의 `Input`에 `aria-invalid`를 주어 묶음 테두리로 표시하고, `FieldError` 문구를 `aria-describedby`로 연결해 이유를 함께 알립니다. `Field` 안에서는 `FieldLabel`에도 `data-invalid`를 줍니다.',
        '장식용 아이콘 애드온에는 아이콘에 `aria-hidden="true"`를 주고, 입력에는 `Label htmlFor` 또는 `aria-label`로 이름을 붙입니다.',
    ],
    accessibility: [
        '`InputGroup`과 `InputGroupAddon`은 역할이 없는 `div`이고, 키보드 포커스와 입력은 안의 네이티브 `<input>`이 받습니다.',
        '애드온 문구는 입력의 접근성 이름이 아닙니다. 입력에는 `Label htmlFor` 또는 `aria-label`로 이름을 따로 붙입니다.',
        '포커스는 묶음 테두리가 `ring` 색으로 바뀌는 한 줄로 표시됩니다. 색만으로 오류를 전달하지 않도록 오류 테두리와 함께 `FieldError` 문구를 둡니다.',
    ],
    props: {},
}
