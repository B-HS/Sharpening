import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '브라우저 기본 `<select>`에 컨트롤 모양과 펼침 아이콘을 입힌 선택 상자입니다.',
    description: [
        '`NativeSelect`는 `relative w-full` 래퍼(`data-slot="native-select"`) 안에 `w-full` `<select>`와 끝 쪽(LTR 오른쪽 · RTL 왼쪽, `inset-e-2`) `ChevronDown` 아이콘을 둡니다. `<select>`는 `appearance-none`으로 브라우저 기본 화살표를 지우고, 아이콘 자리를 위해 끝 쪽 안쪽 여백(`pe-7`)을 둡니다. 아이콘은 `pointer-events-none`이라 눌러도 `<select>`가 열립니다.',
        '높이는 `32px`(`h-8`), 글자는 `text-xs`, 테두리는 `border-input`, 반경은 `var(--sp-radius-control)`이며 그림자가 없습니다. 비활성이면 `<select>`와 아이콘이 함께 `opacity-40`이 되고 포인터 이벤트를 받지 않습니다. `aria-invalid`를 주면 테두리가 `border-destructive`로 바뀌고, 포커스되면 `ring` 색 테두리가 우선합니다.',
        '`className`은 래퍼에 붙어 폭과 배치(`w-24`, `shrink-0`, `basis-*`)를 정하고, 아이콘도 래퍼 끝 쪽을 따라갑니다. 나머지 props는 모두 `<select>`에 전달되고, 자식으로 `<option>`과 `<optgroup>`을 그대로 씁니다. `name`, `required`, `defaultValue` 같은 네이티브 폼 동작을 그대로 쓸 수 있습니다.',
        '`use client` 없이 작성돼 Server Component에서 바로 렌더링할 수 있습니다. 목록은 운영체제 기본 표면으로 열리므로 모바일에서는 기기의 선택 화면이 뜹니다.',
    ],
    usageNotes: [
        '폭은 `className`으로 정합니다(예: `className="w-24 shrink-0"`). 기본은 부모 폭을 채우는 `w-full`입니다.',
        '같은 행에 놓이는 `Input` · `Button`과는 기본 높이 `32px`로 맞춥니다.',
        '폼에서는 `Field` 안에서 `FieldLabel`의 `htmlFor`와 `NativeSelect`의 `id`를 연결하고, 보조 문구는 `FieldDescription`으로 둡니다.',
        '오류는 `NativeSelect`의 `aria-invalid`(빨간 테두리)와 `FieldLabel`의 `data-invalid`, `FieldError` 문구로 함께 알립니다. 색만으로 오류를 전달하지 않습니다.',
    ],
    accessibility: [
        '네이티브 `<select>`이므로 키보드 조작과 스크린리더 안내는 브라우저 기본 동작을 따릅니다.',
        '포커스는 테두리 색만 `ring`으로 바뀌는 한 줄로 표시되고 바깥 링은 없습니다(`outline-none focus-visible:border-ring`).',
        '보이는 라벨이 없으면 `aria-label`을 줍니다. `id`와 `aria-*` 속성은 `<select>`에 붙습니다. `aria-invalid`를 주면 스크린리더가 오류 상태를 함께 읽습니다.',
    ],
    props: {},
}
