# Next.js App Router + shadcn/ui 어댑터 가이드

Sharpening의 네이티브 기준 구현 환경입니다. Next.js 16 App Router, React 19, Tailwind CSS v4, shadcn `radix-nova`, React Compiler, 변형 FSD 아키텍처를 전제로 합니다.

## 1. 워크스페이스 의존성 및 Tailwind v4 스타일 연결

소비 앱의 `package.json`에 `@sharpening/core`와 `@sharpening/css`를 등록하고, `src/app/globals.css`에서 반드시 `@import 'tailwindcss';`를 먼저 선언한 뒤 테마와 계층화된 기본 스타일을 불러옵니다.

```css
@import 'tailwindcss';
@import '@sharpening/core/theme';
@import '@sharpening/css/reset';
@import '@sharpening/css/layout';
@import '@sharpening/css/components';
```

- `@sharpening/core/theme`에는 `@source './components';`와 `@source './internal';`이 포함되어 있어 모노레포 외부 디렉터리에 있는 81종 컴포넌트의 유틸리티 클래스가 누락 없이 스캔됩니다.
- `@sharpening/css/{reset,layout,components}`는 각각 `@layer base`와 `@layer components`로 감싸져 있어 Tailwind v4의 `@layer utilities`(`border-primary`, `border-transparent`, `outline-none` 등)를 덮어쓰지 않습니다.
- 루트 `layout.tsx`의 `<html>`에는 기본 프리셋 속성과 `suppressHydrationWarning`, 그리고 Next.js 16에서 `scroll-behavior: smooth` 라우트 전환 경고를 차단하는 **`data-scroll-behavior='smooth'`** 를 반드시 함께 선언합니다.
- `@sharpening/css/reset`이 앱에 기대하는 계약:
    - **`lang`**: 한글 어절 단위 줄바꿈(`word-break: keep-all`)은 `lang`이 한국어인 요소에만 걸립니다. 한국어 앱은 `<html lang='ko'>`를 선언합니다. 한국어가 아닌 `lang`을 가진 요소(`lang='ja'`, `lang='zh'` 등)는 `word-break: normal`로 돌아가므로, 한국어 화면 안의 중국어 · 일본어 영역에는 `lang`을 붙입니다(`keep-all`은 CJK 글자 사이 줄바꿈을 모두 막음). `overflow-wrap: break-word`는 언어와 관계없이 `html`에 걸립니다.
    - **고정 크롬**: `html`의 `scroll-padding-block-start`가 모바일 `40px`, `768px` 이상 `44px`(주 헤더 높이)입니다. 직접 만든 고정 주 헤더에는 `data-sticky-chrome='header'`, `768px` 이상에서 고정되는 보조 헤더(`40px`)에는 `data-sticky-chrome='sub-bar'`를 붙입니다. 보조 헤더 표시가 있으면 스크롤 패딩이 `84px`(44 + 40)가 되고, 두 표시는 크롬 안 컨트롤에 포커스가 돌아올 때 문서가 튀지 않게 합니다. 순수 CSS의 `.sp-page-header`는 `header` 표시와 같은 포커스 예외를 받고, `.sp-sub-header`는 `768px` 이상에서 스크롤 패딩 `68px`(44 + 24)와 포커스 예외를 받습니다. 높이가 다른 고정 헤더는 앱에서 `scroll-padding-block-start`를 덮어씁니다.

```tsx
<html lang='ko' data-scroll-behavior='smooth' data-palette='neutral' data-theme='dark' data-radius='micro' className='dark' suppressHydrationWarning>
```

## 1-1. 외부 프로젝트 설치 방법

모노레포 내부 앱(`apps/showcase`)은 빌드 산출물 없이 `tsconfig` paths로 소스를 직접 소비합니다. 예외로 `ScrollbarToc`가 쓰는 `@sharpening/scrollbar-toc`는 `node_modules`를 거쳐 `dist/`로 해석되며, 이 `dist/`는 `bun install` 때 패키지의 `prepare`가 만듭니다(소스를 고친 뒤에는 `bun run --filter @sharpening/scrollbar-toc build`로 다시 만듭니다). 모노레포 밖의 Next.js 프로젝트는 아래 두 방식 중 하나를 고릅니다. 레지스트리 방식은 먼저 `bun run --filter @sharpening/core build`로 `packages/shadcn/dist/`를 생성하고, 패키지 방식은 `bun pm pack`의 `prepack`이 각 패키지의 `build`를 자동으로 실행합니다.

| 방식       | 소스 소유                               | 갱신 방법                | 적합한 경우                        |
| ---------- | --------------------------------------- | ------------------------ | ---------------------------------- |
| 레지스트리 | 소비 프로젝트로 복사되어 직접 수정 가능 | `shadcn add`로 다시 받기 | 컴포넌트를 프로젝트별로 고쳐 쓸 때 |
| 패키지     | `node_modules`의 빌드 산출물            | 패키지 버전 올리기       | 디자인 시스템을 그대로 따를 때     |

### 레지스트리 방식 (shadcn CLI)

