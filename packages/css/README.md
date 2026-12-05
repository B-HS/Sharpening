# @sharpening/css

[Sharpening](https://github.com/B-HS/Sharpening) 디자인 시스템의 순수 CSS 패키지입니다. 디자인 토큰(`--sp-*` 사용자 정의 속성), 리셋, 레이아웃 클래스, 컴포넌트 클래스(`.sp-*`)를 담고 있습니다. JavaScript 코드와 의존성이 없어 프레임워크와 관계없이 씁니다.

## 설치

```bash
bun add @sharpening/css
```

## 사용

번들러가 있는 프로젝트는 진입 파일을 한 번 import 합니다.

```ts
import '@sharpening/css'
```

`<html>`에 프리셋 속성을 두고 `.sp-*` 클래스와 `data-variant` · `data-size` 속성으로 마크업합니다.

```html
<html lang="ko" data-palette="neutral" data-theme="dark" data-radius="micro">
    <body>
        <section class="sp-card">
            <header class="sp-card-header">
                <h2 class="sp-card-title">배포</h2>
            </header>
            <div class="sp-card-content">
                <button class="sp-btn" data-variant="signal" data-size="sm">배포 실행</button>
            </div>
        </section>
    </body>
</html>
```

번들러가 없으면 `@import`가 없는 단일 파일 `node_modules/@sharpening/css/dist/sharpening.css`를 정적 경로로 복사해 `<link rel="stylesheet">`로 연결합니다.

## 진입 경로

`@sharpening/css/sharpening.css`, `@sharpening/css/bundle.css`, `@sharpening/css/tokens.css`처럼 `.css`를 붙인 경로도 같은 파일을 가리킵니다.

| 경로                         | 내용                                                                                   |
| ---------------------------- | -------------------------------------------------------------------------------------- |
| `@sharpening/css`            | 아래 네 층을 순서대로 `@import`하는 진입 파일(`sharpening.css`). 번들러가 인라인합니다 |
| `@sharpening/css/bundle`     | 네 층을 이어 붙인 단일 파일(`dist/sharpening.css`). `@import`가 없습니다               |
| `@sharpening/css/tokens`     | `--sp-*` 토큰과 프리셋 선택자                                                          |
| `@sharpening/css/reset`      | `@layer base` 기본 스타일                                                              |
| `@sharpening/css/layout`     | `@layer components` 레이아웃 클래스(`.sp-shell`, `.sp-sidebar`, `.sp-page-header` 등)  |
| `@sharpening/css/components` | `@layer components` 컴포넌트 클래스(`.sp-btn`, `.sp-card`, `.sp-input` 등)             |

층을 골라 쓸 때는 `tokens`, `reset`, `layout`, `components` 순서로 불러옵니다.

## 프리셋

| 속성           | 값                | 기본      |
| -------------- | ----------------- | --------- |
| `data-palette` | `neutral`, `warm` | `neutral` |
| `data-theme`   | `dark`, `light`   | `dark`    |
| `data-radius`  | `micro`, `sharp`  | `micro`   |

`micro`는 구조 반경 `0px` · 컨트롤 반경 `2px`이고 `sharp`는 모든 반경이 `0px`입니다.

`reset`은 `lang`이 한국어인 요소에만 한글 어절 단위 줄바꿈(`word-break: keep-all`)을 겁니다. 한국어 화면은 `<html lang="ko">`를 선언합니다.

## Tailwind CSS v4와 함께 쓰기

`reset` · `layout` · `components`는 `@layer base`와 `@layer components` 안에 있어 Tailwind CSS v4의 유틸리티 층보다 우선하지 않습니다. `@sharpening/shadcn`의 테마가 `tokens`를 불러오므로 나머지 세 층만 더합니다.

```css
@import 'tailwindcss';
@import '@sharpening/shadcn/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

## 의존성

`dependencies`와 `peerDependencies`가 없습니다.

## 검증 범위

- Next.js 앱에 설치한 상태는 저장소의 소비자 검증(`bun run test:consumer`)이 확인합니다. 패키지 tarball을 빈 Next.js 앱에 설치해 빌드하고 `.sp-btn`의 높이 `32px` · 반경 `2px`, `data-radius='sharp'` 전환, `--sp-*` 토큰 정의를 봅니다.
- Nuxt와 SvelteKit 앱에서의 빌드는 확인하지 않았습니다.

## 문서

- [순수 CSS 적용: Nuxt](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/nuxt.md), [SvelteKit](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/svelte.md)
- [Next.js + Tailwind CSS v4 적용](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/nextjs-shadcn.md)
- [컴포넌트별 대응 클래스](https://github.com/B-HS/Sharpening/blob/main/docs/components/CATALOG.md)
- [디자인 토큰 명세](https://github.com/B-HS/Sharpening/blob/main/docs/foundations/design-tokens.md)

## 라이선스

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/css/LICENSE)
