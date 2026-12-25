import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '아바타 · 이름 · 역할 배지 · 소개에 통계 격자와 링크 바를 더한 프로필 카드입니다.',
    description: [
        '작성자 · 멤버 · 담당자처럼 한 사람의 정보를 묶어 보여 줄 때 씁니다. `use client` 없이 작성된 Server Component이고, 외곽 `section`은 `border border-border bg-card p-0`이라 바깥 패딩 없이 영역마다 자기 패딩을 가집니다.',
        '머리 영역(`p-4`)에는 `44px`(`size-11`) `Avatar`, `600` 굵기 이름(`h2`), `roleLabel`이 있으면 `outline` `Badge`, 모노 글꼴 `handle`, `bio`가 차례로 놓입니다. 이름 줄은 폭이 모자라면 `roleLabel` 배지를 다음 줄로 내리고, 그래도 넘치는 이름과 `handle`은 말줄임됩니다.',
        '`stats`가 있으면 위 선 아래에 `dl`을 한 줄로 그리고, 항목 수만큼 같은 폭의 칸(`grid-flow-col auto-cols-fr`)으로 나눕니다. 칸 사이는 `border-s`(첫 칸은 `first:border-s-0`) `1px` 선 하나이고, 각 칸은 `sp-eyebrow` 라벨(`dt`)과 모노 · `tabular-nums` 값(`dd`)입니다. 값이 숫자 `0`이면 `text-muted-foreground`로 흐리게 표시하고, 칸이 좁으면 라벨과 값을 말줄임합니다.',
        '`links`가 있으면 맨 아래 `36px`(`h-9`) 바에 `LinkGroup variant="flush"`를 그려 아이콘 링크를 바 폭에 균등 분할합니다. 링크 라벨은 툴팁으로 보입니다.',
        '`avatarSrc`가 없거나 이미지를 불러오기 전 · 실패한 경우에는 `AvatarFallback`이 보입니다. 내용은 `avatarFallback`, 없으면 `name`을 공백으로 나눈 단어의 첫 글자를 최대 두 글자까지 대문자로 이은 값입니다.',
    ],
    usageNotes: [
        '통계는 항목 수와 관계없이 한 줄에 놓이므로 빈 칸이 생기지 않습니다. 카드 폭이 `300px` 안팎이면 세 개, 넓어도 네 개 정도로 두어 칸마다 라벨과 값이 잘리지 않게 합니다.',
        '사이드바처럼 이미 테두리가 있는 패널 안에 넣을 때는 `className`으로 테두리를 한쪽만 남겨 이중 선을 피합니다. `/examples/tech-blog`의 작성자 패널은 `border-0 border-b border-border`를 줍니다.',
        '이름은 `h2`로 렌더링되므로 페이지의 제목 계층에 맞는 위치에 둡니다.',
        '`links`의 항목은 `LinkGroup`과 같은 `LinkGroupItem`(`id`, `label`, `href`, `icon`, `isExternal`) 형식입니다. 링크 바가 아이콘 전용이므로 `icon`과 뜻이 분명한 `label`을 함께 줍니다.',
    ],
    accessibility: [
        '아바타 이미지의 대체 텍스트는 `name`입니다.',
        '통계는 `dl` · `dt` · `dd`로 그려 라벨과 값이 짝으로 읽힙니다.',
        '링크 바는 `LinkGroup`의 `nav`이고 접근성 이름은 기본 `<name> 링크`(예: `김도윤 링크`)입니다. 각 링크의 접근성 이름은 항목의 `label`입니다.',
    ],
    props: {
        UserCard: {
            name: '카드 제목으로 보이는 이름이며, 아바타 대체 텍스트와 이니셜 폴백에도 쓰입니다.',
            handle: '이름 아래에 모노 글꼴로 보이는 계정 식별자입니다. 없으면 줄을 그리지 않습니다.',
            roleLabel: '이름 오른쪽에 `outline` `Badge`로 보이는 역할 문구입니다.',
            bio: '머리 영역 아래쪽에 보이는 소개 문구입니다.',
            avatarSrc: '아바타 이미지 주소입니다. 없거나 불러오지 못하면 이니셜 폴백이 보입니다.',
            avatarFallback: '이미지 대신 보일 아바타 문구입니다. 없으면 `name`에서 만든 최대 두 글자 이니셜을 씁니다.',
            stats: '`label`과 `value` 쌍의 목록으로, 머리 영역 아래에 항목 수만큼 균등 분할한 한 줄 통계를 그립니다. 비어 있으면 그리지 않습니다.',
            links: '카드 맨 아래 `LinkGroup` 바에 놓일 링크 목록입니다. 비어 있으면 바를 그리지 않습니다.',
            labels: '링크 바의 접근성 이름(`links`, 기본 `{name} 링크`)을 바꿉니다. `{name}` 자리에는 카드의 이름이 들어갑니다. 서버 컴포넌트라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다.',
            className: '카드 외곽 `section`에 클래스를 더합니다. 패널 안에 넣을 때 테두리를 조정하는 데 씁니다.',
        },
    },
}
