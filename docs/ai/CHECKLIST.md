# Sharpening AI 자가 검증 체크리스트 (CHECKLIST)

UI 코드를 생성하거나 수정한 뒤 응답하기 전에 아래 항목을 순서대로 확인합니다.

## 디자인 및 CSS 계층 정합성

1. `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-3xl`, 장식용 `rounded-full`이 없는가?
2. `font-bold`, `font-extrabold`, `font-black`이 코드에 없는가?
3. 떠 있는 표면(`Dialog`, `AlertDialog`, `Sheet`, `Drawer`, `Popover`, `HoverCard`, `DropdownMenu`, `ContextMenu`, `Menubar` · `Select` · `NavigationMenu` 콘텐츠, `Tooltip`)과 플로팅 스크롤 버튼(`GoToTop`, `MessageScroller` 최신 메시지 이동 버튼) 외의 표면에 그림자(`shadow-sm`~`shadow-2xl`)가 붙지 않았는가?(정본 목록은 `docs/ai/RULES.md` 4절)
4. 컴포넌트 파일에 `#hex`나 raw `rgb()`/`oklch()` 하드코딩이 없는가?
5. 숫자·시간·지연시간·백분율·카운트에 `tabular-nums`가 적용되었고, 값이 `0`일 때 `text-muted-foreground` 처리되었는가?
6. 모든 구분선·리사이저(`w-px`)·탭 활성 막대·포커스 아웃라인(`focus-visible:border-ring`, 외부 `ring-1` 중첩 없음)이 단일 **`1px` 두께**(예외: 시작 쪽 상태색 강조선 `4px`)이며, 호버 시 보더 흑화(`hover:border-foreground`) 없이 배경만 미세 전환되는가?
7. 구분선을 포함한 외곽 카드·패널에 `p-0`을 적용해 가로 구분선이 양옆 끝에 `100%` 밀착되고, 부모·자식·인접 셀 사이에 `2px` 이중 보더(Double Border)가 없으며(`size='bar*'` `border-0` 기반 단방향 보더, `Item` `last:border-b-0`), 마지막 탭·버튼탭의 줄 끝 쪽 선(`border-e` · `last:border-e-0`, `TabsTrigger`만 `border-r` + `rtl:` 변형)이 배치 장소(오픈형 바 유지 vs 내장형·줄 끝 제거)에 맞게 처리되었고, 새 구분선 · 한쪽 패딩을 논리 방향(`border-s` · `border-e`, `ps-*` · `pe-*`)으로 썼는가?
8. 최상단 헤더가 `sticky top-0` + `border-b` 전용(`border-y`/`border-t` 금지) + 내부 가로 스크롤 `overflow-y-hidden`(모바일 `40px`, 단일 `sticky`)으로 `1px` 상단 스크롤 없이 동작하며, 2단 헤더와 좌측 `Sidebar` 헤더 높이가 모두 `h-sub-bar`(`40px`)로 일치하고(`Sidebar` 푸터와 페이지 하단 바도 같은 높이로 같은 줄에 놓임) 바 내부 `gap-0` 통합 및 아이콘 최소화가 적용되었는가?
9. 포털 오버레이·시트·드로어·아코디언·콜랩서블·플로팅 버튼에 `120ms~180ms` 빠르고 간결한 마이크로 애니메이션(`animate-sp-*`)이 적용되었고 Next.js `<html>`에 `data-scroll-behavior='smooth'`가 선언되었는가?
10. 활성 버튼·탭이 상하 `1px` `border-border` 안에 수납되어 인접 비활성 버튼과 높이가 동일해 보이며, 동일 행 이종 컨트롤 높이(`32px` / 바 `36px`)와 텍스트+SVG 중앙 정렬(`leading-none`), `Toast` 수평 정렬(`flex-row items-center`)이 지켜졌으며, 나란한 목록의 행 높이(한 줄 `36px` / 두 줄 `56px` / 속성 `32px`)와 행 개수가 같아 가로선이 한 줄로 이어지는가?
11. 선택지·액션 묶음(`Questionnaire`, 모달 푸터 등)이 모바일 상하 / 태블릿·PC 좌우로 전환되며, `380px`(모바일)부터 QHD(`2560px`)·UHD(`3840px`)까지 과도한 빈 사분면 공백 없이 다단 격자로 채워지는가?
12. 데이터 화면에 로딩(`Skeleton`), 오류(`Alert` + 재시도), 빈 상태(`Empty`)가 모두 구현되었고 가짜(Placebo) 컨트롤이 없으며, 상세가 쓰임새에 맞는 방법(빠른 보기 `Sheet` / 상세 페이지 / 나누어 보기)이고 편집 상세의 저장 버튼이 하단 바 한 곳에만 있는가?

## Next.js SSR/CSR 및 `llm-rules` 정합성

13. `app/**/{layout,page}.tsx`와 `widgets/*`는 Server Component로 유지하고, 최소 상호작용 리프만 `features/*/*.client.tsx`(1파일 1컴포넌트)로 분리했는가?
14. `packages/shadcn/components/*.tsx`에서 `export const X = RadixY.Root` 원시 재export 없이 모든 서브 컴포넌트를 명시적 `FC` + `data-slot`으로 감쌌는가?
15. `function` 키워드, `useCallback`, `useMemo`, 중첩 삼항 연산자, 코드·CSS·JSX 주석(`//`, `/*`, `{/*`), 이모지·아스키아트가 없는가?
16. 다필드 폼에 `react-hook-form` + `zodResolver` + `FieldError` 인라인 검증을 적용했는가?
17. `docs/ai/HARNESS-CONTRACT.md` 1절 4번(Verify)의 검증 게이트를 모두 통과했는가? 항상 `bun run format:check`, `bun run typecheck`, `bun run lint`, `bun run verify`, `bun test`, `bun run build`이고, 토큰 값을 바꿨다면 `bun run tokens:build`, 컴포넌트 소스 · `docs/components/*.md` · `CHANGELOG.md` · 컴포넌트 문서 내용 · 데모 파일을 바꿨다면 `bun run components:build`, `packages/*` 소스나 빌드 스크립트를 바꿨다면 `bun run build:packages`와 `bun run test:consumer`를 더하고 생성물을 함께 커밋했는가?
18. 화면·레이아웃·상호작용을 바꿨다면 `bun run test:e2e:ci`(`apps/showcase`, 포트 `3288`의 서버는 먼저 종료)를 통과했는가? darwin 이면 그 대신 시각 스냅샷을 포함한 `bun run test:e2e`를 통과했는가? 의도한 시각 변경이면 `docs/quality-assurance/phase-8-playwright-visual-geometry.md`의 기준 이미지 갱신 절차(`bun run test:e2e:update` 후 재실행)로 갱신하고, 새 `data-slot`이나 접근성 이름에 기대는 구조를 바꿨다면 `docs/ai/RULES.md` 9절의 계약을 지켰는가?
