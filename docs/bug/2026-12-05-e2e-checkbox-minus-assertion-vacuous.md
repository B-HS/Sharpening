# E2E — Checkbox 부분 선택의 Minus 표시 단언이 아이콘 없이도 통과하던 문제

## 대상 파일

- `apps/showcase/e2e/interaction/component-defect-regressions.e2e.ts` (`Checkbox 부분 선택은 primary 로 채우고 Minus 만 보이며 머리 체크박스로 전체 · 해제 · 부분 상태를 오간다`)
- 지키는 제품 결함: `docs/bug/2026-12-04-checkbox-indeterminate-unstyled.md`(`packages/shadcn/components/checkbox.tsx`)

## 증상

- 테스트가 `getComputedStyle(element.querySelector('svg.lucide-minus') ?? element).display`를 읽고 `'none'`이 아니면 통과했습니다. `Minus` 아이콘이 없으면 체크박스 `button` 자신의 `display`(`flex`)를 대신 읽으므로 단언이 통과합니다. `Check`도 같은 방식이라, 아이콘이 없을 때는 자신의 `flex`를 읽어 `'none'` 단언에서 실패하는 비대칭이었습니다.
- `Minus`가 빠지거나 이름이 바뀌면 부분 선택 상태가 `primary`로 채워진 빈 상자로 보이는데, 이 테스트는 통과하고 `@visual` 기준 이미지(CI 에서 실행하지 않음) 한 장만 차이를 냅니다.

## 재현

1. 2026-12-05 리뷰에서 새 빌드의 `/components/checkbox` `모든 환경 선택` 체크박스 안 `svg.lucide-minus`를 `page.evaluate`로 지운 뒤 같은 단언을 실행하면 `{ backgroundColor: primary, checkDisplay: 'none', minusDisplay: 'flex' }`로 통과했습니다.

## 원인

- 요소를 찾지 못한 경우를 실패로 다루지 않고 다른 요소(자기 자신)로 대신 읽었습니다. 대상 개수 단언이 없어 "있어야 할 요소가 없다"를 잡지 못했습니다.

## 해결

- `Check`(`svg.lucide-check`)와 `Minus`(`svg.lucide-minus`) 로케이터마다 `toHaveCount(1)`을 먼저 단언합니다.
- 그 뒤 체크박스 배경이 `--sp-primary`의 계산색이고, `Check`는 `display: none`, `Minus`는 `display: block`(`group-data-[state=indeterminate]/checkbox:block`)이며 `toBeVisible()`임을 단언합니다. 값 단언은 모두 재시도하는 웹 우선 단언(`toHaveCSS`, `toBeVisible`)입니다.
- 같은 "못 찾으면 자기 자신으로 대신 읽는" 형태를 `apps/showcase/e2e` 전체에서 찾았습니다(`?? element` · `?? node` · `?? item`, `querySelector` · `closest` · `firstElementChild` 결과의 대체값). 다른 곳은 모두 못 찾으면 `null` · `NaN` · 빈 문자열을 돌려 단언이 실패하거나, 개수를 따로 단언합니다. `support/geometry.ts`의 `expectHairlineGridTiling`에 있는 `getComputedStyle(surface ?? item)`은 `surface`가 없으면 앞의 `surfaceRect === undefined`에서 이미 `null`로 끝나(그 뒤 `[0, 0, 0, 0]` 단언이 실패) 대체값이 쓰이지 않습니다.
- 통합 확인(macOS Chromium, `/components/checkbox` `1440x900`): 그대로는 `Minus` `1`개 · `display: block`, `Check` `display: none`으로 통과하고, `svg.lucide-minus`를 지운 변형에서는 `expect(minusIcon).toHaveCount(1)`이 실패합니다(`/private/tmp/claude-501/s/266993026106/scratchpad/fix5-integrate2/verify/checks.verify.ts`).

## 적용 시점

- 계산 스타일이나 크기를 읽을 대상 요소는 먼저 개수를 단언하고, 못 찾았을 때 다른 요소로 대신 읽는 대체값(`?? element`)을 두지 않습니다.
