# 장소별 탭 말단 border-r 기준 및 이중 보더 방지

## 지적 내용

1. 탭 마지막 요소의 `border-r` 제거는 장소에 따라 달라야 하며(헤더에서는 있어야 하고 컨텐츠 안에서는 없어야 하는 등) 정확한 기준을 가이드라인에 적어달라는 요청을 받았습니다.
2. 커버리지 매트릭스의 `보기` 버튼처럼 이중 보더로 레이아웃이 어색해지는 경우를 가이드라인에 명시하고 바로잡으라는 요청을 받았습니다.

## 원인

1. 직전 교정에서 모든 탭·메뉴바·내비게이션의 마지막 요소에 일괄 `last:border-r-0`을 적용해, 우측에 빈 트랙이 이어지는 오픈형 바에서는 마지막 셀의 끝 경계가 사라졌습니다.
2. `Button size='bar*'`가 `border-y-0`만 지정해 좌우 기본 `border`(투명 또는 `outline` 변형의 `border-border`)가 남았고, 여기에 `border-l`을 추가하거나 `gap-px bg-border` 격자 위에 얹히면서 `2px` 겹침이 발생했습니다. `Item`·`AccordionItem`도 마지막 행 하단 보더가 컨테이너 보더와 겹쳤습니다.

## 교정 방법

- `TabsList`에 `variant='bar' | 'fitted'`를 도입합니다. 오픈형 섹션 바(`bar`)는 마지막 탭도 `border-r`을 유지하고, 카드·인스펙터 내부 전폭(`fitted`)은 `flex-1` + 마지막 탭 `border-r` 제거로 분기합니다. `Menubar`, `NavigationMenu`, 헤더 `ShowcaseNav`도 오픈형으로 보고 마지막 `border-r`을 유지합니다.
- 바 사이즈 버튼·토글은 `border-0`을 기본으로 하고 분할 면 하나(`border-l` 또는 `border-r`)만 선언합니다.
- `Item`·`AccordionItem`에 `last:border-b-0`을 적용하고, 카드 매트릭스는 컨테이너 `border-t border-l` + 셀 `border-r border-b` 구조로 바꿉니다.

## 적용 시점

탭, 메뉴바, 내비게이션 바, 버튼·토글 그룹, 행 목록, 카드 격자를 작성할 때 항상 적용합니다.

## 규칙 승격 후보

- 후보 대상: 이중 보더 금지(단일 경계 소유)는 보더 기반 UI 전반의 보편 규칙으로 전역 `frontend.md` 승격 후보입니다. 장소별 말단 보더 판별표는 Sharpening 고유 규칙(`docs/patterns/layouts-and-states.md` §4)으로 유지합니다.
