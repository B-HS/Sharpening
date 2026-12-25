import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '스크롤이 기준 거리를 넘으면 화면 오른쪽 아래에 나타나 맨 위로 되돌려 주는 플로팅 아이콘 버튼입니다.',
    description: [
        '`position: fixed`(`right-4 bottom-4`, `z-40`) 래퍼(`data-slot="go-to-top"`) 안에 `Button`(`variant="outline"`, `size="icon"`, `32px`)을 둔 구성입니다. 떠 있는 버튼이라 표면 무그림자 규칙의 예외로 `shadow-md`와 `bg-popover`를 씁니다.',
        '스크롤 위치가 `threshold`를 넘으면 `data-visible`이 `true`가 되고, `150ms` 동안 투명도와 `6px` 리프트(`translate-y-1.5`)가 함께 전환되며 나타납니다. 숨은 동안에는 래퍼에 `inert`가 걸려 눌리지 않고 포커스도 받지 않습니다.',
        '기본으로 창(`window`) 스크롤을 감시하고, `targetRef`를 주면 그 요소의 스크롤을 감시하고 그 요소를 맨 위로 되돌립니다. 스크롤 이벤트는 `{ passive: true }`로 받고 `requestAnimationFrame` 한 번으로 묶어 처리합니다.',
    ],
    usageNotes: [
        '창 스크롤용 `GoToTop`은 앱에 한 벌만 둡니다. 이 쇼케이스는 `AppProviders`에서 이미 마운트하고 있으므로 페이지에서 다시 마운트하지 않습니다.',
        '창 스크롤용 버튼이 문서 끝의 마지막 내용을 가리지 않도록, 문서가 스크롤되는 페이지는 스크롤 내용의 맨 끝에 `GoToTopRail`을 둡니다. 레일은 높이 `60px`(`버튼 오프셋 16px + 버튼 32px + 간격 12px`, `h-15`)의 `border-t border-border bg-sidebar` 띠(`data-slot="go-to-top-rail"`, `aria-hidden`)이고, 문서를 끝까지 스크롤하면 버튼이 이 띠 위에 놓입니다. 문서가 `threshold` 넘게 스크롤되지 않아 버튼이 나타나지 않는 화면에서는 아무것도 렌더링하지 않습니다. 고정된 사이드바가 있는 화면에서는 사이드바 옆 본문 열 안에 둡니다.',
        '고정 높이 패널 같은 내부 스크롤 영역에 쓸 때는 `targetRef`로 그 영역을 가리킵니다. 버튼은 여전히 `position: fixed`이므로, 패널 모서리에 두려면 패널 상자에 `transform`을 주어 고정 위치의 기준 블록으로 만듭니다. 버튼이 끝까지 스크롤한 마지막 내용을 가리지 않도록 스크롤 내용 아래에 `버튼 오프셋 16px + 버튼 32px + 간격 12px` 이상의 패딩(`pb-15`)을 둡니다.',
        '버튼은 `size="icon"`이라 굵은 포인터(터치)에서 중앙에 `44px` 터치 영역을 둡니다. 화면 오른쪽 아래의 다른 고정 요소(토스트 등)와 겹치면 `className`으로 위치를 옮깁니다.',
    ],
    accessibility: [
        '네이티브 `<button type="button">`이라 `Enter`와 `Space`로 실행되며, 접근성 이름은 `ariaLabel`(기본 `맨 위로 이동`)입니다.',
        '숨은 상태에서는 래퍼가 `inert`라 `Tab` 순서와 접근성 트리에서 빠지고, 나타나면 다시 포커스를 받을 수 있습니다.',
        '`prefers-reduced-motion: reduce`이면 `isSmooth`와 상관없이 즉시 이동합니다.',
    ],
    props: {
        GoToTop: {
            threshold: '버튼이 나타나는 스크롤 거리(px)로, 감시 대상의 스크롤 위치가 이 값을 넘으면 표시합니다.',
            targetRef: '창 대신 감시하고 맨 위로 되돌릴 스크롤 요소를 가리키며, 비어 있으면 창 스크롤을 씁니다.',
            isSmooth: '`true`이면 부드럽게 이동하고, `false`이면 즉시 이동합니다.',
            className: '고정 위치 래퍼에 더할 클래스로, 위치(`right-*` · `bottom-*`)나 쌓임 순서를 바꿀 때 씁니다.',
            ariaLabel:
                '아이콘 전용 버튼의 접근성 이름입니다. 기본 이름은 `맨 위로 이동`이고 `LocaleProvider`의 `goToTop.ariaLabel`로도 바꿀 수 있습니다.',
        },
        GoToTopRail: {
            threshold: '같은 화면의 `GoToTop`에 준 `threshold`와 맞추는 값(px)으로, 문서가 이 거리보다 더 스크롤될 때만 띠를 렌더링합니다.',
        },
    },
}
