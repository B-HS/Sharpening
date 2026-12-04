# LinkGroup — `nav` 이름이 `외부 링크 모음` 으로 고정돼 바꿀 수 없던 문제

## 대상 파일

- `packages/shadcn/components/link-group.tsx` (`LinkGroup`, `LinkGroupProps`)
- `packages/shadcn/components/user-card.tsx` (링크 바의 `LinkGroup`)
- 사용처: `apps/showcase/src/widgets/tech-blog/tech-blog.tsx`(작성자 `UserCard` 링크 바와 `QUICK LINKS` 묶음)

## 증상

- 모든 `LinkGroup` 의 `nav` 접근성 이름이 `외부 링크 모음` 이었습니다. `/components` 같은 내부 링크 묶음도 `외부` 로 읽혔습니다.
- props 에 나머지 속성 전달이 없어 사용처가 `aria-label` 을 줄 방법이 없었습니다.
- `/examples/tech-blog` 의 작성자 패널에는 `UserCard` 링크 바와 `QUICK LINKS` 묶음이 함께 있어, 같은 이름의 `navigation` 랜드마크가 두 개 생겼습니다.

## 재현

1. `/components/link-group` 에서 `document.querySelectorAll("[data-slot='link-group']")` 의 `aria-label` 을 읽으면 내부 링크 묶음(`컴포넌트 목록`, `/components`)을 포함해 모두 `외부 링크 모음` 입니다.
2. 수정 전 타입에서 `<LinkGroup links={...} aria-label='바로가기' />` 는 `aria-label` 이 `LinkGroupProps` 에 없어 타입 오류입니다.

## 원인

- `nav` 에 `aria-label='외부 링크 모음'` 을 직접 적고, props 를 `links` · `variant` · `showLabels` · `className` 만 받도록 닫아 두었습니다.

## 해결

- `LinkGroupProps` 를 `Omit<ComponentProps<'nav'>, 'children'> & { links; variant?; showLabels? }` 로 바꾸고 나머지 속성을 `nav` 에 전달합니다. 기본 이름은 링크 종류와 무관한 `링크 모음` 이고, 전달된 `aria-label` 이 기본값을 덮습니다(`Breadcrumb` 과 같은 순서).
- `UserCard` 는 링크 바에 `aria-label={`${name} 링크`}` 를 넘겨, 같은 화면의 다른 `LinkGroup` 과 랜드마크 이름이 겹치지 않습니다.
- 데모 `apps/showcase/src/features/component-demo/link-group-demo.tsx` 는 묶음마다 다른 `aria-label` 을 줍니다. 내용 파일 `link-group.ts`, `user-card.ts` 의 접근성 설명을 맞추고, `className` 이 이제 `nav` 상속 속성이라 `LinkGroup.className` prop 설명을 지웠습니다(설명 문단으로 옮김).

## 적용 시점

- 랜드마크(`nav`, `section` + 이름 등)를 그리는 컴포넌트는 접근성 이름을 사용처가 바꿀 수 있게 열어 둡니다. 기본 이름은 내용과 무관한 일반 명사로 둡니다.
- 한 화면에 같은 컴포넌트가 여러 번 놓이면 랜드마크 이름이 겹치지 않는지 확인합니다.
