import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '제목 · 본문 · 수치 · 레이블 · 인라인 코드 12가지 글자 스타일을 한 컴포넌트로 제공하고 변형에 맞는 시맨틱 태그를 고릅니다.',
    description: [
        '`Typography`는 `variant`로 글자 크기 · 굵기 · 행간 · 색을 정하는 순수 서버 컴포넌트입니다. 모든 변형은 기본 색이 `text-foreground`이고, 굵기는 `400` · `500` · `600`만 씁니다.',
        '제목 계열은 `display`(`text-2xl`, 작은 화면 이상 `text-3xl`), `h1`(`text-lg`), `h2`(`text-base`), `h3`(`text-sm`)입니다. 본문 계열은 `body`(`text-xs`, 기본), `doc`(`text-sm`, 줄 높이 `leading-6`), `muted`(`text-xs`, muted 색)입니다.',
        '수치 계열 `metric`(`text-2xl`)과 `submetric`(`text-xl`)은 `tabular-nums`가 켜져 있습니다. 레이블 계열 `micro`(`text-2xs`, 대문자)와 `eyebrow`(`text-3xs`, 넓은 자간 대문자)는 muted 색이고, `code`는 컨트롤 반경과 `1px` 테두리, `bg-muted`의 인라인 코드 칩입니다.',
        '렌더링되는 태그는 변형이 정합니다. `display`와 `h1`은 `h1`, `h2`는 `h2`, `h3`는 `h3`, `code`는 `code`이고 나머지는 `p`입니다. 선택된 변형은 `data-variant` 속성으로도 남습니다.',
    ],
    usageNotes: [
        '`display`와 `h1`은 모두 `h1` 태그가 됩니다. 한 페이지에 `h1`이 둘 이상 생기지 않도록 시각만 필요한 곳에서는 `asChild`로 다른 태그를 씁니다.',
        '태그를 바꾸거나 링크 · `label` 같은 요소에 글자 스타일만 입히려면 `asChild`를 켜고 자식 요소 하나를 넘깁니다. 이 경우 자식 요소가 그대로 렌더링됩니다.',
        '숫자를 크게 보이는 지표에는 `metric` · `submetric`을 쓰고, 값이 `0`이면 `className="text-muted-foreground"`로 명도를 낮춥니다.',
        '화면 위계는 `11px`(`text-2xs`), `12px`(`text-xs`), `14px`(`text-sm`) 세 크기와 명도로 만드는 것이 기본입니다. 변형을 고를 때 크기 남발 대신 `body` · `muted` · `micro`로 위계를 만듭니다.',
        '해시나 식별자 같은 고정폭 값은 `code` 변형 또는 `font-mono`로 표시합니다. 색은 의미 토큰만 쓰고 `className`에 `#hex`를 넣지 않습니다.',
    ],
    accessibility: [
        '변형이 맞는 시맨틱 태그(`h1` · `h2` · `h3` · `p` · `code`)를 고르므로 제목 계층이 보조기기에 전달됩니다. 시각 스타일과 문서 구조가 어긋나면 `asChild`로 태그를 바꿉니다.',
    ],
    props: {
        Typography: {
            variant:
                '글자 스타일을 고릅니다. `display` · `h1` · `h2` · `h3`는 제목, `body` · `doc` · `muted`는 본문, `metric` · `submetric`은 숫자 지표, `micro` · `eyebrow`는 대문자 레이블, `code`는 인라인 코드 칩이며 변형에 따라 렌더링 태그도 정해집니다.',
            asChild: '`true`이면 변형이 고른 태그 대신 자식 요소 하나에 같은 클래스와 `data-*` 속성을 합쳐 렌더링합니다.',
        },
    },
}
