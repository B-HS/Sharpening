# Editor — 되돌리기 후 커서가 편집 위치가 아니라 이전 편집 위치(첫 편집이면 문서 끝)로 가는 문제

## 대상 파일

- `packages/shadcn/components/editor.tsx` (`Editor`의 `handleUndo`)
- `packages/shadcn/internal/editor-history.ts` (`computeChangedRange` 추가)
- 회귀 방지: `apps/showcase/e2e/interaction/editor.e2e.ts`

## 증상

- `/tech-blog` 마크다운 편집기에서 문서 중간(29번째 글자)에 `E2E`를 입력하고 `Ctrl/Cmd+Z`를 누르면 내용은 돌아오지만 커서가 문서 끝(1777번째 글자)으로 이동했습니다.
- 문서 중간 단어를 선택해 굵게(`Ctrl/Cmd+B`) 한 뒤 되돌려도 원래 선택 영역 대신 문서 끝 커서가 됐습니다.
- 편집기는 내용 높이만큼 늘어나므로 커서가 문서 끝으로 가면 브라우저가 그 위치를 화면에 보이도록 스크롤할 수 있습니다.

## 재현

1. 수정 전 빌드로 `bunx playwright test e2e/interaction/editor.e2e.ts`를 실행합니다.
2. "문서 중간 입력" 테스트가 `Expected { start: 29, end: 29 }`, `Received { start: 1777, end: 1777 }`로, "선택 영역 굵게" 테스트가 `Expected { start: 24, end: 28 }`, `Received { start: 1777, end: 1777 }`로 실패합니다.

## 원인

- 히스토리 스냅샷은 "그 상태가 기록될 때의 편집 직후 커서" 하나만 저장합니다(`{ content, cursorOffset }`). 초기 스냅샷의 커서는 `createEditorHistoryStack`이 정한 문서 길이입니다.
- `handleUndo`는 되돌아간 스냅샷의 `cursorOffset`을 그대로 복원했습니다. 따라서 되돌린 편집이 일어난 곳이 아니라, 그 이전 편집이 끝난 곳(첫 편집이면 문서 끝)으로 커서가 갔습니다.

## 해결

- `computeChangedRange(previousContent, nextContent)`를 추가했습니다. 두 문자열의 공통 접두사와 공통 접미사를 제외한 `nextContent` 쪽 변경 구간 `{ start, end }`를 돌려줍니다.
- `handleUndo`는 되돌리기 직전 편집기 내용과 되돌아갈 스냅샷 내용으로 이 구간을 계산해 선택 영역으로 복원합니다. 입력을 되돌리면 입력 위치의 커서가 되고(`[p, p]`), 굵게 같은 감싸기를 되돌리면 원래 선택 범위가 다시 선택됩니다.
- 다시 실행(`handleRedo`)은 기존대로 스냅샷의 편집 직후 커서를 복원합니다(입력 직후 위치).
- 확인한 경우: 삽입 되돌리기 `['abE2Ecd' -> 'abcd'] = {2, 2}`, 감싸기 되돌리기 `['ab**word**cd' -> 'abwordcd'] = {2, 6}`, 삭제 되돌리기 `['abcd' -> 'abXYcd'] = {2, 4}`, 동일 내용 `{4, 4}`, 반복 문자 `['abcc' -> 'abc'] = {3, 3}`, 빈 문서 `['' -> 'xyz'] = {0, 3}`.

## 남은 한계

- 같은 문자가 반복되는 곳의 편집은 변경 위치가 한 글자 앞뒤로 모호할 수 있습니다(예: `aa`에 `a`를 넣은 경우). 커서는 편집 지점에 인접한 곳에 놓입니다.
- 다시 실행 후에는 선택 범위가 아니라 커서 하나로 접힙니다(히스토리에 선택 범위를 저장하지 않음). 테스트 부채에 기록했습니다.
- `computeChangedRange`의 bun 단위 테스트는 `scripts/` 소유 범위 밖이라 추가하지 못했고, 통합 단계 요청으로 남겼습니다. 위 경우들은 스크래치 스크립트로 확인했습니다.

## 적용 시점

- 히스토리 기반 되돌리기에서 커서를 복원할 때는 "되돌아간 상태가 기록될 때의 커서"가 아니라 "되돌린 변경이 일어난 위치"를 기준으로 삼습니다.
