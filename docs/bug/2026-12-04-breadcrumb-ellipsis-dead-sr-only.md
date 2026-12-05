# BreadcrumbEllipsis — 스크린리더 전용 문구 `생략됨`이 `aria-hidden` 안에 있어 읽히지 않던 문제

## 대상 파일

- `packages/shadcn/components/breadcrumb.tsx` (`BreadcrumbEllipsis`)

## 증상

- `BreadcrumbEllipsis`는 `sr-only` 문구 `생략됨`을 그리지만 루트 `span`이 `role="presentation"` · `aria-hidden="true"`라 접근성 트리에서 통째로 빠집니다.
- 이 요소를 감싼 `BreadcrumbItem`(`li`)은 이름 없는 빈 목록 항목으로 남아, 스크린리더 사용자는 중간 단계가 줄었다는 사실을 알 수 없습니다.

## 재현

- 쇼케이스 `/components/breadcrumb` 1440x900에서 두 번째 예시(`중간 단계 생략`)의 `nav`에 Playwright `ariaSnapshot()`을 찍으면 아래처럼 생략 항목이 빈 `listitem`입니다.

```
- navigation "breadcrumb":
  - list:
    - listitem:
      - link "ACME 워크스페이스"
    - listitem
    - listitem:
      - link "sharpening-console"
```

## 원인

- shadcn 원본 구현을 옮기면서 `sr-only` 문구와 루트 `aria-hidden`을 함께 두었습니다. `aria-hidden`은 자손 전체를 숨기므로 `sr-only` 문구는 죽은 코드였습니다.

## 해결

- 문구를 살리는 쪽으로 정했습니다. 같은 유형의 `PaginationEllipsis`는 문구를 지우고 `aria-hidden`을 남겼는데, 그쪽은 앞뒤 페이지 번호(`1`, `5`, `20`)가 건너뜀을 이미 알려 주므로 장식입니다. 경로의 중간 단계는 생략 표시 말고는 줄었다는 단서가 없고, 표시를 숨겨도 `BreadcrumbItem`(`li`)은 빈 항목으로 남으므로 읽혀야 합니다.
- 루트의 `role="presentation"`과 `aria-hidden="true"`를 지웠습니다. `MoreHorizontal` 아이콘은 `lucide-react`(1.86.0)가 접근성 속성이 없을 때 `aria-hidden="true"`를 기본으로 붙이므로 계속 숨겨집니다. 수정 후 생략 항목은 `listitem "생략됨"`으로 읽힙니다.
- 문서 내용(`content/breadcrumb.ts`)의 설명과 접근성 항목을 이에 맞게 고쳤습니다. `BreadcrumbSeparator`는 그대로 `role="presentation"` · `aria-hidden="true"`입니다.

## 적용 시점

- `sr-only` 문구를 넣을 때는 그 조상에 `aria-hidden`이 없는지 확인합니다. 둘 중 하나만 의도에 맞게 남깁니다(같은 유형: `docs/bug/2026-12-04-pagination-ellipsis-flush-height-and-dead-sr-only.md`).
