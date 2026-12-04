# ImageLightbox 헤더 카운터 — 380px 에서 `1 / 2`가 두 줄로 접히던 문제

## 대상 파일

- `packages/shadcn/components/image-lightbox.tsx` (헤더 카운터 `span`)
- 회귀 방지: `apps/showcase/e2e/geometry/modal-overlays.e2e.ts`

## 증상

- `/tech-blog`에서 `ImageLightbox`를 `380x812`로 열면 `40px` 헤더의 페이지 카운터가 `1 /`와 `2` 두 줄로 접혔습니다. 캡션이 긴 이미지에서만 생깁니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/modal-overlays.e2e.ts --grep "카운터와 캡션이 한 줄"`을 실행합니다.
2. `mobile-380x812`의 갤러리와 로그 첨부 이미지 2건이 실패합니다(줄 수 `2`).

## 원인

- 카운터와 캡션이 같은 `flex` 행에 있습니다. 캡션은 `truncate`이지만 카운터에는 `shrink-0`도 `whitespace-nowrap`도 없어, 폭이 모자라면 두 항목이 함께 줄어들고 카운터는 공백에서 줄바꿈했습니다.

## 해결

- 카운터에 `shrink-0 whitespace-nowrap`을 주었습니다. 모자란 폭은 캡션의 말줄임이 모두 흡수합니다.

## 적용 시점

- 고정 높이 바 안에서 말줄임 요소 옆에 두는 숫자 · 카운터 · 배지에는 `shrink-0 whitespace-nowrap`을 줍니다(`docs/ai/RULES.md` 6절 "고정 높이 바의 한 줄 유지").
