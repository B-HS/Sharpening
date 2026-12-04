# PostCard — 공지 · 호버 · 숨김 카드의 배경이 반투명해 헤어라인 격자의 틈 색이 비치던 문제

## 대상 파일

- `packages/shadcn/components/post-card.tsx`
- 사용처: `apps/showcase/src/features/tech-blog/blog-archive-explorer.client.tsx`(`gap-px bg-border` 격자 + `border-0`), `apps/showcase/src/features/component-demo/post-card-demo.tsx`

## 증상

- `isNotice` 카드의 배경이 `bg-muted/25`(알파 `0.25`)라 격자 배경 `bg-border`가 비쳐, 라이트 테마에서 공지 카드가 회색 블록으로 보였습니다.
- 모든 카드의 호버 배경 `hover:bg-muted/35`도 같은 이유로 틈 색이 비쳤습니다.
- `isHidden` 카드는 루트 `opacity-50`이라 카드 배경까지 반투명해져 같은 현상이 났습니다.

## 재현

1. `/components/post-card` 1440 라이트에서 첫 격자의 공지 카드와 숨김 카드를 봅니다.
2. 계산 스타일: 공지 카드 `background-color: oklab(0.97 … / 0.25)`, 숨김 카드 `opacity: 0.5`.

## 원인

- `tailwind-merge`가 `bg-muted/25`를 `bg-card`와 같은 배경색 그룹으로 보고 `bg-card`를 지웁니다. 남은 반투명 색 아래에는 부모 배경이 깔립니다.
- 숨김 표현을 루트 `opacity`로 해 배경도 함께 투명해졌습니다.

## 해결

- 공지 · 호버 배경을 `card`에 섞은 불투명 색으로 바꿨습니다: `bg-[color-mix(in_oklab,var(--sp-muted)_25%,var(--sp-card))]`, `hover:bg-[color-mix(in_oklab,var(--sp-muted)_35%,var(--sp-card))]`. 단독 카드(부모가 `card`가 아닌 곳)에서 보이던 색과 같은 비율입니다.
- 숨김은 루트 대신 직계 자식(링크 영역 · 태그 스트립)에 `*:opacity-50`을 주고, 링크에 `focus-visible:opacity-100`을 두어 숨김 카드에서도 포커스 링이 흐려지지 않게 했습니다.

## 적용 시점

- `gap-px bg-border` 격자에 들어가는 셀은 상태와 관계없이 불투명 배경을 유지합니다. 상태 틴트는 `card`와 섞은 색으로, 흐림은 배경이 아닌 내용에 줍니다.
