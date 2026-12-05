# 함정 목록과 다른 현행 코드 — 기록과 테스트 부채

`docs/ai/PITFALLS.md`의 항목을 코드와 대조하다 드러난, 함정 목록이 권하는 방식과 다른 현행 코드 4건입니다. 이번 작업 범위는 skills(`docs/acknowledge/2026-12-05-skills-harness-and-lessons-distillation.md`)이고, 컴포넌트와 데모의 동작을 바꾸는 일은 사용자 결정이 필요해 고치지 않았습니다. 4건 모두 코드를 읽어 확인한 정적 판독입니다. 화면에서 실행해 재현하지 않았습니다.

## 1. 확인한 것

- [x] P-05: `apps/showcase/src`에서 한 클래스 문자열 안에 `truncate`와 `flex`(또는 `inline-flex`)가 함께 있는 곳을 검색해 18곳을 찾았습니다(생성 파일 `component-doc.generated.ts` 제외). `packages/shadcn/components`는 같은 검색에서 `0`곳입니다.
- [x] F-08: `packages/shadcn/components/command.tsx`를 읽고 `packages/shadcn/components/combobox.tsx`와 비교했습니다.
- [x] A-10: `packages/shadcn/components/pagination.tsx`와 설치된 `@radix-ui/react-slot` `1.5.0`의 `dist/index.mjs`를 읽고, 저장소의 `PaginationPrevious` · `PaginationNext` 사용처를 검색했습니다.
- [x] M-02: `packages/shadcn` 소스에서 `smooth`와 `prefers-reduced-motion`을 검색하고 해당 함수를 읽었습니다.
- [ ] 4건의 재현 조건을 화면에서 실행해 확인(실행하지 않음, 2절).

## 2. 코드 차이와 테스트 부채

1. P-05 — flex 컨테이너 자체에 준 `truncate`
    - 함정: 말줄임(`truncate`)은 flex 컨테이너가 아니라 그 안의 자식 요소에 줍니다. 플렉스 컨테이너에는 `text-overflow`가 적용되지 않아 말줄임 없이 잘리기만 합니다.
    - 위치(18곳, `apps/showcase/src` 기준 경로와 줄):
        - `app/page.tsx` 34(`SectionBar`의 `h2`), `app/examples/page.tsx` 39
        - `features/component-demo/alert-dialog-demo.client.tsx` 101, `button-demo.tsx` 60, `button-group-demo.tsx` 64, `card-demo.tsx` 71, `combobox-demo.client.tsx` 89, `date-picker-demo.client.tsx` 65, `dropdown-menu-demo.client.tsx` 58, `link-group-demo.tsx` 36, `paginator-demo.client.tsx` 57, `resizable-demo.tsx` 33, `scrollbar-toc-demo.client.tsx` 63, `select-demo.tsx` 128, `spinner-demo.tsx` 36, `toggle-demo.client.tsx` 63, `toggle-group-demo.client.tsx` 87, `tooltip-demo.tsx` 25
    - 모양: 대부분 `items-stretch` 바 안에서 제목 칸을 `flex min-w-0 flex-1 items-center truncate`로 두고 글자를 그 칸의 직계 텍스트로 넣었습니다(17곳). `scrollbar-toc-demo.client.tsx` 63은 칸 안의 자식 `span`에도 `truncate`가 있습니다.
    - 검색의 한계: `cn()`에 여러 문자열로 나눠 적은 조합은 이 검색에 걸리지 않습니다.
    - 재현 조건: 해당 칸의 글자가 칸 폭보다 길어지는 문구나 화면 폭.
    - 고치지 않은 이유: 이번 작업 범위가 skills 입니다. 쇼케이스 화면과 데모 소스를 바꾸는 일이라 사용자 결정이 필요합니다. 지금 문구와 폭에서 실제로 넘치는 곳이 있는지는 재지 않았습니다.
    - 남은 위험: 글자가 넘치면 말줄임표 없이 잘립니다. 16곳은 `features/component-demo`의 데모 파일이라 같은 클래스 조합이 컴포넌트 문서의 코드 탭에 실립니다.
    - 확인이 필요해지는 시점: 이 칸들의 문구를 길게 바꿀 때, 말줄임표 표시를 E2E 로 단언할 때, P-05 를 규칙 문서로 올릴 때.
2. F-08 — `Command` 옵션의 `tabIndex={-1}`과 `scrollIntoView`
    - 함정: 포커스를 입력에 둔 채 목록 강조를 옮기는 위젯은 옵션에 `id`와 `tabIndex={-1}`을 주고, 화살표로 옮긴 옵션은 `scrollIntoView({ block: 'nearest' })`로 보이게 합니다.
    - 위치: `packages/shadcn/components/command.tsx` 102 ~ 116(`button` `role='option'`, `id`는 있고 `tabIndex`가 없음), 35 ~ 46(`ArrowDown` · `ArrowUp` 처리가 `setActiveIndex`만 하고 `scrollIntoView`가 없음), 88(목록이 `max-h-64 overflow-y-auto`).
    - 갖춘 것: 입력의 `role='combobox'` · `aria-expanded` · `aria-controls` · `aria-activedescendant`(72 ~ 75)와 옵션 `id`(104)는 있습니다.
    - 비교: `packages/shadcn/components/combobox.tsx`는 옵션에 `tabIndex={-1}`(137)을 주고 화살표 이동 때 `scrollIntoView({ block: 'nearest' })`(50)를 부릅니다.
    - 재현 조건: (1) `Command` 입력에서 `Tab`을 누릅니다. 옵션이 `button`이라 탭 순서에 들어 있습니다. (2) 항목이 목록 높이(`max-h-64`)를 넘을 만큼 많은 `Command`에서 화살표로 보이지 않는 옵션까지 강조를 옮깁니다.
    - 고치지 않은 이유: 이번 작업 범위가 skills 입니다. 패키지 컴포넌트의 키보드 동작 변경이라 사용자 결정이 필요합니다. 쇼케이스 사용처 3곳(`features/component-demo/command-demo.client.tsx` 48 · 62, `features/ai-workbench/workbench-toolbar.client.tsx` 101)의 지금 항목 수에서 목록이 넘치는지는 재지 않았습니다.
    - 남은 위험: 키보드 사용자가 `Tab`으로 옵션 버튼을 하나씩 거칩니다. 긴 목록에서는 강조된 옵션이 스크롤 영역 밖에 남아 보이지 않을 수 있습니다.
    - 확인이 필요해지는 시점: 항목이 많은 `Command` 사용처를 더할 때, `Command`의 키보드 동작을 E2E 로 단언할 때.
