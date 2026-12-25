import type { ComponentDocContent } from '@entities/component-doc/component-doc.type'

export const COMPONENT_DOC_CONTENT: ComponentDocContent = {
    summary: '한 달을 일요일부터 시작하는 7열 격자로 보여 주고 날짜 하나를 고르는 달력입니다.',
    description: [
        '`Calendar`는 `256px`(`w-64`) 카드 표면(`border border-border bg-card p-3`, 구조 반경 `0`)입니다. 위쪽 줄에 `24px` 이전 달 · 다음 달 버튼과 `2026.12` 형식의 `tabular-nums` 연월 표시를, 아래에 요일 머리글(기본 `일`~`토`)과 날짜 버튼 격자를 둡니다.',
        '날짜 버튼은 `28px`(`h-7`) 높이의 `tabular-nums` 셀입니다. 선택된 날짜는 `bg-primary text-primary-foreground`로 채워지고, 나머지는 호버 때 배경만 `bg-muted`로 바뀝니다. 그 달의 첫 요일 앞은 빈 칸으로 채웁니다.',
        '표시 월은 `selected`가 있으면 그 달, 없으면 `defaultMonth`의 달, 둘 다 없으면 브라우저 시계의 이번 달입니다. 서버 렌더링 결과에는 이번 달을 알 수 없어 고정된 기준 달(`2026년 12월`)을 그리고, 하이드레이션 직후 이번 달로 바꿉니다. 이동 버튼으로 옮긴 달은 표시 월로부터의 차이로 기억하며, `selected`가 다른 달로 바뀌면 그 달로 다시 맞춥니다.',
        '선택 상태는 달력 안에 저장하지 않습니다. 날짜를 누르면 그 날 `00:00`(로컬 시간)의 `Date`로 `onSelect`가 호출되고, 사용처가 그 값을 `selected`로 다시 넘겨야 선택 표시가 바뀝니다. 날짜 하나만 고를 수 있고 범위 선택은 없습니다. `DatePicker`가 이 달력을 팝오버 안에 씁니다.',
        '`hasTodayMark`를 켜면 브라우저 시계의 오늘을 `600` 굵기와 `1px` 테두리로 표시합니다. 고른 날과 겹치면 채운 바탕과 굵기만 남습니다. 서버 렌더링 결과에는 표시가 없고 하이드레이션 직후 나타납니다. `isDateDisabled`가 `true`를 돌려준 날은 숫자가 `opacity-40`으로 흐려지고 누를 수 없습니다. 이미 고른 날은 고를 수 없는 날이어도 흐려지지 않습니다.',
    ],
    usageNotes: [
        '`Calendar`는 자체 테두리를 가진 카드입니다. 테두리가 있는 팝오버 · 패널 안에 넣을 때는 `className="border-0"`으로 테두리를 지워 `2px` 이중 선을 막습니다(`DatePicker`와 같은 방식).',
        '패널 폭을 채워야 하면 `className="w-full"`을 줍니다. 날짜 셀은 7열 격자라 폭에 맞춰 함께 늘어납니다.',
        '이전 달 · 다음 달 버튼은 `24px`이지만 굵은 포인터에서 `COARSE_POINTER_TOUCH_TARGET`으로 중앙 `44px` 터치 영역을 가집니다. 버튼 주변을 더 좁히지 않습니다.',
        '선택 값이 없는 달력은 이번 달을 표시합니다. 다른 달부터 보여 줘야 하거나 서버 렌더링 결과와 첫 화면을 같게 하려면 `defaultMonth`를 넘깁니다.',
        '다른 언어로 보이려면 `LocaleProvider`로 감싸 `locale`과 `labels`를 함께 넘깁니다. `locale`(기본 `ko`)은 요일 머리글, 날짜 버튼 이름, `{yearMonth}`의 언어를 정하고 `labels`는 버튼 이름과 연월 표시를 정합니다. `Calendar` 자체에는 언어 속성이 없습니다.',
        '고를 수 있는 기간도 `isDateDisabled` 하나로 정합니다(예: 여행 기간 밖이면 `true`). 달 이동은 막지 않습니다. 렌더링할 때마다 보이는 날 수만큼 호출되므로 가벼운 비교만 합니다.',
    ],
    accessibility: [
        '이전 달 · 다음 달 버튼은 접근성 이름이 기본 `이전 달` · `다음 달`인 네이티브 `<button>`이고, 포커스는 테두리 색만 `ring`으로 바뀌는 한 줄로 표시됩니다.',
        '날짜 격자는 `role="grid"`와 `aria-label`(예: `2026년 12월 달력`)을 갖고, 요일 머리글 줄과 주마다 `role="row"` 줄을 둡니다. 머리글 칸은 `role="columnheader"`, 날짜 버튼과 빈 칸은 `role="gridcell"`이며, 날짜 버튼은 `aria-selected`와 전체 날짜를 읽는 `aria-label`(예: `2026년 12월 18일`)을 가집니다.',
        '날짜 버튼 중 하나만 `Tab` 순서에 들어갑니다(선택된 날짜, 없으면 `hasTodayMark`를 켠 달력은 오늘, 그 밖에는 그 달 1일). 격자 안에서는 `ArrowLeft` · `ArrowRight`가 하루, `ArrowUp` · `ArrowDown`이 일주일, `Home` · `End`가 그 주의 처음 · 끝, `PageUp` · `PageDown`이 한 달씩 포커스를 옮기고, 달 경계를 넘으면 표시 월도 따라 바뀝니다. `Enter` · `Space`로 포커스된 날짜를 선택합니다.',
        '`hasTodayMark`의 오늘 버튼에는 `aria-current="date"`가 붙습니다. 고를 수 없는 날은 `disabled`가 아니라 `aria-disabled="true"`라 방향키가 지나갈 수 있고, `Enter` · `Space`와 누르기는 아무 일도 하지 않습니다.',
    ],
    props: {
        Calendar: {
            selected:
                '선택된 날짜입니다. 이 날짜가 채워진 셀로 표시되고, 값이 다른 달로 바뀌면 표시 월도 그 달로 맞춰집니다. 유효하지 않은 날짜(예: `new Date("")`)는 넘기지 않은 것으로 다룹니다.',
            defaultMonth:
                '`selected`가 없을 때 처음 보여 줄 달입니다. 날짜 부분은 쓰지 않고 연도와 월만 씁니다. 유효하지 않은 날짜는 넘기지 않은 것으로 다룹니다.',
            onSelect: '날짜 버튼을 누르면 그 날 `00:00`(로컬 시간)의 `Date`로 호출됩니다. 선택 표시를 바꾸려면 받은 값을 `selected`로 다시 넘깁니다.',
            hasTodayMark: '`true`이면 오늘을 `600` 굵기와 `1px` 테두리로 표시하고 `aria-current="date"`를 줍니다. 오늘은 브라우저 시계로 정합니다.',
            isDateDisabled:
                '그 날 `00:00`(로컬 시간)의 `Date`를 받아 고를 수 없는 날이면 `true`를 돌려주는 함수입니다. 그 날은 흐려지고 `onSelect`를 호출하지 않습니다.',
            labels: '이전 달 · 다음 달 버튼의 접근성 이름(`previousMonth` · `nextMonth`), 연월 표시(`heading`, 기본 `{year}.{month}`), 격자 이름(`grid`, 기본 `{yearMonth} 달력`)을 바꿉니다. `heading`과 `grid`는 `{year}` · `{month}`(두 자리) · `{yearMonth}` 자리를 쓸 수 있습니다. 넘기지 않은 문구는 `LocaleProvider`의 문구, 없으면 기본 문구입니다.',
            className: '달력 표면에 더할 클래스입니다. 폭을 바꾸거나(`w-full`) 다른 테두리 안에서 자체 테두리를 지울 때(`border-0`) 씁니다.',
        },
    },
}
