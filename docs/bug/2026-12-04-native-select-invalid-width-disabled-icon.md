# NativeSelect — 오류 테두리 없음, 폭을 정할 수 없음, 비활성 아이콘이 흐려지지 않던 문제

## 대상 파일

- `packages/shadcn/components/native-select.tsx` (`NativeSelect`)
- 데모와 문서: `apps/showcase/src/features/component-demo/native-select-demo.tsx`, `apps/showcase/src/entities/component-doc/content/native-select.ts`

## 증상

- `aria-invalid='true'`인 `청구 담당자` 선택 상자의 테두리가 정상 상자와 같은 색이었습니다(다크 `lab(100 0 0 / 0.15)`, 라이트 `lab(80.28 0 0)`).
- 래퍼가 `relative w-full`로 고정이고 `className`은 `<select>`에만 붙어서, `className='w-40'`처럼 좁히면 `ChevronDown`(`absolute right-2`)이 래퍼 오른쪽 끝, 즉 `<select>` 바깥에 남았습니다. 사용처가 감싸는 `div`를 따로 둬야 했습니다.
- 비활성 상자는 `<select>`만 `opacity-40`이고 아이콘은 `opacity: 1`이라 아이콘만 또렷했습니다.

## 재현

1. 수정 전 빌드에서 `/components/native-select`를 열고 `#native-select-demo-billing-owner`와 `#native-select-demo-region`의 `border-top-color`를 비교합니다. 같습니다.
2. 마지막 `[data-slot="native-select"] svg`의 `opacity`가 `1`입니다.

## 원인

- `<select>` 클래스에 `aria-invalid:*`가 없었고, 폭 · 배치 클래스를 받을 곳이 `<select>`뿐이었으며, 아이콘의 비활성 표시가 없었습니다.

## 해결

- `<select>`에 `aria-invalid:border-destructive aria-invalid:focus-visible:border-ring`을 더합니다.
- `className`을 `data-slot="native-select"` 래퍼에 줍니다(`cn('relative w-full', className)`). 폭 · `shrink-0` · `basis-*`가 래퍼에 걸리고 `<select>`는 `w-full`로 따라가므로 아이콘이 항상 상자 안 오른쪽에 있습니다. 나머지 props는 그대로 `<select>`에 갑니다.
- `<select>`에 `peer`, 아이콘에 `peer-disabled:opacity-40`을 줍니다.
- 데모의 `<div className='w-24 shrink-0'>` 감싸기를 지우고 `className='w-24 shrink-0'`을 직접 줍니다.

## 적용 시점

- `className`으로 `<select>`의 높이 · 글자 크기를 바꾸던 사용처가 있다면 이제 래퍼에 붙습니다. 저장소 안 사용처(`workspace-general-form.client.tsx`, `workspace-invite-dialog.client.tsx`)는 `className`을 쓰지 않아 영향이 없습니다. 패키지 소비자에게는 동작 변경이라 `CHANGELOG.md` `[Unreleased]` '변경'에 마이그레이션(`[&>select]:` 변형)과 함께 기록했습니다.
