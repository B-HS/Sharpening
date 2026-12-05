import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '저장소 · 문서 · 연락처 같은 링크를 1px 선으로 나뉜 한 묶음으로 보여 주는 링크 그룹입니다.',
    description: [
        '프로필 카드 하단, 사이드바, 헤더처럼 관련 링크 몇 개를 나란히 둘 때 씁니다. `use client` 없이 작성된 Server Component이며, `nav` 안에 항목마다 `<a>`를 하나씩 그립니다. 링크 사이는 줄 끝 쪽 선(`border-e`)으로 나뉘고 마지막 링크는 `last:border-e-0`으로 선을 지웁니다.',
        '`variant="bordered"`(기본)는 묶음 바깥에 `1px` 테두리와 `bg-card`를 둡니다. 링크는 `32px` 정사각형(`size-8`)이고, `showLabels`이면 `h-8 px-3` 셀에 아이콘과 라벨을 함께 그립니다.',
        '`variant="flush"`는 테두리 없이 부모의 높이와 폭을 채우고(`h-full w-full`) 링크를 `flex-1`로 균등 분할합니다. 높이가 고정된 바나 카드 하단 셀 안에 넣는 용도입니다.',
        '`showLabels`가 `false`이면 각 링크를 `Tooltip`으로 감싸 마우스를 올리거나 포커스할 때 `label`을 보여 줍니다. 항목에 `icon`이 없으면 `ExternalLink` 아이콘을 씁니다.',
        '`links` · `variant` · `showLabels`를 뺀 나머지 `nav` 속성(`aria-label`, `id` 등)은 `nav`에 그대로 전달되고, `className`은 기본 클래스와 합쳐져 세로 배치(`flex-col`)처럼 묶음의 배치를 바꿀 때 씁니다.',
        '항목의 `isExternal`이 `true`이거나, 지정하지 않았을 때 `href`가 `http://` · `https://`로 시작하면 `target="_blank"`와 `rel="noopener noreferrer"`로 새 탭에서 엽니다.',
    ],
    usageNotes: [
        '`flush`는 바깥 테두리가 없으므로 테두리와 고정 높이(`h-9` 등)를 가진 부모 안에 둡니다. 부모 안에서 다른 셀과 맞닿는 쪽에는 한쪽 선(`border-s` 또는 `border-e`)만 둡니다.',
        '아이콘 전용 모드는 `Tooltip`을 쓰므로 앱 상위에 `TooltipProvider`가 있어야 합니다.',
        '아이콘 전용 모드에서는 `label`이 링크의 유일한 이름이므로 링크 대상을 분명히 알 수 있게 씁니다.',
        '`mailto:` · 상대 경로처럼 `http(s)`가 아닌 주소는 같은 탭에서 열립니다. 새 탭으로 열어야 하면 `isExternal`을 직접 지정합니다.',
        '`bordered`의 높이는 링크 `32px`에 위아래 테두리를 더한 값입니다.',
        '한 페이지에 묶음이 여럿이면 `aria-label`로 묶음마다 다른 이름을 줍니다. `UserCard`의 링크 바는 `"<이름> 링크"`를 씁니다.',
    ],
    accessibility: [
        '묶음은 `nav` 랜드마크이고 접근성 이름은 기본 `"링크 모음"`이며, `aria-label`을 주면 그 값으로 바뀝니다.',
        '각 링크의 접근성 이름은 항목의 `label`(`aria-label`)입니다. 라벨을 화면에 보이지 않는 아이콘 전용 모드에서도 이름이 읽힙니다.',
        '링크는 `Tab`으로 차례로 포커스되며 바깥이 잘리지 않도록 안쪽 `1px` 링(`focus-visible:ring-1 focus-visible:ring-inset`)으로 포커스를 표시합니다.',
    ],
    props: {
        LinkGroup: {
            links: '`id` · `label` · `href`와 선택 항목 `icon` · `isExternal`로 이루어진 링크 목록입니다.',
            variant:
                '묶음 표현을 정합니다. `bordered`는 바깥 테두리가 있는 독립 묶음, `flush`는 테두리 없이 부모 높이와 폭을 채우는 균등 분할 셀입니다.',
            showLabels: '`true`이면 아이콘 옆에 라벨을 함께 보이고 툴팁을 쓰지 않으며, `false`이면 아이콘만 보이고 라벨은 툴팁으로 보입니다.',
        },
    },
}
