import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '같은 영역의 내용을 탭으로 전환하는 컴포넌트로, 오픈형 `bar`와 전폭 균등 분할 `fitted` 두 가지 탭 바를 제공합니다.',
    description: [
        'Radix `Tabs`를 감싼 `Tabs` · `TabsList` · `TabsTrigger` · `TabsContent` 합성입니다. `TabsList`는 좌우 패딩과 간격이 없는 `36px`(`h-9`) 바이고, 탭 사이는 `1px` 세로선(`border-r`)으로만 나뉩니다.',
        '활성 탭은 카드 배경(`bg-card`)과 `600` 굵기, 아래쪽 안쪽 `1px` 막대로 표시됩니다.',
        '`variant="bar"`(기본)는 오른쪽에 빈 트랙이 이어지는 섹션 상단 바용으로, 탭을 라벨 폭만큼 늘어놓고 마지막 탭도 `border-r`을 유지해 끝 경계를 닫습니다. `variant="fitted"`는 카드 · 인스펙터 안에서 탭을 `flex-1`로 균등 분할하고 마지막 탭의 `border-r`을 지워 컨테이너 오른쪽 테두리와 겹치지 않게 합니다.',
        '탭 라벨은 줄바꿈되지 않습니다(`whitespace-nowrap`). 탭 폭의 합이 바보다 크면 `TabsList` 안에서 스크롤바 없이 가로로 스크롤됩니다.',
    ],
    usageNotes: [
        '테두리가 있는 컨테이너 맨 위에 `TabsList`를 둘 때는 컨테이너에 바깥 패딩을 주지 않고 `TabsContent`에 패딩을 줍니다. 그래야 탭 바 아래 선이 좌우 끝까지 닿습니다.',
        '탭 오른쪽이 컨테이너 벽에 닿으면 `fitted`, 오른쪽에 빈 공간이 남는 섹션 바면 `bar`를 씁니다.',
        '탭 라벨 옆 개수는 `tabular-nums`로 표시합니다.',
        '`defaultValue`만 주면 비제어로 동작하고, `value`와 `onValueChange`를 주면 선택 탭을 직접 제어합니다.',
    ],
    accessibility: [
        'Radix 탭 패턴을 따릅니다. 탭 목록에서 `ArrowLeft` · `ArrowRight`(와 `Home` · `End`)로 탭 사이를 옮기고, 탭과 패널은 `aria-controls` · `aria-labelledby`로 연결됩니다.',
        '탭은 안쪽 `1px` 링으로 포커스를 표시합니다. 패널(`TabsContent`)도 `Tab`으로 닿으며, 바깥이 잘리지 않도록 패널 안쪽 `1px` 아웃라인으로 포커스를 표시합니다.',
    ],
    props: {
        TabsList: {
            variant:
                '탭 바 배치를 정합니다. `bar`는 탭을 라벨 폭으로 왼쪽부터 늘어놓고 마지막 탭의 오른쪽 선을 유지하며, `fitted`는 탭을 전폭으로 균등 분할하고 마지막 탭의 오른쪽 선을 지웁니다.',
        },
    },
}
