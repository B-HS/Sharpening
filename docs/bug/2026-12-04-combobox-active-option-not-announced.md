# Combobox — 화살표 키 강조가 스크린리더에 전달되지 않고 옵션이 Tab 순서에 들어가던 문제

## 대상 파일

- `packages/shadcn/components/combobox.tsx` (`Combobox`, `getOptionId`, `handleMoveActiveIndex`)
- 문서: `apps/showcase/src/entities/component-doc/content/combobox.ts`

## 증상

- 열린 목록의 검색 입력에서 `ArrowDown`을 눌러 강조를 옮겨도 입력에 `role`과 `aria-activedescendant`가 없어(`null`) 스크린리더가 강조 이동을 알 수 없었습니다.
- 검색 입력에서 `Tab`을 누르면 포커스가 옵션 `<button>`(`role="option"`, 문구 `전체 리전`)으로 갔습니다.
- 강조가 `max-h-48` 목록 밖으로 나가도 목록이 따라 스크롤되지 않았습니다.

## 재현

1. 수정 전 빌드에서 `/components/combobox`의 `리전 필터`를 열고 `ArrowDown`을 두 번 누른 뒤 `document.activeElement.getAttribute('aria-activedescendant')`를 읽으면 `null`입니다.
2. 이어서 `Tab`을 누르면 활성 요소가 `role="option"` 버튼입니다.

## 원인

- 강조 위치를 `activeIndex` 상태와 `bg-muted` 클래스로만 표현했고, 옵션에 id가 없었으며, 옵션 버튼의 기본 `tabIndex`를 그대로 두었습니다.

## 해결

- 옵션마다 `${listboxId}-option-${index}` id와 `tabIndex={-1}`을 줍니다.
- 검색 입력에 `role="combobox"`, `aria-expanded`, `aria-controls`(목록 id), `aria-autocomplete="list"`, `aria-activedescendant`(강조된 옵션 id)를 줍니다. shadcn 원본 Combobox(cmdk 입력)와 같은 구성입니다.
- 화살표 키로 강조를 옮길 때 그 옵션을 `scrollIntoView({ block: 'nearest' })`로 목록 안에 보이게 합니다.

## 적용 시점

- 포커스를 입력에 둔 채 목록 강조를 옮기는 위젯은 `aria-activedescendant`로 강조를 알리고, 옵션은 `Tab` 순서에서 뺍니다.
