# Sheet — 긴 제목이 기본 닫기 버튼 밑으로 들어가던 문제

## 대상 파일

- `packages/shadcn/components/sheet.tsx` (`SheetContent`의 `data-has-close-button` · `group/sheet-content`, `SheetHeader`의 오른쪽 패딩)
- 문서: `apps/showcase/src/entities/component-doc/content/sheet.ts`

## 증상

- 기본 닫기 버튼(`absolute top-3 right-3 size-6`)은 표면 오른쪽 끝에서 `12px~36px`, 위에서 `12px~36px`에 놓입니다. `SheetHeader`는 사방 `p-4`라 제목 상자가 오른쪽 끝에서 `16px`까지 뻗었습니다.
- 수정 전 빌드에서 `/components/sheet`의 `right` 시트(폭 `320px`)를 열어 재면 제목 상자 `x 77~364`, 닫기 버튼 `x 344~368`, 둘 다 `y 12~36` 근처로 가로 `20px`이 겹쳤습니다(380, 1440, 3840 모두 같은 구조). `top` · `bottom` 시트도 제목 상자가 `16px` 오른쪽까지 뻗어 같은 위치에서 겹쳤습니다.
- 데모 제목(`배포 상세`)은 짧아 보이지 않았지만, 제목이 약 `268px`(전폭 시트는 뷰포트 폭 - `52px`)을 넘으면 첫 줄 끝 글자가 버튼 밑에 깔립니다.

## 재현

1. `next start` 후 `/components/sheet`에서 `right` 버튼으로 시트를 엽니다.
2. 개발자 도구에서 `[data-slot='sheet-title']`의 글자를 30자 이상으로 바꿉니다.
3. 첫 줄 끝이 `닫기` 버튼 아래로 들어갑니다. 같은 방식으로 Drawer에서 재현한 캡처에서는 제목 끝 `#128`이 버튼 아이콘과 겹쳤습니다.

## 원인

- 명세(`docs/components/overlays-and-feedback.md` 1절)는 버튼 위치만 정하고 헤더가 그 자리를 비우는 규칙이 없었습니다. 헤더는 닫기 버튼 유무를 모른 채 사방 같은 패딩을 썼습니다.

## 해결

- `SheetContent`가 `data-has-close-button`(`true` · `false`)과 `group/sheet-content`를 표면에 둡니다.
- `SheetHeader`는 `group-data-[has-close-button=true]/sheet-content:pr-11`로 버튼이 있을 때만 오른쪽 패딩을 `44px`(버튼 오른쪽 여백 `12px` + 버튼 `24px` + 간격 `8px`)로 늘립니다. 버튼을 끈 시트(`Sidebar` 모바일 시트처럼 바 헤더를 직접 그리는 경우)는 `p-4` 그대로이고, 사용처가 준 `pr-0` 같은 덮어쓰기도 그대로 이깁니다.

## 적용 시점

- 표면 모서리에 `absolute` 컨트롤을 두는 오버레이는 그 컨트롤과 같은 줄에 놓이는 영역(헤더)의 패딩을 `컨트롤 오프셋 + 크기 + 간격` 이상으로 잡습니다.
- 같은 구조인 `Dialog`(`DialogHeader` `p-4` + 같은 닫기 버튼)도 같은 문제가 있습니다. 이번 작업의 소유 범위 밖이라 고치지 않았습니다.