- 빌드 산출물: `packages/shadcn/dist/r/`에 81종 컴포넌트(`registry:ui`), 내부 모듈(`lib-*`, `internal-*`, `registry:lib`), 테마(`theme`, `registry:theme`) 아이템 JSON과 인덱스 `registry.json`이 생성됩니다. `package.json`의 `files`에 `dist`가 있어 `@sharpening/core` 패키지 tarball에 `dist/r/`가 그대로 실립니다.
- 호스팅: 레지스트리를 따로 호스팅하지 않고, npm 패키지의 파일을 경로 그대로 서빙하는 npm CDN 주소를 씁니다(`docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md` 사용자 결정 5번). `<버전>`은 쓸 패키지 버전(예: `1.0.0`)으로 바꿉니다.

| CDN      | `registries`에 넣는 주소                                                  |
| -------- | ------------------------------------------------------------------------- |
| jsDelivr | `https://cdn.jsdelivr.net/npm/@sharpening/core@<버전>/dist/r/{name}.json` |
| unpkg    | `https://unpkg.com/@sharpening/core@<버전>/dist/r/{name}.json`            |

- 이 주소는 npm 에 게시된 버전에만 응답합니다. 패키지 이름은 `0.3.0`부터 `@sharpening/core`이고(`0.2.0`은 `@sharpening/shadcn`), 게시된 버전은 `npm view @sharpening/core versions`로 봅니다.
- 버전은 정확한 버전으로 고정합니다. 범위(`@0.1`)나 태그(`@latest`)를 쓰면 새 버전이 게시될 때 받는 소스가 달라집니다.
- 아이템 간 의존은 주소가 아니라 `@sharpening/<name>` 네임스페이스로 기록되므로 소비 프로젝트 `components.json`의 `registries`에 `@sharpening`을 등록합니다. CLI가 의존 아이템을 등록한 주소로 이어서 받으며, 두 CDN 중 어느 주소를 등록해도 같은 JSON을 받습니다. 등록하지 않으면 `Unknown registry "@sharpening"` 오류로 끝납니다.

```json
{
    "registries": {
        "@sharpening": "https://cdn.jsdelivr.net/npm/@sharpening/core@<버전>/dist/r/{name}.json"
    }
}
```

- `components.json`을 직접 고치는 대신 CLI로 같은 항목을 등록할 수 있습니다.

```bash
bunx shadcn@latest registry add "@sharpening=https://cdn.jsdelivr.net/npm/@sharpening/core@<버전>/dist/r/{name}.json"
```

```bash
bunx shadcn@latest add @sharpening/theme @sharpening/button @sharpening/code-block
bunx shadcn@latest list @sharpening
bunx shadcn@latest view @sharpening/button
```

- `list @sharpening`은 같은 주소의 `registry.json`(인덱스)을 읽어 아이템을 나열하고, `view`는 아이템 JSON을 출력합니다.
- 다시 받기: `registries` 주소의 버전을 바꾼 뒤 `bunx shadcn@latest add <아이템> --overwrite`로 받습니다. `--overwrite` 없이 받으면 내용이 같은 파일은 건너뛰고, 내용이 다른 파일은 덮어쓸지 묻습니다(`--yes`를 줘도 묻습니다). 덮어쓰면 프로젝트에서 고친 내용이 사라집니다.
- 문구 이름이 늘어난 버전을 다시 받을 때: 문구가 있는 컴포넌트(`dialog`, `calendar`, `date-picker` 등)는 `sharpening/labels.ts`를 함께 씁니다. 하나만 `--overwrite`로 받아도 이 파일이 새것으로 바뀌고, 프로젝트에 남은 옛 컴포넌트에는 새 문구가 없어 타입 검사가 깨집니다. 문구가 늘어난 컴포넌트를 함께 다시 받습니다. `1.0.0` 다음 버전에서는 `date-picker` · `image-lightbox` · `media-image` 셋이고, 프로젝트에 있는 것만 받으면 됩니다. 함께 받아지는 파일도 늘었습니다. `date-picker`는 `input` · `field` · `label`을, `image-lightbox`는 `spinner`를 함께 받습니다. 프로젝트에서 고쳐 쓰거나 shadcn 기본으로 둔 같은 이름의 파일이 있으면 `--overwrite`가 그 파일도 Sharpening 것으로 덮어쓰므로, 먼저 커밋해 두고 받은 뒤 필요한 파일을 되돌립니다. npm 패키지로 설치한 쪽은 해당하지 않습니다.
- 검증 상태(2026-12-06, shadcn CLI `4.24.1`, Bun `1.4.5`):
    - 확인한 것: `bun run pack:packages`가 만든 `sharpening-core-0.1.0.tgz`를 풀어 두 CDN과 같은 경로 모양(`/npm/@sharpening/core@0.1.0/dist/r/`, `/@sharpening/core@0.1.0/dist/r/`)으로 로컬 정적 서버에 올리고, 새 Next.js 프로젝트의 `registries`에 그 주소를 등록해 위 명령을 실행했습니다. `theme`, `button`, `markdown`, `dialog`와 네임스페이스 의존 아이템 12개가 받아져 파일 15개가 쓰이고 npm 의존성 6개가 설치됐으며, 그 프로젝트의 `tsc --noEmit`과 `next build --webpack`이 통과했습니다.
    - 게시 뒤 확인한 것(2026-12-19, `@sharpening/core@0.3.0`): jsDelivr 의 `dist/r/registry.json` · `button.json` · `scrollbar-toc.json`과 unpkg 의 `dist/r/button.json`이 `200` · `application/json`으로 응답합니다.
    - 확인하지 못한 것: shadcn CLI 로 jsDelivr · unpkg 주소에서 받는 실제 설치입니다. 재현 절차는 `docs/quality-assurance/2026-12-04-phase-6-8-9-test-debt.md` 6-6절에 있습니다.
