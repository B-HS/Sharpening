# 입력 포커스 아웃라인 1px 엄수 및 절제된 배경 전용 호버

## 지적 내용

1. `Input` 등의 포커스 링·아웃라인이 `2px`에 가깝게 두껍게 보이는 문제를 `1px`로 교정하도록 요청받았습니다.
2. 호버(Hover) 시 테두리가 진해지거나 검은색에 가까워지는 변화를 줄이고, 사용자가 인지할 수 있는 최소한의 색 변화(또는 배경색만 미세 전환)로 유지하도록 요청받았습니다.

## 원인

1. `1px` `border`를 가진 컨트롤에 `focus-visible:border-ring`과 외부 `focus-visible:ring-1`(`box-shadow: 0 0 0 1px`)을 동시에 부여해 실제 외곽선이 `1px + 1px = 2px`로 렌더링되었습니다.
2. `outline` 버튼 등에 `hover:border-foreground`가 지정되어 라이트 모드에서 호버 즉시 테두리가 검은색으로 급격히 변했습니다.

## 교정 방법

- `border`가 있는 모든 입력·선택·버튼 컨트롤에서 외부 `focus-visible:ring-1`을 제거하고 `focus-visible:border-ring` 단독 `1px`만 사용합니다(무보더 바 셀만 `ring-1 ring-inset` 사용).
- `hover:border-foreground`를 전수 제거하고 `hover:bg-muted/60` 등 절제된 배경 명도 전환만 사용합니다.

## 적용 시점

모든 입력창, 셀렉트, 체크박스, 라디오, 스위치, 슬라이더, 버튼의 `:hover` / `:focus-visible` 스타일을 작성할 때 항상 적용합니다.

## 규칙 승격 후보

- 후보 대상: 전역 `frontend.md` UI 인터랙션 규칙 승격 후보(`border` + `ring-1` 중첩으로 인한 2px 외곽선 비대화는 Tailwind 프로젝트 전반의 빈발 결함임).
