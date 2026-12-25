# 향후 신규 shadcn/ui 컴포넌트 편입 프로토콜 (EXTENDING-SHADCN)

향후 `shadcn/ui`에 새로운 컴포넌트(예: `timeline`, `stepper`, `tree-view`, `split-button` 등)가 공식 추가되었을 때, AI 에이전트가 수동 가이드 없이도 100% 일관되게 Sharpening에 편입하기 위한 10단계 결정론적 절차입니다.

## `packages/shadcn/components.json`의 역할과 CLI 사용법

`packages/shadcn/components.json`은 shadcn CLI(4.24.0에서 확인)가 이 패키지를 하나의 워크스페이스로 보고 읽는 설정입니다. 저장소 코드와 `scripts/build-registry.ts`는 이 파일을 읽지 않으며(레지스트리 빌드는 `registry.json`을 읽습니다), 소비 프로젝트의 `components.json`과도 별개입니다. 쓰임은 신규 업스트림 컴포넌트 원본을 조회하는 것과 스크래치 사본에서 CLI 변환 결과를 보는 것으로 한정됩니다.

- `style: radix-nova`는 `view`가 어느 스타일의 업스트림 원본을 가져올지 정합니다.
- `tailwind.css`는 이 `components.json`이 있는 디렉터리 기준 상대 경로입니다(`theme.css`). 저장소 루트 기준(`packages/shadcn/theme.css`)으로 쓰면 CLI가 `packages/shadcn/packages/shadcn/theme.css`를 열다가 `ENOENT`로 실패합니다.
- `aliases`(`@shared/ui`, `@shared/lib/cn`, `@shared/hooks`)는 `tsconfig.json`의 `compilerOptions.paths` 또는 `package.json#imports`로 해석되어야 CLI가 `add`와 `info`를 실행합니다. 이 별칭은 쇼케이스 앱(`apps/showcase/tsconfig.json`)의 것이고 `packages/shadcn/tsconfig.json`에는 `paths`를 넣지 않았으므로 이 패키지에서 `add`와 `info`는 `Could not resolve the following aliases`로 실패합니다. 이는 의도한 상태입니다.

| 명령(`packages/shadcn`에서 실행)                   | 현재 동작                                                                                                    |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `bunx shadcn@latest view <name>`                   | 동작합니다. 업스트림 원본 JSON(`import`는 `@/registry/radix-nova/...` 원형)을 출력하며 파일은 쓰지 않습니다. |
| `bunx shadcn@latest docs <name>`, `search @shadcn` | 설정 해석이 필요 없어 동작합니다.                                                                            |
| `bunx shadcn@latest add <name>`, `info`            | alias 해석 실패로 동작하지 않습니다(`paths`를 넣지 않기로 한 결정의 결과).                                   |

**`paths`를 넣지 않는 이유**: `add`를 동작시키려면 `@shared/ui`, `@shared/lib`, `@shared/hooks`와 `/*` 쌍 여섯 항목이 필요합니다(스크래치에서 확인). 그러나 패키지 소스는 상대 import만 쓰고 파일 단위 `tsc` 빌드는 alias를 다시 쓰지 않으므로, `paths`가 있으면 alias import가 타입체크를 통과한 채 `dist/`가 해석할 수 없는 import를 담아 묶일 수 있습니다. 깨짐이 타입체크 대신 소비자 설치 단계에서 드러나게 되므로 편의보다 위험이 큽니다. `@/*`나 `package.json#imports` 방식으로 바꿔도 같은 위험이라 이득이 없습니다. 결정 근거는 `docs/acknowledge/2026-12-04-e2e-expansion-defect-cleanup-and-consumer-smoke.md` 9절입니다.

**대신 쓰는 절차**: 신규 업스트림 컴포넌트는 (1) `bunx shadcn@latest view <name>`으로 원본을 읽어 아래 10단계로 직접 변환하거나, (2) 저장소 밖 스크래치 사본(예: OS 임시 디렉터리에 `components.json`과 `paths`를 둔 작은 프로젝트)에서 `add`를 실행한 뒤 필요한 파일만 가져와 상대 import(`./button`, `../lib/cn`)로 바꿔 편입합니다.