- 게시 전이거나 저장소의 현재 소스를 로컬 파일로 바로 설치할 때는 네임스페이스 대신 절대 경로 의존으로 다시 빌드합니다(shadcn CLI의 네임스페이스 템플릿은 URL만 받습니다).

```bash
bun run scripts/build-registry.ts --base-url /abs/path/r --out-dir /abs/path/r
bunx shadcn@latest add /abs/path/r/theme.json /abs/path/r/button.json
```

- `--out-dir`로 지정한 디렉터리는 비우지 않습니다. 아이템 JSON과 `registry.json`만 새로 쓰거나 덮어쓰므로 컴포넌트를 삭제하거나 이름을 바꿨다면 남은 이전 JSON은 직접 지웁니다. `--out-dir` 없이 실행하면 `packages/shadcn/dist/`를 비운 뒤 `dist/r/`에 씁니다.
- 설치 위치: 컴포넌트는 `aliases.ui`(예: `@/components/ui/button.tsx`), 내부 모듈은 `aliases.lib` 아래 `sharpening/cn.ts`, `sharpening/date.ts`, `sharpening/labels.ts`, `sharpening/locale.tsx`, `sharpening/internal/*`에 놓이며 import는 소비자 alias(`@/components/ui/*`, `@/lib/sharpening/*`)로 자동 변환됩니다. npm 의존성(`radix-ui`, `lucide-react` 등)은 `peerDependencies` 범위로 함께 설치됩니다. 워크스페이스 패키지 peer(`workspace:^`)는 그 패키지 버전의 범위로 바뀌어 기록됩니다(`scrollbar-toc` 아이템: `@sharpening/scrollbar-toc@^<현재 버전>`).
- `scrollbar-toc` 아이템은 npm 패키지 `@sharpening/scrollbar-toc@^<현재 버전>`을 의존성으로 선언합니다. CLI는 파일을 쓰기 전에 의존성을 설치하므로, 이 패키지가 npm에 게시되기 전에는 `bun add`가 `404`로 실패하고 컴포넌트 파일도 쓰이지 않습니다. tarball로 `@sharpening/scrollbar-toc`를 미리 설치해 두어도 결과는 같습니다. `@sharpening/scrollbar-toc`는 2026-12-19 에 게시됐고 `bun add`로 `0.3.0`이 설치되는 것을 확인했습니다. CLI 로 이 아이템을 받는 설치는 아직 실행하지 않았습니다. 아직 게시하지 않은 저장소 소스의 `ScrollbarToc`가 필요하면 아래 패키지 방식의 tarball 설치를 씁니다.
- `theme` 아이템은 소비자 Tailwind CSS 파일에 `@theme inline` 매핑(덮어쓰기), `--sp-*` 토큰 선택자(`data-palette`/`data-theme`/`data-radius`), `@custom-variant dark`, `@layer base`, 모션 `@keyframes`를 병합합니다. 소스가 프로젝트 안에 있으므로 `@source` 지정은 필요 없습니다.

### 패키지 방식 (`@sharpening/core`)

패키지는 npm 에 게시돼 있습니다(2026-12-19 `0.2.0`, 같은 날 컴포넌트 패키지의 이름을 `@sharpening/core`로 바꾼 `0.3.0`). 게시는 버전 태그를 푸시하면 GitHub Actions 가 합니다(`docs/memory/npm-publishing.md`, 결정은 `docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md` 후속 사용자 결정과 `docs/acknowledge/2026-12-19-package-rename-core.md`). 게시된 버전은 아래 명령으로 확인합니다.

```bash
bun info @sharpening/core version
```

- 버전이 출력되면 아래 "npm 에서 설치"를 씁니다. 아직 게시하지 않은 저장소 소스를 써야 하면 "첫 게시 전: tarball 로 설치"의 방법으로 tarball 을 설치합니다.
- 특정 버전이 게시됐는지는 `npm view @sharpening/core@<버전> version`으로 봅니다. 게시된 버전이면 그 버전을 출력하고, 없으면 종료 코드 `1`과 `npm error code E404`로 끝납니다(npm 11.20.0, 2026-12-19 에 `0.3.0`으로 확인. 처음 게시한 패키지는 게시 직후 몇 분 동안 `E404`가 나올 수 있습니다).

#### npm 에서 설치 (첫 게시 뒤)

- 네 패키지는 같은 버전(lockstep)으로 게시됩니다. `@sharpening/core`는 `@sharpening/css`와 `@sharpening/scrollbar-toc`를 필수 peer 의존성으로 요구하므로 함께 설치합니다. `@sharpening/native`는 네이티브 토큰을 쓰는 경우에만 필요합니다. 나머지 peer 의존성(`class-variance-authority`, `clsx`, `lucide-react`, `radix-ui`, `react`, `react-dom`, `sonner`, `tailwind-merge`)은 `peerDependencies`에 적혀 있고 bun, pnpm, npm이 자동으로 설치합니다.

