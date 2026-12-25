import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '카테고리 · 날짜 · 제목 · 요약 · 태그를 한 장에 담는 `0px` 반경의 아티클 목록 카드입니다.',
    description: [
        '`use client` 없이 작성된 Server Component입니다. 루트는 `article`(`data-slot="post-card"`)이고 바깥 패딩 없이(`p-0`) 내부 영역별로 패딩을 둡니다. 머리 · 제목 · 요약을 담는 링크 영역(`p-4`, 남는 높이를 채움)과, 태그가 있을 때만 붙는 풀블리드 하단 태그 스트립(`border-t`, `px-4 py-2`)으로 나뉩니다.',
        '링크 영역 머리에는 카테고리 `Badge`(일반 `secondary`, 공지 `signal`)와 공지일 때의 `Marker`(`tone="signal"`, `NOTICE`), 오른쪽에 읽기 시간과 날짜(`font-mono`, `tabular-nums`)가 놓입니다. 제목은 `600` 굵기 `14px`로 최대 두 줄, 요약은 `12px`로 최대 두 줄까지 보이고 넘치면 말줄임됩니다.',
        '`isNotice`이면 배경이 `muted` 25%를 `card`에 섞은 불투명한 색으로 살짝 짙어지고 공지 표식이 붙습니다. `isHidden`이면 카드 배경은 그대로 두고 안쪽 내용(링크 영역 · 태그 스트립)만 반투명(`opacity-50`)해지며 제목 앞에 `[숨김]`이 붙습니다. 호버 시에는 배경만 `muted` 35%를 섞은 불투명한 색으로 바뀝니다. 배경이 늘 불투명하므로 `gap-px bg-border` 격자 위에서도 틈 색이 비치지 않습니다.',
    ],
    usageNotes: [
        '카드는 자체 `1px` 테두리를 가집니다. 여러 장을 헤어라인 격자로 놓을 때는 격자에 `gap-px bg-border`와 바깥 테두리를 주고 카드에는 `className="border-0"`을 주어 이중 선을 막습니다. 마지막 행에 빈 칸이 생기면 틈 색이 드러나므로 열 수의 배수로 채웁니다.',
        '날짜는 `updatedAt` 문자열이 그대로 `<time dateTime>`과 화면 표시 양쪽에 쓰이므로 `YYYY-MM-DD` 같은 기계가 읽을 수 있는 형식으로 넘깁니다.',
        '태그는 `#` 접두사를 붙여 표시하므로 `tags`에는 `#` 없이 넘깁니다. 태그 문자열이 그대로 목록 `key`로 쓰이므로 중복 없이 넘깁니다.',
        '목록이 비면 카드 대신 `Empty`를, 불러오는 중에는 `Skeleton`을 같은 격자 자리에 둡니다.',
    ],
    accessibility: [
        '머리 · 제목 · 요약이 하나의 링크(`<a href>`) 안에 있어 `Tab` 한 번으로 닿고 `Enter`로 이동합니다. 링크에 별도 `aria-label`이 없어 접근성 이름은 카테고리 · 읽기 시간 · 날짜 · 제목 · 요약을 이어 읽은 문장이 됩니다. 하단 태그 스트립은 링크 밖의 일반 텍스트입니다.',
        '포커스는 링크 영역 안쪽 `1px` 링(`focus-visible:ring-1 focus-visible:ring-inset`)으로 표시되고, 숨김 카드에서도 포커스를 받은 링크는 불투명하게 돌아와 링이 흐려지지 않습니다.',
        '숨김 상태는 제목 앞 문구(기본 `[숨김]`)로 스크린리더에도 전달됩니다.',
    ],
    props: {
        PostCard: {
            title: '카드 제목으로, `isHidden`이면 앞에 `[숨김]`이 붙습니다.',
            href: '카드 링크 영역이 이동할 주소입니다.',
            category: '머리 왼쪽 `Badge`에 표시할 카테고리 이름입니다.',
            updatedAt: '머리 오른쪽에 표시하고 `<time>`의 `dateTime`에도 쓰는 날짜 문자열입니다.',
            excerpt: '제목 아래 최대 두 줄로 보이는 요약으로, 없으면 요약 줄을 그리지 않습니다.',
            readTimeLabel: '날짜 왼쪽에 표시할 읽기 시간 문구(예: `6분`)로, 없으면 생략합니다.',
            tags: '하단 태그 스트립에 `#` 접두사와 함께 표시할 태그 목록으로, 비어 있으면 스트립을 그리지 않습니다.',
            isNotice: '`true`이면 공지 카드로 표시해 카테고리 배지를 `signal`로 바꾸고 `NOTICE` 표식과 짙은 배경을 더합니다.',
            isHidden: '`true`이면 비공개 · 숨김 글로 표시해 카드 안쪽 내용을 반투명하게 하고 제목 앞에 `[숨김]`을 붙입니다.',
            labels: '공지 표식(`notice`, 기본 `NOTICE`)과 숨김 글의 제목(`hiddenTitle`, 기본 `[숨김] {title}`)을 바꿉니다. `{title}` 자리에는 카드 제목이 들어갑니다. 서버 컴포넌트라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다.',
            className: '루트 `article`에 더할 클래스로, 격자 안에서 테두리를 지울 때(`border-0`) 등에 씁니다.',
        },
    },
}
