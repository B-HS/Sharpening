# 380px 모바일 ~ 3840px UHD 전 해상도 밀도 최적화 및 태블릿·PC 좌우 버튼 배치

## 지적 내용

1. 모바일에서 버튼을 상하로 배치한 것은 좋으나 태블릿·PC에서도 상하로 길게 늘어선 부분(`Questionnaire` 등)은 좌우 배치로 전환하고 가이드에 명시하도록 요청받았습니다.
2. UHD(`3840px`)·QHD(`2560px`) 화면에서 좌측 상단 약 1/4만 채워지고 나머지 영역이 빈 공백으로 남는 문제를 해결하기 위해 `380px`(모바일)부터 태블릿, PC, PC 고해상도(`3840px`)까지 고려한 레이아웃 가이드를 제정하고 적용하도록 요청받았습니다.

## 원인

1. `Questionnaire`와 일부 선택/푸터 액션이 뷰포트 폭과 무관하게 1열 세로 적층(`grid gap-1`)으로 고정되어 있었습니다.
2. `/workspace-settings`, `/developer-portal` 등이 고정 `max-w-xl`/`max-w-3xl` 단일 열만 사용해 대형 모니터에서 우측·하단 75%가 비었습니다.

## 교정 방법

- `tokens/layout.json`에 `xs(380px)`부터 `3xl(1920px)`, `4xl(2560px)`, `5xl(3840px)` 브레이크포인트를 정의합니다.
- 선택지·액션 묶음(`Questionnaire`, `RadioGroup` 카드, 모달 푸터)은 모바일 상하 스택(`grid-cols-1` / `flex-col`), 태블릿·PC 좌우 병렬(`md:grid-cols-2` / `sm:flex-row`)로 전환합니다.
- 페이지 본문은 고해상도에서 다단 헤어라인 격자(`/workspace-settings` `lg:grid-cols-2 2xl:grid-cols-3`, `/paas-console` `2xl:grid-cols-12` 쿼터 레일 병렬화, `/developer-portal` `xl:grid-cols-12` + `3xl:grid-cols-6` 등)와 `flex-1` 수직 확장으로 빈 사분면을 제거합니다.

## 적용 시점

모든 신규 페이지 레이아웃, 폼·설정 화면, 대시보드, 선택형 카드·다이얼로그 액션을 설계할 때 항상 적용합니다.

## 규칙 승격 후보

- 후보 대상: 전역 `frontend.md` 반응형 뷰포트(`380px ~ 3840px`) 및 버튼 방향 전환 규칙 승격 후보(QHD/UHD 모니터 보급에 따른 보편 프론트엔드 기준임).