```bash
bun add @sharpening/core @sharpening/css @sharpening/scrollbar-toc
bun add @sharpening/native
```

- 2026-12-19 에 `0.3.0`으로 확인했습니다(빈 폴더에서 `bun add`로 네 패키지 설치와 Node import, Next.js 소비 프로젝트 4개의 타입체크와 빌드). 같은 구성(tarball 4개)의 설치는 아래 검증 절의 `bun run test:consumer`가 확인합니다.
- 이후 `globals.css` 연결, import 경로, `'use client'` 처리는 아래 tarball 설치와 같습니다. 두 방식은 같은 패키지 파일을 설치하기 때문입니다.

#### 첫 게시 전: tarball 로 설치

- 저장소 루트에서 네 패키지의 tarball을 만듭니다. `bun run pack:packages`가 의존 순서대로 묶어 `dist/packages/`에 `.tgz` 4개를 만듭니다(아래 검증 절). 직접 묶을 때는 `@sharpening/core`의 빌드가 `@sharpening/scrollbar-toc`의 `dist/`를 읽으므로 `scrollbar-toc`를 먼저 묶습니다. `prepack`이 `build`를 먼저 실행하므로 `dist/`는 항상 현재 소스로 다시 생성됩니다.

```bash
bun pm pack --cwd packages/css --destination /abs/path/tarballs
bun pm pack --cwd packages/scrollbar-toc --destination /abs/path/tarballs
bun pm pack --cwd packages/shadcn --destination /abs/path/tarballs
bun pm pack --cwd packages/native --destination /abs/path/tarballs
```

- 소비 프로젝트에서 tarball 4개를 한 명령으로 함께 설치합니다. `@sharpening/css`와 `@sharpening/scrollbar-toc`는 `@sharpening/core`의 필수 peer 의존성(저장소에서는 `workspace:^`, pack 결과에서는 `^<현재 버전>`)이고 첫 게시 전에는 npm에 없으므로 반드시 tarball로 같이 설치합니다. 빠뜨리면 `bun add`가 npm 레지스트리에서 찾지 못해 실패합니다. `@sharpening/native`는 네이티브 토큰을 쓰는 경우에 필요하며, 소비자 검증은 4개를 함께 설치한 상태를 확인합니다. 나머지 peer 의존성(`class-variance-authority`, `clsx`, `lucide-react`, `radix-ui`, `react`, `react-dom`, `sonner`, `tailwind-merge`, `react-native`)은 bun, pnpm, npm이 npm 레지스트리에서 자동으로 설치합니다.

```bash
bun add /abs/path/tarballs/sharpening-css-1.0.0.tgz /abs/path/tarballs/sharpening-scrollbar-toc-1.0.0.tgz /abs/path/tarballs/sharpening-core-1.0.0.tgz /abs/path/tarballs/sharpening-native-1.0.0.tgz
```

- pnpm(`pnpm add <tarball>`)과 npm(`npm install <tarball>`)은 tarball 3개 시점(2026-12-04)에 pnpm 12.6.0 · npm 11.20.0으로 한 번 손으로 확인했습니다. 그때 pnpm은 파일 tarball로 설치한 `@sharpening/css`를 semver 범위와 비교하지 못해 `unmet peer` 경고를 출력했지만 설치와 모듈 해석은 정상이었습니다. `@sharpening/scrollbar-toc`가 필수 peer로 더해진 뒤의 4개 설치는 검증하지 않았습니다(`docs/quality-assurance/2026-12-05-scrollbar-toc-test-debt.md` 3절 2번).
- `globals.css`는 위 1절과 같이 `@sharpening/core/theme`을 불러옵니다. 테마는 토큰을 패키지 지정자 `@import '@sharpening/css/tokens.css'`로 불러오므로 peer로 설치된 `@sharpening/css`에서 해석되고, `@source './components'`, `@source './internal'`은 tarball에 포함된 소스를 스캔합니다.
- 컴포넌트는 `@sharpening/core/components/<name>`, 유틸은 `@sharpening/core/lib/cn`, 언어와 문구는 `@sharpening/core/lib/locale` · `@sharpening/core/lib/labels`(5절)로 import합니다. `dist/`의 파일 단위 ESM(`.js`, 상대 import `.js` 확장자 포함)과 `.d.ts`로 해석되며 `'use client'` 디렉티브가 파일 첫 줄에 보존됩니다. `moduleResolution`은 `bundler`, `nodenext` 모두 지원합니다.
- 소비 프로젝트에는 `transpilePackages`, `tsconfig` paths, 별도 `@source` 지정이 필요 없습니다. 서버 컴포넌트 페이지에서 `Card`, `Badge`, `Button` 같은 서버 렌더링 컴포넌트와 `Dialog` · `ScrollbarToc` 같은 `'use client'` 컴포넌트를 그대로 import해 렌더링할 수 있습니다. `ScrollbarToc`는 `@sharpening/scrollbar-toc/dom`을 import하며, 이 모듈은 import 시점 부작용이 없어 서버 렌더링 중에도 안전합니다.

