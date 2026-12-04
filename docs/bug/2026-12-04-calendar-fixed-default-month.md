# Calendar — 선택 값이 없으면 늘 2026년 12월을 보여 주던 문제

## 대상 파일

- `packages/shadcn/components/calendar.tsx` (`readCurrentMonthKey`, `readServerMonthKey`, `useSyncExternalStore`)
- 영향: `packages/shadcn/components/date-picker.tsx`(값 없는 `DatePicker`의 팝오버)
- 문서: `apps/showcase/src/entities/component-doc/content/calendar.ts`, `date-picker.ts`

## 증상

- `selected`와 `defaultMonth`가 모두 없으면 표시 월이 상수 `DEFAULT_ANCHOR_YEAR` · `DEFAULT_ANCHOR_MONTH`(2026년 12월)로 고정됐습니다. `DatePicker`는 `defaultMonth`를 넘기지 않으므로 값 없는 `DatePicker`가 실제 날짜와 상관없이 2026년 12월로 열립니다. 2027년부터는 지난 달력이 먼저 보입니다.

## 재현

1. `/components/date-picker`의 `크기` 묶음에서 값 없는 트리거를 열면 머리글이 `2026.12`입니다(점검일 2026-12-04라 화면만으로는 구분되지 않습니다).
2. 소스에서 `anchorDate`가 없을 때 `DEFAULT_ANCHOR_YEAR` · `DEFAULT_ANCHOR_MONTH`만 쓰고 현재 날짜를 읽는 경로가 없음을 확인했습니다.

## 원인

- 서버 렌더링과 하이드레이션 결과를 같게 하려고 기준 달을 상수로 둔 것으로 보이며, 클라이언트에서 이번 달로 바꾸는 단계가 없었습니다.

## 해결

- `useSyncExternalStore(subscribe, readCurrentMonthKey, readServerMonthKey)`로 이번 달을 읽습니다. 서버와 하이드레이션 중에는 고정 기준 달(`SERVER_RENDER_MONTH`, 2026년 12월)을 써서 하이드레이션 불일치를 막고, 하이드레이션 직후 React가 클라이언트 값과 비교해 이번 달로 다시 그립니다. 하이드레이션 없이 마운트되는 경우(팝오버 안 `DatePicker` 달력)는 처음부터 이번 달입니다.
- `selected` · `defaultMonth`가 있으면 이전과 같이 그 달을 씁니다.

## 적용 시점

- 렌더 결과가 현재 시각에 따라 달라지는 클라이언트 컴포넌트는 렌더 중에 `new Date()`를 직접 쓰지 않고, 서버 스냅샷을 고정한 `useSyncExternalStore`로 읽습니다. 서버 렌더링 결과와 첫 화면을 같게 해야 하면 사용처가 `defaultMonth`를 넘깁니다.
