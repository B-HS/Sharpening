# 바(Bar) 크롬 h-full 일체형 버튼·무여백 탭 및 다중 옵션 경계 가시성

## 지적 내용

1. 라이트/다크 모드에서 2개 이상 옵션이 나열되는 `ToggleGroup`·`Tabs`의 비활성 영역에도 가시적인 테두리가 있어야 컨텐츠 경계를 인지할 수 있다는 점을 지적받았습니다.
2. 상단 헤더(`ThemeBar`, 콘솔 헤더), 필터 툴바(`상태 점검`·`즉시 배포`), 페이지네이션 바(`이전·1·2·3·다음`)의 버튼들이 고정 높이로 떠 있지 않고 바 높이와 동일한 `h-full` 및 `border-y-0`(상하 여백·상하 테두리 없음)으로 들어가야 한다는 점을 지적받았습니다.
3. `배포 현황 (10) | 리소스 할당 | 보관 정책` 탭 영역(`TabsList`)에서도 좌우 패딩(`px-3`)을 제거해 첫 탭이 왼쪽에서 띄워지지 않고 바 버튼처럼 밀착되도록 요청받았습니다.

## 원인

1. `neutral-light`에서 `sidebar`(`0.915`)와 `border`(`0.922`) 명도가 거의 같아 비활성 토글 경계가 사라졌고, 탭 사이 셀 구분선이 없었습니다.
2. 바 내부에 일반 폼용 `size='sm'`(`h-7`) 버튼과 `px-3 py-2` 패딩을 그대로 사용했습니다.

## 교정 방법

- `ToggleGroup`에 전경색 알파 테두리(`border-foreground/25`, 셀 경계 `border-r border-foreground/20`)와 바 전용 `variant='flush'`를 추가하고, 시맨틱 라이트/다크 `border` 대비를 보강합니다.
- 헤더·툴바·메뉴바·카드 푸터·페이지네이션 바는 `items-stretch pr-0`으로 두고 `Button size='bar'`/`size='bar-icon'`, `Toggle size='bar'`, `Pagination variant='flush'`(`h-full rounded-none border-y-0` + 수직 `1px` `border-l`/`border-r`)를 사용합니다.
- `TabsList`는 `px-0 gap-0 h-9 items-stretch`, `TabsTrigger`는 `h-full border-r border-foreground/15`로 고정합니다.

## 적용 시점

헤더, 툴바, 메뉴바, 내비게이션 바, 탭 바, 카드 푸터 바, 테이블 페이지네이션 바, 세그먼트 스위처를 구현할 때 항상 적용합니다.

## 규칙 승격 후보

- 후보 대상: `docs/ai/RULES.md` §4·§5 및 `docs/patterns/layouts-and-states.md` §4 반영 완료(Sharpening 고유 정체성 핵심 규칙).