#### 패키지 방식 검증 (`bun run test:consumer`)

패키지 방식 설치는 저장소 루트의 두 스크립트로 반복 검증합니다.

```bash
bun run pack:packages
bun run test:consumer
```

- `bun run pack:packages`(`scripts/pack-packages.ts`)는 `@sharpening/css`, `@sharpening/scrollbar-toc`, `@sharpening/core`, `@sharpening/native`를 `prepack`(빌드 포함)과 함께 묶어 저장소 루트 `dist/packages/`에 `.tgz` 4개를 만듭니다. 각 `package.json`의 의존을 읽어 의존하는 패키지가 먼저 묶이도록 단계를 나누고, 한 단계 안의 패키지는 병렬로 묶습니다(`@sharpening/core`는 `@sharpening/css` · `@sharpening/scrollbar-toc` 다음 단계). `@sharpening/scrollbar-toc`의 빌드는 시작할 때 `dist/`를 지우므로, 같은 단계에서 `@sharpening/core`를 함께 묶으면 타입 검사가 `TS2307`로 실패할 수 있기 때문입니다. 실행할 때마다 이전 `.tgz`를 지우고 경로, 크기, 포함 파일 수를 출력합니다.
- `bun run test:consumer`(`scripts/consumer-smoke.ts`)는 위 묶음을 만든 뒤 `fixtures/consumer-next` 템플릿을 OS 임시 디렉터리에 복사해 이 절의 안내대로 `bun add <tarball 4개>`로 설치하고 아래 단계를 차례로 실행합니다. 실패하면 단계 이름과 원인을 출력하고 0이 아닌 코드로 끝나며 임시 디렉터리를 남깁니다. 성공하면 임시 디렉터리를 지웁니다.
    1. `next typegen` + `tsc --noEmit` 타입체크
    2. `next build --webpack`
    3. 빌드 산출물 검사: 패키지 컴포넌트 안에서만 쓰는 유틸리티(`rounded-[var(--sp-radius-control)]`, `max-h-[calc(100dvh-2rem)]`, `internal/`의 `pointer-coarse:after:size-(--sp-dim-touch-min)`)가 CSS에 생성됐는지(`node_modules` 안 `@source` 스캔), `--sp-*` 토큰 정의와 `data-radius='sharp'` 규칙, 서버 렌더링 HTML의 `data-slot` 마크업과 `@sharpening/native/tokens` 값
    4. `next start` 후 HTTP 200, 마크업, 링크된 CSS 응답 확인
    5. 템플릿의 Playwright 스펙(`fixtures/consumer-next/e2e/consumer.e2e.ts`): `Button`과 `.sp-btn` 높이 `32px` · 반경 `2px`, `--sp-primary` 색 적용, `data-radius='sharp'` 전환 시 반경 `0px`, `Dialog` 하이드레이션과 열림, 서버 페이지에서 `LocaleProvider`에 넘긴 문구가 닫기 버튼 이름이 되는지, `ScrollbarToc` 인디케이터가 본문 헤딩마다 같은 라벨로 그려지고 항목을 누르면 그 헤딩이 `html`의 `scroll-padding-top` 바로 아래로 이동해 `aria-current='location'`을 받는지, 콘솔 오류 0건
- 브라우저 단계는 새 의존성을 받지 않고 저장소에 설치된 `@playwright/test`(`apps/showcase`)를 임시 프로젝트의 `node_modules/@playwright/test`에 심볼릭 링크로 연결해 씁니다. 처음 실행하는 환경에서는 `apps/showcase`에서 `bunx playwright install chromium`을 먼저 실행합니다. CI `verify` 잡은 `build:packages` 다음에 Chromium 설치와 이 검증을 실행합니다.
- 템플릿 `package.json`은 `next`, `react`, `react-dom`과 Tailwind·TypeScript 도구만 선언합니다. 네 패키지의 나머지 peer 의존성(`class-variance-authority`, `clsx`, `lucide-react`, `radix-ui`, `sonner`, `tailwind-merge`, `react-native`)은 실제 소비자와 같이 `bun add <tarball>`의 peer 자동 설치로 받으므로, 패키지의 `peerDependencies`에서 빠진 의존성은 `next build`의 `Module not found`로 드러납니다. `scripts/consumer-smoke.test.ts`가 템플릿이 이 peer들을 직접 선언하지 않는지 확인합니다.
- 다른 템플릿으로 검증하려면 `bun run scripts/consumer-smoke.ts --template=<디렉터리>`를 씁니다.
- `@sharpening/native`는 `react-native`를 peer 의존성으로 선언하므로 bun은 토큰만 읽는 웹 소비자에도 `react-native`를 자동 설치합니다. 설치와 빌드는 정상입니다.

## 2. FSD 레이어 및 파일 네이밍 규칙

```text
src/
  app/          라우트 진입점 (layout.tsx, page.tsx — Server Component 유지)
  widgets/      화면 단위 조립 및 서버 데이터 결합 (Server Component 우선, 1파일 1컴포넌트)
  features/     상호작용·상태 리프 모듈 (*.client.tsx, 비즈니스 fetch 금지, 엄격 1파일 1컴포넌트; features/component-demo 는 서버 데모 *-demo.tsx 와 클라이언트 데모 *-demo.client.tsx 를 함께 둠)
  entities/     도메인 타입(*.type.ts), Zod 스키마(*.schema.ts), 상수(*.constant.ts), 쿼리(*.query.ts)
  shared/       공용 상수, 유틸, 전역 Provider 래퍼(providers/app-providers.client.tsx)
```

