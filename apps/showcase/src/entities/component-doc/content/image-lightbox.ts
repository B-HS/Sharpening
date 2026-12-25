import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '이미지 목록을 화면 가득한 대화상자로 크게 보여 주고 좌우로 넘겨 보는 라이트박스입니다.',
    description: [
        '첨부 이미지, 스크린샷, 다이어그램을 썸네일에서 눌러 크게 확인할 때 씁니다. `Dialog` 기반 `use client` 컴포넌트이며, 트리거 없이 `isOpen` · `onOpenChange`로 열림을 제어합니다.',
        '표면은 높이 `90dvh`, 폭 `100% - 2rem`(최대 `max-w-5xl`)이고 바깥 패딩이 없습니다. 맨 위 `h-sub-bar`(`40px`) 헤더에 `tabular-nums` 카운터(`n / total`)와 현재 이미지의 `caption`, 줄 끝 쪽에 `border-s`로 나뉜 `bar-icon` 닫기 버튼을 둡니다. 기본 `Dialog` 닫기 버튼은 쓰지 않습니다.',
        '본문은 `MediaImage`로 현재 이미지를 비율 그대로(`object-contain`, 최대 높이 `70dvh`) 가운데에 보입니다. 이미지가 2장 이상이면 좌우 `12px` 안쪽에 `outline` `icon` 크기 이전 · 다음 버튼이 뜨고, 이미지 영역 좌우 패딩이 `px-14`(`56px`)가 되어 이미지가 버튼에 가려지지 않습니다. 1장이면 버튼 없이 `px-4 sm:px-8`입니다.',
        '이전 · 다음은 처음과 끝에서 순환합니다. 열릴 때마다, 그리고 열린 상태에서 `initialIndex`가 바뀔 때 `initialIndex`(목록 범위로 제한한 값)부터 보여 줍니다.',
        '원본 주소를 나중에 받는 이미지는 항목에 `status`와 `previewUrl`을 둡니다. `status: "loading"`이면 닫기 버튼 왼쪽 `40px` 칸에 `Spinner`가 돌고, 그림 자리에는 `previewUrl`의 작은 그림이나 `16:9` `Skeleton`이 보입니다. 작은 그림도 내려오기 전에는 `Skeleton`입니다. 주소를 받아 `status`를 빼고 `url`을 채우면 원본이 준비될 때까지 같은 표시를 두었다가 그 자리에서 바꿉니다.',
        '`status: "error"`이거나 원본을 내려받지 못하면 그림 자리에 `MediaImage`와 같은 실패 상자가 놓입니다. 이전 · 다음 이동과 닫기는 그대로 동작합니다.',
    ],
    usageNotes: [
        '썸네일을 눌러 그 이미지부터 보여 주려면 누른 위치를 상태로 두고 `initialIndex`와 `isOpen`을 함께 바꿉니다.',
        '헤더 카운터는 줄바꿈되지 않으며, 좁은 폭에서 모자란 공간은 `caption`의 말줄임이 흡수합니다. 캡션은 한 줄로 읽히게 짧게 씁니다.',
        '이미지 대체 텍스트는 `alt`, 없으면 `caption`, 둘 다 없으면 `id`를 씁니다. 화면을 설명하는 `alt`를 줍니다.',
        '주소를 받기 전에도 창을 먼저 열 수 있습니다. `url`은 필수라 `status`가 있는 동안에는 빈 문자열을 넘깁니다. 상태는 이미지마다 두므로 여러 장 가운데 하나만 기다릴 수 있습니다.',
        '`status`나 `previewUrl`을 한 번이라도 넘긴 이미지는 `id`로 기억해 원본을 내려받는 동안에도 불러오는 중으로 보입니다. 주소를 받은 뒤에도 같은 `id`를 씁니다. 둘 다 쓰지 않은 이미지는 `MediaImage`의 기본 불러오기 표시입니다.',
        '`images`가 비어 있으면 카운터가 `0 / 0`이고 본문이 비므로, 이미지가 있을 때만 엽니다.',
    ],
    accessibility: [
        '`Dialog`를 따르므로 열리면 포커스가 표면 안으로 옮겨지고 `Tab` 이동이 표면 안에서만 돕니다. `Escape`나 배경 클릭으로 닫힙니다.',
        '이미지가 2장 이상이면 열려 있는 동안 `ArrowLeft` · `ArrowRight`로 이전 · 다음 이미지로 넘깁니다.',
        '닫기 · 이전 · 다음 버튼의 접근성 이름은 기본 `라이트박스 닫기` · `이전 이미지` · `다음 이미지`이고, 화면에 보이지 않는 대화상자 제목(`sr-only`)은 기본 `이미지 상세 보기`입니다. 이미지 이름을 넣으려면 `labels`의 `title`에 `{name}` 자리를 씁니다.',
        '불러오는 중임은 `Spinner`의 이름(기본 `이미지 불러오는 중`)이 알리고, 실패 상자는 `role="img"`에 이미지 이름(`alt`, 비어 있으면 `caption`, `id`)과 실패 문구를 함께 이름으로 가집니다. `status`나 `previewUrl`을 쓰는 이미지가 실패하면 보이지 않는 `role="status"` 칸이 같은 이름을 알립니다.',
        '트리거 없이 열지만 닫히면 열기 직전에 포커스가 있던 요소로 포커스가 돌아옵니다.',
    ],
    props: {
        ImageLightbox: {
            images: '`id` · `url`과 선택 항목 `alt` · `caption` · `previewUrl` · `status`로 이루어진 이미지 목록이며, 목록 순서대로 넘겨 봅니다. `previewUrl`은 원본이 그려질 때까지 같은 자리에 보일 작은 그림이고, `status`는 원본 주소를 받는 중(`loading`)이거나 받지 못했음(`error`)을 알립니다. `status`가 있으면 `url`은 쓰지 않습니다.',
            initialIndex: '열릴 때 처음 보여 줄 이미지 위치입니다. 목록 범위를 벗어나면 처음 또는 마지막 이미지로 맞춥니다.',
            isOpen: '라이트박스가 열려 있는지 정하는 제어 값입니다.',
            onOpenChange: '닫기 버튼, `Escape`, 배경 클릭으로 열림 상태가 바뀔 때 새 값을 받아 호출됩니다.',
            labels: '대화상자 제목(`title`), 닫기 · 이전 · 다음 버튼의 접근성 이름(`close` · `previousImage` · `nextImage`), 불러오는 중 표시의 이름(`loading`, 기본 `이미지 불러오는 중`), 실패 문구(`failureMessage`)를 바꿉니다. `title`은 `{name}` 자리에 지금 보이는 이미지의 `caption`, 없으면 `alt`, `id`를 넣습니다. `failureMessage`는 기본이 빈 문자열이고, 비어 있으면 `MediaImage`의 실패 문구 규칙을 따르되 `status`나 `previewUrl`을 쓰는 이미지에서는 `alt` 대신 `mediaImage.fallbackLabel`을 보입니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '라이트박스 표면(`DialogContent`)에 클래스를 더합니다.',
        },
    },
}
