import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: 'GFM Markdown 문자열을 동기 파서로 해석해 Server Component에서 바로 렌더링하는 본문 컴포넌트입니다.',
    description: [
        '`use client` 없이 작성된 Server Component입니다. 내부 파서(`internal/markdown-parser.ts`)가 문자열을 블록(헤딩 · 문단 · 목록 · 표 · 코드 · 인용 · 구분선)과 인라인 노드로 동기 해석하므로, 클라이언트 비동기 파싱 없이 서버 HTML에 본문이 그대로 들어갑니다.',
        '헤딩(`h1`~`h6`)에는 한글과 영문을 지원하는 결정적 슬러그 `id`가 붙고, 같은 제목이 반복되면 `-1`, `-2`를 덧붙입니다. 헤딩에 포인터를 올리거나 링크에 포커스하면 `#` 섹션 링크가 나타납니다.',
        '코드 블록은 `CodeBlock`(언어 · 파일 이름 · 구문 강조)으로, 표는 `Table`로, 구분선은 `Separator`로, 이미지는 `MediaImage`로 렌더링합니다. 체크리스트(`- [x]`), 순서 · 비순서 목록, GitHub 콜아웃(`[!NOTE]` · `[!TIP]` · `[!IMPORTANT]` · `[!WARNING]` · `[!CAUTION]`)을 지원합니다.',
        '인라인은 굵게(`600`), 기울임, 취소선, 인라인 코드, 링크, 이미지와 화이트리스트 태그 `<u>` · `<kbd>`만 해석합니다. 링크와 이미지 주소는 `javascript:` 같은 실행 스킴을 걸러 내고, 외부 링크는 새 탭(`noopener noreferrer`)으로 엽니다.',
        '보조 함수 `extractMarkdownToc(content)`는 같은 파서로 헤딩만 뽑아 `{ id, level, text }` 목록을 돌려주므로, 본문과 같은 `id`를 가리키는 목차를 만들 수 있습니다.',
    ],
    usageNotes: [
        '본문 컨테이너(카드 · 패널)는 바깥 패딩 없이 두고, `Markdown`을 담는 내부 영역에 패딩을 줍니다. 루트는 `sp-prose`와 블록 사이 `gap-3.5` 세로 흐름이며 기본 글자 크기는 `14px`(`text-sm`)입니다.',
        '한 페이지에 같은 헤딩을 가진 `Markdown`을 둘 이상 두면 `id`가 겹칩니다. 슬러그 중복은 한 번의 호출 안에서만 피합니다.',
        '헤딩에는 자체 `scroll-margin`이 없고(`sp-prose` 헤딩 규칙에도 두지 않습니다), `@sharpening/css/reset`의 `html` `scroll-padding-block-start`가 해시 이동 위치를 고정 헤더 바로 아래로 맞춥니다. 값은 주 헤더 높이(모바일 `40px`, `md` 이상 `44px`)이고, `md` 이상에서 `data-sticky-chrome="sub-bar"`인 고정 보조 헤더가 문서에 있으면 보조 헤더 높이(`40px`)를 더한 `84px`입니다. 헤딩이나 사용처에 `scroll-mt-*`를 따로 더하지 않습니다.',
        '목차는 `extractMarkdownToc`로 만들고 `#${id}` 링크로 연결합니다. 문서 가장자리 인디케이터가 필요하면 본문을 감싼 요소를 `ScrollbarToc`의 `containerRef`로 넘깁니다.',
        '입력 중 미리보기처럼 내용이 자주 바뀌는 곳에서도 그대로 쓸 수 있습니다. `Editor`의 분할 · 미리보기 모드가 이 컴포넌트를 씁니다.',
    ],
    accessibility: [
        '헤딩 · 목록 · 표 · 인용은 시맨틱 요소(`h1`~`h6`, `ul` · `ol`, `table`, `blockquote`)로 렌더링됩니다.',
        '헤딩 옆 섹션 링크의 접근성 이름은 기본 `<헤딩 텍스트> 섹션 링크`이고, 포커스를 받으면 보입니다(`focus-visible:opacity-100`).',
        '체크리스트의 체크 표시는 `aria-hidden` 장식이고, 항목 텍스트 앞의 화면 밖 문구(`sr-only`, 기본 `완료:` · `미완료:`)가 상태를 스크린리더에 전달합니다.',
    ],
    props: {
        Markdown: {
            content: '렌더링할 GFM Markdown 원문 문자열입니다.',
            hasHardBreaks: '`true`이면 문단 안의 줄바꿈을 `<br>`로 그대로 살리고, `false`이면 줄을 공백으로 이어 한 문단으로 흘립니다.',
            labels: '제목 링크의 접근성 이름과 체크 항목의 문구(`headingLink` · `checked` · `unchecked`)를 바꿉니다. `headingLink`는 `{heading}` 자리를 쓸 수 있습니다. 서버 컴포넌트라 `LocaleProvider`를 읽지 않으므로 여러 언어를 쓰는 화면에서는 직접 넘깁니다. 본문 안 `CodeBlock`의 복사 버튼과 `MediaImage`의 문구는 `LocaleProvider`를 따릅니다.',
            className: '루트(`data-slot="markdown"`)에 더할 클래스로, 바깥 여백이나 글자 크기를 조정할 때 씁니다.',
        },
    },
}