- `tsconfig.json`에서 `@shared/ui/*`는 모노레포 SSOT인 `packages/shadcn/components/*`에 매핑하며, 배럴 파일(`index.ts`)은 만들지 않습니다.
- React Compiler(`reactCompiler: true`)를 활성화하고 `useCallback`, `useMemo`는 작성하지 않습니다.

## 3. Server Component(RSC) vs Client Component(CSR) 정석 경계

Next.js App Router에서 흔히 발생하는 오해를 막기 위해 아래 5가지 원칙을 예외 없이 적용합니다.

### 3.1 두 컴포넌트의 실제 실행 모델 이해

- **Server Component (기본값, 지시어 없음)**: 서버에서만 실행되며 클라이언트 JS 번들에 포함되지 않습니다(0 KB). 정적 헤더, 메트릭 격자, 표(`Table`), 문서 본문, 코드 하이라이팅/줄 번호(`CodeBlock`)는 모두 Server Component로 렌더링합니다.
- **Client Component (`'use client'`, 파일명 `*.client.tsx`)**: 브라우저 전용이 아니라 **서버에서 초기 HTML로 먼저 SSR 렌더링된 뒤 클라이언트에서 하이드레이션(CSR)** 됩니다.
    - 렌더 본문에서 `window`, `document`, `localStorage`, 비결정적 `Math.random()` / `new Date()`(시각 표시용)를 직접 호출하면 하이드레이션 불일치가 발생합니다.
    - 사용자 클릭·입력에 따른 DOM/저장소 반영은 `useState` + `useEffect` 우회 없이 **이벤트 핸들러에서 직접 처리**합니다. `useEffect`는 키보드 단축키 리스너나 타이머 등 외부 시스템 구독에만 사용합니다.

### 3.2 `'use client'` 선언 여부 4단계 판단 기준

새 컴포넌트를 작성할 때 아래 질문 중 하나라도 "예"일 때만 `*.client.tsx`로 분리하고 `'use client'`를 선언합니다.

1. `useState`, `useRef`, `useEffect`, `useForm`, `usePathname` 등 클라이언트 React Hook을 호출하는가?
2. `<button onClick={...}>`, `<input onChange={...}>`, `onDrop` 등 브라우저 이벤트 리스너를 바인딩하는가?
3. `navigator.clipboard`, `localStorage`, `HTMLCanvasElement` 등 브라우저 전용 API를 호출하는가?
4. 내부 상태를 가진 `@radix-ui/*` 대화형 프리미티브(`Dialog`, `Popover`, `Select`, `Tabs` 등) 또는 `sonner`를 직접 감싸는가?

위 4가지에 해당하지 않는 모든 레이아웃, 카드, 배지, 표, 빈 상태, 타이포그래피, 정적 코드 블록은 Server Component로 유지합니다.

### 3.3 거대 클라이언트 모놀리스 우회 금지 및 Interleaving

- `widgets/*`에 `'use client'`를 선언하지 못한다는 규칙을 우회하려고 페이지 전체 마크업(200줄 이상)을 `features/*-client.tsx` 한 파일에 몰아넣는 패턴은 **엄격히 금지**합니다.
- 접이식 사이드바 셸(`ConsoleShell`)이나 `Drawer`(`WorkspaceAuditDrawer`)처럼 클라이언트 상태 컨테이너가 서버 콘텐츠를 감싸야 할 때는 **`children` 또는 `ReactNode` 슬롯 props(Interleaving)** 로 서버에서 이미 렌더링된 엘리먼트를 주입합니다.
- `CodeBlock`처럼 본문은 정적이고 복사 버튼 하나만 대화가 필요한 경우, 본문(`code-block.tsx`)은 Server Component로 두고 버튼(`code-block-copy.client.tsx`)만 최소 클라이언트 리프로 분리합니다.

### 3.4 직렬화 경계 및 합성 내비게이션

- Server Component에서 Client Component로 함수(`onClick`, `onPageChange` 등 비직렬화 값)를 props로 전달하면 런타임 오류가 발생합니다.
- 경로 이동이 필요한 `BreadcrumbLink`, `SidebarNavItem`, `PaginationLink`, `Button`은 콜백 prop 대신 **`asChild` + `next/link`의 `<Link>`** 합성 패턴을 사용해 소프트 내비게이션과 서버 렌더링 호환성을 동시에 확보합니다.

```tsx
<BreadcrumbLink asChild>
    <Link href='/'>Sharpening</Link>
</BreadcrumbLink>
```

### 3.5 Radix 프리미티브 명시적 `FC` 래핑

- `'use client'` 파일에서 `export const Dialog = RadixDialog.Root`처럼 외부 모듈의 점 표기 프로퍼티를 그대로 재export하면 Next.js RSC 프록시 경계 충돌 및 `data-slot` 누락이 발생할 수 있습니다.
- 모든 서브 컴포넌트는 반드시 명시적 arrow `FC`로 감싸고 고유 `data-slot`을 부여합니다.

