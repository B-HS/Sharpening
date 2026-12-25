import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '대화 목록을 세로로 스크롤하고 끝 쪽 아래 모서리 버튼으로 맨 아래 메시지까지 이동하는 영역입니다.',
    description: [
        '`MessageScroller`는 `relative flex min-h-0 flex-1 flex-col` 루트 안에 내부 스크롤 영역과 최신 메시지 이동 버튼을 둔 컴포넌트입니다. 스크롤 영역은 `overflow-y-auto`이고 자식 사이 간격은 `gap-3`, 안쪽 여백은 `p-3 pb-13`입니다.',
        '이동 버튼은 끝 쪽 아래(`inset-e-3 bottom-3`, LTR 오른쪽 아래 · RTL 왼쪽 아래)에 떠 있는 `28px` 아이콘 버튼이며, 누르면 스크롤 영역을 맨 아래까지 부드럽게(`smooth`) 스크롤합니다. 이 버튼은 포털 오버레이 밖에서 그림자(`shadow-md`)를 가질 수 있는 예외 요소입니다.',
        '아래 여백 `52px`(`pb-13`)는 버튼 오프셋 `12px`, 버튼 `28px`, 간격 `12px`의 합입니다. 끝까지 스크롤하면 마지막 내용이 버튼 위 `12px`에서 끝나고, 스크롤 도중에는 내용이 버튼 아래를 지나갑니다.',
        "`flex-1`과 `min-h-0`만 있고 높이를 정하지 않으므로 높이가 정해진 flex 컬럼 부모 안에 놓아야 스크롤이 생깁니다. 클라이언트 훅(`useRef`)을 쓰는 `'use client'` 모듈입니다.",
    ],
    usageNotes: [
        '높이가 정해진 부모(`h-72`, 패널 안의 `flex-1` 영역 등)를 `flex flex-col`로 두고 그 안에 `MessageScroller`를 넣습니다. 부모에 높이가 없으면 목록이 늘어나기만 하고 스크롤되지 않습니다.',
        '자식은 `Message` 같은 대화 항목을 나열합니다. 간격과 안쪽 여백은 스크롤러가 주므로 자식에 따로 바깥 여백을 주지 않습니다.',
        '새 메시지가 추가되어도 자동으로 맨 아래로 스크롤하지 않습니다. 맨 아래 이동은 버튼을 눌렀을 때만 일어납니다.',
        '스크롤 영역의 아래 여백 `pb-13`은 버튼이 마지막 내용을 가리지 않게 하는 값이며 컴포넌트가 고정합니다. 버튼 위치나 크기를 바꾸는 변경은 이 여백과 함께 바꿉니다.',
    ],
    accessibility: [
        '이동 버튼은 `<button type="button">`이고 접근성 이름은 기본 `최신 메시지로 이동`입니다. 포커스되면 `border-ring`으로 표시합니다.',
        '굵은 포인터에서 버튼의 터치 영역은 중앙 `44px` 정사각형으로 넓어지며, 아래 여백이 그 영역도 내용에 닿지 않게 합니다.',
    ],
    props: {
        MessageScroller: {
            children: '스크롤 영역 안에 세로로 나열할 대화 항목이며, 보통 `Message`들입니다.',
            labels: '이동 버튼의 접근성 이름(`scrollToLatest`, 기본 `최신 메시지로 이동`)을 바꿉니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '루트 요소에 병합할 클래스이며, 부모 안에서 차지할 높이나 폭을 조정할 때 씁니다.',
        },
    },
}
