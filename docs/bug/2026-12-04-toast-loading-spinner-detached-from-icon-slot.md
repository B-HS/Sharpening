# Toast — 로딩 스피너가 아이콘 칸이 아니라 토스트 왼쪽 위 모서리에 뜨던 문제

## 대상 파일

- `packages/shadcn/components/toast.tsx` (`Toaster`의 `toastOptions.classNames.icon`, `classNames.toast`의 오른쪽 패딩)
- 확인 화면: `/components/toast`의 `배포 시작`(`toast.promise` 로딩 토스트)

## 증상

- `toast.promise`나 `toast.loading`의 로딩 토스트에서 회전 스피너가 `16px` 아이콘 칸 안이 아니라 토스트 왼쪽 위 모서리(왼쪽 `4px` 막대 바로 오른쪽, 토스트 위 끝)에 붙어 돌았습니다. 아이콘 칸은 비어 있어 제목만 `26px` 들여 쓰인 모양이 됐습니다.
- `1440x900`에서 아이콘 칸은 `x=1112 y=853.8`, 스피너 래퍼 `.sonner-loading-wrapper`는 `x=1100 y=843.8`로 `12px · 10px` 어긋났습니다.
- 닫기 버튼과 `action` · `cancel` 버튼을 함께 쓰는 토스트에서는 취소 버튼 오른쪽 끝과 닫기 버튼 사이가 `4px`뿐이라 버튼이 붙어 보였습니다(`380x812`, `동작과 취소`).

## 재현

1. 수정 전 빌드에서 `/components/toast`를 열고 `배포 시작`을 누릅니다.
2. 토스트 안에서 `[data-icon]`의 위치와 `.sonner-loading-wrapper`의 위치를 비교합니다. 둘이 `x`, `y` 모두 다릅니다.
3. `동작과 취소`를 누르고 `380x812`에서 취소 버튼 `right`와 닫기 버튼 `left`를 재면 `4px`입니다.

## 원인

- `sonner`의 `.sonner-loading-wrapper`는 `position: absolute; inset: 0`이라 가장 가까운 위치 지정 조상을 기준으로 놓입니다. `sonner`는 아이콘 칸에 `position: relative`를 `data-styled="true"` 규칙으로만 주는데, 이 컴포넌트는 `unstyled` 모드라 그 규칙이 적용되지 않습니다. 아이콘 칸에도 `relative`가 없어 기준이 토스트 `li`(`relative`)가 됐습니다.
- 오른쪽 패딩 `pr-8`(`32px`)은 `20px` 닫기 버튼(`right-2`)이 차지하는 `28px`에 `4px`만 더한 값이었습니다.

## 해결

- `classNames.icon`에 `relative`를 더해 스피너 래퍼가 아이콘 칸을 기준으로 놓이게 했습니다. 수정 전 빌드에서 같은 클래스를 주입해 아이콘 칸과 래퍼 좌표가 `x=1112 y=853.8`로 일치하는 것을 확인했습니다.
- `classNames.toast`의 `pr-8`을 `pr-10`으로 바꿔 본문과 닫기 버튼 사이를 `12px`로 만들었습니다.

## 적용 시점

- `unstyled`로 `sonner`를 감쌀 때는 `sonner` 기본 스타일이 `data-styled="true"`에만 거는 규칙(아이콘 칸의 `relative`, 크기, 여백)을 클래스로 직접 옮깁니다. 절대 위치 자식이 있는 칸에는 기준이 되도록 `relative`를 둡니다.
