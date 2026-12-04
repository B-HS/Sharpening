import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '데이터가 도착하기 전에 결과가 놓일 자리를 같은 크기로 채워 보여 주는 로딩 자리표시자입니다.',
    description: [
        '`Skeleton`은 `muted` 배경의 직사각형 `div`에 `animate-pulse`를 입힌 Server Component입니다. 반경은 `rounded-none`이고 그림자 · 테두리가 없습니다.',
        '자체 크기는 정하지 않으므로 `className`으로 `h-4 w-32`, `size-10`, `w-2/3`처럼 대체할 내용의 크기를 직접 줍니다. 여러 개를 `flex` · `grid`로 배치해 텍스트 줄, 프로필, 표 행 같은 결과의 윤곽을 만듭니다.',
        '`div`의 나머지 속성은 그대로 전달됩니다.',
    ],
    usageNotes: [
        '데이터 로딩의 기본 표현은 `Skeleton`이며 `Spinner`는 `LIVE`처럼 인라인 상태에만 씁니다.',
        '로딩 화면은 결과와 같은 형태로 만듭니다. 행 높이 · 열 폭 · 간격을 결과와 맞춰 두면 데이터가 도착해도 레이아웃이 밀리지 않습니다.',
        '표나 목록 행처럼 반복되는 자리는 결과 행과 같은 행 높이 안에 `Skeleton`을 열마다 하나씩 둡니다.',
    ],
    accessibility: [],
    props: {},
}
