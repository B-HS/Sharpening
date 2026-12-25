import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '대화 입력에 붙은 파일을 이름과 크기로 보여 주는 칩이며, 제거 버튼을 선택적으로 제공합니다.',
    description: [
        '`Attachment`는 `28px`(`h-7`) 높이의 칩 하나로, 시작 쪽부터 아이콘, 파일 이름, 크기 라벨, 제거 버튼 순서로 놓입니다. 칩은 `1px` 테두리와 컨트롤 반경(`2px`)을 가지며 그림자가 없습니다.',
        '`mime`이 `text/`로 시작하면 문서 아이콘, 그 밖이거나 `mime`이 없으면 클립 아이콘을 그립니다. 파일 이름은 `500` 굵기이고 칩이 부모 폭을 넘으면 말줄임(`truncate`)으로 잘립니다.',
        '`sizeLabel`은 `font-mono tabular-nums` 로 표시되고 줄어들지 않습니다. `onRemove`를 넘겼을 때만 `16px` 제거 버튼이 나오므로 읽기 전용 칩과 제거 가능한 칩을 같은 컴포넌트로 만듭니다.',
        "`Attachment`는 `'use client'` 모듈입니다. 파일 목록 상태는 칩이 갖지 않으므로 호출하는 쪽이 목록을 들고 `onRemove`에서 항목을 제거합니다.",
    ],
    usageNotes: [
        '칩을 `flex-wrap`으로 여러 줄에 늘어놓을 때는 굵은 포인터에서 줄 중심 거리가 `44px` 이상이 되도록 `pointer-coarse:gap-y-4`를 줍니다. 줄 간격이 `gap-1.5`이면 위아래 칩의 제거 버튼 터치 영역이 겹쳐 아래 줄 첨부가 대신 제거됩니다.',
        '파일 크기 같은 숫자 라벨은 `sizeLabel`에 `12 KB`처럼 단위까지 포함한 문자열로 넘깁니다.',
        '목록이 비면 칩 영역 대신 빈 상태 문구를 보여 줍니다. 칩 자체에는 빈 상태가 없습니다.',
    ],
    accessibility: [
        '제거 버튼은 `<button type="button">`이고 접근성 이름은 기본 `<파일 이름> 제거`입니다. 아이콘은 보조 기술에 이름을 주지 않으므로 이 `aria-label`이 유일한 이름입니다.',
        '굵은 포인터에서 제거 버튼의 터치 영역은 중앙 `44px` 정사각형으로 넓어집니다.',
    ],
    props: {
        Attachment: {
            name: '칩에 표시할 파일 이름이며 제거 버튼의 접근성 이름(기본 `<name> 제거`)에도 쓰입니다.',
            sizeLabel: '파일 이름 뒤에 `font-mono tabular-nums`로 표시할 크기 문구이고, 없으면 그리지 않습니다.',
            mime: '`text/`로 시작하면 문서 아이콘, 그 밖의 값이거나 없으면 클립 아이콘을 고르는 데 쓰는 MIME 문자열입니다.',
            onRemove: '넘기면 칩 끝에 제거 버튼이 나타나고, 누를 때 이 콜백을 호출합니다.',
            labels: '제거 버튼의 접근성 이름(`remove`, 기본 `{name} 제거`)을 바꿉니다. `{name}` 자리에는 파일 이름이 들어갑니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '칩 루트 요소에 병합할 클래스이며, 최대 폭 제한처럼 부모에 맞춘 크기를 줄 때 씁니다.',
        },
    },
}
