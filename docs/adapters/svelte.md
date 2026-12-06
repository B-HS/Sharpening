# Svelte / SvelteKit 어댑터 가이드 (shadcn-svelte / Non-shadcn CSS)

Svelte 5 / SvelteKit 환경에서도 단일 토큰과 동일한 시각 계약을 유지합니다.

실제 SvelteKit 앱에서 `@sharpening/css`의 `.` · `./bundle` import 빌드는 검증하지 않았고, 아래 `<link>` 예시는 정적 자산 복사를 전제로 하며 실행해 보지 않았습니다(`docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 1-1절 4번).

## 방식 A — Non-shadcn 순수 CSS (`@sharpening/css`)

첫 게시 뒤에는 `bun add @sharpening/css`로 설치합니다(게시 뒤에만 실행해 확인할 수 있습니다). 게시 여부는 `bun info @sharpening/css version`으로 확인합니다. 버전이 출력되면 게시된 상태이고 `404 Not Found`가 출력되고 종료 코드가 `1`이면 첫 게시 전입니다. 첫 게시 전에는 `bun pm pack --cwd packages/css --destination <출력 디렉터리>`로 만든 tarball을 `bun add <출력 디렉터리>/sharpening-css-0.1.0.tgz`로 설치합니다(tarball 절차는 `docs/adapters/nextjs-shadcn.md` 1-1절).

`src/routes/+layout.svelte`에서 `@sharpening/css` 번들을 1회 import 하고, `src/app.html`에 기본 프리셋 속성을 선언합니다.

```html
<html lang="ko" data-palette="neutral" data-theme="dark" data-radius="micro"></html>
```

```svelte
<script lang="ts">
    import '@sharpening/css'
    let { children } = $props()
</script>

{@render children()}
```

번들러 없이 소비하거나 `@import`가 없는 단일 파일이 필요하면 `import '@sharpening/css/bundle'` 또는 `src/app.html`의 `<link rel="stylesheet" href="%sveltekit.assets%/sharpening.css" />`로 `node_modules/@sharpening/css/dist/sharpening.css`를 복사해 연결합니다. 개별 레이어는 `@sharpening/css/tokens`, `/reset`, `/layout`, `/components` 순서로 import 합니다.

컴포넌트에서는 `.sp-card`, `.sp-btn`, `.sp-input`, `.sp-grid-hairline`, `.sp-reticle`, `.sp-trace-row` 등을 직접 사용합니다.

`/reset`(번들에 포함)은 `lang`이 한국어인 요소에만 한글 어절 단위 줄바꿈(`word-break: keep-all`)을 걸므로 `lang`을 `ko`로 둡니다. 한국어가 아닌 `lang` 요소는 기본 줄바꿈으로 돌아갑니다. 고정 헤더 `.sp-page-header` · `.sp-sub-header`는 스크롤 패딩과 포커스 예외를 자동으로 받고, 직접 만든 고정 헤더에는 `data-sticky-chrome='header'`(`768px` 이상 고정 보조 헤더는 `'sub-bar'`)를 붙입니다(`docs/adapters/nextjs-shadcn.md` 1절).

## 방식 B — Tailwind v4 + shadcn-svelte (Bits UI)

`@sharpening/shadcn/theme`을 쓰려면 `@sharpening/shadcn`과 필수 peer 의존성 `@sharpening/css` · `@sharpening/scrollbar-toc`가 설치돼 있어야 합니다(`bun add @sharpening/shadcn @sharpening/css @sharpening/scrollbar-toc`, 첫 게시 전에는 `docs/adapters/nextjs-shadcn.md` 1-1절의 tarball 방식). `@sharpening/shadcn`의 peer에는 `react` 등 React 계열 패키지가 있습니다(`peerDependencies`). SvelteKit 앱에서 이 설치를 실행해 보지는 않았습니다.

1. `src/app.css` 최상단에 `@import 'tailwindcss';`와 `@import '@sharpening/shadcn/theme';`을 순서대로 추가합니다.
2. `shadcn-svelte`(Bits UI) 컴포넌트 생성 후 `docs/ai/RULES.md` 불변식을 적용합니다.
    - `rounded-md` 이상 금지 -> `rounded-none` 또는 `rounded-[var(--sp-radius-control)]`
    - 표면 `shadow`/`shadow-xs`/`shadow-sm` 제거(`shadow-none`). `shadow-md` 이상은 `docs/ai/RULES.md` 4절의 떠 있는 표면과 플로팅 스크롤 버튼에만 쓰고, 웹 대응 컴포넌트와 같은 단계를 씁니다(`Dialog` · `AlertDialog` · `Sheet` `shadow-xl`, `Drawer` `shadow-2xl`, `Popover` · `HoverCard` · `DropdownMenu` · `ContextMenu` · `Menubar` · `Select` · `NavigationMenu` 콘텐츠 `shadow-lg`, `Tooltip` `shadow-md`)
    - 굵기 `400 / 500 / 600` 제한, 숫자 `tabular-nums` 강제
3. 상태 관리와 접근성은 Bits UI 프리미티브를 유지하고, 시각 토큰만 `docs/tokens.json` 기준으로 맞춥니다.
