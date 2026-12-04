# Dialog — 긴 제목이 기본 닫기 버튼 아래로 들어가던 문제

## 대상 파일

- `packages/shadcn/components/dialog.tsx` (`DialogContent`, `DialogHeader`)
- 확인 화면: `/components/dialog`, `/examples/workspace-settings`의 멤버 초대 대화상자
- 같은 원인의 이전 기록: `2026-12-04-sheet-header-under-close-button.md`, `2026-12-04-drawer-header-under-close-button.md`

## 증상

- 380px 폭에서 `DialogTitle`이 두 줄 이상으로 길어지면 첫 줄 오른쪽 끝(`x=344`)이 기본 닫기 버튼(`x=327~351`, `top-3 right-3 size-6`) 아래로 들어가 글자와 `X` 아이콘이 겹쳤습니다.

## 재현

1. 수정 전 빌드에서 `/components/dialog`를 `380x812`로 열고 `프로젝트 이름 변경`을 누릅니다.
2. `[data-slot=dialog-title]`의 문구를 `프로덕션 환경의 api-gateway 서비스 배포 설정을 변경하시겠습니까`로 바꾸면 첫 줄 글자 상자가 `x=33~344`, 닫기 버튼이 `x=327~351`이고 세로로도 겹칩니다.

## 원인

- 닫기 버튼은 표면 기준 `absolute top-3 right-3`인데 `DialogHeader`는 사방 `p-4`라 오른쪽에 버튼 자리를 비우지 않았습니다. `Sheet` · `Drawer`와 같은 구조입니다.

## 해결

- `DialogContent`에 `data-has-close-button`과 `group/dialog-content`를 두고, `DialogHeader`에 `group-data-[has-close-button=true]/dialog-content:pr-11`을 더했습니다. 기본 닫기 버튼이 있을 때만 오른쪽 `44px`(버튼 오른쪽 여백 `12px` + 버튼 `24px` + 간격 `8px`)를 비웁니다. `hasCloseButton={false}`인 대화상자는 그대로 `p-4`입니다.
- `AlertDialog`는 기본 닫기 버튼이 없어 바꾸지 않았습니다.
- 내용 파일 `content/dialog.ts`의 헤더 패딩 서술을 맞췄습니다.

## 적용 시점

- 표면 모서리에 절대 위치 버튼을 두는 오버레이는 그 버튼과 겹칠 수 있는 영역(헤더)에 버튼 자리만큼 안쪽 여백을 둡니다. 버튼을 끌 수 있으면 데이터 속성과 `group` 변형으로 조건부로 줍니다.
