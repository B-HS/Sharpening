import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '라벨 · 컨트롤 · 설명 · 오류 문구를 하나의 폼 필드로 묶고, 필드 여러 개를 묶음과 제목으로 정리하는 폼 레이아웃 합성입니다.',
    description: [
        '`Field`는 필드 하나를 이루는 세로 묶음(`flex flex-col gap-1.5`, `role="group"`)입니다. 안에 `FieldLabel`, 입력 컨트롤, `FieldDescription`, `FieldError`를 차례로 둡니다. 체크박스 행처럼 가로로 놓을 때는 `className`으로 `flex-row items-center`를 줍니다.',
        '`FieldLabel`은 `Label`에 `data-slot="field-label"`과 오류 색을 더한 라벨입니다. `data-invalid`가 `true`이면 글자가 `text-destructive`로 바뀝니다. `FieldDescription`은 `text-2xs` `leading-relaxed` `text-muted-foreground` 보조 문구입니다.',
        '`FieldError`는 오류 문구를 `role="alert"`인 `text-2xs` `font-medium` `text-destructive` 문단으로 그립니다. `children`이 있으면 그것을, 없으면 `errors` 배열에서 `message`가 있는 첫 항목을 보여 주며, 보여 줄 내용이 없으면 아무것도 렌더링하지 않습니다.',
        '`FieldSet`(`<fieldset>`, 세로 `gap-3`)과 `FieldLegend`(`<legend>`, `text-xs` `font-semibold`)는 관련 필드 묶음에 제목을 붙이고, `FieldGroup`(세로 `gap-4`)은 필드 사이 간격을 맞추는 단순 묶음입니다. `<legend>`는 `<fieldset>`의 flex 항목이 아니어서 `gap`을 받지 않으므로, `FieldLegend`가 아래 여백 `12px`(`mb-3`)를 가져 다른 자식 사이 간격(`gap-3`)과 맞춥니다.',
        '`FieldLabel`이 `use client` 컴포넌트인 `Label`을 쓰지만 `field.tsx` 자체에는 `use client`가 없어 Server Component에서도 합성할 수 있습니다.',
    ],
    usageNotes: [
        '다필드 폼은 `react-hook-form` + `zodResolver`로 검증하고, 필드마다 `FieldLabel data-invalid={Boolean(errors.x)}`, 컨트롤 `aria-invalid={Boolean(errors.x)}`, `FieldError errors={[errors.x]}`를 함께 둡니다.',
        '인라인 오류(`FieldError`)가 있을 때는 같은 내용을 토스트로 다시 띄우지 않습니다. 토스트는 제출 성공 같은 결과 알림에만 씁니다.',
        '`FieldLabel`의 오류 색은 `data-invalid`, 컨트롤의 오류 테두리는 `aria-invalid`로 각각 켜지므로 두 속성을 같은 조건으로 함께 줍니다.',
        '폼 아래 실행 버튼 묶음은 `640px` 미만에서 세로로 쌓고 그 이상에서 가로로 놓습니다(`flex-col sm:flex-row`).',
    ],
    accessibility: [
        '`FieldError`는 `role="alert"`이므로 오류 문구가 나타나면 스크린리더가 바로 읽습니다.',
        '`FieldSet`과 `FieldLegend`는 네이티브 `<fieldset>` · `<legend>`라 legend 문구가 묶음 안 컨트롤들의 그룹 이름이 됩니다.',
        '`FieldLabel`은 네이티브 `<label>`이므로 `htmlFor`로 컨트롤의 `id`를 가리켜 접근성 이름을 연결합니다. 오류 문구를 설명으로도 읽히게 하려면 컨트롤의 `aria-describedby`에 `FieldError`의 `id`를 연결합니다.',
    ],
    props: {
        FieldError: {
            errors: '검증 라이브러리의 오류 객체 목록입니다. `children`이 없을 때 `message`가 있는 첫 항목의 문구를 보여 주고, 모두 비어 있으면 아무것도 렌더링하지 않습니다.',
        },
    },
}
