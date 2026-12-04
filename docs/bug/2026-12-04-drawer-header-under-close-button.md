# Drawer — 긴 제목이 기본 닫기 버튼과 겹치던 문제

## 대상 파일

- `packages/shadcn/components/drawer.tsx` (`DrawerHeader`의 오른쪽 패딩)
- 문서: `apps/showcase/src/entities/component-doc/content/drawer.ts`

## 증상

- `DrawerContent`의 손잡이 줄은 높이 `24px`(`py-2.5` + `h-1`)이고, 기본 닫기 버튼은 `top-3 right-3 size-6`이라 표면 위에서 `12px~36px`에 놓입니다. `DrawerHeader`는 손잡이 줄 바로 아래(`24px`)에서 시작해 제목 첫 줄이 `24px~44px`에 놓이므로 버튼과 세로로 겹칩니다.
- `DrawerHeader`는 `px-4`라 제목 상자가 오른쪽 끝에서 `16px`까지 뻗었습니다. 수정 전 빌드 380 폭에서 제목을 `프로덕션 api-gateway 리전 ap-northeast-2 배포 #128 빌드 로그와 헬스체크 기록`으로 바꾸면 첫 줄 끝 `#128`이 `x 352` 근처까지 그려져 버튼(`x 344~368`)의 `X` 아이콘과 겹쳤습니다(캡처: 작업 임시 디렉터리 `docs-qa/overlays-a/shots/drawer/380-longtitle.png`).

## 재현

1. `next start` 후 `/components/drawer`를 380 폭으로 열고 `빌드 로그`를 누릅니다.
2. `[data-slot='drawer-title']`의 글자를 30자 이상으로 바꿉니다.
3. 첫 줄 끝이 닫기 버튼 밑에 깔립니다.

## 원인

- 닫기 버튼이 항상 그려지는데도 헤더가 그 자리를 비우지 않았습니다. 명세는 버튼 위치만 정했습니다.

## 해결

- `DrawerHeader`를 `pr-11 pb-3 pl-4`로 바꿉니다. 오른쪽 `44px`은 버튼 오른쪽 여백 `12px` + 버튼 `24px` + 간격 `8px`입니다. `Drawer`는 닫기 버튼을 끄는 prop이 없어 조건 없이 적용합니다.
- 사용처 `features/workspace-settings/workspace-audit-drawer.client.tsx`의 헤더도 오른쪽 `44px`을 비우게 되며, 긴 설명은 그만큼 일찍 줄바꿈됩니다.

## 적용 시점

- `Sheet` 같은 문제(`docs/bug/2026-12-04-sheet-header-under-close-button.md`)와 함께 봅니다. 표면 모서리에 `absolute` 컨트롤을 둘 때는 같은 줄 영역의 패딩으로 자리를 비웁니다.
