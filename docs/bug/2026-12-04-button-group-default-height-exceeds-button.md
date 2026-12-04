# ButtonGroup — 가로 `default` 묶음이 안 버튼보다 `2px` 높던 문제

## 대상 파일

- `packages/shadcn/components/button-group.tsx` (`ButtonGroup`, `variant='default'` + `orientation='horizontal'`)
- 확인 페이지: `/components/button-group` 미리보기 첫 행

## 증상

- 기본 크기 `Button` 두 개를 묶은 가로 `default` 묶음의 바깥 높이가 `34px`, `size='sm'` 버튼 묶음이 `30px`였습니다. 같은 크기의 단독 `Button`(`32px` · `28px`)보다 `2px` 높아, 같은 행의 `Input`(`h-8`) · `Button` 옆에 두면 높이가 어긋납니다(AGENTS.md "같은 행 이종 컨트롤 높이 일치", `docs/ai/RULES.md` 5절).

## 재현

1. `next start` 후 `/components/button-group`를 1440 폭으로 엽니다.
2. `[data-slot=component-doc-stage] [data-slot=button-group]`의 `getBoundingClientRect().height`를 잽니다.
3. 수정 전: 첫 묶음(기본 크기) `34`, 둘째 묶음(`sm`) `30`, 안 버튼은 각각 `32` · `28`.

## 원인

- 묶음이 `border border-border`를 가지면서 높이를 정하지 않았습니다. 안 버튼은 자기 크기(`h-8` · `h-7`)를 그대로 유지하므로 묶음 높이는 버튼 높이 + 위아래 테두리 `2px`가 됐습니다.
- 같은 구조의 `ToggleGroup`은 묶음에 높이(`h-7` · `h-8`)를 주고 항목이 `h-full`로 채우는 방식이라 이 문제가 없었습니다.

## 해결

- 가로 `default` 묶음에 `h-8`을 주고, 바로 아래 자식 `Button`의 `data-size`로 높이를 바꿉니다: 끝이 `sm`(`sm` · `icon-sm`)이면 `h-7`, `xs`(`xs` · `icon-xs`)이면 `h-6`, `lg`(`lg` · `icon-lg`)이면 `h-9`(`has-[>[data-size$=...]]`). 안 버튼은 `[&>[data-slot=button]]:h-full`로 테두리 안쪽 높이를 채웁니다.
- 새 prop 없이 버튼 크기만으로 묶음 바깥 높이가 같은 크기 단독 `Button`과 같아집니다. 세로 묶음과 `flush` 변형은 바뀌지 않습니다.
- 빌드 전 확인: 같은 클래스를 기존 빌드 페이지에 주입해 묶음 높이 `32` · `28`, 안 버튼 `30` · `26`을 확인했습니다. 재빌드 후 같은 측정으로 확인합니다.

## 적용 시점

- 테두리를 가진 묶음 안에 크기를 가진 컨트롤을 넣을 때는 묶음이 높이를 소유하고 자식이 `h-full`로 채우게 합니다. 자식 높이를 그대로 두면 묶음 테두리만큼 커집니다.
- 저장소 안 다른 사용처는 `flush` 변형(`features/ai-workbench/workbench-toolbar.client.tsx`)뿐이라 영향이 없습니다.
