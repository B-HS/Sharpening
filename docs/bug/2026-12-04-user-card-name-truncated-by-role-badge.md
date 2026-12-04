# UserCard — 좁은 카드에서 이름이 역할 배지에 밀려 말줄임되던 문제

## 대상 파일

- `packages/shadcn/components/user-card.tsx` (이름 줄 `div`, 이름 `h2`, `bio` 문단)
- 사용처: `apps/showcase/src/widgets/tech-blog/tech-blog.tsx`(작성자 패널, 카드 폭 `255px`)

## 증상

- `/examples/tech-blog` 1440 에서 작성자 카드의 이름 `Hyunseok Byun` 이 `Hyunseo...` 로 잘렸습니다. 이름과 `MAINTAINER` 배지가 한 줄(`flex items-center justify-between`)에 고정돼 있어 배지 폭만큼 이름이 줄었습니다.
- 같은 카드의 `bio` 가 `시 / 스템` 처럼 한국어 어절 중간에서 줄을 바꿨습니다.

## 재현

1. 수정 전 빌드에서 `/examples/tech-blog` 를 1440 으로 열고 `[data-slot=user-card] h2` 의 `scrollWidth` 와 `clientWidth` 를 비교합니다(넘침). 카드 캡처에서 이름이 말줄임됩니다.

## 원인

- 이름 줄이 줄바꿈 없는 flex 여서 배지가 항상 같은 줄을 차지했고, 남은 폭이 이름보다 좁으면 `truncate` 가 이름을 잘랐습니다.
- `bio` 에 `break-keep` 이 없어 기본 줄바꿈 규칙(한국어 글자 단위)이 적용됐습니다.

## 해결

- 이름 줄을 `flex flex-wrap items-center justify-between gap-x-2 gap-y-1` 로 바꾸고 이름에 `min-w-0` 을 주었습니다. 폭이 모자라면 배지가 다음 줄로 내려가고, 배지 없이도 넘치는 긴 이름만 말줄임됩니다.
- `bio` 에 `break-keep` 을 주었습니다.
- 재빌드 후 `/examples/tech-blog` 1440 에서 이름 전체가 보이고 배지가 다음 줄에 놓이는 것, `/components/user-card` 의 넓은 카드에서는 이름과 배지가 같은 줄에 남는 것을 캡처로 확인했습니다.

## 적용 시점

- 이름과 배지처럼 길이가 다른 두 요소를 한 줄에 둘 때, 중요한 쪽(이름)이 잘리지 않도록 `flex-wrap` 으로 보조 요소를 내립니다.
