import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '짧은 대기나 진행 중임을 인라인으로 알리는 회전 아이콘입니다.',
    description: [
        '`Spinner`는 `lucide-react`의 `Loader2` 아이콘에 `animate-spin`을 입힌 Server Component입니다. 기본 크기는 `size-4`, 색은 `text-muted-foreground`이며 `className`으로 `size-3`, `text-foreground`, `text-current`처럼 바꿉니다.',
        '`role="status"`와 `aria-label`을 항상 가지며 `label`의 기본값은 `불러오는 중`입니다. `svg`의 나머지 속성은 그대로 전달됩니다.',
        '버튼이나 토글 안에서는 `text-current`로 글자색을 따르게 합니다. `Spinner`는 `size-4` 클래스를 이미 가지고 있어 `Button`의 아이콘 기본 크기(`14px`)가 적용되지 않으므로, 다른 아이콘과 맞추려면 `size-3.5`처럼 크기를 직접 줍니다.',
    ],
    usageNotes: [
        '`Spinner`는 `LIVE` 표시나 버튼 안의 처리 중 표시 같은 인라인 상태에만 씁니다. 화면 영역이 로딩 중일 때는 `Skeleton`을 씁니다.',
        '버튼 안에서 처리 중임을 보일 때는 버튼을 `disabled`로 두고 `Spinner`와 현재 동작을 설명하는 문구(예: `배포 중`)를 함께 둡니다.',
    ],
    accessibility: [
        '`role="status"`와 `aria-label`로 스크린리더에 진행 상태가 전달됩니다. 기본 이름은 `불러오는 중`이며 `label`로 구체적인 문구로 바꿀 수 있습니다.',
    ],
    props: {
        Spinner: {
            label: '스피너의 접근성 이름(`aria-label`)입니다. 스크린리더가 읽는 문구이며 화면에는 보이지 않고, 기본값은 `불러오는 중`입니다.',
        },
    },
}
