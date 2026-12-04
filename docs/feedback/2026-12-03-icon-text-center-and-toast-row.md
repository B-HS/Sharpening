# 텍스트 + SVG 아이콘 광학 수직 중앙 정렬 및 토스트 수평 배치

## 지적 내용

1. `Attachment` 칩과 실행 버튼 등에서 한글·영문 텍스트와 SVG 아이콘의 수직 중앙이 맞지 않는 문제를 교정하고 디자인 가이드에 반영하도록 요청받았습니다.
2. `Toaster`(`Toast`)에서 체크 아이콘과 본문이 수직으로 쌓여 나오는 문제를 수평 정렬로 수정하도록 요청받았습니다.

## 원인

1. Pretendard 한글 폰트의 기본 `line-height`와 인라인 `<svg>` 베이스라인 정렬이 섞이면서 텍스트 박스와 아이콘 중심축에 `1~3px` 편차가 발생했습니다.
2. `packages/shadcn/components/toast.tsx`의 `toast` 컨테이너가 `flex-col`로 지정되어 Sonner의 `[data-icon]`과 `[data-content]`가 위아래로 적층되었습니다.

## 교정 방법

- 텍스트와 아이콘을 함께 쓰는 컴포넌트(`Button`, `Attachment`, `Badge`, `Toggle`, `TabsTrigger`, `SidebarNavItem`, `Breadcrumb`, 메뉴 항목, `TooltipContent`)에 `inline-flex items-center leading-none`과 `[&_svg]:block [&_svg]:shrink-0`을 적용합니다.
- `Toaster`의 `toast` 클래스를 `flex-row items-center gap-2.5`로 변경하고 `[data-content]`만 내부 `flex-col`로 유지합니다.

## 적용 시점

아이콘과 라벨이 결합된 모든 버튼·칩·배지·탭·메뉴·토스트·툴팁 구현 시 항상 적용합니다.

## 규칙 승격 후보

- 후보 대상: 전역 `frontend.md` 아이콘·타이포그래피 정렬 규칙 승격 후보(한글 웹 폰트 + SVG 아이콘 조합 시 반복 발생하는 보편 결함임).
