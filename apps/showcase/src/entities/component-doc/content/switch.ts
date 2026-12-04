import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '설정 하나를 켜고 끄는 토글 스위치로, Radix `Switch`를 감싼 `36 × 20px` 컨트롤입니다.',
    description: [
        '`Switch`는 `h-5 w-9` 트랙과 그 안의 `14px`(`size-3.5`) 썸으로 이뤄집니다. 트랙은 컨트롤 반경 `var(--sp-radius-control)`, 썸은 `var(--sp-radius-thumb)`(`1px`)를 써서 둘 다 원형이 아닙니다.',
        '꺼짐 상태는 `bg-muted` 트랙에 `bg-foreground` 썸이 왼쪽에 놓이고, 켜짐 상태는 트랙이 `bg-primary` · `border-primary`로 채워지며 썸이 `bg-primary-foreground`로 바뀌어 `16px` 오른쪽으로 이동합니다(`duration-150 ease-standard`). 비활성이면 `opacity-40`입니다.',
        '`defaultChecked`만 주면 비제어로 동작하고, `checked`와 `onCheckedChange`를 주면 켜짐 상태를 직접 제어합니다. 크기 변형은 없습니다.',
        '트랙에 `peer` 클래스가 있어 바로 뒤에 놓인 `Label`이 비활성 상태를 따라 흐려집니다(`peer-disabled:opacity-40`). 트랙과 썸에는 `data-slot="switch"` · `"switch-thumb"`가 붙습니다.',
    ],
    usageNotes: [
        '설정 목록에서는 왼쪽에 제목과 설명, 오른쪽에 `Switch`를 두는 `flex items-center justify-between` 행으로 씁니다. 테두리가 있는 목록은 컨테이너에 바깥 패딩을 두지 않고 행마다 패딩을 주어 행 사이 선이 좌우 끝까지 닿게 합니다.',
        '설정 목록처럼 문구가 `Switch` 앞에 놓이면 `peer-disabled`가 문구에 닿지 않습니다. 비활성 행의 제목과 설명에는 `opacity-40`을 직접 주어 스위치와 함께 흐리게 합니다.',
        '보이는 문구가 있으면 `Switch`에 `id`를 주고 `Label`의 `htmlFor`로 연결합니다. 문구 없이 아이콘이나 맥락만으로 놓을 때는 `aria-label`을 줍니다.',
        '트랙 `h-5 w-9`와 썸 `size-3.5`는 명세에 고정된 크기이므로 `className`으로 크기를 바꾸지 않습니다.',
        '포커스 표시에 바깥 `ring`을 더하지 않습니다. 테두리 색만 `ring`으로 바뀌는 한 줄이 이 시스템의 포커스 표시입니다.',
    ],
    accessibility: [
        '네이티브 `<button>`에 `role="switch"`와 `aria-checked`가 붙습니다. `Space`와 `Enter`로 켜고 끄며, `disabled`이면 포커스와 클릭을 받지 않습니다.',
        '포커스는 테두리 색이 `ring`으로 바뀌는 한 줄로 표시되고, 켜진 상태에서도 포커스 테두리가 `border-primary`보다 우선합니다(`data-[state=checked]:focus-visible:border-ring`).',
        '`Label`의 `htmlFor`나 `aria-label`이 없으면 스크린리더가 스위치의 이름을 읽지 못합니다.',
    ],
    props: {},
}