`add`를 이 저장소 안에서 실행하지 않습니다.

- `-o`(`--overwrite`)를 주면 같은 이름의 Sharpening 컴포넌트를 업스트림 원본으로 덮어씁니다. `-o` 없이는 기존 파일을 건너뛰지만 새 파일, `package.json` 의존성(`cn`, `next-themes` 등), `theme.css` 서식이 함께 바뀝니다.
- 생성물은 업스트림 형태(`function`, `"` 따옴표, `rounded-lg`, 상대 경로 대신 alias import)이므로 아래 10단계로 변환해야 합니다. 특히 2·9단계의 상대 import(`./button`, `../lib/cn`)로 바꿔야 레지스트리 빌드가 통과합니다.
- 업스트림 `radix-nova` 항목은 `cn`을 `lib/utils`가 아닌 npm 패키지 `cn`에서 import합니다(`dependencies: ["cn"]`). 변환할 때 `../lib/cn`으로 되돌립니다.
- 변환 결과만 필요하면 `view`로 원본을 읽고 직접 변환하거나, 저장소 밖 사본에서 `add`를 실행한 뒤 필요한 파일만 가져옵니다.

## 10단계 자동 변환 절차

1. **원본 스펙 및 SSR/CSR 성격 확인**:
    - `bunx shadcn@latest view <name>`(`packages/shadcn`에서 실행)으로 업스트림 원본을 읽습니다. 신규 shadcn 컴포넌트의 Radix/WAI-ARIA 구조, 키보드 탐색, `data-slot` 속성, 상태 요구사항을 확인합니다.
    - 순수 마크업/`Slot` 합성만으로 동작하면 Server Component로 유지하고, React Hook·이벤트 핸들러·Radix 대화형 프리미티브가 필요할 때만 최상단에 `'use client'`를 선언합니다.
    - 정적 본문 안에 작은 인터랙티브 조각(예: 복사 버튼)만 있다면 본문은 Server Component로 두고 인터랙티브 리프만 `packages/shadcn/internal/*.client.tsx`로 분리합니다.
2. **파일 위치 및 프리미티브 래핑**:
    - `packages/shadcn/components/<kebab-name>.tsx`에 생성하며 배럴 파일(`index.ts`)은 만들지 않습니다. (앱 레이어의 `features/*`는 1파일 1 export를 강제하되, `packages/shadcn/components/*`는 공식 shadcn과 동일하게 하나의 합성 UI 프리미티브 패밀리를 한 파일에 둡니다.)
    - `export const X = RadixY.Root` 같은 원시 점 표기 재export를 금지하고, 모든 서브 컴포넌트를 명시적 arrow `FC`로 감싸 `data-slot`을 부여합니다.
3. **반경(Radius) 치환**:
    - 컨테이너·패널·오버레이·테이블 계열의 모든 `rounded-*` -> `rounded-none`
    - 버튼·입력·배지·토글·아이템 계열의 모든 `rounded-*` -> `rounded-[var(--sp-radius-control)]`
    - 슬라이더/스위치 내부 썸 -> `rounded-[var(--sp-radius-thumb)]`
4. **그림자(Shadow) 정리**:
    - 일반 표면의 `shadow`, `shadow-xs`, `shadow-sm` -> `shadow-none`으로 제거
    - `shadow-md` ~ `shadow-2xl`은 떠 있는 표면(`Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Popover`, `HoverCard`, `DropdownMenu`, `ContextMenu`, `Menubar` · `Select` · `NavigationMenu` 콘텐츠, `Tooltip`)과 플로팅 스크롤 버튼에만 유지합니다. 정본 목록과 단계는 `docs/ai/RULES.md` 4절입니다.
5. **타이포그래피·굵기 보정**:
    - `font-bold` / `font-extrabold` -> `font-semibold`로 강등
    - 본문·컨트롤 텍스트 크기 -> `text-xs`(12px), `text-2xs`(11px), 넓은 읽기 본문은 `text-sm`(14px)으로 정렬(`docs/ai/RULES.md` 2절). `text-3xs`(9px)는 단축키 · 메타 표식에만 씁니다
    - 숫자·카운트·날짜·지연시간 슬롯에 `tabular-nums` 추가
