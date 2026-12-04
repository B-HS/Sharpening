import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '`1px` 트랙 위의 시그널 색 썸을 끌어 값 하나나 범위를 고르는 슬라이더입니다.',
    description: [
        'Radix `Slider`를 감싼 단일 컴포넌트입니다. `1px` 트랙(`h-px bg-border`) 위에 선택 구간(`bg-signal`)을 칠하고, `h-3.5 w-2.5` 크기에 `1px` 반경(`var(--sp-radius-thumb)`)을 가진 시그널 색 썸을 놓습니다. `image-crop-scanner`의 범위 컨트롤 모양을 이어받았습니다.',
        '썸 개수는 `value` 또는 `defaultValue` 배열의 길이로 정해집니다. 값이 하나면 단일 값 슬라이더, 둘이면 범위 슬라이더이고, 둘 다 없으면 `min` 위치에 썸 하나를 그립니다.',
        '`defaultValue`만 주면 비제어로 동작하고, `value`와 `onValueChange`를 주면 값을 직접 제어합니다. `step`, `minStepsBetweenThumbs`, `onValueCommit`(끌기를 마칠 때 한 번), `name` 같은 나머지 props는 Radix 루트로 그대로 전달됩니다.',
        '루트에 준 `aria-label` · `aria-labelledby`는 썸이 하나면 그 썸으로 옮겨져 썸의 이름이 되고, 썸이 둘 이상이면 루트에 `role="group"`과 함께 남아 묶음의 이름이 됩니다. 썸마다 다른 이름은 `thumbLabels`로 줍니다.',
        '루트는 `w-full`로 부모 폭을 채우고, `disabled`이면 `opacity-40`이 됩니다. 트랙과 썸 스타일은 가로 방향 기준으로 작성돼 있습니다. 루트 · 트랙 · 선택 구간 · 썸에는 `data-slot="slider"` · `"slider-track"` · `"slider-range"` · `"slider-thumb"`가 붙습니다.',
    ],
    usageNotes: [
        '트랙 두께는 `1px`로 고정합니다. `className`으로 트랙을 두껍게 하거나 썸에 그림자 · 바깥 링을 더하지 않습니다.',
        '현재 값은 슬라이더 위 행에 `tabular-nums`로 표시하고, 값이 `0`이면 `text-muted-foreground`로 흐리게 합니다.',
        '맥락상 효력이 없는 슬라이더(예: 무손실 `PNG` 저장 시 품질)는 비활성으로 남겨 두지 않고 조건부로 생략합니다.',
        '범위 슬라이더에서 두 썸이 겹치지 않게 하려면 `minStepsBetweenThumbs`로 최소 간격을 단계 수로 지정합니다.',
        '보이는 라벨에 `id`를 주고 `aria-labelledby`로 연결합니다. 범위 슬라이더는 묶음 라벨에 더해 `thumbLabels`로 썸마다 이름(예: `경고 시작` · `경고 끝`)을 줍니다.',
    ],
    accessibility: [
        '각 썸이 `role="slider"`와 `aria-valuemin` · `aria-valuenow` · `aria-valuemax` · `aria-orientation`을 가지며 `Tab`으로 썸마다 포커스가 갑니다.',
        '화살표 키는 `step`만큼, `PageUp` · `PageDown`과 `Shift`+화살표 키는 `step`의 10배만큼 값을 바꾸고, `Home` · `End`는 `min` · `max`로 옮깁니다.',
        '썸 하나는 루트에 준 `aria-label` 또는 `aria-labelledby`를 이름으로 가집니다. 썸이 둘 이상이면 루트가 그 라벨을 가진 `role="group"`이 되고, 각 썸은 `thumbLabels`의 이름을 가지며 없으면 Radix 기본 이름 `Minimum` · `Maximum`이 붙습니다.',
        '포커스는 썸 테두리 색만 `ring`으로 바뀌는 한 줄로 표시되고 바깥 링은 없습니다(`focus-visible:border-ring`).',
    ],
    props: {
        Slider: {
            min: '선택할 수 있는 가장 작은 값입니다. `value`와 `defaultValue`가 모두 없으면 썸 하나가 이 위치에 놓입니다.',
            max: '선택할 수 있는 가장 큰 값입니다.',
            thumbLabels: '썸마다 줄 접근성 이름을 값 순서대로 담은 배열입니다. 있으면 루트 라벨과 Radix 기본 이름보다 우선합니다.',
        },
    },
}