## 4. 폼 검증 표준 (`react-hook-form` + `zodResolver`)

- 2개 이상의 입력을 다루는 설정·생성 폼(`WorkspaceGeneralForm`, `WorkspaceInviteDialog`)은 `entities/<domain>/<domain>.schema.ts`에 Zod 스키마와 `z.infer` 타입을 정의하고 `useForm` + `zodResolver`로 검증합니다.
- 필드 오류는 `FieldError`(`role='alert'`)로 입력 아래에 인라인 표시하며, 인라인 검증 오류가 있을 때는 중복 에러 토스트를 띄우지 않습니다.
- `DatePicker`는 입력 요소가 아니라 버튼이라 `form.register`로 연결하지 않고 `Controller`로 감쌉니다. `field.ref`를 `ref`에 넘기면 제출에 실패했을 때 그 칸의 트리거로 포커스가 갑니다. 폼 값이 `YYYY-MM-DD` 문자열이면 `@sharpening/core/lib/date`의 `parseDate`와 `formatDate`로 바꿉니다. `new Date('2026-12-25')`는 UTC 자정이라 쓰지 않습니다.

```tsx
<Controller
    control={form.control}
    name='startDate'
    render={({ field, fieldState }) => (
        <DatePicker
            ref={field.ref}
            id='trip-start-date'
            ariaLabel={t('startDate')}
            value={parseDate(field.value)?.date ?? undefined}
            onChange={(date) => field.onChange(formatDate(date, 'YYYY-MM-DD'))}
            onClear={() => field.onChange('')}
            hasDateInput
            aria-invalid={fieldState.invalid}
            aria-describedby={fieldState.error && 'trip-start-date-error'}
        />
    )}
/>
```

## 5. 여러 언어 (문구 속성 `labels`와 `LocaleProvider`)

컴포넌트가 스스로 그리는 글자와 접근성 이름(닫기 버튼 이름, 달력 요일, 빈 상태 문구 등)의 기본값은 한국어입니다(`Toaster`와 `Trace`, 역할 설명처럼 원래 영어인 문구는 영어). 한국어만 쓰는 앱은 할 일이 없습니다. 여러 언어를 쓰는 앱은 아래 방법으로 문구를 넘깁니다. 결정 근거는 `docs/acknowledge/2026-12-25-component-text-props.md`입니다.

문구는 약한 것부터 기본 문구, 바깥 `LocaleProvider`, 안쪽 `LocaleProvider`, `labels`, 이미 있던 속성(`placeholder`, `ariaLabel` 등) 순으로 덮습니다. 넘기지 않은 이름과 `undefined`는 앞의 문구를 그대로 둡니다.

### 5.1 화면 전체의 언어 정하기

`LocaleProvider`를 화면 위쪽에 한 번 두면 그 아래 모든 Client Component의 언어와 문구가 바뀝니다. 번역 provider 안쪽, `Toaster`를 포함한 화면 전체의 바깥쪽에 둡니다. 아래는 `next-intl`을 쓰는 예입니다.

```tsx
'use client'

import type { FC, PropsWithChildren } from 'react'
import { useLocale, useMessages } from 'next-intl'
import { LocaleProvider } from '@sharpening/core/lib/locale'

export const SharpeningLocale: FC<PropsWithChildren> = ({ children }) => {
    const locale = useLocale()
    const { ui } = useMessages()

    return (
        <LocaleProvider locale={locale} labels={ui.sharpening}>
            {children}
        </LocaleProvider>
    )
}
```

문구 파일에는 쓰는 컴포넌트의 묶음만 적습니다. 위 예에서는 언어별 파일의 `ui` 아래에 둡니다. 아래는 일본어 파일입니다.

```json
{
    "sharpening": {
        "dialog": { "close": "閉じる" },
        "calendar": { "previousMonth": "前の月", "nextMonth": "次の月", "heading": "{yearMonth}", "grid": "{yearMonth}のカレンダー" },
        "toaster": { "containerAriaLabel": "通知", "close": "通知を閉じる" }
    }
}
```

한국어 파일에도 같은 묶음과 이름을 적습니다. 문구 타입을 한국어 파일에서 구하는 앱(next-intl `AppConfig`의 `Messages: typeof ko`)은 한국어 파일에 묶음이 없으면 5.2절의 `ui.sharpening.markdown` 같은 접근이 타입 오류가 되고, 언어별 파일의 키가 같은지 시험하는 앱은 그 시험이 실패합니다. 아래처럼 기본 문구를 그대로 옮기면 한국어 화면은 바뀌지 않습니다. `toaster`처럼 기본 문구가 영어인 묶음은 한국어로 바꿔 적어도 됩니다.

```json
{
    "sharpening": {
        "dialog": { "close": "닫기" },
        "calendar": { "previousMonth": "이전 달", "nextMonth": "다음 달", "heading": "{year}.{month}", "grid": "{yearMonth} 달력" },
        "toaster": { "containerAriaLabel": "Notifications", "close": "Close toast" }
    }
}
```

