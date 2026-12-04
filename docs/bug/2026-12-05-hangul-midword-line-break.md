# 전역 — 한글 문구가 단어 중간에서 줄바꿈되던 문제

## 대상 파일

- `packages/css/reset.css` (`html`의 `word-break: keep-all`, `overflow-wrap: break-word`)
- 중복이 된 개별 지정 제거: `packages/shadcn/components/dialog.tsx`, `alert-dialog.tsx`, `sheet.tsx`, `drawer.tsx`(제목 · 설명), `empty.tsx`, `user-card.tsx`, `media-image.tsx`, `typography.tsx`(`doc`)의 `break-keep`, `editor.tsx` · `log-feed.tsx` · `comment-thread.tsx`의 `break-words`, 쇼케이스 `app/not-found.tsx`, `features/component-demo/*`(6곳), `features/component-doc/component-doc-nav.client.tsx`, `widgets/component-doc/*`(7곳)의 `break-keep`
- 문서 내용: `apps/showcase/src/entities/component-doc/content/media-image.ts`, `empty.ts`, `typography.ts`(`break-keep` 설명을 전역 규칙 설명으로 바꿈)
- 회귀 테스트: `apps/showcase/e2e/geometry/hangul-line-break.e2e.ts`(전역 규칙 1건, 9개 경로 x 뷰포트 5종 45건), `apps/showcase/e2e/interaction/component-doc-pages.e2e.ts`(81종 x `380` · `1440` 문서 본문)
- 앞선 기록: `docs/bug/2026-12-05-modal-title-description-midword-break.md`, `docs/bug/2026-12-04-empty-description-midword-break.md`

## 증상

`word-break`가 기본값(`normal`)이라 한글은 음절 사이 어디서나 줄이 바뀌었습니다. 메인 히어로, 예시 카드, `Markdown`, `PostCard`, `CommentThread`, `LogFeed`, `Accordion`, 문서 페이지 설명에서 `없습 | 니다`처럼 단어가 반으로 끊겼습니다.

수정 전 측정(본문 글자마다 `Range.getClientRects()`의 `top`을 읽어, 한글 음절 뒤에서 공백 없이 한글 음절 · 닫는 문장부호가 다음 줄로 넘어간 곳):

- 메인 · 예시 목록 · `/components` · 예시 6종 x 폭 5종(`380` · `768` · `1440` · `2560` · `3840`): 45개 화면 중 32곳에서 75건(`/examples/tech-blog` `380`에서 13건)
- 컴포넌트 문서 78종 x `380` · `1440`: 156개 화면 모두에서 398건

## 재현

1. 수정 전 빌드에서 `380x812`로 `/examples/tech-blog`를 엽니다.
2. 위 방법으로 본문을 재면 13곳이 단어 중간에서 줄이 바뀝니다.

## 원인

- 기본 줄바꿈 규칙(`word-break: normal`)은 한글 음절 사이를 모두 줄바꿈 기회로 봅니다. 개별 컴포넌트에 `break-keep`을 하나씩 더해 왔지만(`Empty`, 모달 제목 · 설명) 대부분의 문구에는 없었습니다.

## 해결

