# Svelte / SvelteKit 어댑터 가이드 (shadcn-svelte / Non-shadcn CSS)

Svelte 5 / SvelteKit 환경에서도 단일 토큰과 동일한 시각 계약을 유지합니다.

## 방식 A — Non-shadcn 순수 CSS (`@sharpning/css`)

`src/routes/+layout.svelte`에서 `@sharpning/css` 번들을 1회 import 하고, `src/app.html`에 기본 프리셋 속성을 선언합니다.

```html
<html lang="ko" data-palette="neutral" data-theme="dark" data-radius="micro"></html>
```

```svelte
<script lang="ts">
    import '@sharpning/css'
    let { children } = $props()
</script>

{@render children()}
```

번들러 없이 소비하거나 `@import`가 없는 단일 파일이 필요하면 `import '@sharpning/css/bundle'` 또는 `src/app.html`의 `<link rel="stylesheet" href="%sveltekit.assets%/sharpning.css" />`로 `node_modules/@sharpning/css/dist/sharpning.css`를 복사해 연결합니다. 개별 레이어는 `@sharpning/css/tokens`, `/reset`, `/layout`, `/components` 순서로 import 합니다.

컴포넌트에서는 `.sp-card`, `.sp-btn`, `.sp-input`, `.sp-grid-hairline`, `.sp-reticle`, `.sp-trace-row` 등을 직접 사용합니다.

`/reset`(번들에 포함)은 `lang`이 한국어인 요소에만 한글 어절 단위 줄바꿈(`word-break: keep-all`)을 걸므로 `lang`을 `ko`로 둡니다. 한국어가 아닌 `lang` 요소는 기본 줄바꿈으로 돌아갑니다. 고정 헤더 `.sp-page-header` · `.sp-sub-header`는 스크롤 패딩과 포커스 예외를 자동으로 받고, 직접 만든 고정 헤더에는 `data-sticky-chrome='header'`(`768px` 이상 고정 보조 헤더는 `'sub-bar'`)를 붙입니다(`docs/adapters/nextjs-shadcn.md` 1절).

## 방식 B — Tailwind v4 + shadcn-svelte (Bits UI)

1. `src/app.css` 최상단에 `@import 'tailwindcss';`와 `@import '@sharpning/shadcn/theme';`을 순서대로 추가합니다.
2. `shadcn-svelte`(Bits UI) 컴포넌트 생성 후 `docs/ai/RULES.md` 불변식을 적용합니다.
    - `rounded-md` 이상 금지 -> `rounded-none` 또는 `rounded-[var(--sp-radius-control)]`
    - `shadow-sm` 표면 제거 -> 오버레이(`Dialog`, `Popover`, `DropdownMenu`)만 `shadow-lg`
    - 굵기 `400 / 500 / 600` 제한, 숫자 `tabular-nums` 강제
3. 상태 관리와 접근성은 Bits UI 프리미티브를 유지하고, 시각 토큰만 `docs/tokens.json` 기준으로 맞춥니다.