- 묶음과 이름의 전체 목록은 `@sharpening/core/lib/labels`의 `SharpeningLabels` 타입입니다. 묶음 이름은 컴포넌트 파일 이름의 camelCase 입니다(`paginator`는 `pagination` 묶음을 함께 쓰고 `toast`는 `toaster`). 넘기는 값의 타입은 `SharpeningLabelOverrides`입니다.
- `locale`은 `ja` · `en-US` 같은 BCP 47 값입니다. `Calendar`의 요일, 날짜 버튼 이름, 연월을 이 값으로 만듭니다. `jp`처럼 없는 언어는 실행 환경의 기본 언어로 바뀌어 서버와 브라우저의 글자가 달라질 수 있고, `ko_KR`처럼 형식이 틀리면 예외가 납니다. 앱의 언어 코드가 다르면 여기에서 바꿔 넘깁니다.
- `locale`과 `labels`는 함께 넘깁니다. `locale`만 넘기면 요일은 그 언어, 버튼 이름은 한국어로 섞입니다.
- 묶음은 `t()`가 아니라 `useMessages` · `getMessages`로 꺼냅니다. `{yearMonth}` 같은 자리는 컴포넌트가 채우는데, 개발 환경의 `t()`는 값이 없는 자리를 오류(`FORMATTING_ERROR`)로 보고 문구 대신 키 이름을 돌려줍니다.
- 넘기는 값이 모두 문자열이라 Server Component 레이아웃에서 `getMessages`로 꺼내 `LocaleProvider`에 바로 넘겨도 됩니다. 브라우저에 메시지 일부만 보내는 구성에서는 이 방법을 쓰거나 `sharpening` 묶음을 그 일부에 넣습니다.
- `LocaleProvider`를 겹쳐 두면 안쪽에서 넘긴 문구와 언어만 바뀝니다. 한 구역만 다른 언어로 보일 때 씁니다. 그 구역에는 `lang`도 붙입니다(1절의 `lang` 계약).

### 5.2 Server Component에 넘기기

아래 컴포넌트는 Server Component라 `LocaleProvider`를 읽지 못합니다. 같은 문구 묶음을 `labels`로 직접 넘깁니다. 빠뜨리면 오류 없이 한국어가 나옵니다.

| 컴포넌트                                | 묶음         |
| --------------------------------------- | ------------ |
| `Markdown`                              | `markdown`   |
| `PaginationPrevious` · `PaginationNext` | `pagination` |
| `BreadcrumbEllipsis`                    | `breadcrumb` |
| `PostCard`                              | `postCard`   |
| `Trace`                                 | `trace`      |
| `UserCard`                              | `userCard`   |

```tsx
const { ui } = await getMessages()

return (
    <>
        <Markdown content={body} labels={ui.sharpening.markdown} />
        <PaginationPrevious href={previousHref} labels={ui.sharpening.pagination} />
    </>
)
```

- `Breadcrumb` · `Pagination` · `LinkGroup` · `NavigationMenu`의 이름은 `aria-label`, `Spinner`는 `label`, `Slider`는 `thumbLabels`, `Progress`는 `getValueLabel`로 넘깁니다. 이 문구들은 `LocaleProvider`를 따르지 않습니다.
- `CodeBlock`은 Server Component지만 문구가 클라이언트인 복사 버튼에만 있어 `LocaleProvider`를 따릅니다.
- 다른 컴포넌트 안에 든 Client Component(`Markdown` 안의 복사 버튼과 이미지, `DatePicker` 안의 `Calendar`, `LogFeed` 안의 `ImageLightbox`)는 스스로 `LocaleProvider`를 읽습니다.

### 5.3 한 곳만 바꾸기와 자리표시

```tsx
<>
    <DialogContent labels={{ close: t('closePreview') }}>{preview}</DialogContent>
    <Paginator currentPage={page} totalPages={totalPages} labels={{ navigation: t('commentPages') }} />
</>
```

- 이름이나 개수가 들어가는 문구는 `{name}` 같은 자리를 가진 문자열이고 컴포넌트가 채웁니다. 쓸 수 있는 자리는 컴포넌트 문서의 `labels` 설명에 있습니다. 모르는 자리는 타입 오류 없이 적힌 그대로 보입니다. 함수는 받지 않습니다.
- 개수 문구는 단수와 복수를 가르지 않습니다. 영어는 `Lines: {count}`, `Characters: {count}`처럼 수에 따라 바뀌지 않는 문장으로 씁니다.
- `DataTable` · `GoToTop` · `InputOtp`는 문구가 이미 있는 속성 하나뿐이라 `labels`가 없습니다. 그 속성이나 `LocaleProvider`로 바꿉니다.
- 언어와 무관하게 고정된 것: `Markdown` 콜아웃의 `NOTE` 등, `Editor`의 `MARKDOWN · GFM`, `ESC`와 단축키 표시, `DatePicker`의 날짜 표기(`dateFormat`으로 고름), `DataTable`의 정렬 기준 언어(`ko`).
- 패키지로 설치한 컴포넌트와 레지스트리로 복사한 컴포넌트를 섞어 쓰면 `LocaleProvider`가 다른 쪽에 듣지 않습니다. 레지스트리 방식은 컴포넌트와 함께 받아지는 `lib-locale` 아이템(`aliases.lib` 아래 `sharpening/locale.tsx`)의 `LocaleProvider`를 씁니다.
