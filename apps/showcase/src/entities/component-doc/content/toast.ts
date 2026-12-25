import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '작업 결과를 화면 모서리에 잠시 띄워 알리는 토스트로, `sonner`의 `Toaster`를 Sharpening 스타일로 감싼 컴포넌트입니다.',
    description: [
        '`Toaster`는 `sonner`의 `Toaster`를 `unstyled` 모드로 감싸고 토스트 각 부분(`toast` · `icon` · `content` · `title` · `description` · `actionButton` · `cancelButton` · `closeButton`)에 클래스를 입힙니다. 토스트를 띄우는 함수는 컴포넌트가 아니라 `sonner`의 `toast`이므로 `import { toast } from "sonner"`로 가져와 호출합니다. `AppToaster`는 같은 컴포넌트의 별칭입니다.',
        '토스트는 `1px` `border-border` 테두리와 시작 쪽(LTR 왼쪽 · RTL 오른쪽) `4px` 의미 색상 막대를 가지며 그림자가 없습니다. 막대 색은 기본 `primary`, `toast.success`는 `success`, `toast.error`는 `destructive`, `toast.warning`은 `warning`, `toast.info`는 `ring`입니다. 폭은 `w-80`(`320px`)이며 `sonner`의 모바일 규칙에 따라 뷰포트가 `600px` 이하이면 좌우 `16px` 여백만 남기고 화면 폭을 채웁니다. 문서 방향이 RTL 이어도 좌우 여백은 양쪽 `16px`로 같습니다. 반경은 컨트롤 반경(`var(--sp-radius-control)`)입니다.',
        '아이콘과 본문은 세로가 아닌 가로(`flex-row items-center gap-2.5`)로 정렬되고, 닫기 버튼은 끝 쪽(LTR 오른쪽 · RTL 왼쪽) 가운데에 고정됩니다. `description`은 제목 아래 `text-2xs` 보조 문구로, `action` · `cancel`은 `h-7` 버튼으로 그려집니다.',
        '토스트가 여러 개 쌓이면 최신 토스트만 내용을 보이고 이전 토스트는 위로 `14px`씩 올라가며 테두리 띠만 드러냅니다. 마우스를 올리면 겹치지 않게 펼쳐집니다.',
        '`position`의 기본값은 `bottom-right`, `closeButton`의 기본값은 `true`입니다. 그 밖의 `sonner` `Toaster` props(`duration` · `visibleToasts` · `expand` 등)는 그대로 넘길 수 있습니다.',
    ],
    usageNotes: [
        '`Toaster`(또는 `AppToaster`)는 앱 전체에서 한 번만 마운트합니다. 이 쇼케이스에서는 앱 공용 Provider에 이미 마운트돼 있으므로 이 문서의 데모처럼 각 화면에서는 `toast`만 호출합니다.',
        '의미에 맞는 함수를 고릅니다. 완료는 `toast.success`, 실패는 `toast.error`, 주의는 `toast.warning`, 안내는 `toast.info`, 중립 알림은 `toast`입니다.',
        '되돌릴 수 있는 작업에는 `action`(예: `실행 취소`)을 붙이고, 진행이 있는 작업에는 `toast.promise`로 `loading` · `success` · `error` 문구를 한 번에 지정합니다.',
        '데이터 화면의 오류는 토스트가 아니라 `Alert`와 재시도 버튼으로 화면에 남깁니다. 토스트는 시간이 지나면 사라지는 결과 알림에 씁니다.',
    ],
    accessibility: [
        '`sonner`가 토스트 영역을 `aria-live="polite"` 영역으로 렌더링해 새 토스트가 스크린리더에 알려집니다. 영역의 접근성 이름은 기본 `Notifications`에 단축키 표시(`alt+T`)를 붙인 값입니다.',
        '`Alt` + `T`를 누르면 토스트 영역으로 포커스가 이동합니다(`sonner`의 `hotkey` 기본값).',
        '닫기 버튼은 기본으로 그려지고 접근성 이름은 기본 `Close toast`이며, 굵은 포인터에서는 터치 영역이 `44px`로 넓어집니다.',
    ],
    props: {
        Toaster: {
            position:
                '토스트가 쌓이는 화면 모서리 또는 가장자리를 정합니다. 값은 `sonner`의 위치 값(`top-left` · `top-center` · `top-right` · `bottom-left` · `bottom-center` · `bottom-right`)이고 기본은 오른쪽 아래입니다.',
            closeButton: '`false`이면 각 토스트 끝 쪽의 닫기 버튼을 그리지 않습니다. 이 래퍼는 `sonner`와 달리 기본값을 `true`로 둡니다.',
            labels: '토스트 영역의 접근성 이름(`containerAriaLabel`, 기본 `Notifications`)과 닫기 버튼의 접근성 이름(`close`, 기본 `Close toast`)을 바꿉니다. `containerAriaLabel` 속성을 함께 넘기면 그 속성을 씁니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다. 토스트 본문은 `toast`를 부르는 쪽이 정합니다.',
        },
    },
}
