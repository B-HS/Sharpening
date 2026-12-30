import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '`outline` 버튼 트리거를 누르면 `Popover` 안에 `Calendar`를 열어 날짜 하나를 고르는 컨트롤입니다.',
    description: [
        '트리거는 `Button`의 `outline` 변형에 `data-slot="date-picker"`를 준 버튼입니다. 왼쪽에 달력 아이콘을, 오른쪽에 선택한 날짜를 `dateFormat`(기본 `YYYY-MM-DD`, 로컬 시간) 표기의 `font-mono tabular-nums`로 보여 주며, 선택 전에는 `placeholder`를 본문 글꼴의 `text-muted-foreground`로 보여 줍니다.',
        '누르면 `PopoverContent`(바깥 패딩 없음, 폭은 내용에 맞춤)가 트리거 왼쪽 끝에 맞춰 열리고, 그 안에 테두리를 지운 `Calendar`가 들어갑니다. 날짜를 누르면 `onChange`가 호출되고 팝오버가 닫힙니다.',
        '`hasDateInput`을 켜면 달력 위에 높이 `32px` 입력 줄이 놓입니다. `20261225`, `2026-12-25`, `2026. 12. 25.`, `2026/1/2`, `2026년 12월 25일`처럼 연 · 월 · 일 순서로 적은 글자와 붙여 넣은 글자를 읽습니다. 월과 일을 두 자리로 적으면 적는 동안 바로 `onChange`를 호출하고 달력도 그 달로 옮깁니다. 한 자리(`2026.1.2`)는 뒤에 숫자가 이어질 수 있어 `Enter`를 누르거나 입력 줄을 벗어나거나 팝오버를 닫을 때 호출합니다.',
        '없는 날짜와 고를 수 없는 날짜는 자릿수가 차면 바로, 덜 적은 글자는 `Enter`를 누르거나 입력 줄을 벗어날 때 입력 줄 아래에 오류를 보이고 `onChange`를 호출하지 않습니다. `Escape`는 확정하지 않은 글자를 버리고 닫습니다. 이미 확정한 값은 되돌리지 않습니다. 달을 넘기거나 고를 수 없는 날을 눌러도 적던 글자와 오류는 그대로이고, 다른 창이나 탭에 다녀오는 동안에는 확정하지 않습니다.',
        '열림 상태는 컴포넌트 안에서 관리하고, 날짜는 사용처가 `value`와 `onChange`로 제어합니다. `value`가 없으면 달력은 `defaultMonth`의 달, 그것도 없으면 이번 달로 열립니다. `disabled`이면 트리거가 `opacity-40`이 되고 열리지 않습니다.',
        '`hasDateInput`을 켠 팝오버는 화면에 남은 높이를 넘지 않습니다. 낮은 화면에서는 입력 줄이 먼저 보이고 달력의 나머지는 팝오버 안에서 `VirtualScroll`의 막대로 스크롤하며, 키보드로 옮긴 포커스는 보이는 자리까지 스크롤합니다.',
    ],
    usageNotes: [
        '같은 행에 놓이는 `Input` · `Select` · `Combobox` · `Button`과는 기본 크기(`default`, `32px`)로 높이를 맞춥니다.',
        '헤더 · 필터 바 안에서는 `size="bar"`로 바 높이를 채우고, 이웃 셀과의 구분선은 `className`에 `border-s border-border` 또는 `border-e border-border` 한쪽만 더합니다.',
        '트리거 폭은 날짜 문구에 맞춰 정해집니다. 같은 열의 다른 컨트롤과 폭을 맞춰야 하면 `className`으로 폭을 줍니다.',
        '생일이나 만료일처럼 지금과 먼 날짜를 고르는 칸, 여러 날짜를 이어서 적는 폼에는 `hasDateInput`을 켭니다. 적는 동안 `onChange`가 여러 번 호출될 수 있으므로 값이 바뀔 때마다 저장하는 화면은 저장을 늦춥니다.',
        '`onClear`를 넘기면 입력 줄을 비우고 확정할 때 호출됩니다. 눌러서 비우는 버튼은 그리지 않으므로 필요하면 옆에 따로 둡니다. `onClear`가 없으면 빈칸은 이전 날짜로 돌아갑니다.',
        '값은 `Date`입니다. `2026-12-25` 같은 문자열을 `new Date`에 넣으면 UTC 자정이 되어 시간대에 따라 하루가 어긋나므로, 문자열은 `@sharpening/core/lib/date`의 `parseDate`로 읽고 `formatDate`로 씁니다.',
        'react-hook-form에서는 `Controller`로 감싸 `field.ref`를 `ref`에 넘깁니다. 제출에 실패하면 오류가 난 칸의 트리거로 포커스가 갑니다. 일반 `form` 전송에는 `name`을 씁니다.',
        '보이는 문구가 날짜뿐이라 어떤 날짜 필드인지 알 수 없으므로 `ariaLabel`로 필드 이름(예: `배포 예정일`)을 줍니다.',
        '팝오버 안 `Calendar`의 요일과 버튼 이름은 `LocaleProvider`의 `locale`과 `calendar` 문구를 따릅니다. 달력 문구를 대신 받는 prop은 없습니다.',
    ],
    accessibility: [
        '트리거는 `Popover` 트리거라 `aria-haspopup="dialog"`와 `aria-expanded`를 가집니다. `ariaLabel`을 주면 접근성 이름이 `배포 예정일, 2026-12-18`처럼 필드 이름과 현재 문구를 함께 읽고, 없으면 보이는 문구(선택한 날짜 또는 `placeholder`)입니다. `id` · `aria-invalid` · `aria-describedby`는 트리거 버튼에 붙습니다.',
        '팝오버가 열리면 포커스가 안의 첫 버튼(기본 이름 `이전 달`)으로 옮겨지고, `Escape`나 바깥 클릭으로 닫힙니다. 달력 안의 조작과 이름은 `Calendar`와 같습니다.',
        '`hasDateInput`을 켜면 포커스가 달력의 고른 날(없으면 `hasTodayMark`를 켠 곳은 오늘, 그 밖에는 1일)로 옮겨져 휴대폰에서 열자마자 키보드가 달력을 가리지 않습니다. `Tab` 한 번으로 입력 줄에 갑니다. 팝오버의 접근성 이름은 `ariaLabel`, 없으면 `placeholder` 문구입니다.',
        '입력 줄의 접근성 이름은 기본 `날짜 직접 입력`입니다. 오류는 `role="alert"`로 알리고, 입력에 `aria-invalid`와 오류 문구를 가리키는 `aria-describedby`를 겁니다.',
    ],
    props: {
        DatePicker: {
            value: '선택된 날짜입니다. 트리거에 `dateFormat` 표기로 표시되고 달력이 이 날짜의 달로 열립니다. 없거나 유효하지 않은 날짜(예: `new Date("")`)이면 `placeholder`가 보입니다.',
            onChange:
                '달력에서 날짜를 누르거나 입력 줄에 적은 날짜가 확정되면 그 날 `00:00`(로컬 시간)의 `Date`로 호출됩니다. 달력에서 누르면 호출 뒤 팝오버가 닫힙니다. 입력 줄에 지금 값과 같은 날짜를 적으면 호출하지 않습니다.',
            onClear:
                '입력 줄을 비우고 `Enter`를 누르거나 입력 줄을 벗어나거나 팝오버를 닫을 때 호출됩니다. 넘기지 않으면 비울 수 없는 칸이라 이전 날짜로 돌아갑니다.',
            size: '트리거 버튼의 높이를 정합니다. `sm` `28px`, `default` `32px`, `lg` `36px`이고, `bar` · `bar-sm`은 테두리와 반경 없이 바 높이를 채우는 셀입니다.',
            dateFormat:
                '날짜 표기입니다. `YYYY-MM-DD` 또는 `YYYY.MM.DD`이고 트리거의 문구와 접근성 이름, 입력 줄에 쓰입니다. 폼으로 보내는 값(`name`)은 이 값과 상관없이 `YYYY-MM-DD`입니다.',
            hasDateInput: '`true`이면 달력 위에 날짜를 직접 적는 입력 줄을 둡니다.',
            hasTodayMark: '안의 `Calendar`에 넘기는 값입니다. `true`이면 오늘을 표시합니다.',
            isDateDisabled:
                '그 날 `00:00`(로컬 시간)의 `Date`를 받아 고를 수 없는 날이면 `true`를 돌려주는 함수입니다. 안의 `Calendar`에 넘기고, 입력 줄에 적은 날짜에도 적용합니다.',
            defaultMonth: '`value`가 없을 때 열리는 달입니다. 종료일 칸을 시작일의 달에서 열 때 씁니다. 연도와 월만 씁니다.',
            placeholder:
                '`value`가 없을 때 트리거에 흐리게 보이는 문구입니다. `ariaLabel`이 없으면 트리거의 접근성 이름도 됩니다. 기본 문구는 `날짜 선택`이고 `labels`와 `LocaleProvider`의 `datePicker.placeholder`로도 바꿀 수 있습니다. 함께 넘기면 이 속성을 씁니다.',
            id: '트리거 버튼의 `id`입니다. `FieldLabel`의 `htmlFor`로 연결하면 라벨을 눌러도 달력이 열립니다. 라벨만 연결하면 접근성 이름이 라벨 문구로 바뀌어 날짜를 읽지 않으므로 `ariaLabel`을 함께 줍니다.',
            name: '폼으로 보낼 이름입니다. 넘기면 숨은 입력이 `YYYY-MM-DD` 값을 보냅니다. 값이 없으면 빈 문자열이고 `disabled`이면 보내지 않습니다.',
            ariaLabel: '트리거의 필드 이름입니다. 접근성 이름은 이 값과 현재 문구(날짜 또는 `placeholder`)를 쉼표로 이은 문자열이 됩니다.',
            'aria-invalid': '트리거에 붙습니다. 오류가 있는 필드이면 `true`를 넘겨 테두리를 `destructive` 색으로 바꿉니다.',
            'aria-describedby': '트리거를 설명하는 요소의 `id`입니다. `FieldError`나 `FieldDescription`의 `id`를 넘깁니다.',
            disabled: '트리거를 비활성으로 만들어 달력을 열 수 없게 합니다.',
            ref: '트리거 버튼을 가리킵니다. 폼 라이브러리가 오류가 난 칸으로 포커스를 옮길 때 씁니다.',
            labels: '선택 전 문구(`placeholder`), 입력 줄의 접근성 이름(`dateInput`, 기본 `날짜 직접 입력`), 잘못 적었을 때의 문구(`invalidDateMessage`, 기본 `{format} 형식의 올바른 날짜를 입력하세요.`), 고를 수 없는 날을 적었을 때의 문구(`unavailableDateMessage`, 기본 `고를 수 없는 날짜입니다.`)를 바꿉니다. 두 오류 문구는 `{format}` 자리에 `dateFormat` 값을 넣습니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '트리거 버튼에 더할 클래스입니다. 폭을 정하거나 바 안에서 한쪽 구분선을 더할 때 씁니다.',
        },
    },
}
