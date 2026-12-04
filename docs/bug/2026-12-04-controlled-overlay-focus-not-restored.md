# 트리거 없이 여는 모달 — 닫은 뒤 포커스가 연 버튼으로 돌아오지 않던 문제

## 대상 파일

- `packages/shadcn/internal/use-opener-focus.ts` (신규 `useOpenerFocus`)
- `packages/shadcn/components/dialog.tsx`, `alert-dialog.tsx`, `sheet.tsx`, `drawer.tsx` (`*Content`가 훅을 사용)
- 영향을 받던 사용처: `comment-thread.tsx`, `log-feed.tsx`(삭제 확인 `AlertDialog`, 첨부 이미지 `ImageLightbox`), `image-lightbox.tsx`, `sidebar.tsx`(모바일 `Sheet`), `apps/showcase/src/features/tech-blog/interactive-community-panel.client.tsx`(갤러리 `ImageLightbox`)
- 회귀 방지: `apps/showcase/e2e/interaction/modal-overlays.e2e.ts`

## 증상

- `/tech-blog`에서 `아키텍처 갤러리`, 로그 첨부 이미지, `댓글 삭제`, `로그 삭제`로 연 모달을 `Escape`로 닫으면 `document.activeElement`가 `body`였습니다. 키보드 사용자는 닫은 뒤 문서 처음부터 다시 탭 이동을 해야 했습니다.
- `/paas-console` `380px`에서 `모바일 사이드바 열기`로 연 `Sheet`도 같았습니다.
- `DialogTrigger`를 쓰는 `/workspace-settings`의 모달(초대, 삭제 확인, 감사 로그)과 `/paas-console` 인시던트 `Sheet`는 정상이었습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/interaction/modal-overlays.e2e.ts --grep "포커스가 트리거로"`를 실행합니다.
2. `/tech-blog` 대상 4개 x 뷰포트 2종 x 여는 방법 2종 16건과 모바일 `Sidebar` `Sheet` 2건이 `toBeFocused`에서 실패합니다.

## 원인

- Radix `Dialog`는 닫힐 때 `onCloseAutoFocus`에서 기본 동작을 막고 **자기 `Trigger`에만** 포커스를 줍니다(`context.triggerRef.current?.focus()`). `open` 상태만으로 여는 모달은 `Trigger`가 없어 아무 데도 포커스를 주지 않습니다.
- `FocusScope`는 열릴 때 포커스가 있던 요소를 기억하지만, 위에서 기본 동작을 막았기 때문에 그 요소로 돌려주는 경로가 실행되지 않습니다.

## 해결

- `useOpenerFocus`가 `onOpenAutoFocus` 시점의 `document.activeElement`(연 요소)를 기억하고, `onCloseAutoFocus`에서 그 요소가 아직 문서에 있으면 포커스를 돌려준 뒤 기본 동작을 막습니다. 네이티브 `<dialog>`와 같은 동작입니다.
- 소비자가 넘긴 `onOpenAutoFocus` · `onCloseAutoFocus`를 먼저 부르고, 소비자가 `preventDefault`했으면 관여하지 않습니다.
- 연 요소가 사라졌거나 포커스를 받지 못하면(`body`에서 열림, 삭제된 행, 숨겨진 버튼) 이벤트를 그대로 두어 Radix 가 `Trigger`로 돌려줍니다.
- 네 `*Content` 래퍼(`Dialog`, `AlertDialog`, `Sheet`, `Drawer`)에 모두 적용해 사용처를 고치지 않아도 됩니다.

## 남은 한계

- 삭제를 **확정**하면 연 버튼이 있던 행이 사라지므로 포커스는 여전히 `body`로 갑니다. 삭제 뒤 포커스를 어디에 둘지는 목록 컴포넌트의 정책이라 이번에 정하지 않았습니다.
- Safari 는 마우스 클릭으로 버튼에 포커스를 주지 않습니다. 이 경우 연 요소를 알 수 없어 `Trigger`가 없는 모달은 마우스로 닫은 뒤 포커스가 `body`에 남습니다. 키보드로 연 경우는 모든 브라우저에서 돌아옵니다. Chromium 에서만 검증했습니다.

## 적용 시점

- `open` 상태로 여는 모달을 새로 만들 때 따로 포커스 복귀 코드를 쓰지 않습니다. `DialogContent` 계열이 처리합니다.
- 닫힌 뒤 다른 곳에 포커스를 두려면 `onCloseAutoFocus`에서 `preventDefault` 후 직접 포커스를 줍니다.
- Radix `Dialog` 기반 표면을 새로 감싸면 `useOpenerFocus`를 함께 연결합니다.
