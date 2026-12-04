# ArticleFilter — 태그 필터 콤보박스에 접근성 이름이 없는 문제

## 대상 파일

- `packages/shadcn/components/article-filter.tsx` (`ArticleFilter` 태그 필터 트리거)
- 회귀 방지: `apps/showcase/e2e/interaction/article-filter.e2e.ts`

## 증상

- 태그 필터 트리거는 `role='combobox'`인 버튼인데 접근성 이름이 비어 있었습니다. 보조 기술은 이 컨트롤을 이름 없는 콤보박스로 읽고, `getByRole('combobox', { name: '태그 필터' })`로 찾을 수 없었습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/interaction/article-filter.e2e.ts`를 실행합니다.
2. 뷰포트 5종에서 5건이 이름으로 콤보박스를 찾지 못해 실패합니다.

## 원인

- `combobox` 역할은 내용에서 이름을 계산하지 않습니다. 버튼 안의 `태그 필터` 문구는 이름이 아니라 값으로 취급되므로 `aria-label`이나 `aria-labelledby`가 필요합니다. 같은 패키지의 `Combobox`는 `aria-label={ariaLabel ?? placeholder}`로 이름을 주고 있었지만 `ArticleFilter`에는 빠져 있었습니다.

## 해결

- `tagFilterLabel?: string` prop(기본값 `태그 필터`)을 추가해 트리거의 `aria-label`과 선택 전 표시 문구에 함께 씁니다. 태그를 선택해 표시 문구가 `태그 (N)`으로 바뀌어도 이름은 그대로입니다.
- 화면 표시는 바뀌지 않아 기준 이미지 변화가 없습니다.

## 적용 시점

- `role='combobox'`를 직접 지정하는 트리거에는 항상 `aria-label` 또는 `aria-labelledby`를 함께 줍니다. 보이는 문구가 있어도 이름이 되지 않습니다.
