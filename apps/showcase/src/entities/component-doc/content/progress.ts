import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '작업의 완료 비율을 가로 막대로 보여 주는 진행률 표시입니다.',
    description: [
        'Radix `Progress`를 감싼 컴포넌트입니다. 트랙은 `h-1.5`(`6px`) 높이에 `muted` 배경, 채워지는 부분(`progress-indicator`)은 `primary` 색이며 반경과 그림자가 없습니다.',
        '`value`는 `0`~`max`(기본 `100`) 사이로 제한되어 막대 폭과 `aria-valuenow`에 쓰이고, 막대는 `value / max` 비율만큼 채워집니다. 범위를 벗어나거나 `null` · 생략이면 가까운 경계값 또는 `0`으로 처리됩니다. 값이 바뀌면 막대는 `200ms` 동안 부드럽게 이동합니다.',
        '숫자 라벨은 컴포넌트가 그리지 않으므로 필요하면 옆에 직접 둡니다. 두께는 `className`의 `h-*`로 바꿉니다.',
        '`use client` 컴포넌트이며 Radix `Progress.Root`의 나머지 props를 그대로 받습니다.',
    ],
    usageNotes: [
        '진행률 숫자는 `tabular-nums`로 표시하고 `0%`는 `muted` 색으로 낮춥니다.',
        '값이 없으면 `0`으로 처리되고 값 없는 대기 모드는 없으므로, 진행 비율을 모르는 대기는 `Spinner`나 `Skeleton`으로 표현합니다.',
        '막대만으로는 무엇의 진행률인지 알 수 없으므로 `aria-label`이나 `aria-labelledby`로 이름을 붙이고 옆에 라벨 문구를 함께 둡니다.',
    ],
    accessibility: [
        'Radix가 `role="progressbar"`와 `aria-valuemin` · `aria-valuemax` · `aria-valuenow`를 붙이고, 진행 상태에 따라 `data-state`(`loading` · `complete`)를 바꿉니다.',
        '접근성 이름은 컴포넌트가 만들어 주지 않으므로 `aria-label` 또는 `aria-labelledby`를 직접 넘겨야 합니다.',
    ],
    props: {
        Progress: {
            value: '막대가 채워진 값입니다. `0`~`max`로 제한되며 `max`와 같으면 가득 차고 `null`이나 생략이면 `0`으로 처리합니다.',
            max: '`value`의 최댓값으로 기본은 `100`입니다. `aria-valuemax`와 막대 비율 계산에 함께 쓰이고, `0` 이하의 값은 `100`으로 처리합니다.',
        },
    },
}
