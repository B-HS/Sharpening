# 접힌 Sidebar 푸터 — `Ctrl+B` 글자가 Kbd 테두리 밖으로 나가던 문제

## 대상 파일

- `apps/showcase/src/features/paas-console/console-shell.client.tsx` (`Sidebar`의 `footer`)
- 회귀 방지: `apps/showcase/e2e/geometry/sidebar-collapsed.e2e.ts`, `apps/showcase/e2e/support/geometry.ts`의 `readOverflowingDescendants`

## 증상

- `/paas-console`에서 Sidebar 를 접으면(`48px`) 푸터의 `Kbd`가 `23px`로 줄어들고 `Ctrl+B` 글자(약 `31px`)가 키캡 테두리 좌우로 삐져나왔습니다. `Kbd`의 `scrollWidth - clientWidth`가 `6`이었습니다.

## 재현

1. 수정 전 빌드에서 `bunx playwright test e2e/geometry/sidebar-collapsed.e2e.ts --grep "가로 넘침이 없다"`를 실행합니다.
2. `768px` 이상 뷰포트 4건이 실패합니다(`{ slot: 'kbd', text: 'Ctrl+B', overflowPx: 6 }`).

## 원인

- 푸터는 접힌 상태에서도 `px-3`(`12px` 좌우 패딩)을 유지해 내용 폭이 `47 - 24 = 23px`만 남았습니다. `Kbd`는 `min-w-5`라 flex 항목으로서 글자 폭 아래로 줄어들 수 있었고, 글자는 줄어들지 않아 넘쳤습니다.
- 접힌 상태를 캡처하거나 측정하는 테스트가 없었습니다.

## 해결

- 접힌 상태에서는 푸터 패딩을 없애고 가운데 정렬하며, 키캡 문구를 `^B`(전체 문구 `Ctrl+B`는 `title`)로 줄였습니다. 전체 문구 키캡은 줄어들지 않게 해도 폭이 `46.5px`라 `47px` 레일을 꽉 채워 레일 테두리와 붙으므로 쓰지 않았습니다. `^B` 키캡은 `24.8px`로 레일 가운데에 놓입니다. 펼친 상태는 그대로입니다.

## 적용 시점

- `Sidebar`의 `footer`와 `brand`에 넘기는 내용은 접힌 폭(`47px`)에 들어가는 형태를 따로 둡니다.
- 접힘 · 펼침처럼 폭이 달라지는 상태를 추가하면 `readOverflowingDescendants`로 내용이 상자 밖으로 나가는 요소가 없는지 단언합니다.
