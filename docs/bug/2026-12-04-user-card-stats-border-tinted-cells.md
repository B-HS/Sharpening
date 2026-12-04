# UserCard — 통계 칸이 보더색 덩어리로 보이고 3의 배수가 아니면 빈 칸이 드러나던 문제

## 대상 파일

- `packages/shadcn/components/user-card.tsx` (`stats` 의 `dl`)
- 사용처: `apps/showcase/src/widgets/tech-blog/tech-blog.tsx`(작성자 패널, 통계 3개), `apps/showcase/src/features/component-demo/user-card-demo.tsx`

## 증상

- 통계 영역 전체가 카드보다 훨씬 밝은 회색 덩어리로 보이고, 칸 사이의 `1px` 구분선은 거의 보이지 않았습니다(라이트 테마에서는 진한 회색 띠).
- `stats` 가 2개, 4개처럼 3의 배수가 아니면 마지막 줄의 빈 칸이 보더색(`bg-border`) 블록으로 채워졌습니다.

## 재현

1. `/components/user-card` 를 1440 다크로 열고 첫 카드의 `dl` 과 칸의 계산 스타일을 읽습니다.
2. 수정 전 값: `dl` 배경 `lab(100 0 0 / 0.15)`(`--sp-border`), 칸 배경 `oklab(0.269 0 0 / 0.2)`(`bg-muted/20`). 칸 배경이 반투명이라 아래의 `bg-border` 가 그대로 비칩니다.
3. 캡처 `/private/tmp/claude-501/s/266993026106/scratchpad/docs-qa/round1/user-card/stage-1440-light.png` 에서 통계 띠가 카드 바탕과 다른 회색 블록으로 보입니다.

## 원인

- 격자 틈 패턴(`gap-px bg-border`)은 칸이 불투명한 면을 가질 때만 선 역할을 합니다. 칸에 반투명 `bg-muted/20` 을 주어 틈과 칸이 같은 보더색으로 섞였습니다.
- 열 수를 `grid-cols-3` 로 고정해 항목 수가 3의 배수가 아니면 칸이 없는 자리에 `bg-border` 가 드러났습니다(`docs/ai/RULES.md` 4절, 빈 칸이 생길 수 있는 매트릭스에 `gap-px bg-border` 금지).

## 해결

- `dl` 을 `grid auto-cols-fr grid-flow-col border-t border-border bg-muted/20` 으로 바꿔 항목 수만큼 같은 폭의 한 줄로 그립니다. 빈 칸이 생기지 않습니다.
- 칸 사이 선은 칸의 `border-l border-border first:border-l-0` 한 줄입니다. 바깥 카드 테두리와 겹치는 선이 없습니다.
- 칸에 `min-w-0`, 라벨(`dt`)과 값(`dd`)에 `truncate` 를 주어 칸이 좁아도 넘치지 않습니다.
- 공개 props 는 바뀌지 않았습니다. 내용 파일 `apps/showcase/src/entities/component-doc/content/user-card.ts` 의 설명 · 사용 지침 · `stats` prop 설명을 새 구조에 맞췄습니다.

## 적용 시점

- `gap-px bg-border` 로 선을 만드는 격자에서는 칸 배경을 불투명 면(`bg-card` 등)으로 둡니다. 칸에 알파 배경을 주려면 틈 대신 칸의 한쪽 보더로 선을 그립니다.
- 항목 수가 정해지지 않은 통계 띠는 열 수를 고정하지 않고 `grid-flow-col auto-cols-fr` 로 한 줄에 둡니다.
