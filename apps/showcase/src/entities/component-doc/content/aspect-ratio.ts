import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '너비를 따라 높이가 정해지는 고정 가로세로 비율 상자입니다.',
    description: [
        'Radix `AspectRatio`를 감싼 단일 컴포넌트입니다. `ratio`(가로 나누기 세로, 기본 `1`)를 주면 부모 너비를 꽉 채우고 높이가 그 비율로 정해집니다. 예를 들어 `16 / 9`는 와이드 화면 비율입니다.',
        'Radix 안쪽에서는 `width: 100%`, `padding-bottom`이 비율의 역수인 바깥 래퍼를 만들고, 자식을 그 안에 `position: absolute`로 가득 채웁니다. `className`과 나머지 props는 이 안쪽 요소에 적용됩니다.',
        '이미지, 영상, 미리보기, 지도처럼 로딩 전후로 크기가 변하지 않아야 하는 영역의 자리를 잡는 데 씁니다. `use client` 컴포넌트입니다.',
    ],
    usageNotes: [
        '`className`은 비율 상자 안쪽 요소에 붙으므로 배경, 정렬(`grid place-items-center`), 테두리를 여기에 줍니다. 크기는 `ratio`와 부모 너비가 정하므로 높이를 따로 주지 않습니다.',
        '`Card` 상단에 풀블리드 미디어를 둘 때는 `AspectRatio`에 `border-b border-border`를 주고 아래 영역에는 위쪽 선을 주지 않아 이중 선을 피합니다.',
        '미디어 편집 화면(`/examples/media-studio`)처럼 미리보기 칸을 `ratio={16 / 9}`로 고정하고 안쪽 내용을 가운데 정렬해 씁니다.',
    ],
    accessibility: [],
    props: {},
}
