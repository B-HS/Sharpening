import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '여러 줄 텍스트를 입력받는 기본 입력 컨트롤로, `Input`과 같은 테두리 · 포커스 · 오류 표현을 가진 네이티브 `<textarea>`입니다.',
    description: [
        '`Textarea`는 네이티브 `<textarea>`에 `data-slot="textarea"`와 디자인 시스템 스타일만 더하고, 글이 넘치면 보이는 `VirtualScroll` 막대를 함께 그리는 컴포넌트입니다. `value`, `defaultValue`, `rows`, `maxLength`, `placeholder`, `disabled` 같은 속성은 모두 그대로 전달됩니다.',
        '최소 높이는 `80px`(`min-h-20`)이고 폭은 부모를 채웁니다(`w-full min-w-0`). 안쪽 여백은 좌우 `10px` · 상하 `8px`, 글자는 `text-xs`이며, `1px` `border-input` 테두리와 컨트롤 반경(`var(--sp-radius-control)`)을 가지고 그림자가 없습니다.',
        '글이 넘치면 브라우저 스크롤바 대신 `VirtualScroll`의 막대가 호버 · 스크롤 중에 나타납니다. 막대(`data-slot="textarea-scrollbar"`)는 `<textarea>`를 감싸지 않고 바로 앞의 형제로 두어 CSS 앵커 위치로 겹칩니다. 그래서 `className` · `ref` · 배치는 `<textarea>`에 그대로 적용됩니다. 앵커 위치를 지원하지 않는 브라우저에서는 브라우저 스크롤바가 보입니다.',
        '`use client` 없이 작성된 컴포넌트라 Server Component에서 바로 렌더링할 수 있습니다(막대만 클라이언트 리프입니다). 글자 수 표시처럼 값을 상태로 다룰 때만 사용하는 쪽을 클라이언트 컴포넌트로 둡니다.',
    ],
    usageNotes: [
        '다줄 `Textarea` 옆에 한 줄 `Button`을 나란히 두지 않습니다. 제출 · 취소 버튼은 입력 아래 행에 둡니다.',
        '라벨 · 설명 · 오류 문구와 함께 쓸 때는 `Field` 안에 `FieldLabel htmlFor`, `Textarea id`, `FieldDescription`, `FieldError`를 차례로 둡니다.',
        '오류 상태는 `aria-invalid`로 표시합니다. 테두리가 `border-destructive`로 바뀌고, 라벨에는 `data-invalid`를 주어 함께 색을 바꿉니다.',
        '`<textarea>` 앞에 `position: absolute`인 형제가 하나 있습니다. 부모에서 첫째 자식을 고르는 선택자(`first:` · `:first-child`)는 `<textarea>`에 맞지 않고, 마지막 자식을 고르는 선택자는 그대로 맞습니다. `<textarea>` 자체를 `absolute` · `fixed`로 두면 막대가 놓이지 않으므로 감싼 요소에 위치를 줍니다.',
        '최소 높이를 바꿀 때는 `className`에 `min-h-*`를 줍니다. 글자 수 표시는 `tabular-nums`로 두고, 아직 입력이 없어 `0`이면 `text-muted-foreground`로 낮춥니다.',
    ],
    accessibility: [
        '네이티브 `<textarea>`이므로 `Enter`가 줄바꿈이고 `Tab`은 다음 요소로 포커스를 옮깁니다. `disabled`이면 포커스와 입력을 받지 않습니다.',
        '포커스는 테두리 색이 `ring`으로 바뀌는 한 줄로 표시됩니다(`focus-visible:border-ring`). 오류 상태에서도 포커스 동안에는 포커스 테두리가 우선합니다.',
        '보이는 라벨을 `htmlFor`로 연결하거나, 라벨이 없으면 `aria-label`로 이름을 붙입니다. 오류 문구는 `aria-describedby`로 입력과 연결할 수 있습니다.',
    ],
    props: {},
}