6. **색상 토큰화**:
    - 모든 배경·글자·선 색상을 `bg-sidebar`, `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `border-border`, `border-input`, `text-foreground`, `text-muted-foreground`, `bg-signal`, `text-destructive`, `text-warning`, `text-success` 의미 토큰으로 매핑합니다.
7. **접근성 · 내비게이션 · 터치 보정**:
    - 경로 이동 요소에는 `asChild`(`Slot.Root`)를 지원해 Next.js `<Link>`와 결합될 수 있게 합니다.
    - `28px` 이하 아이콘 버튼에 `relative`와 `packages/shadcn/internal/touch-target.ts`의 `COARSE_POINTER_TOUCH_TARGET`을 추가합니다(굵은 포인터에서 버튼 중앙에 `--sp-dim-touch-min` `44px` 정사각형 `::after`를 둠. `-inset-*` 방식은 테두리가 있으면 `38~42px`에 그치므로 쓰지 않습니다). `24px` 버튼을 나란히 둘 때는 묶음에 `COARSE_POINTER_ICON_XS_ROW_GAP`을 줍니다.
    - WAI-ARIA 필수 속성(`aria-expanded`, `aria-controls`, `aria-selected`, `aria-valuenow` 등)과 키보드 조작을 검증합니다.
    - **쓰기 방향**(`docs/ai/RULES.md` 4절): `packages/shadcn/components.json`은 `"rtl": false`라 `view` 원본은 물리 방향 그대로 옵니다. 한쪽 여백 · 패딩 · 구분선 · 표면 안 배치 · 글자 정렬을 논리 방향으로 바꿉니다(`ml-*` · `mr-*` -> `ms-*` · `me-*`, `pl-*` · `pr-*` -> `ps-*` · `pe-*`, `left-*` · `right-*` -> `inset-s-*` · `inset-e-*`, `border-l` · `border-r` -> `border-s` · `border-e`, `text-left` · `text-right` -> `text-start` · `text-end`). 예외(사용처가 쪽을 고르는 API, 뷰포트 고정 배치, 결정 대기 영역)는 같은 절의 목록을 따릅니다.
    - **포커스 표시**(`docs/ai/RULES.md` 4절): 네 변 테두리 컨트롤은 `outline-none focus-visible:border-ring`, 이웃과 테두리를 나누는 바 셀은 `outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring`, 상태가 테두리 색을 바꾸면 `data-[state=checked]:focus-visible:border-ring` 같은 상태 변형 포커스를 함께 둡니다. 외부 `ring-1`을 테두리에 덧대지 않습니다.
    - **떠 있는 표면**(`docs/ai/RULES.md` 5 · 6절): 메뉴 · 목록 행은 `h-7 items-center leading-none`, Popper 기반 표면은 `collisionPadding` 기본값 `8`을 prop 기본값으로 둡니다. 가운데 정렬 표면은 `translate` 대신 `fixed inset-0 m-auto h-fit`을 씁니다.
    - **모달 포커스 복귀**(`docs/ai/RULES.md` 7절): Radix `Dialog` 기반 표면의 `*Content`에 `packages/shadcn/internal/use-opener-focus.ts`의 `useOpenerFocus`를 연결합니다.
    - **반경 E2E 등록**(`docs/ai/RULES.md` 9절): 반경을 가진 새 컨트롤의 `data-slot`을 `apps/showcase/e2e/support/radius.ts`의 `RADIUS_TOKEN_BY_SLOT`에 등록합니다.
8. **코드 컨벤션(`llm-rules`) 변환**:
    - `function Component(...)` -> `export const Component: FC<ComponentProps> = (...) => ...`
    - `useCallback`, `useMemo`, 중첩 삼항 연산자, 코드 내 주석(`//`, `/*`, `{/*`) 제거
    - **문구**(`docs/ai/RULES.md` 8절): 원본의 `Close` 같은 글자, `aria-label`, 토스트 문구를 한국어로 바꿔 직접 적지 않고 아래 순서로 옮깁니다.
        1. `packages/shadcn/lib/labels.ts`의 `SharpeningLabels`에 묶음을 더합니다. 묶음 이름은 파일 이름의 camelCase 입니다. 문구 이름은 같은 뜻의 속성이 있으면 그 이름을 쓰고(`placeholder`, `emptyMessage`), 새 이름에는 `Label`을 붙이지 않습니다(`close`, `previousMonth`). 문장은 `~Message`, 입력 안내는 `~Placeholder`, 제목과 설명은 `~Title` · `~Description`입니다.
        2. 컴포넌트 파일 위쪽에 `const DEFAULT_LABELS: SharpeningLabels['<묶음>'] = { ... }`로 한국어 기본 문구를 둡니다. 두 파일이 함께 쓰는 기본 문구만 `internal/<묶음>-labels.ts`에 `<묶음>_LABELS`(예: `PAGINATION_LABELS`)라는 이름으로 둡니다. `verify`가 이 이름으로 기본 문구를 바로 읽는 곳을 찾습니다. 한 파일에 모으면 컴포넌트 하나만 써도 모든 문구가 묶음에 들어갑니다.
        3. `labels?: Partial<SharpeningLabels['<묶음>']>` 속성을 `className` 바로 앞에 두고 구조 분해로 꺼냅니다. `...props`에 남기면 DOM 속성으로 나갑니다.
        4. Client Component는 `useLabels('<묶음>', DEFAULT_LABELS, labels, { placeholder })`, Server Component는 `resolveLabels(DEFAULT_LABELS, labels)`로 읽어 `text`에 담습니다. 이미 있던 문구 속성은 마지막 인자로 넘기고 구조 분해 기본값을 두지 않습니다. 문구가 그 속성 하나뿐이면 `labels`를 더하지 않습니다.
        5. 안에서 그리는 Server Component에는 읽은 문구를 `labels`로 넘깁니다(`Paginator` -> `PaginationPrevious`). 안에 든 Client Component는 `LocaleProvider`를 스스로 읽으므로 넘기지 않습니다.
        6. `packages/shadcn/tests/support/english-labels.ts`에 영어 문구를 더하고, 기본 문구가 나오는지와 영어 문구를 넘긴 화면에 한글이 남지 않는지를 `packages/shadcn/tests/labels-*.test.tsx`에서 확인합니다.
