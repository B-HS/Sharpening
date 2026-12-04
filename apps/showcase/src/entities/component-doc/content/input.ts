import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '한 줄 텍스트를 입력받는 기본 입력 컨트롤로, 폼 기본 높이 `32px`에 맞춘 네이티브 `<input>`입니다.',
    description: [
        '`Input`은 네이티브 `<input>`에 `data-slot="input"`과 디자인 시스템 스타일만 더한 컴포넌트입니다. `type`, `value`, `defaultValue`, `placeholder`, `disabled`, `readOnly` 같은 속성은 모두 그대로 전달됩니다.',
        '높이는 `h-8`(`32px`)로 같은 행의 `Button`(기본 크기) · `InputGroup` · `InputOtp`와 맞고, `w-full min-w-0`이라 부모 폭을 채우면서 flex 안에서 줄어들 수 있습니다. 표면은 `1px` `border-input` 테두리와 컨트롤 반경(`var(--sp-radius-control)`)을 가지며 배경이 투명하고 그림자가 없습니다.',
        '`type="file"`이면 파일 선택 버튼이 테두리와 배경 없이 `24px` 높이의 `text-xs` `font-medium` 문구로 정리됩니다. 자리표시자는 `text-muted-foreground`입니다.',
        '`use client` 없이 작성된 컴포넌트라 Server Component에서 바로 렌더링할 수 있습니다. 값을 상태로 다룰 때만 사용하는 쪽을 클라이언트 컴포넌트로 둡니다.',
    ],
    usageNotes: [
        '라벨 · 설명 · 오류 문구와 함께 쓸 때는 `Field` 안에 `FieldLabel htmlFor`, `Input id`, `FieldDescription`, `FieldError`를 차례로 둡니다.',
        '오류 상태는 `aria-invalid`로 표시합니다. 테두리가 `border-destructive`로 바뀌고, 라벨에는 `data-invalid`를 주어 함께 색을 바꿉니다.',
        '다필드 폼은 `react-hook-form` + `zodResolver`로 검증하고 `FieldError errors={[form.formState.errors.fieldName]}`로 인라인 오류를 보여 줍니다. 인라인 오류가 있을 때는 같은 내용을 토스트로 다시 띄우지 않습니다.',
        '같은 행의 버튼은 기본 크기(`32px`)로 높이를 맞춥니다. 앞뒤에 아이콘이나 고정 문구를 붙이려면 `InputGroup`을 씁니다.',
        '숫자를 입력받는 칸에는 `tabular-nums`를, 식별자처럼 고정폭이 필요한 값에는 `font-mono`를 `className`으로 더합니다.',
    ],
    accessibility: [
        '네이티브 `<input>`이므로 키보드 입력과 `Tab` 이동이 브라우저 기본대로 동작하고, `disabled`이면 포커스와 입력을 받지 않습니다.',
        '포커스는 테두리 색이 `ring`으로 바뀌는 한 줄로 표시됩니다(`focus-visible:border-ring`). 오류 상태에서도 포커스 동안에는 포커스 테두리가 우선합니다.',
        '보이는 라벨을 `htmlFor`로 연결하거나, 라벨이 없으면 `aria-label`로 이름을 붙입니다. 오류 문구는 `aria-describedby`로 입력과 연결할 수 있습니다.',
    ],
    props: {},
}