- `reset.css`의 `@layer base` `html` 규칙에 `word-break: keep-all`을 두었습니다. 상속 속성이라 포털로 그리는 표면까지 모든 요소가 물려받고, 줄은 띄어쓰기 자리에서만 바뀝니다. 한글이 아닌 글자에는 영향이 없습니다.
- 띄어쓰기 없는 긴 문자열(URL, 경로, 해시)이 상자를 넘지 않도록 `overflow-wrap: break-word`를 함께 두었습니다. 넘칠 때만 그 문자열 안에서 꺾습니다.
- `overflow-wrap` 값은 두 후보를 실제 화면에서 비교해 골랐습니다(같은 빌드에 각 규칙을 주입해 같은 페이지를 잼, 측정 스크립트 `/private/tmp/claude-501/s/266993026106/scratchpad/polish/wordbreak.mjs`).

    | 규칙                      | 한글 단어 중간 줄바꿈 | 영문 · 숫자 단어 중간 줄바꿈(문서 156개 화면) | 크기가 바뀐 요소(문서 한 화면) | 문서 가로 넘침 |
    | ------------------------- | --------------------- | --------------------------------------------- | ------------------------------ | -------------- |
    | 수정 전                   | 473                   | 120(의도한 `wrap-anywhere` 경로 · 타입 칸)    | -                              | `0`            |
    | `keep-all` + `break-word` | `0`                   | 120(같음)                                     | `0 ~ 1`                        | `0`            |
    | `keep-all` + `anywhere`   | `0`                   | 1077                                          | `6 ~ 23`                       | `0`            |
    - `anywhere`는 줄바꿈 기회를 최소 내용 폭(min-content) 계산에 넣어, 내용 폭으로 크기가 정해지는 flex · grid 항목과 표 칸을 한 글자 폭까지 좁힐 수 있게 만듭니다. 그 결과 문서 사용 지침의 번호 칸(`01`, `02`)이 `0 | 1`로 쪼개지는 등 모든 문서 페이지에서 6 ~ 23개 요소의 폭이 바뀌었습니다.
    - `break-word`는 최소 내용 폭을 바꾸지 않아 배치가 그대로이고, `keep-all`이 한글 어절을 한 덩어리로 만들어 최소 내용 폭이 늘어난 곳도 문서 가로 넘침은 `0`이었습니다(크기가 바뀐 요소는 `/examples/tech-blog` `380`의 카테고리 스트립 `nav`가 이미 넘치던 버튼 폭까지 넓어진 것 하나뿐이고 화면은 같음).

- 의도적으로 줄을 바꾸지 않는 영역은 그대로입니다. `CodeBlock`의 `pre`와 줄 `span`(`whitespace-pre`), 표 칸(`TableCell`의 `whitespace-nowrap`)은 줄을 바꾸지 않으므로 `overflow-wrap`이 적용되지 않습니다. 수정 전후 코드 블록 줄의 가로 넘침(스크롤 영역 안)은 같고, `/components/kbd` · `/components/code-block` · `/components/table`에서 크기가 바뀐 요소는 `0`개입니다. `Editor` 입력란(`textarea`)은 브라우저 기본값이 이미 `overflow-wrap: break-word`입니다.
- 전역 규칙과 겹치는 개별 `break-keep`(모달 제목 · 설명 포함)과 `break-words`를 지웠습니다. `wrap-anywhere`(문서 머리의 경로, props 표 타입 칸, 인라인 코드)와 `Bubble` 데모의 `break-all`(URL을 글자 단위로 꺾는 예시)은 의도가 달라 그대로 둡니다.

수정 후 측정: 위 45개 화면과 문서 156개 화면 모두에서 한글 단어 중간 줄바꿈 `0`건, 문서 가로 넘침 `0`.

## 소비 앱 영향

- `@sharpning/shadcn`의 모달 제목 · 설명, `Empty`, `UserCard`, `MediaImage`, `Typography` `doc`는 이제 `@sharpning/css/reset`의 전역 규칙에 기대어 어절 단위로 줄을 바꿉니다. `docs/adapters/nextjs-shadcn.md`의 설치 절차대로 `reset`을 불러오지 않는 앱에서는 음절 단위 줄바꿈으로 돌아갑니다. 변경 기록(`CHANGELOG.md`)에 남겨야 합니다.

## 적용 시점

- 컴포넌트에 `break-keep` · `break-words`를 새로 두지 않습니다. 다른 규칙이 필요한 곳(`wrap-anywhere`, `break-all`)만 개별로 둡니다.
- `overflow-wrap: anywhere`를 넓은 범위에 주지 않습니다. 최소 내용 폭이 바뀌어 내용 폭으로 크기가 정해지는 항목이 좁아집니다.
