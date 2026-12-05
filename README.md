# Sharpening

Sharpening은 구조 반경 `0px` · 컨트롤 반경 `2px`, 그림자 없는 표면, 3단 깊이 색, `1px` 헤어라인 격자를 디자인 토큰 한 벌로 묶은 디자인 시스템입니다. 같은 토큰에서 순수 CSS, React(shadcn/ui + Tailwind CSS v4) 컴포넌트, React Native 토큰과 프리미티브를 만듭니다.

- 기본 프리셋은 `neutral` 팔레트, `dark` 테마, `micro` 반경입니다. `data-palette`(`neutral` · `warm`), `data-theme`(`dark` · `light`), `data-radius`(`micro` · `sharp`) 속성으로 바꿉니다.
- 토큰의 원본은 `tokens/*.json`입니다. `bun run tokens:build`가 `packages/css/tokens.css`, `packages/shadcn/theme.css`, `packages/native/tokens.ts`, `docs/tokens.json`을 생성합니다.

## 패키지

| 패키지                                                | 내용                                                              |
| ----------------------------------------------------- | ----------------------------------------------------------------- |
| [`@sharpening/css`](packages/css)                     | 토큰 · 리셋 · 레이아웃 · 컴포넌트 클래스(`.sp-*`)를 담은 순수 CSS |
| [`@sharpening/shadcn`](packages/shadcn)               | React 컴포넌트 81종, Tailwind CSS v4 테마, shadcn 레지스트리 JSON |
| [`@sharpening/native`](packages/native)               | React Native용 토큰과 프리미티브 컴포넌트 7종                     |
| [`@sharpening/scrollbar-toc`](packages/scrollbar-toc) | 문서 헤딩의 위치를 뷰포트 가장자리 막대로 그리는 목차 인디케이터  |

네 패키지는 같은 버전으로 함께 올립니다. 사용법은 각 패키지의 `README.md`에 있습니다.

## 쇼케이스

`apps/showcase`는 Next.js App Router 앱입니다. 홈(`/`), 컴포넌트 문서(`/components`, `/components/<slug>`), 페이지 예시 6종(`/examples/paas-console`, `/examples/ai-workbench`, `/examples/workspace-settings`, `/examples/media-studio`, `/examples/developer-portal`, `/examples/tech-blog`)이 있습니다. 인터넷에 배포하지 않으며 저장소를 받아 로컬에서 실행합니다.

```bash
bun install
bun run --filter @sharpening/showcase dev
```

## 빠른 시작

패키지는 npm 공개 레지스트리의 `@sharpening` 스코프로 게시합니다. 아래 설치 명령은 패키지가 게시된 뒤에 동작합니다. `bun info @sharpening/css version`이 버전을 출력하면 게시된 상태이고, `404 Not Found`로 끝나면 아직 게시 전입니다. 게시 전에는 이 저장소에서 `bun run pack:packages`로 만든 `dist/packages/*.tgz`를 설치합니다(`docs/adapters/nextjs-shadcn.md` 1-1절).

### Next.js · React + Tailwind CSS v4

```bash
bun add @sharpening/shadcn @sharpening/css @sharpening/scrollbar-toc
```

전역 CSS에서 `tailwindcss`를 먼저 불러온 뒤 테마와 기본 스타일을 불러옵니다.

```css
@import 'tailwindcss';
@import '@sharpening/shadcn/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

```tsx
import { Button } from '@sharpening/shadcn/components/button'

export const DeployButton = () => <Button variant='signal'>배포 실행</Button>
```

### 순수 CSS

```bash
bun add @sharpening/css
```

```ts
import '@sharpening/css'
```

```html
<html lang="ko" data-palette="neutral" data-theme="dark" data-radius="micro">
    <body>
        <button class="sp-btn" data-variant="signal" data-size="sm">배포 실행</button>
    </body>
</html>
```

### React Native

```bash
bun add @sharpening/native
```

```tsx
import { SpButton } from '@sharpening/native/components/sp-button'
import { SpThemeProvider } from '@sharpening/native/components/sp-theme-provider'

export const DeployScreen = () => (
    <SpThemeProvider themeKey='neutralDark' radiusMode='micro'>
        <SpButton label='배포 실행' variant='signal' />
    </SpThemeProvider>
)
```

## 문서

| 문서                                 | 내용                                                                 |
| ------------------------------------ | -------------------------------------------------------------------- |
| `docs/llms.txt`                      | 전체 문서 색인과 상황별로 읽을 문서                                  |
| `docs/adapters/nextjs-shadcn.md`     | Next.js App Router + shadcn/ui 적용, 설치 방식, Server · Client 경계 |
| `docs/adapters/nuxt.md`, `svelte.md` | Nuxt · SvelteKit에서 순수 CSS 또는 Tailwind CSS v4 테마를 쓰는 방법  |
| `docs/adapters/react-native-expo.md` | React Native 토큰, 프리미티브 컴포넌트, 웹 규칙 변환표               |
| `docs/components/CATALOG.md`         | 컴포넌트 81종 색인(shadcn 경로와 순수 CSS 대응 클래스)               |
| `docs/foundations/design-tokens.md`  | 색 · 깊이 · 타이포그래피 · 치수 · 반경 · 그림자 · 모션 토큰 명세     |
| `docs/ai/RULES.md`                   | 반경 · 선 · 그림자 · 색 · 모션 · 스크롤 규칙                         |
| `AGENTS.md`                          | AI 코딩 도구가 처음 읽는 문서. skills는 `.claude/skills`에 있습니다  |
| `CHANGELOG.md`                       | 변경 이력                                                            |

## 개발

런타임과 패키지 매니저는 Bun입니다(CI는 Bun `1.4.5`).

```bash
bun install
bun run format:check
bun run typecheck
bun run lint
bun run verify
bun test
bun run build
```

| 명령                       | 하는 일                                                                      |
| -------------------------- | ---------------------------------------------------------------------------- |
| `bun run tokens:build`     | `tokens/*.json`에서 CSS · Tailwind 테마 · React Native 토큰 · 토큰 사전 생성 |
| `bun run components:build` | 쇼케이스 컴포넌트 문서 생성물 갱신                                           |
| `bun run build:packages`   | 네 패키지 빌드                                                               |
| `bun run pack:packages`    | 네 패키지를 빌드해 `dist/packages/`에 `.tgz`로 묶음                          |
| `bun run test:consumer`    | `.tgz`를 빈 Next.js 앱에 설치해 타입체크 · 빌드 · 브라우저 동작 확인         |
| `bun run test:e2e`         | 쇼케이스 Playwright E2E                                                      |

바꾼 대상에 따라 실행할 검증은 `docs/ai/HARNESS-CONTRACT.md` 1절에 있습니다.

## 라이선스

[MIT](LICENSE)
