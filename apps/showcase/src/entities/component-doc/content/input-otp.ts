import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '인증 코드 · PIN처럼 정해진 자릿수의 숫자를 한 칸에 한 자리씩 입력받는 제어 컴포넌트입니다.',
    description: [
        '`InputOtp`는 `length`만큼의 한 글자 `<input>` 슬롯을 `role="group"` 묶음 안에 늘어놓습니다. 슬롯은 `inputMode="numeric"`이고 숫자만 받으며, 숫자가 아닌 글자는 버립니다.',
        '값은 항상 `value`와 `onChange`로 바깥에서 제어합니다. 슬롯 배열 길이가 고정돼 있어 중간 자리를 지워도 뒤쪽 숫자가 앞으로 밀리지 않습니다. 이때 `onChange`로 전달되는 문자열은 빈 자리를 공백으로 채우고 끝의 공백만 잘라 낸 값입니다(예: 세 번째 자리를 지우면 `12 456`).',
        '숫자를 입력하면 다음 슬롯으로 포커스가 넘어가고, 여러 자리를 붙여 넣으면 포커스가 있던 슬롯부터 차례로 채웁니다. 슬롯을 누르거나 포커스가 들어오면 그 슬롯의 숫자가 선택되므로, 이미 채운 자리도 지우지 않고 새 숫자를 입력해 바로 바꿀 수 있습니다. 첫 슬롯에는 `autoComplete="one-time-code"`가 붙어 기기의 인증 코드 자동 채우기를 받을 수 있습니다.',
        '슬롯 크기는 `size`로 정합니다. `sm` `28px`, `default` `32px`, `lg` `36px` 정사각이고, 숫자는 `font-mono` `tabular-nums`로 같은 폭에 놓입니다. 슬롯 사이 간격은 `4px`(`gap-1`)입니다.',
    ],
    usageNotes: [
        '기본 `size="default"`(`32px`)가 `Button` 기본 크기 · `Input`(`h-8`)과 같은 높이이므로, 확인 버튼을 같은 행에 둘 때는 기본 크기끼리 맞춥니다.',
        '자릿수를 검사할 때는 값의 길이 대신 숫자 개수(`value.replace(/\\D/g, "").length`)를 셉니다. 중간에 빈 자리가 있으면 값에 공백이 들어 있기 때문입니다.',
        '자릿수가 모자라는 등의 오류는 `Field` 안의 `FieldError`로 인라인으로 알리고, 같은 내용을 토스트로 다시 띄우지 않습니다.',
        '`use client` 컴포넌트이고 값이 필수 제어 prop이므로, 상태를 가진 클라이언트 컴포넌트 안에서 씁니다.',
    ],
    accessibility: [
        '묶음은 `role="group"`이고 `ariaLabel`이 그룹 이름이 됩니다. 각 슬롯의 이름은 `ariaLabel` 뒤에 자리 번호를 붙인 값(예: `인증 코드 1`)입니다.',
        '슬롯은 각각 `Tab`으로 닿습니다. 슬롯 안에서 `ArrowLeft` · `ArrowRight`로 이웃 슬롯으로 옮기며, 키보드 · 마우스 · 터치 중 무엇으로 슬롯에 들어가도 그 슬롯의 숫자는 선택된 상태가 됩니다.',
        '`Backspace`는 현재 슬롯에 숫자가 있으면 그 숫자만 지우고, 비어 있으면 앞 슬롯의 숫자를 지우며 앞 슬롯으로 포커스를 옮깁니다. `Delete`는 현재 슬롯만 지우고 포커스를 옮기지 않습니다.',
        '포커스는 슬롯 테두리 색이 `ring`으로 바뀌는 한 줄로 표시되고, `disabled`이면 모든 슬롯이 포커스와 입력을 받지 않습니다.',
    ],
    props: {
        InputOtp: {
            length: '슬롯 개수, 곧 입력받을 숫자 자릿수입니다.',
            value: '현재 입력값입니다. 앞에서부터 각 글자가 슬롯 하나에 들어가며, 숫자가 아닌 글자 자리는 빈 슬롯으로 표시됩니다.',
            onChange: '슬롯 내용이 바뀔 때 새 값을 받습니다. 빈 자리는 공백으로 채우고 끝의 공백은 잘라 낸 문자열입니다.',
            size: '슬롯 크기를 정합니다. `sm`은 `28px`, `default`는 `32px`, `lg`는 `36px` 정사각이며 `lg`는 글자도 `text-sm`으로 커집니다.',
            disabled: '`true`이면 모든 슬롯을 비활성화해 포커스와 입력을 막고 흐리게 표시합니다.',
            ariaLabel:
                '묶음의 접근성 이름이며, 각 슬롯 이름은 이 값 뒤에 자리 번호를 붙여 만듭니다. 기본 이름은 `인증 코드`이고 `LocaleProvider`의 `inputOtp.ariaLabel`로도 바꿀 수 있습니다.',
            className: '슬롯을 감싸는 묶음 요소에 더할 클래스입니다. 슬롯 자체의 스타일은 바꾸지 않습니다.',
        },
    },
}