3. A-10 — `PaginationPrevious` · `PaginationNext`의 `asChild`
    - 함정: 고정 자식(아이콘, 라벨)을 함께 그리는 컴포넌트의 `asChild`는 요소 하나만 `Slot.Root`에 넘깁니다. `asChild`를 선언하면 실제로 `asChild`로 렌더링하는 사용처나 테스트를 하나 이상 둡니다.
    - 위치: `packages/shadcn/components/pagination.tsx` 47 ~ 51(`PaginationLinkProps`의 `asChild`), 53 ~ 54(`asChild`면 `Slot.Root`), 72 ~ 77(`PaginationPrevious`가 `ChevronLeft`와 `children` 또는 라벨, 두 자식을 `PaginationLink`에 넘김), 79 ~ 84(`PaginationNext`가 `children` 또는 라벨과 `ChevronRight`를 넘김). 두 컴포넌트는 `PaginationLinkProps`를 그대로 받아 `asChild`를 `PaginationLink`로 전달합니다.
    - 근거로 읽은 코드: 설치된 `@radix-ui/react-slot` `1.5.0`의 `dist/index.mjs`는 자식이 요소 하나가 아니면 오류를 던집니다(36 ~ 46).
    - 재현 조건: `PaginationPrevious`나 `PaginationNext`에 `asChild`를 주고 링크 요소를 자식으로 넘겨 렌더링합니다.
    - 사용처: 저장소의 사용처(`packages/shadcn/components/paginator.tsx` 98 · 125, `apps/showcase/src/features/paas-console/deployment-explorer.client.tsx` 279 · 303, `apps/showcase/src/features/component-demo/pagination-demo.client.tsx` 67 · 77 · 99 · 108)는 모두 `asChild`를 주지 않습니다. `asChild`로 렌더링하는 테스트도 없습니다.
    - 고치지 않은 이유: 이번 작업 범위가 skills 입니다. 패키지 컴포넌트의 렌더링 구조 변경이라 사용자 결정이 필요합니다.
    - 남은 위험: 타입은 `asChild`를 허용하므로, 소비자가 라우터 링크를 쓰려고 `asChild`를 주면 렌더링 중 예외가 납니다. 사용처가 없어 저장소의 검사로는 드러나지 않습니다.
    - 확인이 필요해지는 시점: 이전 · 다음 링크를 라우터 링크로 바꾸는 사용처를 더할 때, `asChild` 지원 범위를 정할 때.
4. M-02 — `prefers-reduced-motion` 판정 없는 `behavior: 'smooth'`
    - 함정: JS 로 `scrollTo`에 `behavior: 'smooth'`를 줄 때는 동작 시점마다 `matchMedia('(prefers-reduced-motion: reduce)')`를 판정해 맞으면 `'instant'` 또는 `'auto'`로 바꿉니다. 명시한 `'smooth'`는 `reset.css`의 `scroll-behavior: auto !important`를 덮습니다.
    - 위치: `packages/shadcn/components/message-scroller.tsx` 21(`최신 메시지로 이동` 버튼의 `handleScrollBottom`), `packages/shadcn/components/virtual-scroll.tsx` 523 · 525 · 535 · 537(스크롤 막대 트랙 클릭 `handleTrackClick`, 504 ~ 539).
    - 비교: `virtual-scroll.tsx`의 관성 시작(298)과 휠 가로 변환(564), `packages/shadcn/components/go-to-top.tsx`(29 ~ 30)는 판정합니다. `packages/css/reset.css` 111 ~ 120이 모션 줄이기에서 `scroll-behavior: auto !important`를 줍니다.
    - 재현 조건: `prefers-reduced-motion: reduce`인 환경에서 `MessageScroller`의 `최신 메시지로 이동` 버튼을 누르거나 `VirtualScroll` 스크롤 막대 트랙의 빈 곳을 누릅니다.
    - 고치지 않은 이유: 이번 작업 범위가 skills 입니다. 패키지 컴포넌트의 스크롤 동작 변경이라 사용자 결정이 필요합니다.
    - 남은 위험: 모션 줄이기를 켠 사용자에게도 이 두 동작은 부드러운 스크롤로 움직입니다. `VirtualScroll` 트랙 클릭은 E2E 가 없습니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 8절 'VirtualScroll 썸 드래그 · 트랙 클릭, 창 모드').
    - 확인이 필요해지는 시점: 모션 줄이기 정책을 이 두 컴포넌트에 적용하기로 정할 때, 트랙 클릭이나 `최신 메시지로 이동`의 스크롤 방식을 E2E 로 단언할 때.
