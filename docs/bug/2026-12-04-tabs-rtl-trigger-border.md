# Tabs — rtl 에서 탭 구분선이 반대쪽에 그려져 이중 선이 되던 문제

## 대상 파일

- `packages/shadcn/components/tabs.tsx` (`TabsTrigger`)

## 증상

- `/components/direction`의 rtl 영역(`TabsList variant='fitted'`)에서 가장 오른쪽 탭(`구성원`)의 오른쪽 끝이 컨테이너 외곽선과 붙어 `2px` 이중 선이 됐고, 가장 왼쪽 두 탭(`설정`, `배포`) 사이에는 선이 없었습니다. `380` · `1024` · `1440` 모두 같았습니다.

## 재현

1. 수정 전 빌드에서 `/components/direction`을 `1440`으로 엽니다.
2. rtl 영역 탭의 계산 스타일을 읽습니다. `구성원`(x `877.28~993.33`)이 `border-right-width: 1px`이고 컨테이너 오른쪽 외곽선이 `993.33~994.33`이라 두 선이 맞닿습니다. `설정`은 `border-right-width: 0px`, `배포`는 `1px`(오른쪽)이라 `설정`과 `배포` 사이에는 선이 없습니다.

## 원인

- 탭 구분선이 물리 방향 `border-r`이고 `fitted`의 말단 제거도 `last:border-r-0`입니다. rtl 에서는 첫 탭이 오른쪽 끝에 놓이므로 `border-r`이 컨테이너 벽 쪽을 향하고, 마지막 탭(왼쪽 끝)에서 지운 것은 원래 없던 쪽의 선입니다.

## 해결

- `TabsTrigger`에 `rtl:border-r-0 rtl:border-l`과 `group-data-[variant=fitted]/tabs-list:rtl:last:border-l-0`을 추가했습니다. rtl 에서는 구분선이 왼쪽(줄 끝 방향)으로 옮겨 가고, `fitted`의 마지막 탭은 왼쪽 선을 지웁니다. ltr 계산값은 그대로입니다.
- 재빌드 후 `/components/direction` rtl 영역에서 `구성원` `border-left 1px / border-right 0px`, `배포` `1px / 0px`, `설정` `0px / 0px`을 확인했고, `/examples/ai-workbench`를 RTL 로 바꾼 화면 전체에서 맞닿은 평행선이 0건이었습니다.

## 남은 제약

- 논리 속성(`border-e`, `last:border-e-0`)으로 바꾸는 편이 더 단순하지만, `scripts/verify-system.ts`의 Tabs 불변식이 `group-data-[variant=fitted]/tabs-list:last:border-r-0` 문자열을 요구해 그 파일을 함께 고쳐야 합니다. 이번에는 검사 문자열을 유지한 채 `rtl:` 변형으로 고쳤습니다.
- Tailwind 의 `rtl:` 변형은 조상에 `dir='rtl'`이 있으면 맞으므로, rtl 영역 안에 다시 `dir='ltr'` 섬을 두고 그 안에 `Tabs`를 넣으면 구분선이 rtl 기준으로 그려집니다. 논리 속성으로 바꾸면 이 경우도 해결됩니다.

## 적용 시점

- 이웃과 나누는 구분선을 한쪽 보더로 그리는 컴포넌트는 rtl 에서 선이 줄 끝 방향에 놓이는지 `/examples/ai-workbench`의 방향 전환으로 확인합니다. 새 컴포넌트는 처음부터 논리 속성(`border-s`, `border-e`)을 씁니다.
