import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '사용자나 프로젝트를 이미지 또는 이니셜로 나타내는 사각 아바타입니다.',
    description: [
        'Radix `Avatar`를 감싼 `Avatar` · `AvatarImage` · `AvatarFallback` 합성입니다. `Avatar`는 `32px`(`size-8`) 정사각 컨테이너로, `1px` 테두리와 `bg-muted`, 컨트롤 반경(`--sp-radius-control`)을 가지며 둥글지 않은 사각형입니다.',
        '`AvatarImage`는 `src`를 불러와 성공했을 때만 렌더링되고, 컨테이너를 꽉 채우는 정사각(`aspect-square size-full object-cover`) 이미지가 됩니다.',
        '`AvatarFallback`은 이미지가 없거나 불러오지 못했을 때 보이며, 모노 폰트(`font-mono`) `text-2xs` `500` 굵기의 이니셜 같은 짧은 텍스트를 가운데 정렬로 표시합니다. Radix의 `delayMs`를 주면 그 시간 뒤에야 대체 요소를 보여 줍니다.',
        '크기는 `className`으로 `size-6`, `size-10`, `size-12`처럼 바꿉니다. `use client` 컴포넌트입니다.',
    ],
    usageNotes: [
        '`AvatarImage`와 `AvatarFallback`을 함께 두는 것이 기본입니다. 이미지 로딩이 끝나기 전이나 실패했을 때도 빈 칸이 되지 않습니다.',
        '아바타를 겹쳐 놓는 그룹은 `-ml-px`로 이웃 테두리를 한 줄로 겹쳐 `2px` 이중 선이 생기지 않게 합니다.',
        '구성원 목록처럼 행 안에서는 아바타 옆에 이름과 이메일, 오른쪽에 `Badge`로 역할을 두는 구성이 `workspace-settings` 화면의 사용 방식입니다.',
        '숫자가 들어가는 대체 텍스트(예: `+5`)에는 `tabular-nums`를 적용합니다.',
    ],
    accessibility: [
        '`AvatarImage`에는 `alt`를 지정해 이미지의 의미를 전달합니다. 이미지 로딩 전에는 `img` 요소 자체가 렌더링되지 않습니다.',
        '`AvatarFallback`은 보이는 텍스트이므로 스크린리더가 이니셜을 그대로 읽습니다. 의미가 필요하면 옆에 이름 텍스트를 함께 둡니다.',
    ],
    props: {},
}
