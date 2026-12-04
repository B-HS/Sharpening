# Editor — 편집 영역에 키보드 포커스 표시가 없던 문제

## 대상 파일

- `packages/shadcn/components/editor.tsx` (`Editor`의 `contentEditable` 편집 영역, `role="textbox"`)

## 증상

- 키보드(`Tab`)로 편집 영역에 들어가도 테두리 · 링 · 아웃라인이 하나도 그려지지 않아 포커스 위치가 보이지 않았습니다.

## 재현

1. `/components/editor`를 1440 · 380 폭에서 열고 `초안 되돌리기` 버튼에서 `Tab`으로 편집 영역까지 이동합니다.
2. 계산 스타일: `:focus-visible`이 참인데 `outline-style: none`, `box-shadow: none`, 테두리 `0px`.

## 원인

- 편집 영역 클래스에 `outline-none`이 있어 `reset.css`의 전역 `:focus-visible` 아웃라인을 끄고, 대신 그리는 표시가 없었습니다. RULES 4절은 테두리도 링도 없는 요소에 전역 아웃라인 한 줄을 남기라고 정합니다.

## 해결

- `outline-none`을 지우고 `focus-visible:-outline-offset-1`을 두어 전역 `1px` 아웃라인을 영역 안쪽에 그립니다. 편집 영역이 에디터 루트 테두리 · 분할 경계에 붙어 있어 바깥으로 그리면 잘리거나 선과 겹치기 때문입니다(`TabsContent`와 같은 처리).

## 적용 시점

- 테두리가 없는 편집 · 스크롤 영역에 `outline-none`을 둘 때는 대체 포커스 표시가 있는지 먼저 확인하고, 없으면 `outline-none` 대신 `focus-visible:-outline-offset-1`을 씁니다.