9. **레지스트리 및 Non-shadcn CSS 동기화**:
    - `packages/shadcn/registry.json`의 `items` 배열에 `{ "name": "<kebab-name>", "type": "registry:ui", "files": ["components/<kebab-name>.tsx"] }` 추가 (아이템 1개 = 컴포넌트 파일 1개)
    - 패키지 내부 import는 상대 경로(`./button`, `../lib/cn`, `../internal/<name>`)로만 작성합니다. 레지스트리 빌드가 이 상대 경로를 `@/registry/sharpening/...` 형태로 바꿔 shadcn CLI가 소비자 alias로 다시 쓰게 하므로, `@shared/*` 같은 앱 alias를 패키지 소스에 쓰면 설치가 깨집니다.
    - 새 npm import는 `packages/shadcn/package.json`의 `peerDependencies`(와 개발용 `devDependencies`)에 먼저 등록합니다. 누락되면 레지스트리 빌드가 실패합니다.
    - 새 내부 모듈(`internal/*`, `lib/*`)은 따로 등록하지 않아도 컴포넌트 import 추적으로 `internal-<name>`, `lib-<name>` 아이템이 자동 생성됩니다. `lib/` 안의 파일끼리도 `./labels`가 아니라 `../lib/labels`로 import 합니다(아이템 이름을 import 경로의 디렉터리로 정함).
    - Non-shadcn 환경에서도 필요하면 `packages/css/components.css`의 `@layer components` 블록 안에 `.sp-<kebab-name>` 클래스 추가
