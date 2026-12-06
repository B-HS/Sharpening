# Nuxt 어댑터 가이드 (shadcn-vue / Non-shadcn CSS)

Nuxt 3/4 환경에서는 두 가지 방식으로 Sharpening을 적용할 수 있습니다.

실제 Nuxt 앱에서 `@sharpening/css`의 `.` · `./bundle` import 빌드는 검증하지 않았습니다(`docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 1-1절 4번).

## 방식 A — Non-shadcn 순수 CSS (`@sharpening/css`)

패키지 `@sharpening/css`는 런타임 의존성이 없습니다. 첫 게시 뒤에는 `bun add @sharpening/css`로 설치하고(게시 뒤에만 실행해 확인할 수 있습니다), `nuxt.config.ts`의 `css` 배열에 번들(`@sharpening/css` 또는 `@sharpening/css/sharpening.css`)을 등록합니다. 게시 여부는 `bun info @sharpening/css version`으로 확인합니다. 버전이 출력되면 게시된 상태이고 `404 Not Found`가 출력되고 종료 코드가 `1`이면 첫 게시 전입니다. 첫 게시 전에는 `bun pm pack --cwd packages/css --destination <출력 디렉터리>`로 만든 tarball을 `bun add <출력 디렉터리>/sharpening-css-0.1.0.tgz`로 설치합니다(tarball 절차는 `docs/adapters/nextjs-shadcn.md` 1-1절).

임포트 경로는 소비 방식에 따라 고릅니다.

| 소비 방식                     | 경로                                                                             | 비고                                                                                                                                         |
| ----------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| 번들러(Vite/Nuxt)             | `@sharpening/css`, `@sharpening/css/sharpening.css`                              | `@import` 4줄 진입 파일이며 번들러가 인라인합니다                                                                                            |
| 번들러, 개별 레이어           | `@sharpening/css/tokens`, `/reset`, `/layout`, `/components`                     | 필요한 레이어만 선택하며 `tokens`를 가장 먼저 둡니다                                                                                         |
| 번들러 없음(`link` 태그, CDN) | `node_modules/@sharpening/css/dist/sharpening.css` 또는 `@sharpening/css/bundle` | `@import`가 없는 단일 파일입니다. 패키지 설치 후 정적 경로로 복사하거나 CDN의 `dist/sharpening.css`를 `<link rel="stylesheet">`로 연결합니다 |

```ts
export default defineNuxtConfig({
    css: ['@sharpening/css'],
    app: {
        head: {
            htmlAttrs: {
                lang: 'ko',
                'data-palette': 'neutral',
                'data-theme': 'dark',
                'data-radius': 'micro',
            },
        },
    },
})
```

`/reset`(번들에 포함)은 `lang`이 한국어인 요소에만 한글 어절 단위 줄바꿈(`word-break: keep-all`)을 걸므로 `lang`을 `ko`로 둡니다. 한국어가 아닌 `lang` 요소는 기본 줄바꿈으로 돌아갑니다. 고정 헤더 `.sp-page-header` · `.sp-sub-header`는 스크롤 패딩과 포커스 예외를 자동으로 받고, 직접 만든 고정 헤더에는 `data-sticky-chrome='header'`(`768px` 이상 고정 보조 헤더는 `'sub-bar'`)를 붙입니다(`docs/adapters/nextjs-shadcn.md` 1절).

Vue 템플릿에서는 `@layer base`와 `@layer components`에 정의된 `.sp-*` 시맨틱 클래스와 `data-variant` / `data-size` 속성을 그대로 사용합니다.

```vue
<template>
    <div class="sp-shell">
        <aside class="sp-sidebar">...</aside>
        <main class="sp-main">
            <header class="sp-page-header">
                <h1 class="sp-page-title">대시보드</h1>
                <button class="sp-btn" data-variant="signal" data-size="sm">배포 실행</button>
            </header>
        </main>
    </div>
</template>
```

## 방식 B — Tailwind v4 + shadcn-vue (Reka UI)

`@sharpening/shadcn/theme`을 쓰려면 `@sharpening/shadcn`과 필수 peer 의존성 `@sharpening/css` · `@sharpening/scrollbar-toc`가 설치돼 있어야 합니다(`bun add @sharpening/shadcn @sharpening/css @sharpening/scrollbar-toc`, 첫 게시 전에는 `docs/adapters/nextjs-shadcn.md` 1-1절의 tarball 방식). `@sharpening/shadcn`의 peer에는 `react` 등 React 계열 패키지가 있습니다(`peerDependencies`). Nuxt 앱에서 이 설치를 실행해 보지는 않았습니다.

1. `assets/css/main.css`에 `@import 'tailwindcss';`를 먼저 선언한 뒤 `@import '@sharpening/shadcn/theme';`을 추가합니다.
2. `shadcn-vue`로 설치한 Reka UI 컴포넌트에 `docs/ai/EXTENDING-SHADCN.md`의 치환 규칙(구조 `rounded-none`, 컨트롤 `rounded-[var(--sp-radius-control)]`, 표면 `shadow-none`, `font-bold` 금지, `tabular-nums`)을 동일하게 적용합니다.
3. AI 에이전트가 Vue SFC를 생성할 때 `docs/tokens.json`의 CSS 변수명(`--sp-*` 또는 `--*`)만 참조하도록 제한합니다.
