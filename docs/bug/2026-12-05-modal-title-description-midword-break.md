# 모달 표면 — 제목 · 설명 문구가 한글 단어 중간에서 줄바꿈되던 문제

## 대상 파일

- `packages/shadcn/components/dialog.tsx`, `alert-dialog.tsx`, `sheet.tsx`, `drawer.tsx` (`*Title`, `*Description`)
- 회귀 테스트: `apps/showcase/e2e/geometry/modal-overlays.e2e.ts`(`의 문구가 한글 단어 중간에서 줄바꿈되지 않는다`, 모달 대상 10개 x 뷰포트 5종), 지원 함수 `apps/showcase/e2e/support/geometry.ts`의 `readHangulMidWordBreaks`

## 증상

- `380x812`에서 `/examples/workspace-settings`의 `워크스페이스 삭제` `AlertDialog` 설명이 `복구할 수 없습 / 니다.`로, `멤버 초대` `Dialog` 설명이 `선택하세 / 요.`로 끊겼습니다.
- `Dialog` 헤더가 닫기 버튼 자리로 오른쪽 `44px`을 예약하게 된 뒤(`docs/bug/2026-12-04-dialog-header-under-close-button.md`) 설명 폭이 줄어 초대 `Dialog`에서도 드러났습니다. `AlertDialog`는 그 전부터 끊겨 있었습니다(커밋 `715ba60`의 기준 이미지에도 담김).

## 재현

1. 수정 전 빌드에서 `380x812`로 `/examples/workspace-settings`를 열고 `워크스페이스 삭제`를 누릅니다.
2. 설명 문구의 글자마다 `Range.getClientRects()`의 `top`을 읽으면 `없습`과 `니다` 사이에서 줄이 바뀝니다.

## 원인

- 네 표면의 제목 · 설명에 `word-break: keep-all`(`break-keep`)이 없어, 브라우저가 한글 음절 사이 어디서나 줄을 바꿉니다. `Empty` 설명은 같은 이유로 이미 `break-keep`을 갖고 있습니다(`docs/bug/2026-12-04-empty-description-midword-break.md`).

## 해결

- `DialogTitle` · `DialogDescription`, `AlertDialogTitle` · `AlertDialogDescription`, `SheetTitle` · `SheetDescription`, `DrawerTitle` · `DrawerDescription`의 기본 클래스에 `break-keep`을 더했습니다. 줄은 띄어쓰기 자리에서만 바뀝니다.
- 수정 뒤 `380` 초대 `Dialog` 설명은 `… 이메일과 역할을 / 선택하세요.`, 삭제 `AlertDialog` 설명은 `… 복구할 수 / 없습니다.`로 바뀌었고 이 4장의 기준 이미지를 다시 만들었습니다.

## 이후 변경 (2026-12-05)

- 같은 결함이 본문 · 카드 · `Markdown` · `PostCard` · `CommentThread` 등 전체 화면에 있어, `reset.css`의 전역 규칙(`word-break: keep-all`, `overflow-wrap: break-word`)으로 옮겼습니다. 네 표면의 `break-keep`은 전역 규칙과 겹쳐 지웠고 줄바꿈 결과는 같습니다. 기록: `docs/bug/2026-12-05-hangul-midword-line-break.md`.

## 적용 시점

- 컴포넌트 문구에 개별 `break-keep`을 두지 않습니다. 어절 단위 줄바꿈은 `@sharpening/css/reset`이 정합니다.