10. **문서·쇼케이스·검증 갱신**: 컴포넌트 문서 사이트(`/components/<slug>`)는 아래 원천에서 `scripts/build-component-docs.ts`가 생성하는 데이터로 그립니다. 원천을 모두 채운 뒤 생성기를 돌립니다.
    - **카테고리 명세** `docs/components/<category>.md`(6종: `forms-and-actions`, `layout-and-navigation`, `data-display-and-typography`, `overlays-and-feedback`, `ai-and-observability`, `editorial-and-scroll`): `대상:` 줄에 slug를 인라인 코드로 더하고 제목 `# 컴포넌트 명세 — <제목> (<N>종)`의 수를 맞춥니다(`editorial-and-scroll`처럼 `대상:` 줄이 없는 문서는 ``### 이름 (`@shared/ui/<slug>`, ...)`` 헤딩). 문서 순서와 카테고리는 이 목록에서 오고, 수가 제목과 다르거나 레지스트리와 어긋나면 생성기가 멈춥니다.
    - **카탈로그** `docs/components/CATALOG.md` 표에 행을 더합니다. `컴포넌트` 열이 문서 제목이 되고, `시안 경로` 열에는 `/examples/<id>`, `/`, `apps/showcase/src/shared/providers`(공용 프로바이더), `ThemeBar`(상단 헤더)만 인라인 코드로 적습니다. 다른 값(예전 경로 `/<id>`, 오타)은 생성기가 거부합니다. 이 열이 문서의 `쓰인 페이지 예시`, 전역 배치 안내, `/examples` 사용 매트릭스가 됩니다.
    - **실제 배치**: 표에 적은 페이지 예시(`apps/showcase/src/widgets/<id>/`, `apps/showcase/src/features/<id>/`)에서 `@shared/ui/<slug>`로 import해 실제 동작 형태로 둡니다. `bun run verify`는 쇼케이스 소스(데모 파일 포함) 어디에서도 import되지 않은 컴포넌트와 `CATALOG.md`에 없는 컴포넌트를 거부합니다. `CATALOG.md`에 적은 예시 화면에 실제로 배치했는지는 자동 검사하지 않으므로 직접 확인합니다.
    - **내용 파일** `apps/showcase/src/entities/component-doc/content/<slug>.ts`: `export const COMPONENT_DOC_CONTENT: ComponentDocContent` 하나만 둡니다. `summary`(한 문장), `description`, `usageNotes`(비어 있지 않은 문자열 배열), `accessibility`(없으면 `[]`), `props`(컴포넌트 export 이름 -> prop 이름 -> 설명)를 채우고, 생성기가 소스에서 읽은 자체 · variant · override prop은 하나도 빠짐없이 설명합니다. `labels`는 대표 문구 이름과 기본 문구, 쓸 수 있는 자리표시를 적고, Server Component이면 `LocaleProvider`를 읽지 않으므로 직접 넘긴다는 점을 적습니다. 구조 분해 기본값이 없어 표의 기본값 칸이 비는 문구 속성은 설명에 기본 문구를 적습니다. 소스에 없는 prop을 설명하거나 페이지 예시를 예전 경로(`/<id>`)로 적으면 위반입니다. 예시 화면은 `/examples/<id>`로 적습니다.
    - **데모 파일** `apps/showcase/src/features/component-demo/<slug>-demo.tsx`(Server Component, 훅 · 함수 prop 없음) 또는 `<slug>-demo.client.tsx`(첫 줄 `'use client'`) 중 하나만 둡니다. export는 `export const <PascalSlug>Demo: FC = () => ...` 하나(props 없음)이고, import는 `@shared/ui/*`, `@shared/lib/cn`, `@shared/lib/locale`, `react`, `react-dom`, `next`, `packages/shadcn/package.json`의 `peerDependencies`(`@sharpening/css` · `@sharpening/scrollbar-toc` 제외, 후자는 `@shared/ui/scrollbar-toc` 래퍼로 씀)만 씁니다. 코드 탭은 이 소스를 `@sharpening/core/components/*` · `@sharpening/core/lib/*` 경로로 바꿔 보여 주므로 소비자가 그대로 복사할 수 있어야 합니다. 데모 안의 제목은 `h3`부터 씁니다(문서의 `h1`은 컴포넌트 이름, `h2`는 섹션 제목).
    - **변경 이력** `CHANGELOG.md` `[Unreleased]`의 `### 추가`에 ``- `@sharpening/core` 컴포넌트 `<slug>` ``처럼 `` `@sharpening/core` 컴포넌트 ``로 시작하고 새 slug만 인라인 코드로 적은 도입 항목을 둡니다. 생성기는 slug를 적은 가장 오래된 도입 항목을 그 컴포넌트의 도입 항목으로 보고, 릴리스되면 문서의 `SINCE`가 그 버전이 됩니다(`[Unreleased]`에 있는 동안은 `Unreleased`). slug를 적은 도입 항목이 없는 컴포넌트는 가장 오래된 릴리스 도입 항목(`0.1.0`의 81종 항목)에 묶이므로 새 컴포넌트는 반드시 이 항목을 둡니다. 기존 컴포넌트의 기능 추가는 이 형식으로 쓰지 않습니다.
    - **생성과 계약 확인**: `bun run components:build -- --check <slug>`로 계약 위반을 먼저 보고, `bun run components:build -- --strict`로 생성합니다. 기본 생성(`--strict` 없이)은 내용 · 데모 파일이 없는 컴포넌트를 `문서 준비 중`으로 넘기므로 편입 완료 전에는 `--strict`로 확인합니다. 생성물 `apps/showcase/src/entities/component-doc/component-doc.generated.ts`, `apps/showcase/src/widgets/component-doc/component-server-demo-loaders.generated.ts`, `apps/showcase/src/features/component-doc/component-client-demo.generated.client.tsx`는 손으로 고치지 않습니다. `scripts/build-component-docs.test.ts`는 디스크의 생성물이 현재 원천으로 만든 결과와 다르면 실패합니다.
    - **레지스트리·라이브러리 빌드**: `bun run --filter @sharpening/core build` (`build:registry` -> `packages/shadcn/dist/r/<name>.json` 생성, `build:lib` -> `tsc -p tsconfig.build.json` 후 상대 import `.js` 보정과 `'use client'` 보존 확인)
    - **고정된 컴포넌트 수**: 아래 테스트는 컴포넌트 수(현재 `81`)를 의도적으로 고정하므로 함께 올립니다. `scripts/build-registry.test.ts`(`COMPONENT_COUNT`), `scripts/verify-system.test.ts`(`totalComponents`), `scripts/build-component-docs.test.ts`(문서 수 · 카테고리별 수), `apps/showcase/e2e/support/component-docs.ts`(`COMPONENT_DOC_COUNT`). 화면 문구(`apps/showcase/src/widgets/tech-blog/tech-blog.tsx`, `apps/showcase/src/entities/showcase/showcase.constant.ts`, `apps/showcase/src/entities/blog/blog.constant.ts`), 문서(`AGENTS.md`, `docs/llms.txt`, `CATALOG.md` 제목, 카테고리 명세 제목의 수), E2E 테스트 제목에 적힌 `81`도 함께 올립니다(`grep -rn '81종'`으로 확인).
    - **E2E**: 문서 페이지 스펙(`apps/showcase/e2e/interaction/component-doc-pages.e2e.ts`, `apps/showcase/e2e/interaction/component-doc-navigation.e2e.ts`)과 데모 무대 시각 회귀(`apps/showcase/e2e/visual/component-docs.e2e.ts`)는 생성 데이터에서 대상을 읽으므로 새 문서가 자동으로 들어옵니다. 새 데모 무대의 기준 이미지(`components/<slug>/stage--*.png`)만 `--update-snapshots=missing`으로 만든 뒤 직접 열어 봅니다(`docs/quality-assurance/phase-8-playwright-visual-geometry.md` 3.5절). `bun run test:e2e:update`는 달라진 기준 이미지를 모두 다시 쓰므로 새 무대만 만들 때는 쓰지 않습니다. 화면을 바꿨다면 `docs/ai/HARNESS-CONTRACT.md` 1절 4번의 E2E 항목을 따릅니다.
    - **최종 게이트**: `docs/ai/HARNESS-CONTRACT.md` 1절 4번(Verify)의 검증 게이트 전체 통과 확인
