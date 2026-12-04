# MessageScroller 데모 — "스크롤 없음" 박스가 스크롤되고 버튼이 마지막 메시지를 가림

## 대상 파일

- `apps/showcase/src/features/component-demo/message-scroller-demo.tsx`

## 증상

- 짧은 대화 박스(`h-44`, `176px`)의 스크롤 영역 안쪽 높이가 `174px`인데 내용 높이가 `190px`(`p-3` + 메시지 2건 + `pb-13`)라 `16px` 스크롤되었습니다. 라벨 문구 "스크롤 없음"과 달랐습니다.
- 이동 버튼 위쪽이 마지막 메시지 아래보다 `4.2px` 위에 놓여 버튼이 마지막 말풍선 모서리를 덮었습니다.

## 재현

1. `/components/message-scroller`에서 두 번째 `[data-slot='message-scroller']`의 첫 자식 `scrollHeight`(`190`)와 `clientHeight`(`174`)를 비교합니다.
2. 마지막 `[data-slot='message']`의 `bottom`과 버튼 `top` 차가 `-4.2`입니다(380, 1440 동일).

## 원인

- 박스 높이를 컴포넌트의 아래 여백 `pb-13`(`52px`)을 계산하지 않고 정했습니다.

## 해결

- 박스를 `h-52`(`208px`)로 바꿉니다. 안쪽 `206px`가 내용 `190px`를 담아 스크롤이 없고 버튼은 마지막 메시지 아래 `28px`에 놓입니다.

## 적용 시점

- `MessageScroller`를 스크롤이 없는 크기로 보일 때는 박스 높이를 `내용 + p-3 + pb-13 + 테두리` 이상으로 잡습니다.
