# Questionnaire — 테두리 없는 합성에서 질문이 선택지에 붙음, 선택지 높이 34.5px

## 대상 파일

- `packages/shadcn/components/questionnaire.tsx`
- 소비처: `apps/showcase/src/features/ai-workbench/agent-session-panel.client.tsx`(`Bubble` 안, `border-0 p-0`)

## 증상

- `Bubble` 안에 `className="border-0 p-0"`으로 넣으면 질문(`legend`)이 선택지 격자에 간격 없이 붙었습니다(질문 아래 `0px`). 질문 글자도 `px-1` 때문에 선택지 왼쪽 선보다 `4px` 안쪽에 시작했습니다.
- 테두리가 있을 때는 질문이 위쪽 테두리 선을 끊고 걸쳐 있어 선이 중간에서 끊겨 보였습니다.
- 선택지 버튼 높이가 `34.5px`(`py-2` + `leading-snug` 라벨 `16.5px`)로 소수였습니다.

## 재현

1. `/components/questionnaire`에서 `Bubble` 안 합성 예시의 `legend`와 첫 버튼의 `getBoundingClientRect()`를 측정합니다.
2. 두 번째 `fieldset`에서 `legend` 아래와 첫 버튼 위가 붙어 있고, 버튼 높이는 `34.5`입니다. 380, 768, 1440 모두 같습니다.

## 원인

- `fieldset`의 첫 `legend`는 브라우저가 별도 "렌더된 범례"로 그려 `flex`의 `gap-2`가 적용되지 않습니다. 테두리가 있을 때는 범례가 테두리 위에 걸쳐 `p-3` 안쪽에서 시작하는 것처럼 보이지만, 테두리와 패딩이 없으면 곧바로 선택지가 이어집니다.
- 버튼 높이를 패딩과 상속 줄 높이로 정해 소수가 되었습니다.

## 해결

- `legend`에 `float-left`를 주어 렌더된 범례에서 빼고 일반 `flex` 자식(`gap-2` 적용)으로 만듭니다. 테두리가 끊기지 않고, 질문은 카드 안쪽 위에 한 줄로 놓입니다. `px-1`은 제거하고 `leading-4`로 줄 높이를 고정합니다.
- 선택지 버튼은 `min-h-8`(`32px`) + `py-1.5`, 라벨 `leading-4`로 한 줄일 때 정확히 `32px`입니다. 라벨이 줄바꿈되면 `16px`씩 늘어납니다.

## 적용 시점

- `fieldset`의 질문을 테두리 위에 걸쳐 놓지 않고 안쪽 제목으로 씁니다. 같은 방식(`float-left`)으로 다른 `fieldset` 합성도 처리합니다.
- 컨트롤 높이는 `h-8` 계열 토큰으로 정수에 맞춥니다.
- `ai-workbench` 화면의 Questionnaire 시각 스냅샷은 갱신이 필요합니다.
