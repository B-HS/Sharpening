import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '아이콘과 라벨, 값 또는 링크를 한 행씩 1px 선으로 나눠 보여 주는 메타 정보 목록입니다.',
    description: [
        '배포 · 문서 · 게시글의 출처, 시각, 담당자처럼 짧은 라벨-값 정보를 세로로 나열할 때 씁니다. `use client` 없이 작성된 Server Component이고, 외곽 `ul`은 `border border-border bg-card p-0`입니다.',
        '각 행(`li`)은 `px-3 py-2`, `text-xs leading-4`(줄 높이 `16px`)여서 한 줄 행의 높이는 `32px`이며 왼쪽에 아이콘과 라벨(`text-muted-foreground`), 오른쪽에 값(`text-foreground`)을 둡니다. 행 사이는 `border-b`로 나뉘고 마지막 행은 `last:border-b-0`으로 외곽선과 겹치지 않습니다.',
        '아이콘은 `[&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0`으로 `14px`에 맞춰 글자와 세로 중앙을 맞춥니다. 라벨과 값은 한 줄을 넘으면 말줄임되고, 값은 `tabular-nums`로 숫자 폭을 고정합니다.',
        '`href`가 있으면 값이 밑줄 링크가 되고, `http://` · `https://` 주소는 `target="_blank"`와 `rel="noopener noreferrer"`로 새 탭에서 엽니다. `isMono`이면 값이 모노 글꼴 `text-2xs`로 바뀝니다.',
    ],
    usageNotes: [
        '커밋 해시 · 시각 · 버전처럼 자릿수를 맞춰 읽어야 하는 값에는 `isMono`를 줍니다.',
        '사이드바처럼 이미 테두리가 있는 패널 안에 넣을 때는 `className`으로 테두리를 한쪽만 남겨 이중 선을 피합니다. `/examples/tech-blog`의 작성자 패널은 `border-0 border-b border-border`를 줍니다.',
        '라벨 없이 아이콘과 값만 둘 수 있습니다. 이때 아이콘만으로 값의 뜻이 드러나지 않으면 라벨을 둡니다.',
    ],
    accessibility: [
        '목록은 `ul` · `li`로 그려 항목 수와 순서가 목록으로 읽힙니다.',
        '컴포넌트는 아이콘에 접근성 이름을 붙이지 않습니다. 값의 뜻은 라벨 문구로 전달합니다.',
    ],
    props: {
        LogInfoList: {
            items: '`id` · `value`와 선택 항목 `icon` · `label` · `href` · `isMono`로 이루어진 행 목록이며, 순서대로 한 행씩 그립니다.',
            className: '외곽 `ul`에 클래스를 더합니다. 패널 안에 넣을 때 테두리를 조정하는 데 씁니다.',
        },
    },
}
