# 향후 신규 shadcn/ui 컴포넌트 편입 프로토콜 (EXTENDING-SHADCN)

향후 `shadcn/ui`에 새로운 컴포넌트(예: `timeline`, `stepper`, `tree-view`, `split-button` 등)가 공식 추가되었을 때, AI 에이전트가 수동 가이드 없이도 100% 일관되게 Sharpning에 편입하기 위한 10단계 결정론적 절차입니다.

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

- `-o`(`--overwrite`)를 주면 같은 이름의 Sharpning 컴포넌트를 업스트림 원본으로 덮어씁니다. `-o` 없이는 기존 파일을 건너뛰지만 새 파일, `package.json` 의존성(`cn`, `next-themes` 등), `theme.css` 서식이 함께 바뀝니다.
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
    - 포털/오버레이 콘텐츠(`Popover`, `Dialog`, `Menu`, `Sheet`, `Drawer`, `Tooltip`)만 `shadow-md` ~ `shadow-2xl` 유지
5. **타이포그래피·굵기 보정**:
    - `font-bold` / `font-extrabold` -> `font-semibold`로 강등
    - 본문·컨트롤 텍스트 크기 -> `text-xs`(12px) 또는 `text-2xs`(11px)로 정렬
    - 숫자·카운트·날짜·지연시간 슬롯에 `tabular-nums` 추가
6. **색상 토큰화**:
    - 모든 배경·글자·선 색상을 `bg-sidebar`, `bg-background`, `bg-card`, `bg-popover`, `bg-muted`, `border-border`, `border-input`, `text-foreground`, `text-muted-foreground`, `bg-signal`, `text-destructive`, `text-warning`, `text-success` 의미 토큰으로 매핑합니다.
7. **접근성 · 내비게이션 · 터치 보정**:
    - 경로 이동 요소에는 `asChild`(`Slot.Root`)를 지원해 Next.js `<Link>`와 결합될 수 있게 합니다.
    - `28px` 이하 아이콘 버튼에 `relative`와 `packages/shadcn/internal/touch-target.ts`의 `COARSE_POINTER_TOUCH_TARGET`을 추가합니다(굵은 포인터에서 버튼 중앙에 `--sp-dim-touch-min` `44px` 정사각형 `::after`를 둠. `-inset-*` 방식은 테두리가 있으면 `38~42px`에 그치므로 쓰지 않습니다). `24px` 버튼을 나란히 둘 때는 묶음에 `COARSE_POINTER_ICON_XS_ROW_GAP`을 줍니다.
    - WAI-ARIA 필수 속성(`aria-expanded`, `aria-controls`, `aria-selected`, `aria-valuenow` 등)과 키보드 조작을 검증합니다.
8. **코드 컨벤션(`llm-rules`) 변환**:
    - `function Component(...)` -> `export const Component: FC<ComponentProps> = (...) => ...`
    - `useCallback`, `useMemo`, 중첩 삼항 연산자, 코드 내 주석(`//`, `/*`, `{/*`) 제거
9. **레지스트리 및 Non-shadcn CSS 동기화**:
    - `packages/shadcn/registry.json`의 `items` 배열에 `{ "name": "<kebab-name>", "type": "registry:ui", "files": ["components/<kebab-name>.tsx"] }` 추가 (아이템 1개 = 컴포넌트 파일 1개)
    - 패키지 내부 import는 상대 경로(`./button`, `../lib/cn`, `../internal/<name>`)로만 작성합니다. 레지스트리 빌드가 이 상대 경로를 `@/registry/sharpning/...` 형태로 바꿔 shadcn CLI가 소비자 alias로 다시 쓰게 하므로, `@shared/*` 같은 앱 alias를 패키지 소스에 쓰면 설치가 깨집니다.
    - 새 npm import는 `packages/shadcn/package.json`의 `peerDependencies`(와 개발용 `devDependencies`)에 먼저 등록합니다. 누락되면 레지스트리 빌드가 실패합니다.
    - 새 내부 모듈(`internal/*`, `lib/*`)은 따로 등록하지 않아도 컴포넌트 import 추적으로 `internal-<name>`, `lib-<name>` 아이템이 자동 생성됩니다.
    - Non-shadcn 환경에서도 필요하면 `packages/css/components.css`의 `@layer components` 블록 안에 `.sp-<kebab-name>` 클래스 추가
10. **문서·시안·검증 갱신**:
    - `docs/components/CATALOG.md` 및 카테고리별 명세 문서에 항목 추가
    - `apps/showcase/src/entities/showcase/showcase.constant.ts`의 `COMPONENT_COVERAGE`와 적합한 시안에 실제 동작 형태로 배치
    - 레지스트리·라이브러리 빌드: `bun run --filter @sharpning/shadcn build` (`build:registry` -> `packages/shadcn/dist/r/<name>.json` 생성, `build:lib` -> `tsc -p tsconfig.build.json` 후 상대 import `.js` 보정과 `'use client'` 보존 확인)
    - `bun test scripts/build-registry.test.ts`로 아이템 수, `dependencies`/`registryDependencies`와 실제 import 일치, 내부 모듈 누락 여부를 확인
    - `bun run verify`, `bun run typecheck`, `bun run format:check` 통과 확인
