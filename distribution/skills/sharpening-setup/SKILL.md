---
name: sharpening-setup
description: 다른 프로젝트에 Sharpening 디자인 시스템을 설치하고 설정하는 절차를 안내합니다. 타깃(Next.js + Tailwind v4 + shadcn/ui, Nuxt · SvelteKit · 순수 CSS, React Native · Expo)을 판별해 어댑터 문서 하나를 고르고, @sharpening/css · @sharpening/core · @sharpening/native 설치나 shadcn 레지스트리 등록, 게시 전 tarball 설치, 전역 CSS import 순서, data-palette · data-theme · data-radius 프리셋 속성, 설치 확인을 다룹니다. Sharpening 을 설치 · 적용 · 세팅해 달라거나 스타일이 적용되지 않는다는 요청에 씁니다. 화면 만들기는 sharpening-ui, 규칙 점검은 sharpening-ui-review 가 맡습니다.
---

# sharpening-setup

사용자 프로젝트에 Sharpening 디자인 시스템을 설치하고 설정하는 절차입니다. 타깃 판별, 게시 여부 확인, 설치, CSS 와 프리셋 연결, 설치 확인 순서로 진행합니다.

## 1. 경로 규칙과 전제

- 이 skill 은 Sharpening 저장소 밖의 사용자 프로젝트에서 씁니다. Sharpening 저장소 자체에서 작업할 때는 이 skill 대신 그 저장소에 들어 있는 skills 를 씁니다.
- 규칙과 명령의 정본은 이 skill 폴더의 references 폴더에 든 문서 사본입니다. 이 문서는 읽을 곳과 순서만 정합니다. 이 문서의 예가 사본과 다르면 사본을 따릅니다.
- 사본 안에 적힌 docs 경로는 이 skill 폴더의 references 폴더 아래에 같은 경로로 들어 있습니다. 예를 들어 `docs/ai/RULES.md`는 `references/docs/ai/RULES.md`입니다.
- 사본에 없는 docs 경로(`docs/bug`, `docs/acknowledge`, `docs/quality-assurance`, `docs/memory` 같은 근거 기록)와 `packages/`, `apps/`, `scripts/`, `tokens/`로 시작하는 경로는 원본 저장소(https://github.com/B-HS/Sharpening) 기준입니다. 사용자 프로젝트에는 없으므로 필요하면 원본 저장소에서 봅니다.
- 사본의 명령은 bun 기준입니다. 프로젝트가 다른 패키지 매니저를 쓰면 같은 동작의 명령으로 바꿔 실행합니다.
- 화면을 만들거나 고치는 일은 `sharpening-ui`, 이미 쓴 코드를 규칙에 대조하는 일은 `sharpening-ui-review`가 맡습니다.
- 다른 skill 로 넘긴다는 말은 그 skill 의 절차를 이어서 따른다는 뜻입니다. 도구가 skill 을 이름으로 불러오지 못하면 이 skill 폴더 옆에 설치된 같은 이름의 폴더에서 SKILL.md 를 읽습니다.

## 2. 타깃 판별

1. 프로젝트 루트의 `package.json`(의존성, 스크립트)과 잠금 파일로 프레임워크와 패키지 매니저를 확인합니다.
2. 이미 들어 있는 Sharpening 설정을 찾습니다. `package.json`의 `@sharpening/` 패키지, `components.json`의 `registries`에 등록된 `@sharpening`, 전역 CSS 의 `@sharpening/` import 를 봅니다. 이미 있으면 빠진 단계만 이어서 합니다.
3. 아래 표에서 타깃을 고르고 어댑터 문서 하나만 읽습니다.

| 타깃                                                  | 읽을 문서와 절                                                   | 고를 방식                                                 |
| ----------------------------------------------------- | ---------------------------------------------------------------- | --------------------------------------------------------- |
| Next.js App Router + Tailwind CSS v4 (+ shadcn/ui)    | `references/docs/adapters/nextjs-shadcn.md` 1절 · 1-1절          | 패키지 방식 또는 레지스트리 방식                          |
| Nuxt                                                  | `references/docs/adapters/nuxt.md`                               | 방식 A(순수 CSS) 또는 방식 B(Tailwind v4 + shadcn-vue)    |
| SvelteKit                                             | `references/docs/adapters/svelte.md`                             | 방식 A(순수 CSS) 또는 방식 B(Tailwind v4 + shadcn-svelte) |
| 그 밖의 순수 CSS 웹(번들러 있는 앱, `link` 태그 HTML) | `references/docs/adapters/nuxt.md` 방식 A 의 소비 방식별 경로 표 | 번들러 import 또는 `@import`가 없는 단일 파일             |
| React Native · Expo                                   | `references/docs/adapters/react-native-expo.md` 1절 · 1-1절      | `@sharpening/native`                                      |

4. 표에 없는 타깃(Next.js 가 아닌 React 앱 등)은 사본에 검증된 경로가 없습니다. 그 사실을 사용자에게 알리고 가장 가까운 어댑터를 따를지 묻습니다.
5. 방식이 둘인 타깃은 사용자에게 고르게 합니다. 패키지와 레지스트리의 차이(소스 소유, 갱신 방법, 적합한 경우)는 `references/docs/adapters/nextjs-shadcn.md` 1-1절 표를 보여 줍니다.
6. Nuxt · SvelteKit 의 방식 B 를 고르면, `@sharpening/core`의 peer 에 React 계열 패키지가 있고 그 앱에서 설치를 실행해 본 적이 없다는 어댑터 문서의 안내를 사용자에게 함께 알립니다.

## 3. 게시 여부 확인

1. 설치할 패키지의 게시 여부를 확인합니다. 네 패키지(`@sharpening/css`, `@sharpening/core`, `@sharpening/scrollbar-toc`, `@sharpening/native`)는 같은 버전으로 함께 게시됩니다.

```bash
bun info @sharpening/css version
```

2. 버전이 출력되면 게시된 상태입니다. 4절로 갑니다.
3. `404 Not Found`가 출력되고 종료 코드가 `1`이면 첫 게시 전입니다. 5절로 갑니다.
4. 출력된 버전을 적어 둡니다. 레지스트리 주소와 tarball 이름에 씁니다.

## 4. npm 에서 설치(게시 뒤)

1. 타깃과 방식에 맞는 명령 하나를 실행합니다.
    - Next.js 패키지 방식, Nuxt · SvelteKit 방식 B: `bun add @sharpening/core @sharpening/css @sharpening/scrollbar-toc`. 뒤의 둘은 `@sharpening/core`의 필수 peer 입니다. 나머지 peer(`radix-ui`, `lucide-react` 등)는 패키지 매니저가 설치합니다. Tailwind CSS v4 는 peer 로 선언돼 있지 않으므로 프로젝트에 따로 설치 · 설정돼 있어야 합니다.
    - 순수 CSS(방식 A): `bun add @sharpening/css`.
    - React Native · Expo, 웹에서 네이티브 토큰을 쓸 때: `bun add @sharpening/native`.
2. Next.js 레지스트리 방식은 패키지를 설치하지 않고 `components.json`의 `registries`에 `@sharpening` 주소를 등록합니다. 주소 형식, jsDelivr(기본)와 unpkg(대안), CLI 로 등록하는 명령은 `references/docs/adapters/nextjs-shadcn.md` 1-1절 '레지스트리 방식'에 있습니다.
3. 레지스트리 주소의 버전은 3절에서 적은 정확한 버전으로 고정합니다. 범위(`@0.1`)나 태그(`@latest`)를 쓰지 않습니다.
4. 레지스트리에서 `theme` 아이템과 쓸 컴포넌트를 받습니다.

```bash
bunx shadcn@latest add @sharpening/theme @sharpening/button
```

5. 컴포넌트를 다시 받을 때 `--overwrite`는 프로젝트에서 고친 내용을 지웁니다. 사용자에게 먼저 확인합니다.

## 5. 첫 게시 전: tarball 로 설치

1. 아직 npm 에 게시되지 않았다는 점과 원본 저장소에서 tarball 을 만들어 설치하는 대안을 사용자에게 알리고 진행 여부를 묻습니다.
2. 원본 저장소를 사용자 프로젝트 밖의 디렉터리에 클론하고 그 루트에서 의존성을 설치한 뒤 tarball 을 만듭니다.

```bash
bun install
bun run pack:packages
```

3. 원본 저장소의 `dist/packages/`에 `sharpening-css-<버전>.tgz`, `sharpening-scrollbar-toc-<버전>.tgz`, `sharpening-core-<버전>.tgz`, `sharpening-native-<버전>.tgz`가 생겼는지 확인합니다.
4. 사용자 프로젝트에서 필요한 tarball 을 절대 경로로 한 명령에 함께 설치합니다. `@sharpening/core`를 쓰면 `@sharpening/css`와 `@sharpening/scrollbar-toc` tarball 을 반드시 같은 명령에 넣습니다. 빠뜨리면 npm 레지스트리에서 찾다가 실패합니다. 근거와 예시는 `references/docs/adapters/nextjs-shadcn.md` 1-1절 '첫 게시 전: tarball 로 설치'입니다.
5. 순수 CSS 만 쓰면 `sharpening-css-<버전>.tgz` 하나를 설치합니다(`references/docs/adapters/nuxt.md` 방식 A).
6. 레지스트리 방식은 게시 전에 CDN 주소가 응답하지 않습니다. 로컬 파일로 받는 절차와 `scrollbar-toc` 아이템이 게시 전에는 설치되지 않는 제약은 `references/docs/adapters/nextjs-shadcn.md` 1-1절 '레지스트리 방식'에 있습니다. 그 제약에 걸리면 패키지 방식을 씁니다.

## 6. CSS 와 프리셋 연결

1. Tailwind CSS v4 를 쓰는 타깃은 전역 CSS 맨 위에 `@import 'tailwindcss';`를 먼저 두고 그 아래에 Sharpening import 를 둡니다. 순서와 줄은 타깃의 어댑터 문서(Next.js 는 `references/docs/adapters/nextjs-shadcn.md` 1절, Nuxt · SvelteKit 은 방식 B 1번)를 따릅니다.
2. 패키지 방식은 `@source`, `transpilePackages`, `tsconfig` paths 를 더하지 않습니다. 테마가 패키지 안의 컴포넌트를 스캔합니다(`references/docs/adapters/nextjs-shadcn.md` 1절 · 1-1절).
3. 레지스트리 방식은 `theme` 아이템이 프로젝트의 Tailwind CSS 파일에 매핑과 토큰을 병합하고, 컴포넌트 소스가 프로젝트 안에 있으므로 `@source`가 필요 없습니다(같은 문서 1-1절).
4. 순수 CSS 는 `@sharpening/css`를 한 번만 불러옵니다. Nuxt 는 `nuxt.config.ts`의 `css` 배열, SvelteKit 은 `src/routes/+layout.svelte`, 번들러가 없으면 `@import`가 없는 단일 파일을 `link` 태그로 연결합니다(`references/docs/adapters/nuxt.md`, `references/docs/adapters/svelte.md` 방식 A).
5. 루트 `html`에 프리셋 속성 `data-palette`, `data-theme`, `data-radius`(기본 `neutral` · `dark` · `micro`)와 `lang`을 둡니다. 한국어 화면은 `lang='ko'`입니다. `@sharpening/css/reset`의 한글 어절 단위 줄바꿈은 `lang`이 한국어인 요소에만 걸립니다.
6. Next.js 는 같은 `html`에 `data-scroll-behavior='smooth'`, `className='dark'`, `suppressHydrationWarning`을 함께 둡니다. 전체 예시는 `references/docs/adapters/nextjs-shadcn.md` 1절에 있습니다.
7. 프로젝트가 직접 만든 고정 헤더가 있으면 `data-sticky-chrome='header'`를, `768px` 이상에서 고정되는 보조 헤더에는 `data-sticky-chrome='sub-bar'`를 붙입니다(같은 문서 1절의 reset 계약).
8. React Native 는 앱 루트를 `SpThemeProvider`로 감싸고 `themeKey`와 `radiusMode`를 정합니다. 배럴 없이 모듈마다 경로를 직접 import 합니다(`references/docs/adapters/react-native-expo.md` 4절 · 5절).
9. Nuxt · SvelteKit 방식 B 로 받은 shadcn-vue · shadcn-svelte 컴포넌트는 `references/docs/ai/EXTENDING-SHADCN.md` 3 ~ 6단계의 치환과 `references/docs/ai/RULES.md` 1절 ~ 4절에 맞게 고칩니다. CSS 변수 이름은 `references/docs/tokens.json`에 있는 것만 씁니다.
10. 화면이 한국어 말고 다른 언어도 보여야 하는 React 프로젝트면 `LocaleProvider`를 번역 provider 안쪽, `Toaster`를 포함한 화면 전체의 바깥쪽에 두고 `locale`과 `labels`를 함께 넘깁니다. 컴포넌트가 스스로 그리는 글자와 접근성 이름의 기본값이 한국어이기 때문입니다. 예와 주의할 점은 `references/docs/adapters/nextjs-shadcn.md` 5절입니다. 한국어만 쓰면 할 일이 없습니다.

## 7. 설치 확인

1. 프로젝트의 타입 검사와 빌드를 실행합니다. 명령은 `package.json`의 스크립트에서 찾고, 없으면 사용자에게 묻습니다.
2. 화면 하나에 컴포넌트 하나를 그려 봅니다. Next.js 패키지 방식은 `@sharpening/core/components/button`의 `Button`, 레지스트리 방식은 `components.json`의 `aliases.ui` 아래에 받은 `Button`, 순수 CSS 는 `.sp-btn`, React Native 는 `SpButton`입니다.
3. 웹 타깃은 브라우저에서 계산 스타일을 봅니다. 기본 버튼은 높이 `32px`, 반경 `2px`이고, `html`의 `data-radius`를 `sharp`로 바꾸면 반경이 `0px`가 되며, `--sp-*` 토큰이 정의돼 있어야 합니다. 이 값은 `references/docs/adapters/nextjs-shadcn.md` 1-1절 '패키지 방식 검증'의 확인 항목입니다.
4. 브라우저를 다루는 도구가 없으면 사용자에게 화면을 열어 같은 항목을 봐 달라고 요청합니다.
5. React Native 는 기기 · 시뮬레이터 · Metro 번들이 원본 저장소에서도 검증되지 않았다는 점을 함께 알립니다(`references/docs/adapters/react-native-expo.md` 1-1절).
6. 결과를 보고합니다. 실행하지 못한 확인은 통과로 적지 않고 이유와 함께 적습니다.
7. 이어서 화면을 만들어 달라는 요청이 있으면 `sharpening-ui`로 넘깁니다.

## 8. 하지 않는 것

- 원본 저장소 전용 명령(검증 게이트, E2E, 토큰 · 문서 생성)을 사용자 프로젝트에서 실행하려 하지 않습니다.
- 레지스트리 주소에 버전 범위나 태그를 쓰지 않습니다.
- 사용자 확인 없이 `--overwrite`로 컴포넌트를 다시 받지 않습니다.
- 패키지 방식으로 설치한 `node_modules` 안의 파일을 고치지 않습니다. 패키지에 결함이 있어 보이면 원본 저장소의 문제로 보고합니다.
- 실행하지 않은 설치나 확인을 됐다고 쓰지 않습니다.
