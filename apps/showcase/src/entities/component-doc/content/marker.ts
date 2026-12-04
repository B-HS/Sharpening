import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '상태를 색 점과 짧은 라벨로 나타내는 인라인 표식입니다.',
    description: [
        '`Marker`는 `6px`(`size-1.5`) 정사각 점과 라벨을 한 줄(`inline-flex`, 간격 `gap-1.5`)로 놓는 `span`입니다. 점은 완전 직각(`rounded-none`)이고, 라벨은 `text-2xs font-medium leading-none tabular-nums` 입니다.',
        '`tone`이 점 색을 고릅니다. `neutral`은 `muted-foreground`, `signal`(기본)은 `signal`, `success` · `warning` · `destructive`는 각각 같은 이름의 의미 토큰입니다. 라벨 글자색은 `tone`과 관계없이 `foreground`입니다.',
        '`span`의 나머지 속성은 루트로 전달되고, 루트에는 `data-slot="marker"`가 붙습니다. Server Component입니다.',
    ],
    usageNotes: [
        '표식 하나는 상태 하나만 나타냅니다. 개수가 필요하면 라벨에 `실행 중 4`처럼 숫자를 함께 써서 `tabular-nums` 정렬을 받게 합니다.',
        '개수가 `0`이면 `className="text-muted-foreground"`로 라벨을 muted 로 낮춥니다.',
        '점은 색만으로 상태를 전달하므로 항상 의미가 드러나는 라벨을 함께 줍니다. 헤더나 바 안에 둘 때는 한 줄을 유지하도록 `shrink-0`이나 `whitespace-nowrap`을 줍니다.',
    ],
    accessibility: ['점은 `aria-hidden="true"`라 보조 기술에는 라벨 텍스트만 읽힙니다. 상태 의미는 반드시 `label`에 담아야 합니다.'],
    props: {
        Marker: {
            tone: '점 색을 고릅니다. `neutral`은 `muted-foreground`, `signal`은 강조색, `success` · `warning` · `destructive`는 각각 성공 · 경고 · 오류 의미 색입니다.',
            label: '점 오른쪽에 표시하고 보조 기술이 읽는 라벨 문구입니다.',
        },
    },
}
