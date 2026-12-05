# 404 화면 — 문서 제목(h1)이 없던 문제

## 대상 파일

- `apps/showcase/src/app/not-found.tsx`

## 증상

`/components/does-not-exist`, `/does-not-exist` 같은 없는 경로의 404 화면에 제목 요소가 하나도 없었습니다. 안내 제목 "페이지를 찾을 수 없습니다"는 `Empty`가 `<p>`로 그리고, 상단 헤더(`ThemeBar`)에도 제목이 없습니다. 다른 모든 페이지에는 `h1`이 있어, 스크린리더 사용자가 제목 탐색(`H`, `1`)으로 이 화면의 안내에 바로 갈 수 없었습니다.

## 재현

1. 수정 전 소스에서 `not-found.tsx`는 `Empty`에 `title='페이지를 찾을 수 없습니다'`를 넘깁니다.
2. `packages/shadcn/components/empty.tsx`는 `title`(문자열)을 `<p className='text-sm font-semibold text-foreground'>`로 그리므로 화면에 `h1` ~ `h6`이 없습니다.

## 원인

`Empty`는 패널 · 카드 안의 빈 상태용이라 제목 요소를 고르지 않고 늘 `<p>`를 씁니다. 404 화면은 `Empty` 하나가 화면의 본문 전체인데, 이 경우의 문서 제목을 줄 방법이 없었습니다.

## 해결

- 404 화면이 같은 모양을 직접 조립하고 제목을 `<h1>`로 둡니다. 클래스는 `Empty`와 404 화면이 넘기던 클래스를 합친 결과와 같습니다(바깥 `flex min-h-44 flex-1 flex-col items-center justify-center gap-2.5 p-6 text-center text-balance`, 배경 없음, 아이콘 칸 `grid size-14 place-items-center text-muted-foreground`, 제목 `text-sm font-semibold text-foreground`, 설명 `max-w-xs text-xs leading-relaxed text-muted-foreground`, 동작 `mt-1` 안의 `flex flex-col gap-2 sm:flex-row`). Tailwind preflight가 `h1`의 글자 크기 · 굵기 · 여백을 초기화하므로 모양은 바뀌지 않습니다.
- 화면에 보이는 제목 하나가 곧 `h1`이라, 숨긴 제목을 따로 두어 같은 문장을 두 번 읽거나 `getByText`가 두 요소를 찾는 일이 없습니다.
- 통합 확인(macOS Chromium, 프로덕션 빌드): `/components/does-not-exist`와 `/does-not-exist`, `380x812`와 `1440x900`에서 응답 `404`이고 `getByRole('heading', { level: 1 })`가 정확히 하나이며 이름이 `페이지를 찾을 수 없습니다`입니다(`/private/tmp/claude-501/s/266993026106/scratchpad/fix5-integrate2/verify/checks.verify.ts`). 404 기준 이미지(`not-found/first-screen--*` 2장)는 갱신 없이 픽셀 단위로 일치했습니다.

- 회귀 고정: `apps/showcase/e2e/interaction/component-doc-navigation.e2e.ts`의 404 테스트(경로 2개 x 뷰포트 2종)가 제목을 글자(`getByText`) 대신 역할로 찾습니다. 문서의 `h1`이 정확히 `1`개인지 먼저 단언하고, `main` 안 `getByRole('heading', { level: 1, name: '페이지를 찾을 수 없습니다', exact: true })`가 보이는지 봅니다. 수정 전처럼 제목을 `<p>`로 바꾸면 개수 단언에서 실패하는 것을 확인했습니다.

## 남은 범위

- `Empty`에 제목 요소를 고르는 API가 생기면 404 화면은 다시 `Empty`로 돌아갈 수 있습니다(패키지 범위).

## 적용 시점

- 빈 상태 하나가 화면 본문 전체인 페이지는 그 제목을 페이지의 `h1`로 둡니다.
