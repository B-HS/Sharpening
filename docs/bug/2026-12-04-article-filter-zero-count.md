# ArticleFilter — 카테고리 개수 0이 흐려지지 않던 문제

## 대상 파일

- `packages/shadcn/components/article-filter.tsx` (카테고리 셀의 `count`)

## 증상

- 개수 `0`과 다른 숫자가 같은 `opacity-70` 상속색으로 그려져, 호버 · 포커스로 셀 글자가 `foreground`가 되면 `0`도 함께 진해졌습니다. RULES 2절은 값이 `0`이면 `text-muted-foreground`로 명도를 낮추라고 정합니다.

## 재현

1. `count: 0`인 카테고리를 넘기고 그 셀에 포인터를 올립니다. `0`이 다른 숫자와 같은 색으로 진해집니다.

## 원인

- 숫자 스팬이 값과 관계없이 `opacity-70`만 가졌습니다.

## 해결

- 선택되지 않은 셀에서 `count === 0`이면 `text-muted-foreground`를 더해 상태와 관계없이 흐린 색으로 고정합니다. 선택된 셀(`bg-foreground` 채움)은 RULES 2절의 채움 표면 예외대로 표면 글자색을 유지합니다.
- 데모(`article-filter-demo.client.tsx`)에 `보안 공지 0` 카테고리를 넣어 확인할 수 있게 했습니다.

## 적용 시점

- 개수 · 수치를 표시하는 컴포넌트는 `0` 분기를 따로 두고, 채움 표면 위에서는 대비를 우선합니다.
