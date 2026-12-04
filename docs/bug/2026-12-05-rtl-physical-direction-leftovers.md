# RTL — `/examples/ai-workbench` 전환 화면에 남아 있던 물리 방향 배치

## 대상 파일

- `apps/showcase/src/features/ai-workbench/agent-session-panel.client.tsx` (보조 바 패딩)
- `packages/shadcn/components/bubble.tsx` (`system` 변형 강조선)
- `packages/shadcn/components/code-block.tsx` (코드 본문 방향)
- 앞선 기록: `docs/bug/2026-12-04-tabs-rtl-trigger-border.md`, `docs/bug/2026-12-04-button-group-input-group-rtl-separator.md`

## 확인 방법

- `/components/direction`(같은 내용의 `ltr` · `rtl` 영역)과 `/examples/ai-workbench`(`텍스트 방향 전환` 전후)에서 세로선(좌우 보더, 폭 `1px` 요소)의 위치를 모아, RTL 화면의 선이 LTR 화면을 좌우로 뒤집은 위치와 같은지 비교했습니다(`380` · `768` · `1440`). 맞닿은 평행선 스캔도 함께 돌렸습니다.

## 증상

- `/components/direction`: 차이 `0`건, 맞닿은 평행선 `0`건. 고칠 것이 없었습니다.
- `/examples/ai-workbench` RTL: 맞닿은 평행선은 `0`건이지만 뒤집힌 위치와 다른 선이 세 묶음 있었습니다.
    1. 보조 바 도구 묶음(`Ctrl+K`, 방향 전환)이 화면 왼쪽 끝에서 `14px` 떨어져 놓였습니다. 마지막 셀 왼쪽에 닫는 선이 없고 빈 띠가 남았으며, 반대쪽 제목은 화면 오른쪽 끝에 여백 없이 붙었습니다.
    2. `Bubble` `system` 변형의 `2px` 강조선이 글이 시작하는 오른쪽이 아니라 왼쪽에 남았습니다.
    3. `MessageScroller`의 `최신 메시지로 이동` 버튼이 오른쪽 아래에 그대로 있었습니다(아래 '남은 범위').
- 선은 아니지만 같은 화면에서 `CodeBlock`의 코드가 양방향 재배열로 깨졌습니다(`} = export const sharpningRule`, `,'radiusStructure: '0px`).

## 원인

1. 보조 바가 `pr-0 pl-3.5`(물리 방향 패딩)라, RTL에서 순서가 뒤집혀도 패딩은 왼쪽에 남았습니다.
2. `border-l-2 border-l-signal`(물리 방향 보더)입니다.
3. `CodeBlock`의 `pre`가 주변 방향을 물려받았습니다. 코드는 문서 방향과 상관없이 왼쪽에서 오른쪽으로 읽습니다.

## 해결

1. 보조 바를 `ps-3.5 pe-0`으로 바꿨습니다.
2. `Bubble` `system` 변형을 `border-s-2 border-s-signal`로 바꿨습니다. LTR 계산값은 그대로입니다.
3. `CodeBlock`의 `pre`에 `dir='ltr'`을 줬습니다. 헤더(언어, 파일 이름, 복사 버튼)는 주변 방향을 따릅니다.

수정 후 측정: `/examples/ai-workbench` RTL에서 뒤집힌 위치와 다른 선은 `MessageScroller` 버튼의 좌우 보더뿐입니다(`380` · `768` · `1440`). 맞닿은 평행선 `0`건.

## 남은 범위

- `MessageScroller`의 이동 버튼(`absolute right-3`)은 RTL에서도 오른쪽 아래에 있습니다. 선 문제가 아니라 배치 정책이라 바꾸지 않았습니다.
- `Bubble` `system` 변형의 `2px` 선 굵기는 상태색 강조선 정책(미결)에 속해 그대로 뒀습니다.
- 두 화면 밖에서 물리 방향 클래스를 쓰는 컴포넌트(`ArticleFilter`, `Editor`, `Attachment`의 `-mr-0.5`, `Trace`의 `text-right`, `Accordion` · `Questionnaire`의 `text-left`, `NavigationMenu`의 `border-r`과 `left-0` 등)는 확인하지 않았습니다.

## 적용 시점

- 셀을 나누는 선과 한쪽 패딩은 논리 속성(`border-s` · `border-e`, `ps-*` · `pe-*`)으로 씁니다. 코드처럼 방향이 고정된 내용에는 `dir='ltr'`을 줍니다.
