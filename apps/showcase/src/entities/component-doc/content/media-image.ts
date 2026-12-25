import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '불러오는 동안 스켈레톤을, 실패하면 보조 주소와 직각 플레이스홀더를 보여 주는 이미지 프리미티브입니다.',
    description: [
        '본문 이미지, 썸네일, 라이트박스처럼 불러오기 실패 가능성이 있는 이미지를 그릴 때 `<img>` 대신 씁니다. `use client` 컴포넌트이며 `ImageLightbox`와 `LogFeed` 썸네일도 이 컴포넌트를 씁니다.',
        '`<img>`는 `relative overflow-hidden bg-muted/30` 컨테이너(`containerClassName`) 안에 놓이고, 불러오기 전에는 투명한 채로 그 위에 `Skeleton`이 컨테이너를 덮습니다. 불러오면 스켈레톤을 걷고 이미지를 `150ms` 페이드로 보입니다.',
        '`src`를 불러오지 못하면 `subSrc`가 있을 때 한 번 그 주소로 바꿔 다시 불러옵니다. 그래도 실패하면 이미지 대신 `ImageOff` 아이콘과 문구(`labels`의 `failureMessage`, 없으면 `alt`, `alt`도 비어 있으면 `fallbackLabel`)를 담은 `bg-muted/40` 플레이스홀더(`min-h-24`, 안쪽 여백 `p-3`, `role="img"`)를 그리고 `onError`를 호출합니다. 플레이스홀더는 자체 테두리를 갖지 않아 성공 상태와 같은 상자입니다. 문구는 `leading-4`이고, `@sharpening/css/reset`이 한국어 `lang` 요소에 주는 어절 단위 줄바꿈(`word-break: keep-all`)을 따르므로 `128x96` 썸네일에서도 단어 중간에서 끊기지 않습니다.',
        '`src`가 바뀌면 로딩 상태로 되돌아갑니다. 서버 렌더링된 이미지가 하이드레이션 전에 이미 불러와졌으면 스켈레톤만 걷고 `onLoad`는 호출하지 않으며, 결과를 알 수 없으면 같은 주소를 한 번 더 요청해 로드 · 오류 경로를 다시 탑니다.',
    ],
    usageNotes: [
        '크기는 `containerClassName`으로 컨테이너에 주고(예: `aspect-video`, `h-24 w-32`), `className`(`<img>`에 적용)에는 `size-full object-cover`처럼 채우는 방식을 줍니다. 실패 플레이스홀더도 `containerClassName`을 받으므로 같은 자리에 같은 크기로 그려집니다.',
        '테두리가 필요하면 `containerClassName`에 줍니다(예: `border border-border`). 성공 · 실패 두 상태가 같은 테두리를 쓰고, 썸네일 버튼처럼 바깥 요소가 이미 테두리를 가지면 `containerClassName`에는 테두리를 주지 않아 선이 하나로 유지됩니다.',
        '`alt`가 파일 이름처럼 실패를 설명하지 못하는 값이면 `labels`의 `failureMessage`로 이유를 보입니다. `LocaleProvider`의 `mediaImage.failureMessage`에 넣으면 그 아래 모든 `MediaImage`에 적용되고, `alt`를 비우고 `fallbackLabel`을 넘긴 곳에도 `failureMessage`가 보입니다.',
        '`onError`는 `subSrc`까지 모두 실패한 뒤 한 번만 호출됩니다.',
        '`src` · `alt` · `className`을 뺀 나머지 `<img>` 속성(`loading`, `width`, `onLoad` 등)은 `<img>`에 그대로 전달됩니다.',
    ],
    accessibility: [
        '`alt`가 `<img>`의 대체 텍스트이고, 실패 플레이스홀더는 `role="img"`와 `aria-label`(`alt`, 비어 있으면 `fallbackLabel`)로 같은 이름을 유지합니다. `failureMessage`가 있으면 이름은 `alt`와 그 문구를 쉼표로 이은 문자열입니다.',
        '플레이스홀더의 `ImageOff` 아이콘은 `aria-hidden="true"`입니다.',
    ],
    props: {
        MediaImage: {
            alt: '이미지 대체 텍스트이며, 불러오기에 실패하면 플레이스홀더의 접근성 이름으로도 쓰입니다. `failureMessage`가 없으면 플레이스홀더 문구로도 보입니다.',
            src: '먼저 불러올 이미지 주소입니다. 바뀌면 로딩 상태로 되돌아갑니다.',
            subSrc: '`src`를 불러오지 못했을 때 한 번 대신 시도할 보조 주소입니다.',
            containerClassName: '이미지와 실패 플레이스홀더를 감싸는 컨테이너에 클래스를 더합니다. 크기와 테두리를 여기에 줍니다.',
            fallbackLabel:
                '불러오기에 실패했고 `alt`가 비어 있을 때 플레이스홀더에 보일 문구입니다. 기본 문구는 `이미지를 불러올 수 없습니다`이고 `labels`와 `LocaleProvider`의 `mediaImage.fallbackLabel`로도 바꿀 수 있습니다. 함께 넘기면 이 속성을 씁니다.',
            labels: '실패 문구를 바꿉니다. `failureMessage`는 `alt`가 있어도 플레이스홀더에 보일 문구이고 기본은 빈 문자열(쓰지 않음)입니다. `fallbackLabel`은 `failureMessage`와 `alt`가 모두 비어 있을 때의 문구입니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
        },
    },
}
